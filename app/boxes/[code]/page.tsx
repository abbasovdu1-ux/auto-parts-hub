import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { addNewProductToBoxAction } from "../../../lib/actions";
import { formatNumber } from "../../../lib/format";
import { getBoxByCode, getBoxOptions, getProductOptions } from "../../../lib/queries";
import { FlashMessage } from "../../../components/FlashMessage";
import { PageHeader } from "../../../components/PageHeader";
import { AddStockForm, StockTools } from "../../../components/StockForms";
import { SubmitButton } from "../../../components/SubmitButton";

export const dynamic = "force-dynamic";

type BoxDetailProps = {
  params: { code: string };
  searchParams?: {
    message?: string;
    error?: string;
    qr?: string;
  };
};

export default async function BoxDetailPage({ params, searchParams }: BoxDetailProps) {
  const code = decodeURIComponent(params.code);
  const [box, products, boxes] = await Promise.all([getBoxByCode(code), getProductOptions(), getBoxOptions()]);

  if (!box) notFound();

  const redirectTo = `/boxes/${box.code}`;
  const totalPieces = box.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  const showQr = searchParams?.qr === "1";
  const requestHeaders = headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const boxUrl = `${protocol}://${host}/boxes/${encodeURIComponent(box.code)}`;
  const qrDataUrl = showQr ? await QRCode.toDataURL(boxUrl, { margin: 1, width: 260 }) : null;

  return (
    <div>
      <PageHeader title={box.code} description={box.locationNote || "Yer qeydi yoxdur"}>
        <Link
          href="/boxes"
          className="inline-flex min-h-10 items-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800"
        >
          Qutular
        </Link>
        <Link
          href={`/boxes/${box.code}?qr=1`}
          className="inline-flex min-h-10 items-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          QR kod yarat
        </Link>
      </PageHeader>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <section className="panel-pad">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">Hissə növü</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(box.stockItems.length)}</dd>
              </div>
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">Cəmi ədəd</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(totalPieces)}</dd>
              </div>
            </dl>
            {box.description ? <p className="mt-4 text-sm text-zinc-700">{box.description}</p> : null}
          </section>

          {qrDataUrl ? (
            <section className="panel-pad">
              <h2 className="mb-3 text-base font-bold text-zinc-950">QR kod</h2>
              <img src={qrDataUrl} alt={`${box.code} üçün QR kod`} className="h-[260px] w-[260px] rounded-md border border-zinc-200" />
              <p className="mt-3 break-all text-xs text-zinc-600">{boxUrl}</p>
            </section>
          ) : null}

          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">Mövcud hissəni bu qutuya əlavə et</h2>
            <AddStockForm products={products} boxes={boxes} storageBoxId={box.id} redirectTo={redirectTo} title="Qutuya hissə əlavə et" />
          </section>

          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">Yeni hissəni birbaşa bu qutuda yarat</h2>
            <form action={addNewProductToBoxAction} className="grid gap-3">
              <input type="hidden" name="storageBoxId" value={box.id} />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                Hissənin adı
                <input name="name" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  Kateqoriya
                  <input name="category" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
                </label>
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  Say
                  <input
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    required
                    className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
                  />
                </label>
              </div>
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                Axtarış sözləri
                <input name="synonyms" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
              </label>
              <div className="grid gap-3 sm:grid-cols-1">
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  Minimum stok
                  <input
                    name="minStock"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue="0"
                    className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
                  />
                </label>
              </div>
              <SubmitButton>Yarat və əlavə et</SubmitButton>
            </form>
          </section>
        </div>

        <section className="panel">
          <div className="border-b border-zinc-200 px-4 py-3">
            <h2 className="font-bold text-zinc-950">{box.code} içindəki hissələr</h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {box.stockItems.length ? (
              box.stockItems.map((item) => (
                <div key={item.id} className="grid gap-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link href={`/products/${item.product.id}`} className="text-lg font-bold text-sky-800">
                        {item.product.name}
                      </Link>
                      <div className="text-sm text-zinc-600">
                        {item.product.category || "Kateqoriya yoxdur"}
                      </div>
                    </div>
                    <div className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-bold text-white">
                      {formatNumber(item.quantity)} ədəd
                    </div>
                  </div>
                  <StockTools
                    productId={item.productId}
                    storageBoxId={box.id}
                    currentQuantity={item.quantity}
                    boxes={boxes}
                    redirectTo={redirectTo}
                  />
                </div>
              ))
            ) : (
              <div className="p-4 text-sm text-zinc-600">Bu qutu boşdur.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
