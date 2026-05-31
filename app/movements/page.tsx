import { MovementType } from "@prisma/client";
import Link from "next/link";
import { formatDate, formatNumber } from "../../lib/format";
import { movementTypeLabels } from "../../lib/labels";
import { getMovements } from "../../lib/queries";
import { PageHeader } from "../../components/PageHeader";

export const dynamic = "force-dynamic";

type MovementsPageProps = {
  searchParams?: {
    q?: string;
    type?: string;
    date?: string;
  };
};

export default async function MovementsPage({ searchParams }: MovementsPageProps) {
  const movements = await getMovements({
    query: searchParams?.q,
    type: searchParams?.type,
    date: searchParams?.date
  });

  return (
    <div>
      <PageHeader title="Stok tarixçəsi" description="Əlavə, satış, düzəliş və köçürmə əməliyyatları burada görünür." />

      <form action="/movements" className="panel-pad mb-4 grid gap-3 md:grid-cols-[1fr_180px_180px_auto] md:items-end">
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Axtar
          <input
            name="q"
            defaultValue={searchParams?.q ?? ""}
            placeholder="Hissə, qutu, qeyd..."
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Növ
          <select name="type" defaultValue={searchParams?.type ?? ""} className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm">
            <option value="">Hamısı</option>
            {Object.values(MovementType).map((type) => (
              <option key={type} value={type}>
                {movementTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium text-zinc-700">
          Tarix
          <input
            name="date"
            type="date"
            defaultValue={searchParams?.date ?? ""}
            className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
          />
        </label>
        <button className="min-h-10 rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white">Filtrlə</button>
      </form>

      <div className="overflow-x-auto panel">
        <table className="min-w-full divide-y divide-zinc-200">
          <thead className="bg-zinc-50">
            <tr>
              <th className="table-head">Tarix</th>
              <th className="table-head">Hissə</th>
              <th className="table-head">Qutu</th>
              <th className="table-head">Hədəf</th>
              <th className="table-head">Növ</th>
              <th className="table-head">Say</th>
              <th className="table-head">Qeyd</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 bg-white">
            {movements.map((movement) => (
              <tr key={movement.id}>
                <td className="table-cell">{formatDate(movement.createdAt)}</td>
                <td className="table-cell">
                  <Link href={`/products/${movement.product.id}`} className="font-semibold text-sky-800">
                    {movement.product.name}
                  </Link>
                </td>
                <td className="table-cell">
                  {movement.storageBox ? (
                    <Link href={`/boxes/${movement.storageBox.code}`} className="font-semibold text-sky-800">
                      {movement.storageBox.code}
                    </Link>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="table-cell">
                  {movement.targetStorageBox ? (
                    <Link href={`/boxes/${movement.targetStorageBox.code}`} className="font-semibold text-sky-800">
                      {movement.targetStorageBox.code}
                    </Link>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="table-cell">{movementTypeLabels[movement.type]}</td>
                <td className="table-cell">{formatNumber(movement.quantity)}</td>
                <td className="table-cell">{movement.note || "-"}</td>
              </tr>
            ))}
            {movements.length === 0 ? (
              <tr>
                <td className="table-cell" colSpan={7}>
                  Stok əməliyyatı tapılmadı.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
