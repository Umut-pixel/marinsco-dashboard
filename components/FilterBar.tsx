"use client";

import { Search, Filter, Database, Plus, ChevronDown, MoreVertical, SortAsc } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FilterBarProps {
  onSearch?: (value: string) => void;
  activeFilters?: number;
  onAddClick?: () => void;
}

export function FilterBar({
  onSearch,
  activeFilters = 0,
  onAddClick,
}: FilterBarProps) {
  return (
    <div className="flex h-12 items-center justify-between border-b px-6 bg-card">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search..."
            className="w-64 pl-9 rounded-lg"
            onChange={(e) => onSearch?.(e.target.value)}
          />
        </div>

        <Button variant="outline" size="sm" className="gap-2 px-3 py-2 rounded-lg">
          <SortAsc className="h-4 w-4" />
          Sorted by Last interaction
          <ChevronDown className="h-4 w-4" />
        </Button>

        {activeFilters > 0 && (
          <Button variant="outline" size="sm" className="gap-2 px-3 py-2 rounded-lg">
            <Filter className="h-4 w-4" />
            Advanced filter {activeFilters}
          </Button>
        )}

        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 px-3 py-2 rounded-lg">
              <Database className="h-4 w-4" />
              Source
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Data Source</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>All Sources</DropdownMenuItem>
            <DropdownMenuItem>Database</DropdownMenuItem>
            <DropdownMenuItem>API</DropdownMenuItem>
            <DropdownMenuItem>Import</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button size="sm" className="gap-2 px-3 py-2 rounded-lg" onClick={onAddClick}>
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>
    </div>
  );
}

