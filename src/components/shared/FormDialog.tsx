import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  onSubmit: () => void;
  submitLabel?: string;
  loading?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  maxWidth?: string;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitLabel = "Lưu",
  loading = false,
  size = "md",
  maxWidth,
}: FormDialogProps) {
  const isMobile = useIsMobile();

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  const contentAriaProps = description
    ? {}
    : { "aria-describedby": undefined };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(!isMobile && (maxWidth || sizeClasses[size]))}
        data-testid="form-dialog"
        {...contentAriaProps}
      >
        <DialogHeader className={cn(isMobile && "pr-6 text-left")}>
          <DialogTitle className="font-display">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="py-3 sm:py-4">{children}</div>
        <DialogFooter
          className={cn(
            isMobile &&
              "sticky -bottom-4 z-10 -mx-4 flex-col-reverse gap-2 border-t bg-background px-4 pt-3 pb-1 *:w-full *:min-h-11",
          )}
        >
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            data-testid="cancel-btn"
          >
            Hủy
          </Button>
          <Button
            onClick={onSubmit}
            disabled={loading}
            data-testid="submit-btn"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
