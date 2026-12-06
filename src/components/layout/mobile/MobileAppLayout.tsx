import { useEffect, useMemo, type ElementType, type ReactNode } from "react";
import { ArrowLeft, Sprout } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  WorkspaceProvider,
  useWorkspace,
  formatWorkspaceFeatureName,
} from "@/features/workspace";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { WorkspaceFeature } from "@/features/workspace/types/workspace.type";
import {
  MOBILE_HOME_PATH,
  MOBILE_NAV_ITEMS,
  getActiveNavHref,
  type MobileNavItem,
} from "./mobileNav";
import {
  MobileHeaderProvider,
  MobileNavProvider,
  useMobileHeaderContext,
} from "./mobileNavContext";
import { ModuleSwitcher, type ModuleSwitcherProps } from "../ModuleSwitcher";

export interface MobileAppLayoutProps {
  children: ReactNode;
  /** Mặc định dùng MOBILE_NAV_ITEMS */
  navItems?: MobileNavItem[];
  brandIcon?: ElementType;
  brandTitle?: ReactNode;
  /** Mặc định: admin hiện "Admin (SĐT)" + workspace; tk thường chỉ workspace */
  brandSubtitle?: ReactNode;
  /** Nội dung bên phải header (vd: chuông thông báo) */
  headerActions?: ReactNode;
  /** Lọc workspace theo feature (vd: "factory") */
  workspaceFeature?: WorkspaceFeature;
  /** Truyền để hiện nút chuyển phân hệ trên header */
  moduleSwitcher?: ModuleSwitcherProps;
  /** Danh sách prefix tùy chỉnh ghi đè theo feature (vd: { farm: "Trang trại" }) */
  workspacePrefixes?: Record<string, string>;
  /** Danh sách route ẩn header (vd: ["/home", "/"]). Mặc định ẩn trên trang chủ mobile */
  ignoredHeaderRoutes?: string[];
  /** Tuỳ chọn ẩn hoàn toàn header */
  hideHeader?: boolean;
  /** Hàm điều kiện kiểm tra ẩn header theo pathname */
  shouldHideHeader?: (location: string) => boolean;
  /** Danh sách pattern/prefix route ẩn bottom navigation (vd: ["*\/create", "*\/edit"] hoặc RegExp) */
  hiddenNavRoutes?: (string | RegExp)[];
  /** Hàm điều kiện kiểm tra ẩn bottom navigation theo pathname */
  shouldHideBottomNav?: (location: string) => boolean;
  /** Tự động hiện nút Quay lại ở header khi ở sub-page (không phải tab gốc). Mặc định true */
  autoSubpageBack?: boolean;
  /** Đường dẫn fallback khi bấm Quay lại mà không có history */
  backFallbackHref?: string;
  /** Danh sách các route/tiền tố bổ sung cần loại trừ khỏi sidebar profile mobile */
  extraExcludedPaths?: string[];
  /** Tuỳ chỉnh className cho thẻ main */
  mainClassName?: string;
  /** Polling khi chưa có workspace (mặc định true). Tắt với phân hệ không cần workspace (vd: shop) */
  pollWhenEmpty?: boolean;
}

function normalizePath(path: string): string {
  const clean = path.split("?")[0].split("#")[0].trim() || "/";
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
}

function matchesRoutePattern(
  location: string,
  pattern: string | RegExp,
): boolean {
  const normalized = normalizePath(location);
  if (pattern instanceof RegExp) {
    return pattern.test(normalized);
  }
  const trimmed = pattern.trim();
  if (!trimmed) return false;
  if (trimmed.includes("*")) {
    const escaped = trimmed
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*");
    return new RegExp(`^${escaped}$`).test(normalized);
  }
  const normalizedPattern = normalizePath(trimmed);
  if (normalizedPattern === "/") {
    return normalized === "/";
  }
  return (
    normalized === normalizedPattern ||
    normalized.startsWith(`${normalizedPattern}/`)
  );
}

