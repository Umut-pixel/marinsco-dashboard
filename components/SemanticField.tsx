import { AlertTriangle } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface SemanticFieldProps {
  value?: ReactNode;
  label?: string;
  placeholder?: string;
  missingReason?: string;
  isPartial?: boolean;
  className?: string;
  textClassName?: string;
}

export function SemanticField({
  value,
  label,
  placeholder = "No data",
  missingReason,
  isPartial = false,
  className,
  textClassName,
}: SemanticFieldProps) {
  const hasValue =
    value !== undefined && value !== null && value !== "" && value !== "—";

  const baseText = (
    <span
      className={cn(
        "truncate",
        textClassName,
        !hasValue && "text-muted-foreground italic"
      )}
    >
      {hasValue ? value : placeholder}
    </span>
  );

  const showWarning = isPartial || !hasValue;

  if (!showWarning) {
    return (
      <span className={cn("inline-flex max-w-full", className)}>{baseText}</span>
    );
  }

  const tooltipText =
    missingReason ??
    (isPartial
      ? `${label ?? "Field"} is partially provided.`
      : `Email contained no ${label ?? "field"} info.`);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex max-w-full items-center gap-1.5 text-left",
              className
            )}
          >
            {baseText}
            <AlertTriangle
              className="h-3.5 w-3.5 text-amber-500"
              aria-label="Partial data"
            />
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p className="max-w-xs text-xs leading-snug">{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}


