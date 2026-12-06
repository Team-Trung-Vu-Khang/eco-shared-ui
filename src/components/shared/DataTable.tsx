import type {
  Column,
  DataTableProps,
  TableFilterDef,
  TableFilterOption,
  ColumnFilterOption,
  MobileCardHelpers,
  RowAction,
} from "./table/types";
import {
  useTableController,
  type TableControllerReturn,
} from "./table/useTableController";
import { TableToolbar } from "./table/TableToolbar";
import { DesktopTableView } from "./table/DesktopTableView";
import { MobileCardListView } from "./table/MobileCardListView";
import { TablePagination } from "./table/TablePagination";

export type {
  Column,
  DataTableProps,
  TableFilterDef,
  TableFilterOption,
  ColumnFilterOption,
  MobileCardHelpers,
  RowAction,
  TableControllerReturn,
};
export { useTableController };

export function DataTable<T extends { id: string | number }>(
  props: DataTableProps<T>,
) {
  const controller = useTableController(props);

  // Mặc định bật Mobile Card trên màn hình nhỏ trừ khi trang chủ động tắt (enableMobileCard={false})
  const shouldRenderMobileCard = Boolean(
    (props.enableMobileCard !== false || props.renderMobileCard) &&
      controller.isMobile,
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <TableToolbar
        controller={controller}
        isMobileCardMode={shouldRenderMobileCard}
      />
      {shouldRenderMobileCard ? (
        <MobileCardListView controller={controller} />
      ) : (
        <DesktopTableView controller={controller} />
      )}
      <TablePagination
        controller={controller}
        isMobileCardMode={shouldRenderMobileCard}
      />
    </div>
  );
}
