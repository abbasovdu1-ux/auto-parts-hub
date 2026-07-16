import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowUpDown, Boxes, ImageIcon, Search, SlidersHorizontal } from "lucide-react";
import { formatNumber } from "../../lib/format";
import { getProducts, totalQuantity, type ProductWithStock } from "../../lib/queries";
import { FlashMessage } from "../../components/FlashMessage";
import { PageHeader } from "../../components/PageHeader";
import { ProductForm } from "../../components/ProductForm";
import { isLocale, messages } from "../../lib/i18n";
import { ModalTrigger } from "../../components/ModalTrigger";
import { DeleteProductForm } from "../../components/DeleteProductForm";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams?: {
    q?: string;
    model?: string;
    category?: string;
    sort?: string;
    message?: string;
    error?: string;
  };
};

const modelCodes = ["W211", "W210", "W203", "W202", "W212"];

function productText(product: ProductWithStock) {
  return [product.name, product.category, product.synonyms, product.description].filter(Boolean).join(" ");
}

function extractModel(product: ProductWithStock) {
  const text = productText(product).toUpperCase();
  return modelCodes.find((model) => text.includes(model)) ?? "-";
}

function extractOem(product: ProductWithStock) {
  const match = productText(product).match(/\bA?\d{3}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/i);
  return match?.[0].replace(/\s+/g, "") ?? "-";
}

function productImage(product: ProductWithStock, model: string) {
  if (product.imageUrl) return product.imageUrl;
  const label = encodeURIComponent(model === "-" ? "OEM" : model);
  return `https://placehold.co/160x112/1f232b/d5a13b?text=${label}`;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = searchParams?.q ?? "";
  const selectedModel = searchParams?.model ?? "";
  const sort = searchParams?.sort ?? "name";
  const products = await getProducts(query);
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];

  const filteredProducts = products
    .filter((product) => !selectedModel || extractModel(product) === selectedModel)
    .sort((a, b) => {
      if (sort === "stock") return totalQuantity(b) - totalQuantity(a);
      if (sort === "category") return (a.category ?? "").localeCompare(b.category ?? "");
      return a.name.localeCompare(b.name);
    });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <PageHeader title={copy.productsTitle} description={copy.productsDescription} />
        <ModalTrigger title={copy.newProduct} triggerLabel={copy.newProduct}>
          <ProductForm redirectTo="/products" compact locale={locale} />
        </ModalTrigger>
      </div>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <form action="/products" className="panel-pad mb-4 grid gap-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_190px_170px_auto]">
          <label className="grid gap-1 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            {copy.productSearch}
            <span className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                name="q"
                defaultValue={query}
                placeholder="W211, OEM, fara, qanad..."
                className="field pl-9"
              />
            </span>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            {copy.model}
            <select name="model" defaultValue={selectedModel} className="field">
              <option value="">{copy.allModels}</option>
              {modelCodes.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            {copy.sort}
            <select name="sort" defaultValue={sort} className="field">
              <option value="name">{copy.sortName}</option>
              <option value="stock">{copy.sortStock}</option>
            </select>
          </label>
          <button className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {copy.search}
          </button>
        </div>
      </form>

      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>{filteredProducts.length} {copy.productsTitle.toLowerCase()}</span>
          <span className="inline-flex items-center gap-2"><ArrowUpDown className="h-4 w-4" />{copy.sort}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full divide-y divide-zinc-200 dark:divide-zinc-800">
            <thead className="bg-zinc-50 dark:bg-zinc-950/50">
              <tr>
                <th className="table-head">{copy.image}</th>
                <th className="table-head">{copy.part}</th>
                <th className="table-head">{copy.model}</th>
                <th className="table-head">{copy.oem}</th>
                <th className="table-head">{copy.total}</th>
                <th className="table-head">{copy.box}</th>
                <th className="table-head">{copy.stockStatus}</th>
                <th className="table-head">{copy.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
              {filteredProducts.map((product) => {
                const total = totalQuantity(product);
                const lowStock = total > 0 && total <= product.minStock;
                const outOfStock = total <= 0;
                const model = extractModel(product);
                const boxes = product.stockItems.filter((item) => item.quantity > 0).map((item) => item.storageBox.code).join(", ") || "-";
                const statusLabel = outOfStock ? copy.outOfStock : lowStock ? copy.low : copy.normalStock;
                const statusClass = outOfStock
                  ? "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-200"
                  : lowStock
                    ? "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200";

                return (
                  <tr key={product.id} className="animate-rise transition hover:bg-amber-50/55 dark:hover:bg-zinc-800/70">
                    <td className="table-cell">
                      <div className="relative h-16 w-24 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800">
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={productImage(product, model)} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[linear-gradient(135deg,#1f232b,#383f4a)] text-amber-400">
                            <ImageIcon className="h-5 w-5" aria-hidden="true" />
                            <span className="text-xs font-black">{model}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell min-w-64">
                      <Link href={`/products/${product.id}`} className="font-bold text-zinc-950 hover:text-amber-700 dark:text-zinc-50 dark:hover:text-amber-300">
                        {product.name}
                      </Link>
                      {product.synonyms ? <div className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">{product.synonyms}</div> : null}
                    </td>
                    <td className="table-cell">
                      <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">{model}</span>
                    </td>
                    <td className="table-cell font-mono text-xs">{extractOem(product)}</td>
                    <td className="table-cell">
                      <div className="text-base font-black text-zinc-950 dark:text-zinc-50">{formatNumber(total)}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">min {formatNumber(product.minStock)}</div>
                    </td>
                    <td className="table-cell">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold">
                        <Boxes className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        {boxes}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex rounded-md px-2 py-1 text-xs font-bold ${statusClass}`}>{statusLabel}</span>
                    </td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-2">
                        <Link href={`/products/${product.id}`} className="secondary-button">{copy.open}</Link>
                        <ModalTrigger title={copy.edit} triggerLabel={copy.edit} variant="secondary">
                          <ProductForm product={product} redirectTo="/products" compact locale={locale} />
                        </ModalTrigger>
                        <DeleteProductForm id={product.id} label={copy.delete} confirmMessage={copy.confirmDelete} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 ? (
                <tr>
                  <td className="table-cell" colSpan={8}>{copy.noProducts}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
