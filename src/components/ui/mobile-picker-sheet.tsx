import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface MobilePickerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onClear?: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

/** Bottom sheet dùng chung cho các bộ chọn (Select / AutoComplete / MultiSelect) trên mobile. */
export function MobilePickerSheet({
  open,
  onOpenChange,
  title,
  onClear,
  footer,
  children,
}: MobilePickerSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="flex max-h-[80dvh]! flex-col gap-0 overflow-hidden p-0 pt-6"
      >
        <DialogHeader className="flex-row items-center justify-between gap-2 space-y-0 border-b px-4 pb-3 pr-10 text-left">
          <DialogTitle className="min-w-0 flex-1 truncate py-0.5 text-sm font-semibold leading-snug">
            {title}
          </DialogTitle>
          {onClear && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="h-7 shrink-0 px-2 text-xs text-muted-foreground hover:text-destructive"
            >
              Xóa chọn
            </Button>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-1">{children}</div>

        {footer && (
          <div className="border-t bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
