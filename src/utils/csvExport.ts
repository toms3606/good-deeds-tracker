import type { Prospect, CsvColumnMapping, DEFAULT_CRM_MAPPING } from "@/types/prospect";

function getNestedValue(obj: any, path: string): string {
  const value = path.split(".").reduce((curr, key) => curr?.[key], obj);
  return value != null ? String(value) : "";
}

function escapeCsvField(field: string): string {
  if (field.includes(",") || field.includes('"') || field.includes("\n")) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

export function prospectsToCsv(
  prospects: Prospect[],
  mapping: CsvColumnMapping
): string {
  const fields = Object.keys(mapping);
  const headers = fields.map((f) => mapping[f]);

  const rows = prospects.map((prospect) =>
    fields.map((field) => escapeCsvField(getNestedValue(prospect, field)))
  );

  const lines = [
    headers.map(escapeCsvField).join(","),
    ...rows.map((row) => row.join(",")),
  ];

  return lines.join("\n");
}

export function downloadCsv(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateCrmFilename(query?: string): string {
  const date = new Date().toISOString().split("T")[0];
  const slug = query ? query.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) : "prospects";
  return `wml-${slug}-${date}.csv`;
}
