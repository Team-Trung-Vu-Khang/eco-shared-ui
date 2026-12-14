"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const Dialog = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

const DialogContentContainerContext = React.createContext<HTMLElement | null>(
  null,
);

export function useDialogContentContainer() {
  return React.useContext(DialogContentContainerContext);
}

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const MOBILE_SHEET_OVERRIDE_CLASSES = cn(
  "inset-x-0! bottom-[var(--keyboard-height,0px)]! top-auto! left-0! right-0! w-full! max-w-none! max-h-[min(90dvh,calc(100dvh-var(--keyboard-height,0px)-16px))]!",
  "translate-x-0! translate-y-0! rounded-t-2xl! rounded-b-none!",
  "data-[state=open]:animate-in data-[state=closed]:animate-out",
  "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
  "data-[state=open]:slide-in-from-bottom! data-[state=closed]:slide-out-to-bottom!",
  "data-[state=open]:slide-in-from-left-0! data-[state=closed]:slide-out-to-left-0!",
  "data-[state=open]:slide-in-from-top-0! data-[state=closed]:slide-out-to-top-0!",
  "data-[state=open]:zoom-in-100! data-[state=closed]:zoom-out-100!",
);

const MOBILE_FULLSCREEN_OVERRIDE_CLASSES = cn(
  "inset-0! left-0! top-0! right-0! bottom-0! h-dvh! w-screen! max-w-none! max-h-none!",
  "translate-x-0! translate-y-0! rounded-none!",
  "data-[state=open]:slide-in-from-bottom! data-[state=closed]:slide-out-to-bottom!",
  "data-[state=open]:slide-in-from-left-0! data-[state=closed]:slide-out-to-left-0!",
  "data-[state=open]:slide-in-from-top-0! data-[state=closed]:slide-out-to-top-0!",
  "data-[state=open]:zoom-in-100! data-[state=closed]:zoom-out-100!",
);

export interface DialogContentProps extends React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> {
  /** Kiểu hiển thị trên màn mobile (< 768px): mặc định "sheet" (Bottom Sheet) */
  mobileVariant?: "sheet" | "dialog" | "fullscreen";
  /** Ẩn thanh kéo ở đầu Bottom Sheet */
  hideMobileHandle?: boolean;
}

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(
  (
    {
      className,
      children,
      mobileVariant = "sheet",
      hideMobileHandle = false,
      ...props
    },
    ref,
  ) => {
    const isMobile = useIsMobile();
    const isSheet = isMobile && mobileVariant === "sheet";
    const isFullscreen = isMobile && mobileVariant === "fullscreen";
    const [container, setContainer] = React.useState<HTMLElement | null>(null);

    const composedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        setContainer(node);

        if (typeof ref === "function") {
          ref(node);
          return;
        }

        if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    return (
      <DialogPortal>
        <DialogOverlay />
        <DialogContentContainerContext.Provider value={container}>
          <DialogPrimitive.Content
            ref={composedRef}
            data-sheet-side={isSheet ? "bottom" : undefined}
            className={cn(
              isSheet
                ? "fixed z-50 grid w-full gap-4 border bg-background p-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] max-h-[90dvh] overflow-y-auto overscroll-contain shadow-lg duration-200"
                : "fixed left-[50%] top-[50%] z-50 grid w-[calc(100%-2rem)] max-w-lg max-h-[85dvh] overflow-y-auto overscroll-contain translate-x-[-50%] translate-y-[-50%] gap-4 rounded-2xl border bg-background p-5 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:w-full sm:rounded-lg sm:p-6",
              className,
              isSheet && MOBILE_SHEET_OVERRIDE_CLASSES,
              isFullscreen && MOBILE_FULLSCREEN_OVERRIDE_CLASSES,
            )}
            {...props}
          >
            {isSheet && !hideMobileHandle && (
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-2 z-20 h-1.5 w-12 -translate-x-1/2 rounded-full bg-slate-300/80"
              />
            )}
            {children}
            <DialogPrimitive.Close className="absolute right-4 top-4 z-20 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogContentContainerContext.Provider>
      </DialogPortal>
    );
  },
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 pr-6 text-left sm:pr-0",
      className,
    )}
    {...props}
  />
);
DialogHeader.displayName = "DialogHeader";

const DialogFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2",
      className,
    )}
    {...props}
  />
);
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-snug tracking-tight",
      className,
    )}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
