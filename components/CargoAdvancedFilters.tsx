"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { CargoFilters } from "@/lib/types/filters";
import { cn } from "@/lib/utils";

interface CargoAdvancedFiltersProps {
  filters: CargoFilters;
  onFiltersChange: (filters: CargoFilters) => void;
  onApply: () => void;
}

export function CargoAdvancedFilters({
  filters,
  onFiltersChange,
  onApply,
}: CargoAdvancedFiltersProps) {
  const [open, setOpen] = useState(false);

  const updateFilter = (key: keyof CargoFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Boolean(
    filters.minQuantity ||
    filters.maxQuantity ||
    filters.laycanStart ||
    filters.laycanEnd ||
    filters.loadingPort ||
    filters.cargoType ||
    filters.search ||
    filters.readySpot !== undefined
  );

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-between mb-4",
            hasActiveFilters && "border-sea-green bg-sea-green/10"
          )}
        >
          <span className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Advanced Filters
            {hasActiveFilters && (
              <span className="ml-2 h-2 w-2 rounded-full bg-sea-green" />
            )}
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-4 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-muted/30">
          {/* Cargo Amount Min-Max */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Cargo Amount (MT)</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.minQuantity || ""}
                onChange={(e) =>
                  updateFilter(
                    "minQuantity",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="flex-1"
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxQuantity || ""}
                onChange={(e) =>
                  updateFilter(
                    "maxQuantity",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="flex-1"
              />
            </div>
          </div>

          {/* Laycan Start-End */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Laycan</label>
            <div className="flex gap-2">
              <Input
                type="date"
                placeholder="Start"
                value={filters.laycanStart || ""}
                onChange={(e) =>
                  updateFilter("laycanStart", e.target.value || undefined)
                }
                className="flex-1"
              />
              <Input
                type="date"
                placeholder="End"
                value={filters.laycanEnd || ""}
                onChange={(e) =>
                  updateFilter("laycanEnd", e.target.value || undefined)
                }
                className="flex-1"
              />
            </div>
          </div>

          {/* Loading Port or Loading Region */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Loading Port or Region
            </label>
            <Input
              placeholder="Enter port or region"
              value={filters.loadingPort || ""}
              onChange={(e) =>
                updateFilter("loadingPort", e.target.value || undefined)
              }
            />
          </div>

          {/* Cargo Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Cargo Type</label>
            <Select
              value={filters.cargoType || undefined}
              onValueChange={(value) =>
                updateFilter("cargoType", value === "all" ? undefined : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select cargo type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="coal">Coal</SelectItem>
                <SelectItem value="iron-ore">Iron Ore</SelectItem>
                <SelectItem value="grain">Grain</SelectItem>
                <SelectItem value="cement">Cement</SelectItem>
                <SelectItem value="fertilizer">Fertilizer</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Keyword Search */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Keyword Search</label>
            <Input
              placeholder="Search keywords..."
              value={filters.search || ""}
              onChange={(e) =>
                updateFilter("search", e.target.value || undefined)
              }
            />
          </div>

          {/* Ready / Spot */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Ready / Spot</label>
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="ready-spot"
                  checked={filters.readySpot === true}
                  onCheckedChange={(checked) =>
                    updateFilter("readySpot", checked ? true : undefined)
                  }
                />
                <label
                  htmlFor="ready-spot"
                  className="text-sm cursor-pointer"
                >
                  Ready / Spot
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onFiltersChange({});
              onApply();
            }}
          >
            Clear All
          </Button>
          <Button onClick={onApply} className="bg-sea-green hover:bg-sea-green/90">
            Apply Filters
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

