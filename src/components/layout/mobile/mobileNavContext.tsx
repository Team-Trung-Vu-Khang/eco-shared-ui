import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  MOBILE_NAV_ITEMS,
  getBottomNavExcludedPaths,
  type MobileNavItem,
} from "./mobileNav";

export interface MobileNavContextValue {
  navItems: MobileNavItem[];
  extraExcludedPaths: string[];
  isBottomNavHidden: boolean;
}

export const MobileNavContext = createContext<MobileNavContextValue>({
  navItems: MOBILE_NAV_ITEMS,
  extraExcludedPaths: [],
  isBottomNavHidden: false,
});

export interface MobileNavProviderProps {
  children: ReactNode;
  navItems?: MobileNavItem[];
  extraExcludedPaths?: string[];
  isBottomNavHidden?: boolean;
}

export function MobileNavProvider({
  children,
  navItems = MOBILE_NAV_ITEMS,
  extraExcludedPaths = [],
  isBottomNavHidden = false,
}: MobileNavProviderProps) {
  const value = useMemo(
    () => ({ navItems, extraExcludedPaths, isBottomNavHidden }),
    [navItems, extraExcludedPaths, isBottomNavHidden],
  );

  return (
    <MobileNavContext.Provider value={value}>
      {children}
    </MobileNavContext.Provider>
  );
}

/**
 * Lấy danh sách MobileNavItem đang được sử dụng trong MobileAppLayout.
 * Tự động fallback về MOBILE_NAV_ITEMS nếu gọi ngoài Provider.
 */
export function useMobileNavItems(): MobileNavItem[] {
  const context = useContext(MobileNavContext);
  return context?.navItems ?? MOBILE_NAV_ITEMS;
}

/**
 * Lấy danh sách extraExcludedPaths từ MobileNavContext.
 */
export function useMobileNavExtraExcludedPaths(): string[] {
  const context = useContext(MobileNavContext);
  return context?.extraExcludedPaths ?? [];
}

/**
 * Cho biết Bottom Navigation trên MobileAppLayout có đang hiển thị hay đang bị ẩn.
 * Các thành phần sticky bottom (StepperForm, StickyFooter, MobileFab) dùng hook này
 * để căn lề đáy chính xác.
 */
export function useMobileBottomNavVisible(): boolean {
  const context = useContext(MobileNavContext);
  return !(context?.isBottomNavHidden ?? false);
}

/**
 * Hook trả về danh sách các đường dẫn cần loại trừ từ thanh điều hướng mobile hiện tại.
 * Hỗ trợ nhận overrideNavItems hoặc overrideExtraPaths nếu muốn truyền thủ công.
 */
export function useBottomNavExcludedPaths(
  overrideNavItems?: MobileNavItem[],
  overrideExtraPaths?: string[],
): string[] {
  const context = useContext(MobileNavContext);
  const effectiveNavItems =
    overrideNavItems ?? context?.navItems ?? MOBILE_NAV_ITEMS;
  const effectiveExtraPaths =
    overrideExtraPaths ?? context?.extraExcludedPaths ?? [];

  return useMemo(() => {
    return getBottomNavExcludedPaths(effectiveNavItems, effectiveExtraPaths);
  }, [effectiveNavItems, effectiveExtraPaths]);
}

// ─── Mobile Header Override Context (cho trang con / PageWrapper) ──────────

export interface MobileHeaderConfig {
  /** Có đang tùy biến tiêu đề ở header không (khi dùng Portal titleSlotEl) */
  hasCustomTitle?: boolean;
  /** Bật/tắt nút quay lại trên MobileAppLayout header */
  showBack?: boolean;
  /** Đường dẫn quay lại cụ thể (nếu không truyền sẽ dùng history.back) */
  backHref?: string;
  /** Callback quay lại tuỳ chỉnh */
  onBack?: () => void;
  /** Ẩn app header khi trang tự vẽ header riêng (vd: trang hero tràn viền) */
  hideAppHeader?: boolean;
}

interface MobileHeaderContextValue {
  config: MobileHeaderConfig;
  setConfig: (next: MobileHeaderConfig) => void;
  onBackRef: React.MutableRefObject<(() => void) | undefined>;
  titleSlotEl: HTMLDivElement | null;
  setTitleSlotEl: (el: HTMLDivElement | null) => void;
  rightSlotEl: HTMLDivElement | null;
  setRightSlotEl: (el: HTMLDivElement | null) => void;
}

const MobileHeaderContext = createContext<MobileHeaderContextValue | null>(
  null,
);

export function MobileHeaderProvider({ children }: { children: ReactNode }) {
  const [config, setConfigState] = useState<MobileHeaderConfig>({});
  const onBackRef = useRef<(() => void) | undefined>(undefined);
  const [titleSlotEl, setTitleSlotEl] = useState<HTMLDivElement | null>(null);
  const [rightSlotEl, setRightSlotEl] = useState<HTMLDivElement | null>(null);

  const setConfig = useCallback((next: MobileHeaderConfig) => {
    onBackRef.current = next.onBack;
    setConfigState((prev) => {
      if (
        prev.hasCustomTitle === next.hasCustomTitle &&
        prev.showBack === next.showBack &&
        prev.backHref === next.backHref &&
        prev.hideAppHeader === next.hideAppHeader
      ) {
        return prev;
      }
      return {
        hasCustomTitle: next.hasCustomTitle,
        showBack: next.showBack,
        backHref: next.backHref,
        hideAppHeader: next.hideAppHeader,
      };
    });
  }, []);

  const value = useMemo<MobileHeaderContextValue>(
    () => ({
      config,
      setConfig,
      onBackRef,
      titleSlotEl,
      setTitleSlotEl,
      rightSlotEl,
      setRightSlotEl,
    }),
    [config, setConfig, titleSlotEl, rightSlotEl],
  );

  return (
    <MobileHeaderContext.Provider value={value}>
      {children}
    </MobileHeaderContext.Provider>
  );
}

/**
 * Truy cập context điều phối header của MobileAppLayout (dùng cho PageWrapper hoặc trang tuỳ biến).
 */
export function useMobileHeaderContext() {
  return useContext(MobileHeaderContext);
}

/**
 * Hook khai báo cấu hình header cho trang hiện tại; tự động dọn dẹp khi unmount.
 */
export function useConfigureMobileHeader(config: MobileHeaderConfig | null) {
  const ctx = useContext(MobileHeaderContext);
  const setConfig = ctx?.setConfig;

  const hasConfig = config !== null;
  const hasCustomTitle = config?.hasCustomTitle;
  const showBack = config?.showBack;
  const backHref = config?.backHref;
  const hideAppHeader = config?.hideAppHeader;
  const onBack = config?.onBack;

  useEffect(() => {
    if (!setConfig) return;
    if (!hasConfig) {
      setConfig({});
      return;
    }
    setConfig({
      hasCustomTitle,
      showBack,
      backHref,
      hideAppHeader,
      onBack,
    });
  }, [
    hasConfig,
    hasCustomTitle,
    showBack,
    backHref,
    hideAppHeader,
    onBack,
    setConfig,
  ]);

  useEffect(() => {
    return () => {
      setConfig?.({});
    };
  }, [setConfig]);
}
