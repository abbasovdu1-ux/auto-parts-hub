import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, formatNumber } from "../../../lib/format";
import { movementTypeLabels } from "../../../lib/labels";
import { getBoxOptions, getProductDetail } from "../../../lib/queries";
import { FlashMessage } from "../../../components/FlashMessage";
import { PageHeader } from "../../../components/PageHeader";
import { ProductForm } from "../../../components/ProductForm";
import { AddStockForm, StockTools } from "../../../components/StockForms";

export const dynamic = "force-dynamic";

type ProductDetailProps = {
  params: { id: string };
  searchParams?: {
    message?: string;
    error?: string;
  };
};

export default async function ProductDetailPage({ params, searchParams }: ProductDetailProps) {
  const [product, boxes] = await Promise.all([getProductDetail(params.id), getBoxOptions()]);

  if (!product) notFound();

  const total = product.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  const redirectTo = `/products/${product.id}`;

  return (
    <div>
      <PageHeader title={product.name} description={product.category || "Kateqoriya yoxdur"}>
        <Link
          href="/products"
          className="inline-flex min-h-10 items-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800"
        >
          Hissələr
        </Link>
      </PageHeader>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <section className="panel-pad">
            {product.imageUrl ? (
              <div className="mb-4 aspect-[4/3] overflow-hidden rounded-md bg-zinc-100">
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              </div>
            ) : null}
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">Cəmi say</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(total)}</dd>
              </div>
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">Minimum stok</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(product.minStock)}</dd>
              </div>
            </dl>
            {product.synonyms ? (
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase text-zinc-500">Axtarış sözləri</div>
                <p className="mt-1 text-sm text-zinc-700">{product.synonyms}</p>
              </div>
            ) : null}
            {product.description ? (
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase text-zinc-500">Qeyd</div>
                <p className="mt-1 text-sm text-zinc-700">{product.description}</p>
              </div>
            ) : null}
          </section>

          <section className="panel-pad" id="stock">
            <h2 className="mb-3 text-base font-bold text-zinc-950">Stok əlavə et</h2>
            <AddStockForm boxes={boxes} productId={product.id} redirectTo={redirectTo} />
          </section>

          <details className="panel-pad">
            <summary className="cursor-pointer text-sm font-bold text-zinc-900">Hissə məlumatını düzəlt</summary>
            <div className="mt-4">
              <ProductForm product={product} redirectTo={redirectTo} compact />
            </div>
          </details>
        </div>

        <div className="grid gap-4">
          <section className="panel">
            <div className="border-b border-zinc-200 px-4 py-3">
              <h2 className="font-bold text-zinc-950">Bu hissə haradadır</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {product.stockItems.length ? (
                product.stockItems.map((item) => (
                  <div key={item.id} className="grid gap-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Link href={`/boxes/${item.storageBox.code}`} className="text-lg font-bold text-sky-800">
                          {item.storageBox.code}
                        </Link>
                        <div className="text-sm text-zinc-600">{item.storageBox.locationNote || "Yer qeydi yoxdur"}</div>
                      </div>
                      <div className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-bold text-white">
                        {formatNumber(item.quantity)} ədəd
                      </div>
                    </div>
                    <StockTools
                      productId={product.id}
                      storageBoxId={item.storageBoxId}
                      currentQuantity={item.quantity}
                      boxes={boxes}
                      redirectTo={redirectTo}
                    />
                  </div>
                ))
              ) : (
                <div className="p-4 text-sm text-zinc-600">Bu hissə hələ heç bir qutuya əlavə edilməyib.</div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="border-b border-zinc-200 px-4 py-3">
              <h2 className="font-bold text-zinc-950">Stok tarixçəsi</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-200">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="table-head">Tarix</th>
                    <th className="table-head">Növ</th>
                    <th className="table-head">Qutu</th>
                    <th className="table-head">Hədəf</th>
                    <th className="table-head">Say</th>
                    <th className="table-head">Qeyd</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {product.movements.map((movement) => (
                    <tr key={movement.id}>
                      <td className="table-cell">{formatDate(movement.createdAt)}</td>
                      <td className="table-cell">{movementTypeLabels[movement.type]}</td>
                      <td className="table-cell">{movement.storageBox?.code || "-"}</td>
                      <td className="table-cell">{movement.targetStorageBox?.code || "-"}</td>
                      <td className="table-cell">{formatNumber(movement.quantity)}</td>
                      <td className="table-cell">{movement.note || "-"}</td>
                    </tr>
                  ))}
                  {product.movements.length === 0 ? (
                    <tr>
                      <td className="table-cell" colSpan={6}>
                        Hələ stok əməliyyatı yoxdur.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
