import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: "excellent" | "good" | "medium" | "low" | "strong" | "weak" | "very-strong";
  className?: string;
}

const variantStyles = {
  excellent: "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300 border-purple-100 dark:border-purple-800",
  good: "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-300 border-green-100 dark:border-green-800",
  medium: "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 border-blue-100 dark:border-blue-800",
  low: "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300 border-orange-100 dark:border-orange-800",
  strong: "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-300 border-green-100 dark:border-green-800",
  weak: "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-300 border-orange-100 dark:border-orange-800",
  "very-strong": "bg-sea-green/10 dark:bg-sea-green/20 text-sea-green dark:text-sea-green border-sea-green/30 dark:border-sea-green/40",
};

export function StatusBadge({
  children,
  variant = "medium",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center text-center",
        "h-5 min-w-[78px] px-2.5 rounded-md",
        "text-[11px] font-semibold",
        "border border-white/5",
        "bg-neutral-900/40 dark:bg-neutral-50/10",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