/** Giao diện mobile: header gọn + bottom navigation, thay cho sidebar */
export function MobileAppLayout(props: MobileAppLayoutProps) {
  const [location] = useLocation();
  const { shouldHideBottomNav, hiddenNavRoutes } = props;

  const isBottomNavHidden = useMemo(() => {
    if (shouldHideBottomNav?.(location)) return true;
    if (
      hiddenNavRoutes?.some((pattern) => matchesRoutePattern(location, pattern))
    ) {
      return true;
    }
    return false;
  }, [location, hiddenNavRoutes, shouldHideBottomNav]);

  return (
    <WorkspaceProvider
      feature={props.workspaceFeature}
      pollWhenEmpty={props.pollWhenEmpty ?? true}
    >
      <MobileNavProvider
        navItems={props.navItems}
        extraExcludedPaths={props.extraExcludedPaths}
        isBottomNavHidden={isBottomNavHidden}
      >
        <MobileHeaderProvider>
          <MobileAppLayoutContent
            {...props}
            isBottomNavHidden={isBottomNavHidden}
          />
        </MobileHeaderProvider>
      </MobileNavProvider>
    </WorkspaceProvider>
  );
}

/** Role được xem là admin (đang làm việc trên workspace của người khác) */
const ADMIN_ROLES = [
  "MEVI_SUPER_ADMIN",
  "MEVI_ADMIN",
  "MEVI_FARM_ADMIN",
  "MEVI_FACTORY_ADMIN",
];

const DEFAULT_IGNORED_HEADER_ROUTES = [MOBILE_HOME_PATH, "/"];

