import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AutoCompleteSelect } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Search, Filter, Settings2, Download, X } from "lucide-react";
import type { TableControllerReturn } from "./useTableController";

interface TableToolbarProps<T extends { id: string | number }> {
  controller: TableControllerReturn<T>;
  isMobileCardMode?: boolean;
}

export function TableToolbar<T extends { id: string | number }>({
  controller,
  isMobileCardMode = false,
}: TableToolbarProps<T>) {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const {
    searchable,
    searchPlaceholder,
    search,
    handleSearchChange,
    filterable,
    filters,
    onFilterClick,
    filterCount,
    activeFilters,
    handleFilterChange,
    clearFilters,
    columnToggleable,
    downloadable,
    onDownload,
    downloading,
    columns,
    visibleColumns,
    setVisibleColumns,
    isMobile,
  } = controller;

  const customFilter = filterable && !!onFilterClick;
  const showFilter = filterable && !onFilterClick && filters.length > 0;
  const showColumnToggle = columnToggleable && !isMobileCardMode;
  const hasLeftControls = searchable || customFilter || showFilter;
  const showToolbar = hasLeftControls || showColumnToggle || downloadable;

  const activeFilterCount = Object.values(activeFilters).filter(
    (v) => v && v !== "all",
  ).length;

  if (!showToolbar && activeFilterCount === 0) {
    return null;
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {showToolbar && (
        <div
          className={cn(
            "flex items-center gap-2 sm:gap-4",
            hasLeftControls ? "justify-between" : "justify-end",
          )}
        >
          {hasLeftControls && (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {searchable && (
                <div className="relative min-w-0 flex-1 sm:max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    enterKeyHint="search"
                    placeholder={searchPlaceholder}
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="h-10.5 sm:h-10 rounded-xl sm:rounded-md border-muted-foreground/20 pl-10 focus:ring-primary/20"
                    data-testid="table-search"
                  />
                </div>
              )}

              {customFilter && (
                <Button
                  variant="outline"
                  className="h-10.5 sm:h-10 shrink-0 gap-1.5 sm:gap-2 rounded-xl sm:rounded-md border-muted-foreground/20 px-2.5 sm:px-3"
                  onClick={onFilterClick}
                >
                  <Filter className="h-4 w-4" />
                  <span>Bộ lọc</span>
                  {filterCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-0.5 h-5 bg-primary/10 px-1.5 text-primary"
                    >
                      {filterCount}
                    </Badge>
                  )}
                </Button>
              )}

              {showFilter &&
                (isMobile ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10.5 shrink-0 gap-1.5 rounded-xl border-muted-foreground/20 px-2.5"
                      onClick={() => setMobileFilterOpen(true)}
                    >
                      <Filter className="h-4 w-4" />
                      <span>Lọc</span>
                      {activeFilterCount > 0 && (
                        <Badge
                          variant="secondary"
                          className="ml-0.5 h-5 bg-primary/10 px-1.5 text-primary"
                        >
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>

                  <Dialog
                    open={mobileFilterOpen}
                    onOpenChange={setMobileFilterOpen}
                  >
                    <DialogContent className="max-h-[85dvh]">
                      <DialogHeader className="pr-6 text-left">
                        <DialogTitle className="text-base font-bold">
                          Bộ lọc dữ liệu
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                          Chọn điều kiện để thu hẹp danh sách hiển thị
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-2">
                        {filters.map((filter) => {
                          const currentVal = activeFilters[filter.key] || "all";
                          const allOptions = [
                            { label: "Tất cả", value: "all" },
                            ...filter.options,
                          ];

                          return (
                            <div key={filter.key} className="space-y-2">
                              <p className="text-xs font-semibold text-foreground">
                                {filter.label}
                              </p>
                              {filter.options.length <= 6 ? (
                                <div className="flex flex-wrap gap-2">
                                  {allOptions.map((opt) => {
                                    const isSelected = currentVal === opt.value;
                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                          handleFilterChange(
                                            filter.key,
                                            isSelected && opt.value !== "all"
                                              ? "all"
                                              : opt.value,
                                          )
                                        }
                                        className={cn(
                                          "inline-flex min-h-9 items-center rounded-xl border px-3 py-1.5 text-xs transition-all active:scale-95",
                                          isSelected
                                            ? "border-primary bg-primary/10 font-semibold text-primary shadow-2xs"
                                            : "border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50",
                                        )}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <AutoCompleteSelect
                                  options={allOptions}
                                  value={currentVal}
                                  onChange={(val) =>
                                    handleFilterChange(filter.key, val)
                                  }
                                  placeholder="Tất cả"
                                  searchPlaceholder="Tìm kiếm..."
                                  clearable={false}
                                  autocomplete={filter.options.length > 10}
                                  className="h-11 min-h-11 w-full rounded-xl px-3 text-sm"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <DialogFooter className="sticky -bottom-4 z-10 -mx-4 flex-row gap-2 border-t bg-background px-4 pt-3 pb-1">
                        <Button
                          type="button"
                          variant="outline"
                          className="h-11 flex-1 rounded-xl"
                          onClick={() => {
                            clearFilters();
                            setMobileFilterOpen(false);
                          }}
                        >
                          Xóa lọc
                        </Button>
                        <Button
                          type="button"
                          className="h-11 flex-1 rounded-xl"
                          onClick={() => setMobileFilterOpen(false)}
                        >
                          Áp dụng
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-10 gap-2 border-muted-foreground/20"
                    >
                      <Filter className="h-4 w-4" />
                      <span>Bộ lọc</span>
                      {activeFilterCount > 0 && (
                        <Badge
                          variant="secondary"
                          className="ml-1 h-5 bg-primary/10 px-1.5 text-primary"
                        >
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56 p-2">
                    <DropdownMenuLabel>Lọc theo</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {filters.map((filter) => (
                      <div key={filter.key} className="space-y-1.5 px-2 py-1.5">
                        <p className="text-xs font-medium text-muted-foreground">
                          {filter.label}
                        </p>
                        <AutoCompleteSelect
                          options={[
                            { label: "Tất cả", value: "all" },
                            ...filter.options,
                          ]}
                          value={activeFilters[filter.key] || "all"}
                          onChange={(val) =>
                            handleFilterChange(filter.key, val)
                          }
                          placeholder="Tất cả"
                          searchPlaceholder="Tìm kiếm..."
                          clearable={false}
                          autocomplete={filter.options.length > 10}
                          className="h-8 min-h-8 w-full max-w-[250px] px-2 text-xs"
                        />
                      </div>
                    ))}
                    <DropdownMenuSeparator />
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={clearFilters}
                    >
                      <X className="mr-2 h-3 w-3" />
                      Xóa bộ lọc
                    </Button>
                  </DropdownMenuContent>
                  </DropdownMenu>
                ))}
            </div>
          )}

          {(showColumnToggle || downloadable) && (
            <div className="flex shrink-0 items-center justify-end gap-2">
              {showColumnToggle && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10 border-muted-foreground/20"
                    >
                      <Settings2 className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Hiển thị cột</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {columns.map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.key}
                        checked={visibleColumns.has(column.key)}
                        onCheckedChange={(checked) => {
                          const next = new Set(visibleColumns);
                          if (checked) next.add(column.key);
                          else next.delete(column.key);
                          setVisibleColumns(next);
                        }}
                      >
                        {column.label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {downloadable && (
                <Button
                  variant="outline"
                  size={hasLeftControls ? "icon" : "default"}
                  disabled={downloading}
                  onClick={onDownload}
                  aria-label="Tải xuống"
                  className={cn(
                    "shrink-0 rounded-xl sm:rounded-md border-muted-foreground/20",
                    hasLeftControls
                      ? "h-10.5 w-10.5 sm:h-10 sm:w-10"
                      : "h-10.5 gap-2 px-3.5 sm:h-10",
                  )}
                >
                  <Download className="h-4 w-4" />
                  {!hasLeftControls && <span>Tải xuống</span>}
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {!customFilter && activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Đang lọc:
          </span>
          {Object.entries(activeFilters).map(([key, value]) => {
            if (!value || value === "all") return null;
            const filterDef = filters.find((f) => f.key === key);
            const label =
              filterDef?.options.find((o) => o.value === value)?.label || value;
            return (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 bg-muted pr-1"
              >
                {filterDef?.label}: {label}
                <button
                  type="button"
                  onClick={() => handleFilterChange(key, "all")}
                  className="hover:text-destructive"
                  aria-label={`Xóa lọc ${filterDef?.label ?? key}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
