import { Product } from "@prisma/client";
import { saveProductAction } from "../lib/actions";
import { SubmitButton } from "./SubmitButton";

export function ProductForm({
  product,
  redirectTo,
  compact = false
}: {
  product?: Product | null;
  redirectTo: string;
  compact?: boolean;
}) {
  return (
    <form action={saveProductAction} className="grid gap-3">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Hissənin adı
          <input
            required
            name="name"
            defaultValue={product?.name ?? ""}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none ring-zinc-900 focus:ring-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Kateqoriya
          <input
            name="category"
            defaultValue={product?.category ?? ""}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none ring-zinc-900 focus:ring-2"
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        Axtarış sözləri
        <input
          name="synonyms"
          defaultValue={product?.synonyms ?? ""}
          placeholder="w211, fara, sol fara, qapaq, klips"
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none ring-zinc-900 focus:ring-2"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        Qeyd
        <textarea
          name="description"
          defaultValue={product?.description ?? ""}
          rows={compact ? 2 : 3}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none ring-zinc-900 focus:ring-2"
        />
      </label>
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"}`}>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Minimum stok
          <input
            name="minStock"
            type="number"
            min="0"
            step="1"
            defaultValue={product?.minStock ?? 0}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none ring-zinc-900 focus:ring-2"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Şəkil linki
          <input
            name="imageUrl"
            defaultValue={product?.imageUrl ?? ""}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none ring-zinc-900 focus:ring-2"
          />
        </label>
      </div>
      <SubmitButton>{product ? "Hissəni yadda saxla" : "Hissə əlavə et"}</SubmitButton>
    </form>
  );
}
