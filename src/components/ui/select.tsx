import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp, ChevronsUpDown, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDialogContentContainer } from "@/components/ui/dialog";
import { MobilePickerSheet } from "@/components/ui/mobile-picker-sheet";
import { useIsMobile } from "@/hooks/use-mobile";

const SelectMobileTitleContext = React.createContext<{
  title: string;
  setTitle: (title: string) => void;
}>({
  title: "",
  setTitle: () => {},
});

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  const [title, setTitle] = React.useState("");
  const ctxValue = React.useMemo(() => ({ title, setTitle }), [title]);

  return (
    <SelectMobileTitleContext.Provider value={ctxValue}>
      <SelectPrimitive.Root {...props} />
    </SelectMobileTitleContext.Provider>
  );
}

const SelectGroup = SelectPrimitive.Group;

const SelectValue = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Value>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>(({ placeholder, ...props }, ref) => {
  const { setTitle } = React.useContext(SelectMobileTitleContext);
  React.useEffect(() => {
    if (typeof placeholder === "string" && placeholder.trim()) {
      setTitle(placeholder.trim());
    }
  }, [placeholder, setTitle]);

  return (
    <SelectPrimitive.Value ref={ref} placeholder={placeholder} {...props} />
  );
});
SelectValue.displayName = SelectPrimitive.Value.displayName;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background data-[placeholder]:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      className,
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <ChevronUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      "flex cursor-default items-center justify-center py-1",
      className,
    )}
    {...props}
  >
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName =
  SelectPrimitive.ScrollDownButton.displayName;

export interface SelectContentProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Content
> {
  /** Giao diện trên mobile (< 768px): mặc định "sheet" (Bottom Sheet), dùng "popover" cho menu siêu gọn (vd: phân trang) */
  mobileVariant?: "sheet" | "popover";
}

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  SelectContentProps
>(
  (
    {
      className,
      children,
      position = "popper",
      mobileVariant = "sheet",
      ...props
    },
    ref,
  ) => {
    const container = useDialogContentContainer();
    const isMobile = useIsMobile();
    const { title } = React.useContext(SelectMobileTitleContext);
    const isSheet = isMobile && mobileVariant === "sheet";
    const resolvedPosition = isSheet ? "popper" : position;

    return (
      <SelectPrimitive.Portal
        container={isSheet ? undefined : (container ?? undefined)}
      >
        <SelectPrimitive.Content
          ref={ref}
          data-mobile-select-sheet={isSheet ? "" : undefined}
          className={cn(
            isSheet
              ? "relative z-10 flex max-h-[75dvh] w-full max-w-none flex-col overflow-hidden rounded-t-2xl border-t bg-background p-0 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-foreground shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom [&_[role=option]]:min-h-11 [&_[role=option]]:rounded-lg [&_[role=option]]:px-3 [&_[role=option]]:py-2.5"
              : "relative z-50 max-h-[--radix-select-content-available-height] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-[--radix-select-content-transform-origin]",
            !isSheet &&
              resolvedPosition === "popper" &&
              "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
            className,
          )}
          position={resolvedPosition}
          {...props}
        >
          {isSheet && (
            <>
              <div
                aria-hidden="true"
                className="mx-auto mb-2 h-1.5 w-12 shrink-0 rounded-full bg-slate-300/80"
              />
              {title && (
                <div className="border-b px-4 pb-2.5 pt-0.5 text-sm font-semibold leading-snug text-foreground">
                  {title}
                </div>
              )}
            </>
          )}
          {!isSheet && <SelectScrollUpButton />}
          <SelectPrimitive.Viewport
            className={cn(
              isSheet ? "p-2" : "p-1",
              isSheet
                ? "h-auto max-h-[calc(75dvh-5rem)] w-full overflow-y-auto"
                : resolvedPosition === "popper" &&
                    "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]",
            )}
          >
            {children}
          </SelectPrimitive.Viewport>
          {!isSheet && <SelectScrollDownButton />}
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    );
  },
);
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn("px-2 py-1.5 text-sm font-semibold", className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};

export type AutoCompleteOption = {
  label: string;
  value: string;
  keywords?: string[];
};

interface AutoCompleteSelectProps {
  options: AutoCompleteOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  clearable?: boolean;
  autocomplete?: boolean;
  className?: string;
}

export function AutoCompleteSelect({
  options,
  value,
  onChange,
  placeholder = "Chọn...",
  searchPlaceholder = "Tìm kiếm...",
  emptyText = "Chưa có thông tin",
  disabled,
  clearable = true,
  autocomplete = true,
  className,
}: AutoCompleteSelectProps) {
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();

  // Vietnamese accent-insensitive filter
  const commandFilter = (
    value: string,
    search: string,
    keywords?: string[],
  ) => {
    const extendValue = (
      value +
      " " +
      (keywords?.join(" ") || "")
    ).toLowerCase();
    if (extendValue.includes(search.toLowerCase())) return 1;

    const normalize = (str: string) =>
      str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase();

    const normalizedValue = normalize(extendValue);
    const normalizedSearch = normalize(search);

    if (normalizedValue.includes(normalizedSearch)) return 1;
    return 0;
  };

  const selectedOption = options.find((opt) => opt.value === value);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
  };

  const triggerButton = (
    <Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      disabled={disabled}
      onClick={isMobile ? () => setOpen(true) : undefined}
      className={cn(
        "w-full justify-between px-3 py-2 h-9 group",
        "text-sm font-normal shadow-sm border-input bg-transparent",
        !value && "text-muted-foreground",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span className="truncate">
        {selectedOption ? selectedOption.label : placeholder}
      </span>
      <div className="flex items-center">
        {clearable && value && !disabled && (
          <div
            role="button"
            onClick={handleClear}
            className="mr-2 rounded-full p-0.5 hover:bg-muted opacity-60 hover:opacity-100 transition-all cursor-pointer hidden md:group-hover:block"
          >
            <X className="h-3 w-3" />
          </div>
        )}
        <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
      </div>
    </Button>
  );

  const commandContent = (
    <Command filter={commandFilter}>
      {autocomplete && <CommandInput placeholder={searchPlaceholder} />}
      <CommandList className={isMobile ? "max-h-[55dvh]" : undefined}>
        <CommandEmpty>{emptyText}</CommandEmpty>
        <CommandGroup>
          {options.map((option) => (
            <CommandItem
              key={option.value}
              value={option.label}
              keywords={[option.value, ...(option.keywords || [])]}
              onSelect={() => {
                onChange(option.value === value ? "" : option.value);
                setOpen(false);
              }}
              className={isMobile ? "min-h-11 py-2.5" : undefined}
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  value === option.value ? "opacity-100" : "opacity-0",
                )}
              />
              {option.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  if (isMobile) {
    return (
      <>
        {triggerButton}
        <MobilePickerSheet
          open={open}
          onOpenChange={setOpen}
          title={placeholder}
          onClear={
            clearable && value && !disabled
              ? () => {
                  onChange("");
                  setOpen(false);
                }
              : undefined
          }
          footer={
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-xl font-semibold"
              onClick={() => setOpen(false)}
            >
              Đóng
            </Button>
          }
        >
          {commandContent}
        </MobilePickerSheet>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0 z-[9999]"
        align="start"
      >
        {commandContent}
      </PopoverContent>
    </Popover>
  );
}
