"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ShipItem } from "@/lib/types/database";
import { Table } from "./Table";
import { StatusBadge } from "./StatusBadge";
import { Tag } from "./Tag";
import { Ship, Globe, Zap, DollarSign } from "lucide-react";

export const fleetColumns: ColumnDef<ShipItem>[] = [
  {
    accessorKey: "name",
    size: 220,
    minSize: 180,
    header: () => (
      <div className="flex items-center gap-2">
        <Ship className="h-4 w-4" />
        Fleet
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-3 w-full">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
          <Ship className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-medium truncate text-[12px]">{row.original.name}</div>
          <div className="text-[11px] text-muted-foreground truncate">
            {row.original.type}
          </div>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "location",
    size: 180,
    minSize: 150,
    header: () => (
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4" />
        Location
      </div>
    ),
    cell: ({ row }) => (
      <a
        href="#"
        className="text-blue-600 hover:underline truncate block w-full text-[12px]"
        onClick={(e) => e.preventDefault()}
      >
        {row.original.location}
      </a>
    ),
  },
  {
    accessorKey: "tags",
    size: 200,
    minSize: 160,
    header: "Associated Deals",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1 max-w-full overflow-hidden">
        {row.original.tags.slice(0, 3).map((tag, idx) => (
          <Tag key={idx} variant="outline">
            {tag}
          </Tag>
        ))}
        {row.original.tags.length > 3 && (
          <Tag variant="outline">+{row.original.tags.length - 3}</Tag>
        )}
      </div>
    ),
  },
  {
    accessorKey: "status",
    size: 120,
    minSize: 100,
    header: () => (
      <div className="flex items-center gap-2">
        <span>Status</span>
        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
          AI
        </span>
      </div>
    ),
    cell: ({ row }) => (
      <StatusBadge variant={row.original.status}>
        {row.original.status.charAt(0).toUpperCase() +
          row.original.status.slice(1)}
      </StatusBadge>
    ),
  },
  {
    accessorKey: "estimatedARR",
    size: 150,
    minSize: 130,
    header: () => (
      <div className="flex items-center gap-2">
        <DollarSign className="h-4 w-4" />
        <span>Estimated ARR</span>
        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
          AI
        </span>
      </div>
    ),
    cell: ({ row }) => (
      <div className="font-medium truncate w-full text-[12px]">{row.original.estimatedARR}</div>
    ),
  },
  {
    accessorKey: "connection",
    size: 130,
    minSize: 110,
    header: () => (
      <div className="flex items-center gap-2">
        <Zap className="h-4 w-4" />
        Connection
      </div>
    ),
    cell: ({ row }) => {
      const connection = row.original.connection;
      const displayText =
        connection === "very-strong"
          ? "Very Strong"
          : connection.charAt(0).toUpperCase() + connection.slice(1);
      return <StatusBadge variant={connection}>{displayText}</StatusBadge>;
    },
  },
];

interface FleetTableProps {
  data: ShipItem[];
  onRowClick?: (row: any) => void;
}

export function FleetTable({ data, onRowClick }: FleetTableProps) {
  return <Table data={data} columns={fleetColumns} onRowClick={onRowClick} />;
}

