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
        "inline-flex items-center justify-center",
        "h-5 px-2 rounded-md",
        "text-[11px] font-semibold",
        "border border-white/5",
        "bg-neutral-900/40 dark:bg-neutral-50/10",
        "whitespace-nowrap overflow-hidden text-ellipsis shrink-0",
        "transition-colors",
        {
          "text-muted-foreground": variant === "default",
          "text-primary": variant === "primary",
          "text-secondary-foreground": variant === "secondary",
          "bg-transparent": variant === "outline",
        },
        className
      )}
      title={text}
    >
      {displayText}
    </span>
  );
}

