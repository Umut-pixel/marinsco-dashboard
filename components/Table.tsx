"use client";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
  Row,
} from "@tanstack/react-table";
import {
  useVirtualizer,
  type VirtualItem,
} from "@tanstack/react-virtual";
import { useRef } from "react";
import { TableRow } from "./TableRow";

interface TableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  onRowClick?: (row: Row<T>) => void;
}

export function Table<T>({ data, columns, onRowClick }: TableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const { rows } = table.getRowModel();

  const tableContainerRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 60,
    overscan: 5,
    measureElement: () => 60,
  });

  const totalWidth = table.getAllColumns().reduce((sum, col) => {
    return sum + (col.columnDef.size as number || 200);
  }, 0);

  return (
    <div className="h-full w-full overflow-auto scrollbar-hide bg-background" ref={tableContainerRef}>
      <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: "relative", width: `${totalWidth}px`, minWidth: "100%" }}>
        <table className="border-collapse" style={{ tableLayout: "fixed", width: `${totalWidth}px`, minWidth: `${totalWidth}px` }}>
          <thead className="sticky top-0 z-10 bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const width = header.column.columnDef.size as number || 200;
                  return (
                    <th
                      key={header.id}
                      className="border-b px-6 py-3 text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wider align-middle"
                      style={{
                        width: `${width}px`,
                        minWidth: `${width}px`,
                        maxWidth: `${width}px`,
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rowVirtualizer.getVirtualItems().map((virtualRow: VirtualItem) => {
              const row = rows[virtualRow.index];
              return (
                <TableRow
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: `${totalWidth}px`,
                    height: "60px",
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {row.getVisibleCells().map((cell) => {
                    const width = cell.column.columnDef.size as number || 200;
                    return (
                      <td
                        key={cell.id}
                        className="border-b px-6 text-[12px] align-middle h-[60px] bg-card"
                        style={{
                          width: `${width}px`,
                          minWidth: `${width}px`,
                          maxWidth: `${width}px`,
                          verticalAlign: "middle",
                        }}
                      >
                        <div className="flex items-center h-full">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </div>
                      </td>
                    );
                  })}
                </TableRow>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

