"use client";

import { LayoutGrid, Bookmark, Sparkles } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Desk", icon: LayoutGrid, path: "/" },
  { label: "Saved", icon: Bookmark, path: "/saved" },
  { label: "Matches", icon: Sparkles, path: "/match-results" },
];

interface MobileDockNavProps {
  hidden?: boolean;
}

export function MobileDockNav({ hidden }: MobileDockNavProps) {
  const router = useRouter();
  const pathname = usePathname();

  if (hidden) {
    return null;
  }

  return (
    <nav className="grid grid-cols-3 border-t border-border bg-card/85 px-2 py-2 text-xs font-semibold text-muted-foreground lg:hidden">
      {navItems.map(({ label, icon: Icon, path }) => {
        const isActive =
          path === "/"
            ? pathname === path
            : pathname?.startsWith(path);
        return (
          <button
            key={label}
            type="button"
            onClick={() => {
              if (pathname !== path) {
                router.push(path);
              }
            }}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg px-2 py-1 transition",
              isActive ? "text-foreground" : "hover:text-foreground/80"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

