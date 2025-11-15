"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";

export type ThemeSelection = "light" | "dark" | "system";
export type Resolved = "light" | "dark";
export type Direction = "btt" | "ttb" | "ltr" | "rtl";

interface ThemeTogglerProps {
  theme: ThemeSelection;
  resolvedTheme: Resolved;
  setTheme: (theme: ThemeSelection) => void;
  direction?: Direction;
  children: React.ReactNode | ((state: {
    resolved: Resolved;
    effective: ThemeSelection;
    toggleTheme: (theme: ThemeSelection) => void;
  }) => React.ReactNode);
  onImmediateChange?: (theme: ThemeSelection) => void;
}

const directionMap = {
  btt: { initial: { y: 20, opacity: 0 }, exit: { y: -20, opacity: 0 } },
  ttb: { initial: { y: -20, opacity: 0 }, exit: { y: 20, opacity: 0 } },
  ltr: { initial: { x: -20, opacity: 0, scale: 0.8 }, exit: { x: 20, opacity: 0, scale: 0.8 } },
  rtl: { initial: { x: 20, opacity: 0, scale: 0.8 }, exit: { x: -20, opacity: 0, scale: 0.8 } },
};

export function ThemeToggler({
  theme,
  resolvedTheme,
  setTheme,
  direction = "ltr",
  children,
  onImmediateChange,
}: ThemeTogglerProps) {
  const effective = theme === "system" ? resolvedTheme : theme;

  const toggleTheme = (newTheme: ThemeSelection) => {
    if (onImmediateChange) {
      onImmediateChange(newTheme);
    }
    setTheme(newTheme);
  };

  const animationProps = directionMap[direction];

  if (typeof children === "function") {
    return (
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={animationProps.initial}
          animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          exit={animationProps.exit}
          transition={{
            duration: 0.3,
            ease: [0.4, 0, 0.2, 1],
          }}
        >
          {children({
            resolved: resolvedTheme,
            effective: effective as ThemeSelection,
            toggleTheme,
          })}
        </motion.div>
      </AnimatePresence>
    );
  }

  return <>{children}</>;
}

