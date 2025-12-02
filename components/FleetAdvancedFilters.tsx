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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ShipFilters } from "@/lib/types/filters";
import { cn } from "@/lib/utils";

interface FleetAdvancedFiltersProps {
  filters: ShipFilters;
  onFiltersChange: (filters: ShipFilters) => void;
  onApply: () => void;
}

export function FleetAdvancedFilters({
  filters,
  onFiltersChange,
  onApply,
}: FleetAdvancedFiltersProps) {
  const [open, setOpen] = useState(false);

  const updateFilter = (key: keyof ShipFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Boolean(
    filters.minDwt ||
    filters.maxDwt ||
    filters.openDateStart ||
    filters.openDateEnd ||
    filters.openArea ||
    filters.geared ||
    filters.vesselType ||
    filters.search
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
          {/* DWT Min-Max */}
          <div className="space-y-2">
            <label className="text-sm font-medium">DWT (MT)</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.minDwt || ""}
                onChange={(e) =>
                  updateFilter(
                    "minDwt",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="flex-1"
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxDwt || ""}
                onChange={(e) =>
                  updateFilter(
                    "maxDwt",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="flex-1"
              />
            </div>
          </div>

          {/* Open Date Start-End */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Open Date</label>
            <div className="flex gap-2">
              <Input
                type="date"
                placeholder="Start"
                value={filters.openDateStart || ""}
                onChange={(e) =>
                  updateFilter("openDateStart", e.target.value || undefined)
                }
                className="flex-1"
              />
              <Input
                type="date"
                placeholder="End"
                value={filters.openDateEnd || ""}
                onChange={(e) =>
                  updateFilter("openDateEnd", e.target.value || undefined)
                }
                className="flex-1"
              />
            </div>
          </div>

          {/* Open Area / Region */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Open Area / Region</label>
            <Input
              placeholder="Enter area or region"
              value={filters.openArea || ""}
              onChange={(e) =>
                updateFilter("openArea", e.target.value || undefined)
              }
            />
          </div>

          {/* Geared / Gearless */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Geared / Gearless</label>
            <Select
              value={filters.geared || undefined}
              onValueChange={(value) =>
                updateFilter("geared", value === "all" ? undefined : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gear type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="geared">Geared</SelectItem>
                <SelectItem value="gearless">Gearless</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Vessel Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Vessel Type</label>
            <Select
              value={filters.vesselType || undefined}
              onValueChange={(value) =>
                updateFilter("vesselType", value === "all" ? undefined : value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select vessel type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="bulk-carrier">Bulk Carrier</SelectItem>
                <SelectItem value="handysize">Handysize</SelectItem>
                <SelectItem value="handymax">Handymax</SelectItem>
                <SelectItem value="panamax">Panamax</SelectItem>
                <SelectItem value="capesize">Capesize</SelectItem>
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

