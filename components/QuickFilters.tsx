"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface QuickFilter {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface QuickFiltersProps {
  filters:
    | QuickFilter[]
    | { label: string; value: string }[];
  activeFilters?: string[];
  onFilterChange?: (activeFilters: string[]) => void;
}

export function QuickFilters({
  filters,
  activeFilters: controlledFilters,
  onFilterChange,
}: QuickFiltersProps) {
  const [internalFilters, setInternalFilters] = useState<string[]>([]);
  const activeFilters = controlledFilters ?? internalFilters;

  const toggleFilter = (filterId: string) => {
    const newActive = activeFilters.includes(filterId)
      ? activeFilters.filter((id) => id !== filterId)
      : [...activeFilters, filterId];
    if (!controlledFilters) {
      setInternalFilters(newActive);
    }
    onFilterChange?.(newActive);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {filters.map((filter) => {
        const filterId = "id" in filter ? filter.id : filter.value;
        const filterLabel = filter.label;
        const filterIcon = "icon" in filter ? filter.icon : undefined;
        const isActive = activeFilters.includes(filterId);
        return (
          <Tooltip key={filterId}>
            <TooltipTrigger asChild>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleFilter(filterId)}
                className={cn(
                  "relative px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 overflow-hidden",
                  isActive
                    ? "bg-sea-green text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 border border-border"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId={`activeFilter-${filterId}`}
                    className="absolute inset-0 bg-sea-green rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative flex items-center gap-2 z-10">
                  {filterIcon && (
                    <span className={cn(isActive ? "text-white" : "")}>
                      {filterIcon}
                    </span>
                  )}
                  {filterLabel}
                  {isActive && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-block"
                    >
                      <X className="h-3 w-3" />
                    </motion.span>
                  )}
                </span>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Filter by {filterLabel}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