function MobileAppLayoutContent({
  children,
  navItems = MOBILE_NAV_ITEMS,
  brandIcon: BrandIcon = Sprout,
  brandTitle = "Eco Farm",
  brandSubtitle,
  headerActions,
  moduleSwitcher,
  workspacePrefixes,
  ignoredHeaderRoutes = DEFAULT_IGNORED_HEADER_ROUTES,
  hideHeader = false,
  shouldHideHeader,
  autoSubpageBack = true,
  backFallbackHref = MOBILE_HOME_PATH,
  mainClassName,
  isBottomNavHidden,
}: MobileAppLayoutProps & { isBottomNavHidden: boolean }) {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const { currentWorkspace, feature } = useWorkspace();
  const headerCtx = useMobileHeaderContext();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);

  const normalizedLocation = normalizePath(location);

  const isHeaderIgnored =
    hideHeader ||
    Boolean(headerCtx?.config.hideAppHeader) ||
    Boolean(shouldHideHeader?.(location)) ||
    Boolean(
      ignoredHeaderRoutes?.some((route) => {
        if (route === "/" || route === "") {
          return location === "/" || location === "";
        }
        return location === route || location.startsWith(`${route}/`);
      }),
    );

  const isRootTab = useMemo(() => {
    if (normalizedLocation === "/" || normalizedLocation === MOBILE_HOME_PATH) {
      return true;
    }
    return navItems.some(
      (item) => normalizePath(item.href) === normalizedLocation,
    );
  }, [navItems, normalizedLocation]);

  const showBackButton =
    headerCtx?.config.showBack !== undefined
      ? headerCtx.config.showBack
      : autoSubpageBack && !isRootTab;

  const hasCustomTitle = Boolean(headerCtx?.config.hasCustomTitle);

  const handleBack = () => {
    const customOnBack = headerCtx?.onBackRef.current;
    if (customOnBack) {
      customOnBack();
      return;
    }
    if (headerCtx?.config.backHref) {
      setLocation(headerCtx.config.backHref);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      window.history.back();
      return;
    }
    setLocation(backFallbackHref);
  };

  const roles = (user?.roles ??
    (user?.role ? [user.role].flat() : [])) as string[];
  const isAdmin = roles.some((role) => ADMIN_ROLES.includes(role));

  const adminLabel = isAdmin ? "Admin" : null;
  const rawFacilityName =
    feature === "factory"
      ? currentWorkspace?.factoryDisplayName?.trim()
      : currentWorkspace?.farmDisplayName?.trim();

  const facilityName = rawFacilityName
    ? formatWorkspaceFeatureName(rawFacilityName, feature ?? "farm", {
        prefixes: workspacePrefixes,
      })
    : undefined;

  const ownerName =
    currentWorkspace?.ownerName ||
    currentWorkspace?.representativeName ||
    currentWorkspace?.organizationName ||
    (isAdmin ? undefined : user?.name);

  // Hiển thị tên Farm/Factory; fallback tên chủ workspace hoặc tên tài khoản (bỏ số điện thoại)
  const workspaceLabel =
    facilityName?.trim() ||
    ownerName?.trim() ||
    user?.name?.trim() ||
    "Nông trại";

  const activeHref = getActiveNavHref(navItems, location);

  return (
    <div className="min-h-dvh bg-slate-50 overflow-x-clip">
      {!isHeaderIgnored && (
        <header className="sticky top-0 z-40 flex min-h-14 items-center gap-2.5 border-b border-slate-200 bg-white/95 px-3 py-1.5 backdrop-blur">
          {showBackButton ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Quay lại"
              data-testid="mobile-header-back"
              className="flex h-11 w-11 -ml-1 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 active:scale-95 active:bg-slate-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <div className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BrandIcon className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div
              ref={headerCtx?.setTitleSlotEl}
              className={hasCustomTitle ? "min-w-0" : "hidden"}
            />
            {!hasCustomTitle && (
              <>
                <p className="truncate text-sm font-bold leading-tight text-slate-900">
                  {brandTitle}
                </p>
                {brandSubtitle ? (
                  <p className="truncate text-xs text-slate-500">
                    {brandSubtitle}
                  </p>
                ) : (
                  <>
                    {adminLabel && (
                      <p className="truncate text-xs font-medium text-primary">
                        {adminLabel}
                      </p>
                    )}
                    <p className="truncate text-xs text-slate-500">
                      {workspaceLabel}
                    </p>
                  </>
                )}
              </>
            )}
          </div>

          <div
            ref={headerCtx?.setRightSlotEl}
            className="flex shrink-0 items-center gap-1"
          />
          {!hasCustomTitle && headerActions}
          {!hasCustomTitle && moduleSwitcher && (
            <ModuleSwitcher {...moduleSwitcher} />
          )}
        </header>
      )}

      {/* Chừa chỗ cho thanh điều hướng + vùng an toàn (thanh home iOS) */}
      <main
        className={cn(
          "min-w-0",
          isBottomNavHidden
            ? "pb-[max(1rem,env(safe-area-inset-bottom))]"
            : "pb-[calc(5.5rem+env(safe-area-inset-bottom))]",
          isHeaderIgnored ? "pt-0 px-0" : "px-4 pt-3.5",
          mainClassName,
        )}
      >
        {children}
      </main>

      {!isBottomNavHidden && (
        <nav
          aria-label="Điều hướng chính"
          className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
        >
          <ul
            className="grid h-[4.5rem] items-stretch px-2"
            style={{
              gridTemplateColumns: `repeat(${Math.max(navItems.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {navItems.map((item) => {
              const isActive = item.href === activeHref;
              const Icon = item.icon;

              if (item.isPrimary) {
                return (
                  <li
                    key={item.href}
                    className="flex items-center justify-center"
                  >
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      aria-current={isActive ? "page" : undefined}
                      className="relative -top-3 flex flex-col items-center justify-center gap-1 group active:scale-90 transition-transform"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/35 ring-4 ring-white transition-all group-active:scale-95">
                        <Icon className="h-6 w-6 stroke-[2.5]" />
                      </div>
                      <span
                        className={cn(
                          "line-clamp-1 max-w-full px-0.5 text-center text-[10px] leading-tight",
                          isActive
                            ? "text-primary font-bold"
                            : "text-slate-600 font-medium",
                        )}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.href} className="flex">
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative flex w-full flex-col items-center justify-center gap-1 transition-colors active:scale-95",
                      isActive ? "text-primary" : "text-slate-500",
                    )}
                  >
                    <Icon
                      className="h-6 w-6"
                      strokeWidth={isActive ? 2.4 : 1.6}
                      fill={isActive ? "currentColor" : "none"}
                      fillOpacity={isActive ? 0.15 : 0}
                    />
                    <span
                      className={cn(
                        "line-clamp-1 max-w-full px-0.5 text-center text-[11px] leading-tight",
                        isActive ? "font-bold" : "font-medium",
                      )}
                    >
                      {item.label}
                    </span>
                    {/* Gạch chân dưới tab đang chọn */}
                    <span
                      className={cn(
                        "absolute bottom-1.5 h-[3px] rounded-full bg-primary transition-all duration-300",
                        isActive ? "w-8 opacity-100" : "w-0 opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
