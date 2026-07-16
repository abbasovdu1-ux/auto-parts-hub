"use client";

import { ChangeEvent, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { SubmitButton } from "./SubmitButton";
import type { Locale } from "../lib/i18n";

type ImportKind = "products" | "boxes" | "stock";
type Row = Record<string, unknown>;

const columns: Record<ImportKind, { required: string[]; optional: string[] }> = {
  products: { required: ["name"], optional: ["category", "synonyms", "description", "minStock"] },
  boxes: { required: ["code"], optional: ["locationNote", "description"] },
  stock: { required: ["productName", "boxCode", "quantity"], optional: [] }
};

const previewCopy: Record<Locale, {
  kind: string;
  file: string;
  products: string;
  boxes: string;
  stock: string;
  required: string;
  optional: string;
  readError: string;
  noRows: string;
  preview: string;
  rows: string;
  problemFound: string;
  ready: string;
  apply: string;
  importing: string;
  requiredError: string;
  quantityError: string;
}> = {
  az: {
    kind: "Import növü",
    file: "Excel faylı",
    products: "Hissələr",
    boxes: "Qutular",
    stock: "Stok sayları",
    required: "Vacib sütunlar",
    optional: "Əlavə sütunlar",
    readError: "Bu Excel faylı oxunmadı.",
    noRows: "içində sətir tapılmadı.",
    preview: "Ön baxış",
    rows: "sətir",
    problemFound: "problem tapıldı",
    ready: "Import üçün hazırdır",
    apply: "Importu tətbiq et",
    importing: "Import edilir...",
    requiredError: "vacibdir",
    quantityError: "quantity 0 və ya daha böyük tam ədəd olmalıdır"
  },
  de: {
    kind: "Importtyp",
    file: "Excel-Datei",
    products: "Teile",
    boxes: "Boxen",
    stock: "Bestände",
    required: "Pflichtspalten",
    optional: "Optionale Spalten",
    readError: "Diese Excel-Datei konnte nicht gelesen werden.",
    noRows: "enthält keine Zeilen.",
    preview: "Vorschau",
    rows: "Zeilen",
    problemFound: "Probleme gefunden",
    ready: "Bereit für den Import",
    apply: "Import anwenden",
    importing: "Importiert...",
    requiredError: "ist erforderlich",
    quantityError: "quantity muss eine ganze Zahl ab 0 sein"
  },
  en: {
    kind: "Import type",
    file: "Excel file",
    products: "Parts",
    boxes: "Boxes",
    stock: "Stock quantities",
    required: "Required columns",
    optional: "Optional columns",
    readError: "This Excel file could not be read.",
    noRows: "contains no rows.",
    preview: "Preview",
    rows: "rows",
    problemFound: "problems found",
    ready: "Ready to import",
    apply: "Apply import",
    importing: "Importing...",
    requiredError: "is required",
    quantityError: "quantity must be an integer greater than or equal to 0"
  },
  ru: {
    kind: "Тип импорта",
    file: "Excel-файл",
    products: "Запчасти",
    boxes: "Коробки",
    stock: "Остатки",
    required: "Обязательные колонки",
    optional: "Дополнительные колонки",
    readError: "Этот Excel-файл не удалось прочитать.",
    noRows: "не содержит строк.",
    preview: "Предпросмотр",
    rows: "строк",
    problemFound: "проблем найдено",
    ready: "Готово к импорту",
    apply: "Применить импорт",
    importing: "Импортируется...",
    requiredError: "обязательна",
    quantityError: "quantity должен быть целым числом от 0"
  }
};

export function ImportPreview({ applyAction, locale = "en" }: { applyAction: (formData: FormData) => Promise<void>; locale?: Locale }) {
  const [kind, setKind] = useState<ImportKind>("stock");
  const [rows, setRows] = useState<Row[]>([]);
  const [fileName, setFileName] = useState("");
  const [readError, setReadError] = useState("");
  const copy = previewCopy[locale];

  const validation = useMemo(() => validateRows(kind, rows, copy), [kind, rows, copy]);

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
      setReadError(copy.readError);
    }
  }

  return (
    <div className="panel-pad grid gap-4">
      <div className="grid gap-3 md:grid-cols-[220px_1fr]">
        <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {copy.kind}
          <select value={kind} onChange={(event) => setKind(event.target.value as ImportKind)} className="field h-10">
            <option value="stock">{copy.stock}</option>
            <option value="products">{copy.products}</option>
            <option value="boxes">{copy.boxes}</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {copy.file}
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} className="field h-auto py-2" />
        </label>
      </div>

      <div className="rounded-md bg-zinc-50 p-3 text-sm text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
        {copy.required}: <span className="font-semibold">{columns[kind].required.join(", ")}</span>
        {columns[kind].optional.length ? <span>. {copy.optional}: {columns[kind].optional.join(", ")}</span> : null}
      </div>

      {readError ? <div className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-900 dark:bg-red-500/15 dark:text-red-200">{readError}</div> : null}
      {fileName && rows.length === 0 && !readError ? (
        <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-500/15 dark:text-amber-100">{fileName} {copy.noRows}</div>
      ) : null}

      {rows.length > 0 ? (
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{copy.preview}: {rows.length} {copy.rows}</div>
            {validation.errors.length ? (
              <div className="text-sm font-medium text-red-800 dark:text-red-300">{validation.errors.length} {copy.problemFound}</div>
            ) : (
              <div className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{copy.ready}</div>
            )}
          </div>

          {validation.errors.length ? (
            <div className="max-h-32 overflow-auto rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200">
              {validation.errors.slice(0, 8).map((error) => <div key={error}>{error}</div>)}
            </div>
          ) : null}

          <div className="overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
            <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
              <thead className="bg-zinc-50 dark:bg-zinc-950/50">
                <tr>
                  {Object.keys(rows[0] ?? {}).slice(0, 8).map((key) => (
                    <th key={key} className="px-3 py-2 text-left font-semibold text-zinc-700 dark:text-zinc-300">{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                {rows.slice(0, 8).map((row, index) => (
                  <tr key={index}>
                    {Object.keys(rows[0] ?? {}).slice(0, 8).map((key) => (
                      <td key={key} className="px-3 py-2 text-zinc-700 dark:text-zinc-300">{String(row[key] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={applyAction}>
            <input type="hidden" name="kind" value={kind} />
            <textarea className="hidden" name="rowsJson" value={JSON.stringify(rows)} readOnly />
            <SubmitButton disabled={validation.errors.length > 0} pendingText={copy.importing}>{copy.apply}</SubmitButton>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function validateRows(kind: ImportKind, rows: Row[], copy: (typeof previewCopy)[Locale]) {
  const required = columns[kind].required;
  const errors: string[] = [];

  rows.forEach((row, index) => {
    for (const column of required) {
      const key = Object.keys(row).find((candidate) => candidate.trim().toLocaleLowerCase() === column.toLocaleLowerCase());
      const value = key ? String(row[key] ?? "").trim() : "";
      if (!value) errors.push(`${index + 2}: ${column} ${copy.requiredError}.`);
    }
    if (kind === "stock") {
      const quantityKey = Object.keys(row).find((candidate) => candidate.trim().toLocaleLowerCase() === "quantity");
      const quantity = quantityKey ? Number(row[quantityKey]) : NaN;
      if (!Number.isInteger(quantity) || quantity < 0) errors.push(`${index + 2}: ${copy.quantityError}.`);
    }
  });

  return { errors };
}
