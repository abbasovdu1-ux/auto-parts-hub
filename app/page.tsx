import Link from "next/link";
import { PackagePlus, Search } from "lucide-react";
import { addToCartAction } from "../lib/actions";
import { formatNumber } from "../lib/format";
import { getDashboardProducts, totalQuantity } from "../lib/queries";
import { BoxOpenForm } from "../components/BoxOpenForm";
import { FlashMessage } from "../components/FlashMessage";
import { PageHeader } from "../components/PageHeader";
import { SubmitButton } from "../components/SubmitButton";

export const dynamic = "force-dynamic";

type DashboardProps = {
  searchParams?: {
    q?: string;
    message?: string;
    error?: string;
  };
};

export default async function DashboardPage({ searchParams }: DashboardProps) {
  const query = searchParams?.q ?? "";
  const products = await getDashboardProducts(query);

  return (
    <div>
      <PageHeader
        title="Hissə axtarışı"
        description="Mercedes hissəsini model kodu ilə tap: W211, W210, W203, W202. Nəticədə hansı qutuda neçə ədəd olduğu görünür."
      />
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
        <form action="/" className="panel-pad">
          <label htmlFor="q" className="mb-2 block text-sm font-semibold text-zinc-700">
            1. Hissəni axtar
          </label>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input
                id="q"
                name="q"
                defaultValue={query}
                placeholder="Məsələn: W211 fara, W210 qanad, W203 M271"
                autoFocus
                className="h-14 w-full rounded-md border border-zinc-300 bg-white pl-12 pr-4 text-lg outline-none ring-zinc-900 focus:ring-2"
              />
            </div>
            <button className="min-h-14 rounded-md bg-zinc-900 px-5 text-sm font-semibold text-white hover:bg-zinc-700">
              Axtar
            </button>
          </div>
        </form>

        <div className="panel-pad">
          <div className="mb-2 text-sm font-semibold text-zinc-700">2. Qutunu kodla aç</div>
          <BoxOpenForm compact />
        </div>
      </div>

      <div className="mt-5 grid gap-4">
        {products.length === 0 ? (
          <div className="panel-pad text-sm text-zinc-600">
            Heç nə tapılmadı. Model kodu və hissə adını birlikdə yazmağa çalış: W211 fara, W210 qanad.
          </div>
        ) : (
          products.map((product) => {
            const total = totalQuantity(product);
            const availableStock = product.stockItems.filter((item) => item.quantity > 0);

            return (
              <article key={product.id} className="panel overflow-hidden">
                <div className="grid gap-4 p-4 lg:grid-cols-[1fr_280px]">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-zinc-950">{product.name}</h2>
                        <div className="mt-1 flex flex-wrap gap-2 text-sm text-zinc-600">
                          <span>{product.category || "Kateqoriya yoxdur"}</span>
                          <span>Cəmi: {formatNumber(total)} ədəd</span>
                        </div>
                      </div>
                      {total <= product.minStock ? (
                        <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">
                          Az qalıb
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-md border border-zinc-200">
                      <table className="min-w-full divide-y divide-zinc-200">
                        <thead className="bg-zinc-50">
                          <tr>
                            <th className="table-head">Qutu</th>
                            <th className="table-head">Say</th>
                            <th className="table-head">Yer</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 bg-white">
                          {availableStock.length ? (
                            availableStock.map((item) => (
                              <tr key={item.id}>
                                <td className="table-cell">
                                  <Link href={`/boxes/${item.storageBox.code}`} className="font-semibold text-sky-800">
                                    {item.storageBox.code}
                                  </Link>
                                </td>
                                <td className="table-cell">{formatNumber(item.quantity)}</td>
                                <td className="table-cell">{item.storageBox.locationNote || "-"}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td className="table-cell" colSpan={3}>
                                Bu hissə qutuda yoxdur.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid content-start gap-2">
                    <form action={addToCartAction} className="grid gap-2 rounded-md bg-zinc-50 p-3">
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="redirectTo" value={`/${query ? `?q=${encodeURIComponent(query)}` : ""}`} />
                      <label className="grid gap-1 text-sm font-medium text-zinc-700">
                        Hansı qutudan satılır
                        <select
                          name="storageBoxId"
                          disabled={availableStock.length === 0}
                          required
                          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
                        >
                          {availableStock.map((item) => (
                            <option key={item.id} value={item.storageBoxId}>
                              {item.storageBox.code} ({item.quantity})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-1 text-sm font-medium text-zinc-700">
                        Say
                        <input
                          name="quantity"
                          type="number"
                          min="1"
                          step="1"
                          defaultValue="1"
                          disabled={availableStock.length === 0}
                          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
                        />
                      </label>
                      <SubmitButton disabled={availableStock.length === 0} pendingText="Əlavə edilir...">
                        <PackagePlus className="mr-2 h-4 w-4" aria-hidden="true" />
                        Satış səbətinə at
                      </SubmitButton>
                    </form>
                    <Link
                      href={`/products/${product.id}`}
                      className="inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                    >
                      Hissəni aç
                    </Link>
                    <Link
                      href={`/products/${product.id}#stock`}
                      className="inline-flex min-h-10 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                    >
                      Stoku dəyiş
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
