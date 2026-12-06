import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  onConfirm: () => void;
  loading?: boolean;
  isPending?: boolean;
}

export function DeleteDialog({
  open,
  onOpenChange,
  title = "Xác nhận xóa",
  description = "Bạn có chắc chắn muốn xóa mục này? Hành động này không thể hoàn tác.",
  onConfirm,
  loading = false,
  isPending,
}: DeleteDialogProps) {
  const isMobile = useIsMobile();
  const isLoading = isPending !== undefined ? isPending : loading;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        mobileVariant="dialog"
        className="max-w-md"
        data-testid="delete-dialog"
      >
        <AlertDialogHeader className={cn(isMobile && "text-left")}>
          <AlertDialogTitle className="font-display">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter
          className={cn(
            isMobile &&
              "mt-2 grid grid-cols-2 gap-2.5 *:mt-0 *:h-10 *:w-full",
          )}
        >
          <AlertDialogCancel disabled={isLoading} data-testid="delete-cancel">
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            loading={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-testid="delete-confirm"
          >
            Xóa
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
