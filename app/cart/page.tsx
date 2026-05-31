import Link from "next/link";
import { cancelCartAction, completeCartAction, removeCartItemAction, updateCartItemQuantityAction } from "../../lib/actions";
import { formatDate, formatNumber } from "../../lib/format";
import { getOpenCart } from "../../lib/queries";
import { FlashMessage } from "../../components/FlashMessage";
import { PageHeader } from "../../components/PageHeader";
import { SubmitButton } from "../../components/SubmitButton";

export const dynamic = "force-dynamic";

type CartPageProps = {
  searchParams?: {
    message?: string;
    error?: string;
  };
};

export default async function CartPage({ searchParams }: CartPageProps) {
  const cart = await getOpenCart();
  const totalPieces = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <div>
      <PageHeader title="Satış səbəti" description="Kassa deyil. Sadəcə satılan hissələri stokdan çıxarmaq üçündür.">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800"
        >
          Hissə axtar
        </Link>
      </PageHeader>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      {!cart || cart.items.length === 0 ? (
        <div className="panel-pad">
          <div className="font-semibold text-zinc-950">Açıq satış səbəti boşdur.</div>
          <p className="mt-1 text-sm text-zinc-600">Hissəni axtarış səhifəsindən səbətə əlavə et.</p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
          <div className="overflow-x-auto panel">
            <table className="min-w-full divide-y divide-zinc-200">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="table-head">Hissə</th>
                  <th className="table-head">Qutu</th>
                  <th className="table-head">Say</th>
                  <th className="table-head">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {cart.items.map((item) => (
                  <tr key={item.id}>
                    <td className="table-cell">
                      <Link href={`/products/${item.product.id}`} className="font-semibold text-sky-800">
                        {item.product.name}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <Link href={`/boxes/${item.storageBox.code}`} className="font-semibold text-sky-800">
                        {item.storageBox.code}
                      </Link>
                    </td>
                    <td className="table-cell">{formatNumber(item.quantity)}</td>
                    <td className="table-cell">
                      <div className="flex flex-wrap gap-2">
                        <form action={updateCartItemQuantityAction} className="flex gap-2">
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="redirectTo" value="/cart" />
                          <input
                            name="quantity"
                            type="number"
                            min="0"
                            step="1"
                            defaultValue={item.quantity}
                            className="h-9 w-20 rounded-md border border-zinc-300 bg-white px-2 text-sm"
                          />
                          <SubmitButton className="min-h-9 px-3 py-1" pendingText="Yadda saxlanılır...">
                            Yenilə
                          </SubmitButton>
                        </form>
                        <form action={removeCartItemAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <SubmitButton className="min-h-9 bg-red-700 px-3 py-1 hover:bg-red-800" pendingText="Silinir...">
                            Sil
                          </SubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="panel-pad h-fit">
            <div className="text-sm text-zinc-500">Açıq səbət</div>
            <div className="mt-1 text-sm font-semibold text-zinc-900">Yaradıldı: {formatDate(cart.createdAt)}</div>
            <div className="mt-5 rounded-md bg-zinc-50 p-4">
              <div className="text-sm text-zinc-500">Səbətdə cəmi</div>
              <div className="mt-1 text-3xl font-bold text-zinc-950">{formatNumber(totalPieces)} ədəd</div>
            </div>
            <div className="mt-4 grid gap-2">
              <form action={completeCartAction}>
                <input type="hidden" name="cartId" value={cart.id} />
                <SubmitButton className="w-full bg-emerald-700 hover:bg-emerald-800" pendingText="Tamamlanır...">
                  Satışı tamamla
                </SubmitButton>
              </form>
              <form action={cancelCartAction}>
                <input type="hidden" name="cartId" value={cart.id} />
                <SubmitButton className="w-full bg-zinc-600 hover:bg-zinc-700" pendingText="Ləğv edilir...">
                  Səbəti ləğv et
                </SubmitButton>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
