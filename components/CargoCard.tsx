"use client";

import { motion } from "motion/react";
import { CargoItem } from "@/lib/types/database";
import { Package, Globe, Zap, DollarSign } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";

interface CargoCardProps {
  cargo: CargoItem;
  onClick?: (cargo: CargoItem) => void;
  isSelected?: boolean;
  index?: number;
  onDetail?: (cargo: CargoItem) => void;
}

function getMatchBadgeClasses(result?: string | null) {
  const normalized = result?.toUpperCase() ?? "";

  if (["FULL_MATCH", "MATCH", "EXACT", "CONFIRMED"].includes(normalized)) {
    return "border-emerald-400/50 bg-emerald-500/10 text-emerald-200";
  }

  if (["POTENTIAL", "OPPORTUNITY", "PARTIAL", "REVIEW"].includes(normalized)) {
    return "border-amber-400/50 bg-amber-500/10 text-amber-200";
  }

  if (["RED", "REJECTED", "NO_MATCH"].includes(normalized)) {
    return "border-rose-500/50 bg-rose-500/10 text-rose-200";
  }

  return "border-slate-500/40 bg-slate-500/10 text-slate-200";
}

export function CargoCard({
  cargo,
  onClick,
  isSelected = false,
  index = 0,
  onDetail,
}: CargoCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const matchBadgeClasses = getMatchBadgeClasses(cargo.matchResult);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: "easeOut" }}
      whileHover={{ scale: 1.02, y: -2 }}
      className={cn(
        "group relative rounded-lg border bg-card p-5 cursor-pointer transition-all duration-200 hover:shadow-lg",
        isSelected
          ? "border-sea-green shadow-lg shadow-sea-green/20 bg-card"
          : "border-border hover:border-sea-green/50 hover:shadow-md"
      )}
      onClick={() => onClick?.(cargo)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted group-hover:bg-sea-green/10 transition-colors">
            <Package className="h-5 w-5 text-muted-foreground group-hover:text-sea-green transition-colors" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-sm text-foreground truncate mb-1">
              {cargo.name}
            </h3>
            <p className="text-xs text-muted-foreground truncate">
              {cargo.type} • {cargo.weight}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          {cargo.matchLabel && (
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                matchBadgeClasses
              )}
            >
              {cargo.matchLabel}
            </span>
          )}
          <StatusBadge variant={cargo.status}>
            {cargo.status.charAt(0).toUpperCase() + cargo.status.slice(1)}
          </StatusBadge>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Tooltip>
            <TooltipTrigger asChild>
              <Globe className="h-4 w-4" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Destination</p>
            </TooltipContent>
          </Tooltip>
          <span className="truncate">{cargo.destination}</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Tooltip>
              <TooltipTrigger asChild>
                <DollarSign className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Estimated Value</p>
              </TooltipContent>
            </Tooltip>
            <span className="font-medium text-foreground">
              {cargo.estimatedValue}
            </span>
            <span className="rounded bg-sea-green/10 px-1.5 py-0.5 text-[10px] font-medium text-sea-green">
              AI
            </span>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <div className="flex items-center gap-1.5 cursor-pointer">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Zap className="h-4 w-4 text-muted-foreground hover:text-sea-green transition-colors" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Connection Strength</p>
                  </TooltipContent>
                </Tooltip>
                <StatusBadge variant={cargo.connection}>
                  {cargo.connection === "very-strong"
                    ? "Very Strong"
                    : cargo.connection.charAt(0).toUpperCase() +
                      cargo.connection.slice(1)}
                </StatusBadge>
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Connection Details</h4>
                <p className="text-xs text-muted-foreground">
                  AI-powered match strength based on cargo requirements and
                  vessel capabilities.
                </p>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {cargo.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
            {cargo.tags.slice(0, 3).map((tag, idx) => (
              <Tag key={idx} variant="outline" className="text-xs">
                {tag}
              </Tag>
            ))}
            {cargo.tags.length > 3 && (
              <Tag variant="outline" className="text-xs">
                +{cargo.tags.length - 3}
              </Tag>
            )}
          </div>
        )}
      </div>

      {isSelected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 rounded-lg border-2 border-sea-green pointer-events-none"
        />
      )}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDetail?.(cargo);
          }}
          className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-muted transition"
        >
          Detailed overview
        </button>
      </div>
    </motion.div>
  );
}
