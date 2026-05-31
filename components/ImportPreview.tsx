"use client";

import { ChangeEvent, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { SubmitButton } from "./SubmitButton";

type ImportKind = "products" | "boxes" | "stock";
type Row = Record<string, unknown>;

const columns: Record<ImportKind, { required: string[]; optional: string[] }> = {
  products: {
    required: ["name"],
    optional: ["category", "synonyms", "description", "minStock"]
  },
  boxes: {
    required: ["code"],
    optional: ["locationNote", "description"]
  },
  stock: {
    required: ["productName", "boxCode", "quantity"],
    optional: []
  }
};

export function ImportPreview({ applyAction }: { applyAction: (formData: FormData) => Promise<void> }) {
  const [kind, setKind] = useState<ImportKind>("stock");
  const [rows, setRows] = useState<Row[]>([]);
  const [fileName, setFileName] = useState("");
  const [readError, setReadError] = useState("");

  const validation = useMemo(() => validateRows(kind, rows), [kind, rows]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setRows([]);
    setReadError("");
    setFileName(file?.name ?? "");

    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const parsedRows = XLSX.utils.sheet_to_json<Row>(sheet, { defval: "" });
      setRows(parsedRows);
    } catch {
      setReadError("Bu Excel faylı oxunmadı.");
    }
  }

  return (
    <div className="grid gap-4 rounded-md border border-zinc-200 bg-white p-4">
      <div className="grid gap-3 md:grid-cols-[220px_1fr]">
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Import növü
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as ImportKind)}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
          >
            <option value="stock">Stok sayları</option>
            <option value="products">Hissələr</option>
            <option value="boxes">Qutular</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Excel faylı
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFile}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div className="rounded-md bg-zinc-50 p-3 text-sm text-zinc-700">
        Vacib sütunlar: <span className="font-semibold">{columns[kind].required.join(", ")}</span>
        {columns[kind].optional.length ? (
          <span>. Əlavə sütunlar: {columns[kind].optional.join(", ")}</span>
        ) : null}
      </div>

      {readError ? <div className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-900">{readError}</div> : null}
      {fileName && rows.length === 0 && !readError ? (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-950">{fileName} içində sətir tapılmadı.</div>
      ) : null}

      {rows.length > 0 ? (
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-zinc-900">
              Ön baxış: {rows.length} sətir
            </div>
            {validation.errors.length ? (
              <div className="text-sm font-medium text-red-800">{validation.errors.length} problem tapıldı</div>
            ) : (
              <div className="text-sm font-medium text-emerald-800">Import üçün hazırdır</div>
            )}
          </div>

          {validation.errors.length ? (
            <div className="max-h-32 overflow-auto rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              {validation.errors.slice(0, 8).map((error) => (
                <div key={error}>{error}</div>
              ))}
            </div>
          ) : null}

          <div className="overflow-x-auto rounded-md border border-zinc-200">
            <table className="min-w-full divide-y divide-zinc-200 text-sm">
              <thead className="bg-zinc-50">
                <tr>
                  {Object.keys(rows[0] ?? {})
                    .slice(0, 8)
                    .map((key) => (
                      <th key={key} className="px-3 py-2 text-left font-semibold text-zinc-700">
                        {key}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {rows.slice(0, 8).map((row, index) => (
                  <tr key={index}>
                    {Object.keys(rows[0] ?? {})
                      .slice(0, 8)
                      .map((key) => (
                        <td key={key} className="px-3 py-2 text-zinc-700">
                          {String(row[key] ?? "")}
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={applyAction}>
            <input type="hidden" name="kind" value={kind} />
            <textarea className="hidden" name="rowsJson" value={JSON.stringify(rows)} readOnly />
            <SubmitButton disabled={validation.errors.length > 0} pendingText="Import edilir...">
              Importu tətbiq et
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function validateRows(kind: ImportKind, rows: Row[]) {
  const required = columns[kind].required;
  const errors: string[] = [];

  rows.forEach((row, index) => {
    for (const column of required) {
      const key = Object.keys(row).find((candidate) => candidate.trim().toLocaleLowerCase() === column.toLocaleLowerCase());
      const value = key ? String(row[key] ?? "").trim() : "";
      if (!value) errors.push(`${index + 2}-ci sətir: ${column} vacibdir.`);
    }
    if (kind === "stock") {
      const quantityKey = Object.keys(row).find((candidate) => candidate.trim().toLocaleLowerCase() === "quantity");
      const quantity = quantityKey ? Number(row[quantityKey]) : NaN;
      if (!Number.isInteger(quantity) || quantity < 0) {
        errors.push(`${index + 2}-ci sətir: quantity 0 və ya daha böyük tam ədəd olmalıdır.`);
      }
    }
  });

  return { errors };
}
