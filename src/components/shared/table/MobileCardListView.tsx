import React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Loader2,
  Eye,
  Pencil,
  Trash2,
  Copy,
  Workflow,
  MoreVertical,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TableControllerReturn } from "./useTableController";
import type { Column } from "./types";

interface MobileCardListViewProps<T extends { id: string | number }> {
  controller: TableControllerReturn<T>;
}

const SECONDARY_SKIP_AUTO_KEYS = new Set(["id", "stt", "image", "avatar"]);

export function MobileCardListView<T extends { id: string | number }>({
  controller,
}: MobileCardListViewProps<T>) {
  const {
    columns,
    loading,
    selectable,
    visibleColumns,
    selectedRows,
    currentPaginatedData,
    toggleSelect,
    clearFilters,
    renderCellValue,
    runAfterMenuClose,
    onView,
    onEdit,
    onDuplicate,
    onDelete,
    onWorkflow,
    onRowClick,
    hasRowActions,
    actionsFor,
    renderMobileCard,
  } = controller;

  if (loading) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 shadow-xs">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">
          Đang tải dữ liệu...
        </span>
      </div>
    );
  }

  if (currentPaginatedData.length === 0) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center shadow-xs">
        <Search className="mb-2 h-10 w-10 text-muted-foreground opacity-20" />
        <p className="text-sm font-semibold text-foreground">
          Không tìm thấy dữ liệu phù hợp
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="mt-3 h-9 rounded-xl text-xs font-semibold"
        >
          Xóa tất cả bộ lọc
        </Button>
      </div>
    );
  }

  // Phân loại cột cho Card mặc định
  const visibleColList = columns.filter((c) => visibleColumns.has(c.key));
  const hasExplicitPriority = visibleColList.some(
    (c) => c.mobilePriority !== undefined,
  );

  const primaryCol =
    visibleColList.find((c) => c.mobilePriority === "primary") ||
    visibleColList.find(
      (c) =>
        !["id", "stt", "code", "image", "avatar", "status"].includes(c.key) &&
        c.mobilePriority !== "hidden",
    ) ||
    visibleColList[0];

  const badgeCol =
    visibleColList.find((c) => c.mobilePriority === "badge") ||
    visibleColList.find(
      (c) => c.key === "status" && c.mobilePriority !== "hidden",
    );

  const rawSecondaryCols = visibleColList
    .filter(
      (c) =>
        c.key !== primaryCol?.key &&
        c.key !== badgeCol?.key &&
        c.mobilePriority !== "hidden" &&
        (hasExplicitPriority || !SECONDARY_SKIP_AUTO_KEYS.has(c.key)),
    )
    .sort((a, b) => (a.mobileOrder ?? 999) - (b.mobileOrder ?? 999));

  // Nếu trang chưa cấu hình mobilePriority, giới hạn 4 trường phụ để card luôn thoáng
  const secondaryCols = hasExplicitPriority
    ? rawSecondaryCols
    : rawSecondaryCols.slice(0, 4);

  return (
    <div className="space-y-2.5">
      {currentPaginatedData.map((row) => {
        const isSelected = selectedRows.has(row.id);

        // 1. Nếu có renderMobileCard tùy biến từ trang
        if (renderMobileCard) {
          return (
            <React.Fragment key={row.id}>
              {renderMobileCard(row, {
                selected: isSelected,
                toggleSelect: () => toggleSelect(row.id),
                onView: onView ? () => onView(row) : undefined,
                onEdit: onEdit ? () => onEdit(row) : undefined,
                onDuplicate: onDuplicate ? () => onDuplicate(row) : undefined,
                onDelete: onDelete ? () => onDelete(row) : undefined,
                onWorkflow: onWorkflow ? () => onWorkflow(row) : undefined,
                actions: actionsFor(row).map((a) => ({
                  key: a.key,
                  label: a.label,
                  icon: a.icon,
                  destructive: a.destructive,
                  disabled: Boolean(a.disabled?.(row)),
                  run: () => a.onClick(row),
                })),
              })}
            </React.Fragment>
          );
        }

        // 2. Mặc định: Render Card gọn với lưới 2 cột micro-label và menu ⋮
        const rowRecord = row as Record<string, unknown>;
        const primaryVal = primaryCol
          ? primaryCol.mobileRender
            ? primaryCol.mobileRender(rowRecord[primaryCol.key], row)
            : primaryCol.render
              ? primaryCol.render(rowRecord[primaryCol.key], row)
              : renderCellValue(rowRecord[primaryCol.key])
          : null;

        const badgeVal = badgeCol
          ? badgeCol.mobileRender
            ? badgeCol.mobileRender(rowRecord[badgeCol.key], row)
            : badgeCol.render
              ? badgeCol.render(rowRecord[badgeCol.key], row)
              : renderCellValue(rowRecord[badgeCol.key])
          : null;

        const extraActions = actionsFor(row);
        const cardClickHandler = onRowClick ?? onView;
        const hasMenuActions =
          hasRowActions &&
          (Boolean(onEdit || onWorkflow || onDuplicate || onDelete) ||
            extraActions.length > 0);

        const nonEmptySecondary = secondaryCols
          .map((col: Column<T>) => {
            const val = col.mobileRender
              ? col.mobileRender(rowRecord[col.key], row)
              : col.render
                ? col.render(rowRecord[col.key], row)
                : renderCellValue(rowRecord[col.key]);
            return { col, val };
          })
          .filter(
            ({ val }) => val !== null && val !== undefined && val !== "",
          );

        return (
          <div
            key={row.id}
            className={cn(
              "rounded-2xl border border-border bg-card p-3.5 shadow-2xs transition-all space-y-2.5 min-w-0 max-w-full overflow-hidden",
              isSelected && "bg-primary/5 ring-2 ring-primary/40",
              cardClickHandler && "cursor-pointer active:scale-[0.99]",
            )}
            onClick={(e) => {
              if (!cardClickHandler) return;
              const target = e.target as HTMLElement | null;
              if (
                target?.closest(
                  "button, a, input, [role='checkbox'], [role='menuitem'], [data-testid^='actions-']",
                )
              ) {
                return;
              }
              cardClickHandler(row);
            }}
            data-testid={`card-${row.id}`}
          >
            {/* Header của Card: Checkbox + Tiêu đề chính + Badge + Menu ⋮ */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                {selectable && (
                  <div className="pt-0.5">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelect(row.id)}
                      data-testid={`select-card-${row.id}`}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold leading-snug text-foreground break-words">
                    {primaryVal}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 max-w-[55%]">
                {badgeVal && (
                  <div className="min-w-0 max-w-full overflow-hidden [&_*]:max-w-full [&_*]:truncate">
                    {badgeVal}
                  </div>
                )}

                {hasMenuActions ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 -mr-1.5 rounded-xl text-muted-foreground hover:text-foreground"
                        data-testid={`actions-${row.id}`}
                        aria-label="Tùy chọn"
                      >
                        <MoreVertical className="h-4.5 w-4.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-48 rounded-xl p-1.5"
                    >
                      {onView && (
                        <DropdownMenuItem
                          onClick={() => runAfterMenuClose(() => onView(row))}
                          className="min-h-10 rounded-lg text-sm font-medium"
                        >
                          <Eye className="mr-2.5 h-4 w-4 text-emerald-600" />
                          Xem chi tiết
                        </DropdownMenuItem>
                      )}
                      {onEdit && (
                        <DropdownMenuItem
                          onClick={() => runAfterMenuClose(() => onEdit(row))}
                          className="min-h-10 rounded-lg text-sm font-medium"
                        >
                          <Pencil className="mr-2.5 h-4 w-4 text-blue-600" />
                          Chỉnh sửa
                        </DropdownMenuItem>
                      )}
                      {onWorkflow && (
                        <DropdownMenuItem
                          onClick={() =>
                            runAfterMenuClose(() => onWorkflow(row))
                          }
                          className="min-h-10 rounded-lg text-sm font-medium"
                        >
                          <Workflow className="mr-2.5 h-4 w-4 text-purple-600" />
                          Quy trình
                        </DropdownMenuItem>
                      )}
                      {onDuplicate && (
                        <DropdownMenuItem
                          onClick={() =>
                            runAfterMenuClose(() => onDuplicate(row))
                          }
                          className="min-h-10 rounded-lg text-sm font-medium"
                        >
                          <Copy className="mr-2.5 h-4 w-4 text-slate-600" />
                          Nhân bản
                        </DropdownMenuItem>
                      )}
                      {extraActions.map((a) => {
                        const Icon = a.icon;
                        return (
                          <DropdownMenuItem
                            key={a.key}
                            disabled={a.disabled?.(row)}
                            onClick={() =>
                              runAfterMenuClose(() => a.onClick(row))
                            }
                            className={cn(
                              "min-h-10 rounded-lg text-sm font-medium",
                              a.destructive &&
                                "text-destructive focus:text-destructive",
                            )}
                          >
                            {Icon && <Icon className="mr-2.5 h-4 w-4" />}
                            {a.label}
                          </DropdownMenuItem>
                        );
                      })}
                      {onDelete && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() =>
                              runAfterMenuClose(() => onDelete(row))
                            }
                            className="min-h-10 rounded-lg text-sm font-medium text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2.5 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  cardClickHandler && (
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                  )
                )}
              </div>
            </div>

            {/* Body của Card: Lưới 2 cột micro-label gọn gàng */}
            {nonEmptySecondary.length > 0 && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/50 pt-2.5">
                {nonEmptySecondary.map(({ col, val }) => (
                  <div
                    key={col.key}
                    className={cn(
                      "min-w-0",
                      col.mobileColSpan === 2 && "col-span-2",
                    )}
                  >
                    <p className="truncate text-[11px] font-medium leading-tight text-muted-foreground">
                      {col.mobileLabel || col.label}
                    </p>
                    <div className="mt-0.5 min-w-0 max-w-full overflow-hidden break-words text-xs font-semibold leading-snug text-foreground [&_*]:max-w-full! [&_.whitespace-nowrap]:whitespace-normal! [&_.whitespace-nowrap]:break-words! [&_.whitespace-nowrap]:text-left! [&_.whitespace-nowrap]:h-auto! [&_.whitespace-nowrap]:leading-snug! [&_.whitespace-nowrap]:py-0.5!">
                      {val}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
