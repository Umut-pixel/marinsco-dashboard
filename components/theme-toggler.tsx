"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  ThemeToggler as AnimatedThemeToggler,
  type ThemeSelection,
  type Resolved,
  type Direction,
} from "@/components/animate-ui/primitives/effects/theme-toggler";
import { Button } from "@/components/ui/button";

interface ThemeTogglerProps {
  direction?: Direction;
}

export function ThemeToggler({ direction = "ltr" }: ThemeTogglerProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !theme || !resolvedTheme) {
    return (
      <Button variant="ghost" size="icon" className="h-8 w-8">
        <Sun className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <AnimatedThemeToggler
      theme={theme as ThemeSelection}
      resolvedTheme={resolvedTheme as Resolved}
      setTheme={setTheme}
      direction="ltr"
    >
      {({ effective, toggleTheme }) => {
        const nextTheme: ThemeSelection =
          effective === "dark"
            ? "light"
            : effective === "system"
              ? "dark"
              : "system";

        return (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 relative overflow-hidden"
            onClick={() => toggleTheme(nextTheme)}
          >
            {effective === "system" ? (
              <Monitor className="h-4 w-4" />
            ) : effective === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>
        );
      }}
    </AnimatedThemeToggler>
  );
}

