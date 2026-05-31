import Link from "next/link";
import { formatNumber } from "../../lib/format";
import { getLowStockProducts } from "../../lib/queries";
import { PageHeader } from "../../components/PageHeader";

export const dynamic = "force-dynamic";

export default async function LowStockPage() {
  const products = await getLowStockProducts();

  return (
    <div>
      <PageHeader title="Az qalanlar" description="Cəmi stok minimum stokdan az və ya ona bərabər olan hissələr." />

      <div className="overflow-x-auto panel">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="table-head">Hissə</th>
              <th className="table-head">Kateqoriya</th>
              <th className="table-head">Hazırda</th>
              <th className="table-head">Minimum</th>
              <th className="table-head">Qutular</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="table-cell">
                  <Link href={`/products/${product.id}`} className="font-semibold text-sky-800">
                    {product.name}
                  </Link>
                </td>
                <td className="table-cell">{product.category || "-"}</td>
                <td className="table-cell font-bold text-amber-800">{formatNumber(product.total)}</td>
                <td className="table-cell">{formatNumber(product.minStock)}</td>
                <td className="table-cell">
                  {product.stockItems.length ? (
                    <div className="flex flex-wrap gap-2">
                      {product.stockItems.map((item) => (
                        <Link
                          key={item.id}
                          href={`/boxes/${item.storageBox.code}`}
                          className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-800"
                        >
                          {item.storageBox.code}: {item.quantity}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td className="table-cell" colSpan={5}>
                  Az qalan hissə yoxdur.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
