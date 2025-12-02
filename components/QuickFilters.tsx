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
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                onClick={() => toggleFilter(filterId)}
                className={cn(
                  "h-8 px-3 rounded-lg text-[12px] font-medium",
                  "border transition-all",
                  isActive
                    ? "bg-sea-green text-white border-sea-green"
                    : "border-border bg-background hover:bg-muted"
                )}
              >
                <span className="flex items-center gap-2">
                  {filterIcon && filterIcon}
                  {filterLabel}
                  {isActive && (
                    <X className="h-3 w-3" />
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
