import { cn } from "@/lib/utils";

interface TagProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "primary" | "secondary" | "outline";
}

export function Tag({
  children,
  className,
  variant = "default",
}: TagProps) {
  const text = typeof children === "string" ? children : String(children);
  const displayText = text.length > 15 ? text.substring(0, 15) + "..." : text;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md text-xs font-medium transition-colors",
        "px-[10px] py-[4px] text-[12px] max-w-[100px]",
        "whitespace-nowrap overflow-hidden text-ellipsis shrink-0",
        {
          "bg-muted text-muted-foreground": variant === "default",
          "bg-primary/10 text-primary": variant === "primary",
          "bg-secondary text-secondary-foreground": variant === "secondary",
          "border border-border bg-transparent": variant === "outline",
        },
        className
      )}
      title={text}
    >
      {displayText}
    </span>
  );
}

