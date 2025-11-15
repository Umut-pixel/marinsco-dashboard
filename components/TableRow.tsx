import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
  className?: string;
  selected?: boolean;
}

export function TableRow({
  children,
  className,
  onClick,
  selected,
  style,
  ...props
}: TableRowProps) {
  return (
    <tr
      className={cn(
        "border-b transition-colors h-[60px] bg-card hover:bg-muted/50 dark:hover:bg-muted/30 data-[state=selected]:bg-muted",
        selected && "bg-muted/50",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
      style={style}
      {...props}
    >
      {children}
    </tr>
  );
}

