export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatDate(value: Date) {
  return new Intl.DateTimeFormat("az-AZ", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(value);
}

export function normalizeBoxCode(value: FormDataEntryValue | string | null) {
  const code = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

  const match = code.match(/^([A-Z]+)-?0*(\d+)$/);
  if (!match) return code;

  return `${match[1]}-${match[2].padStart(3, "0")}`;
}

export function formText(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text.length ? text : null;
}

export function formRequiredText(value: FormDataEntryValue | null, label: string) {
  const text = formText(value);
  if (!text) {
    throw new Error(`${label} mütləq yazılmalıdır.`);
  }
  return text;
}

export function formRequiredInt(value: FormDataEntryValue | null, label: string) {
  const text = formText(value);
  const number = Number(text);
  if (!text || !Number.isInteger(number) || number < 0) {
    throw new Error(`${label} 0 və ya daha böyük tam ədəd olmalıdır.`);
  }
  return number;
}

export function withMessage(path: string, key: "message" | "error", value: string) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=${encodeURIComponent(value)}`;
}
