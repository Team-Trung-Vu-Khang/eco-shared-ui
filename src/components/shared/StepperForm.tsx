import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useDialogContentContainer } from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  useMobileBottomNavVisible,
  useMobileHeaderContext,
} from "@/components/layout/mobile/mobileNavContext";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export interface Step {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
  isValid?: boolean;
}

interface StepperFormProps {
  steps: Step[];
  onComplete: () => void;
  onCancel: () => void;
  loading?: boolean;
  completeLabel?: string;
  onStepChange?: (stepIndex: number) => void;
}

export function StepperForm({
  steps,
  onComplete,
  onCancel,
  loading = false,
  completeLabel = "Hoàn thành",
  onStepChange,
}: StepperFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [stepListExpanded, setStepListExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const isMobile = useIsMobile();
  const isInsideMobileApp = useMobileHeaderContext() !== null;
  const isBottomNavVisible = useMobileBottomNavVisible();
  const inDialog = useDialogContentContainer() !== null;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    onStepChange?.(currentStep);
  }, [currentStep, onStepChange]);

  const goNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setStepListExpanded(false);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setStepListExpanded(false);
    }
  };

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;
  const activeStep = steps[currentStep];
  const progressPercent =
    steps.length > 0 ? Math.round(((currentStep + 1) / steps.length) * 100) : 0;

  return (
    <div ref={containerRef} className={cn(isMobile ? "space-y-3" : "space-y-4")}>
      {isMobile ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs">
          <button
            type="button"
            onClick={() => setStepListExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="inline-flex shrink-0 items-center rounded-lg bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                Bước {currentStep + 1}/{steps.length}
              </span>
              <p className="truncate text-sm font-bold text-slate-900">
                {activeStep?.title}
              </p>
            </div>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                stepListExpanded && "rotate-180",
              )}
            />
          </button>

          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {stepListExpanded && (
            <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
              {steps.map((step, index) => {
                const isDone = index < currentStep;
                const isCurrent = index === currentStep;
                const canJump = index <= currentStep;
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={!canJump}
                    onClick={() => {
                      if (!canJump) return;
                      setCurrentStep(index);
                      setStepListExpanded(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                      isCurrent && "bg-primary/10 font-bold text-primary",
                      isDone && "text-slate-700 hover:bg-slate-50",
                      !canJump && "cursor-not-allowed text-slate-400 opacity-70",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                        isDone || isCurrent
                          ? "bg-primary text-primary-foreground"
                          : "border border-slate-300 text-slate-400",
                      )}
                    >
                      {isDone ? <Check className="h-3 w-3" /> : index + 1}
                    </span>
                    <span className="truncate">{step.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-5xl px-4">
          <div className="relative flex w-full">
            {/* Progress Lines Background Container */}
            <div
              className="absolute top-5 h-0.5 bg-slate-100"
              style={{
                left: `${100 / (steps.length * 2)}%`,
                right: `${100 / (steps.length * 2)}%`,
              }}
            />

            {/* Active Progress Line Fill */}
            <div
              className="absolute top-5 h-0.5 bg-primary transition-all duration-500 ease-in-out"
              style={{
                left: `${100 / (steps.length * 2)}%`,
                width:
                  steps.length > 1
                    ? `${(currentStep / (steps.length - 1)) * (100 - 100 / steps.length)}%`
                    : "0%",
              }}
            />

            {steps.map((step, index) => (
              <div
                key={step.id}
                className="relative z-10 flex flex-1 flex-col items-center"
              >
                {/* Indicator Circle */}
                <div
                  className={cn(
                    "mb-4 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold shadow-sm transition-all duration-300",
                    index < currentStep
                      ? "bg-primary text-primary-foreground"
                      : index === currentStep
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "border-2 border-slate-200 bg-white text-slate-400",
                  )}
                  data-testid={`step-indicator-${index}`}
                >
                  {index < currentStep ? (
                    <Check className="h-5 w-5 shadow-sm" />
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Label Container */}
                <div className="px-2 text-center">
                  <p
                    className={cn(
                      "text-sm font-bold tracking-tight",
                      index <= currentStep ? "text-slate-900" : "text-slate-400",
                    )}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="mx-auto mt-1 hidden max-w-[120px] text-[11px] font-medium leading-tight text-slate-400 md:block">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={cn(isMobile ? "py-1" : "mt-2 min-h-[300px] py-8")}>
        <div className="mx-auto max-w-5xl">{activeStep?.content}</div>
      </div>

      {isMobile ? (
        <>
          {!inDialog && <div className="h-20" aria-hidden="true" />}
          <div
            className={cn(
              inDialog
                ? "sticky -bottom-4 z-30 -mx-4 mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur"
                : "fixed inset-x-0 z-30 grid grid-cols-2 gap-2.5 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_12px_rgba(15,23,42,0.04)] backdrop-blur",
              !inDialog &&
                (isInsideMobileApp && isBottomNavVisible
                  ? "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] pb-4"
                  : "bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]"),
            )}
          >
            <Button
              type="button"
              variant="outline"
              onClick={isFirstStep ? onCancel : goPrev}
              disabled={loading}
              className="h-11 w-full rounded-xl font-semibold"
              data-testid="stepper-prev"
            >
              <ChevronLeft className="mr-1.5 h-4 w-4 shrink-0" />
              <span className="truncate">{isFirstStep ? "Hủy" : "Quay lại"}</span>
            </Button>

            <Button
              type="button"
              onClick={isLastStep ? onComplete : goNext}
              disabled={loading || activeStep?.isValid === false}
              className="h-11 w-full rounded-xl font-semibold"
              data-testid="stepper-next"
            >
              {loading && <Loader2 className="mr-1.5 h-4 w-4 shrink-0 animate-spin" />}
              <span className="truncate">
                {isLastStep ? completeLabel : "Tiếp theo"}
              </span>
              {!isLastStep && <ChevronRight className="ml-1.5 h-4 w-4 shrink-0" />}
            </Button>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={isFirstStep ? onCancel : goPrev}
            disabled={loading}
            data-testid="stepper-prev"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            {isFirstStep ? "Hủy" : "Quay lại"}
          </Button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Bước {currentStep + 1} / {steps.length}
            </span>
          </div>

          <Button
            type="button"
            onClick={isLastStep ? onComplete : goNext}
            disabled={loading || activeStep?.isValid === false}
            data-testid="stepper-next"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLastStep ? completeLabel : "Tiếp theo"}
            {!isLastStep && <ChevronRight className="ml-2 h-4 w-4" />}
          </Button>
        </div>
      )}
    </div>
  );
}
