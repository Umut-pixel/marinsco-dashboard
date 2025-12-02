"use client";

import { useCallback } from "react";
import { usePathname } from "next/navigation";
import { Ship, Download, ChevronDown } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "./ui/button";
import { ThemeTogglerButton } from "@/components/animate-ui/components/buttons/theme-toggler";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/saved", label: "Saved" },
  { href: "/match-results", label: "Match Results" },
];

export function Navbar() {
  const pathname = usePathname();

  const handleExport = useCallback(async (type: "cargo" | "ship") => {
    try {
      const response = await fetch(`/api/export?type=${type}`);
      if (!response.ok) {
        throw new Error("Export failed");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const stamp = new Date().toISOString().split("T")[0];
      link.download = `${type}-export-${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success(
        type === "cargo" ? "Cargo export hazır." : "Ship export hazır."
      );
    } catch (error) {
      console.error(error);
      toast.error("Export başarısız", {
        description: "Lütfen birkaç saniye sonra tekrar deneyin.",
      });
    }
  }, []);

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="relative mx-auto flex h-14 w-full max-w-screen-2xl items-center justify-center px-4 sm:px-6">
        <div className="absolute left-4 hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Ship className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-wide">Marinsco</span>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === item.href
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "rounded-full px-3 py-1 transition-colors",
                  isActive
                    ? "bg-foreground text-background shadow"
                    : "hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="absolute right-4 flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-2 border border-border/60"
              >
                <Download className="h-4 w-4" />
                Export
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleExport("cargo")}>
                Cargo CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("ship")}>
                Ship CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeTogglerButton
            variant="ghost"
            size="sm"
            modes={["light", "dark"]}
          />
        </div>
      </div>
    </nav>
  );
}

