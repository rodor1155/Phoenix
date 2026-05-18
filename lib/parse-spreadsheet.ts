import * as XLSX from "xlsx";

export type ParsedSpreadsheet = {
  headers: string[];
  rows: string[][];
};

const ACCEPTED_EXTENSIONS = [".csv", ".xlsx", ".xls"] as const;

export function isAcceptedSpreadsheet(file: File): boolean {
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export async function parseSpreadsheet(file: File): Promise<ParsedSpreadsheet> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    return { headers: [], rows: [] };
  }

  const worksheet = workbook.Sheets[sheetName];
  const raw = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(
    worksheet,
    { header: 1, defval: "" },
  );

  if (raw.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headerRow, ...dataRows] = raw;
  const headers = (headerRow ?? []).map((cell) => String(cell ?? "").trim());
  const rows = dataRows.map((row) =>
    headers.map((_, index) => String(row[index] ?? "").trim()),
  );

  return { headers, rows };
}
