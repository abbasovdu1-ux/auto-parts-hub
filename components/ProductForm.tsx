import { Product } from "@prisma/client";
import { saveProductAction } from "../lib/actions";
import { Locale, messages } from "../lib/i18n";
import { SubmitButton } from "./SubmitButton";

export function ProductForm({
  product,
  redirectTo,
  compact = false,
  locale = "en"
}: {
  product?: Product | null;
  redirectTo: string;
  compact?: boolean;
  locale?: Locale;
}) {
  const copy = messages[locale];

  return (
    <form action={saveProductAction} className="grid gap-3">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {copy.formName}
        <input required name="name" defaultValue={product?.name ?? ""} className="field" />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {copy.formKeywords}
        <input
          name="synonyms"
          defaultValue={product?.synonyms ?? ""}
          placeholder="W211, OEM A2118200961, fara, qapaq, klips"
          className="field"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {copy.formNote}
        <textarea
          name="description"
          defaultValue={product?.description ?? ""}
          rows={compact ? 2 : 3}
          className="field min-h-20 py-2"
        />
      </label>
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
        <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {copy.formMinStock}
          <input name="minStock" type="number" min="0" step="1" defaultValue={product?.minStock ?? 0} className="field" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          {copy.formImage}
          <input name="imageUrl" defaultValue={product?.imageUrl ?? ""} className="field" />
        </label>
      </div>
      <SubmitButton>{product ? copy.savePart : copy.addPart}</SubmitButton>
    </form>
  );
}
