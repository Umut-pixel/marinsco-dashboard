import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const EXPORTABLE_TABLES = {
  cargo: "cargodata",
  ship: "shipdata",
} as const;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type");

    if (!type || !(type in EXPORTABLE_TABLES)) {
      return NextResponse.json(
        { error: "type must be 'cargo' or 'ship'" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const tableName = EXPORTABLE_TABLES[type as keyof typeof EXPORTABLE_TABLES];
    const { data, error } = await supabase.from(tableName).select("*");

    if (error) {
      throw error;
    }

    const rows = data ?? [];
    const csv = convertToCsv(rows);
    const filename = `${type}-export-${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}

function convertToCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) {
    return "No data";
  }
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    if (value === null || value === undefined) return "";
    const text = String(value).replace(/"/g, '""');
    return `"${text}"`;
  };

  const lines = [
    headers.join(","),
    ...rows.map((row) => headers.map((key) => escape(row[key])).join(",")),
  ];

  return lines.join("\n");
}

