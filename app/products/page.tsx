import Link from "next/link";
import { Search, Trash2 } from "lucide-react";
import { deleteProductAction } from "../../lib/actions";
import { formatNumber } from "../../lib/format";
import { getProducts, totalQuantity } from "../../lib/queries";
import { FlashMessage } from "../../components/FlashMessage";
import { PageHeader } from "../../components/PageHeader";
import { ProductForm } from "../../components/ProductForm";
import { SubmitButton } from "../../components/SubmitButton";

export const dynamic = "force-dynamic";

type ProductsPageProps = {
  searchParams?: {
    q?: string;
    message?: string;
    error?: string;
  };
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = searchParams?.q ?? "";
  const products = await getProducts(query);

  return (
    <div>
      <PageHeader title="Hissələr" description="Mercedes hissələrini əlavə et, düzəlt və stok vəziyyətini gör." />
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <details className="panel-pad" open>
            <summary className="cursor-pointer text-sm font-bold text-zinc-900">Yeni hissə əlavə et</summary>
            <div className="mt-4">
              <ProductForm redirectTo="/products" compact />
            </div>
          </details>
        </div>

        <div className="grid gap-4">
          <form action="/products" className="panel-pad">
            <label htmlFor="productSearch" className="mb-2 block text-sm font-semibold text-zinc-700">
              Hissələrdə axtar
            </label>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="productSearch"
                  name="q"
                  defaultValue={query}
                  placeholder="W211, W210, fara, qanad, M271..."
                  className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none ring-zinc-900 focus:ring-2"
                />
              </div>
              <button className="min-h-11 rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-700">
                Axtar
              </button>
            </div>
          </form>

          <div className="overflow-x-auto panel">
            <table className="min-w-full divide-y divide-zinc-200">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="table-head">Hissə</th>
                  <th className="table-head">Kateqoriya</th>
                  <th className="table-head">Stok</th>
                  <th className="table-head">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {products.map((product) => {
                  const total = totalQuantity(product);
                  const lowStock = total <= product.minStock;
                  return (
                    <tr key={product.id}>
                      <td className="table-cell">
                        <Link href={`/products/${product.id}`} className="font-semibold text-sky-800">
                          {product.name}
                        </Link>
                        {product.synonyms ? <div className="mt-1 text-xs text-zinc-500">{product.synonyms}</div> : null}
                      </td>
                      <td className="table-cell">{product.category || "-"}</td>
                      <td className="table-cell">
                        <div className="font-semibold text-zinc-900">{formatNumber(total)}</div>
                        {lowStock ? <div className="text-xs font-semibold text-amber-800">Az qalıb</div> : null}
                      </td>
                      <td className="table-cell">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/products/${product.id}`}
                            className="inline-flex min-h-9 items-center rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm font-semibold text-zinc-800"
                          >
                            Aç
                          </Link>
                          <details className="rounded-md border border-zinc-200 bg-zinc-50">
                            <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-zinc-800">Düzəlt</summary>
                            <div className="w-[min(640px,calc(100vw-3rem))] border-t border-zinc-200 p-3">
                              <ProductForm product={product} redirectTo="/products" compact />
                            </div>
                          </details>
                          <form action={deleteProductAction}>
                            <input type="hidden" name="id" value={product.id} />
                            <input type="hidden" name="redirectTo" value="/products" />
                            <SubmitButton className="min-h-9 bg-red-700 px-3 py-1 hover:bg-red-800" pendingText="Silinir...">
                              <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                              Sil
                            </SubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 ? (
                  <tr>
                    <td className="table-cell" colSpan={4}>
                      Hissə tapılmadı.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
