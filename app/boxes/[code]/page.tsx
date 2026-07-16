import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { addNewProductToBoxAction } from "../../../lib/actions";
import { formatNumber } from "../../../lib/format";
import { getBoxByCode, getBoxOptions, getProductOptions } from "../../../lib/queries";
import { isLocale, messages } from "../../../lib/i18n";
import { FlashMessage } from "../../../components/FlashMessage";
import { PageHeader } from "../../../components/PageHeader";
import { AddStockForm, StockFormsCopy, StockTools } from "../../../components/StockForms";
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
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];

  if (!box) notFound();

  const redirectTo = `/boxes/${box.code}`;
  const totalPieces = box.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  const showQr = searchParams?.qr === "1";
  const requestHeaders = headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const boxUrl = `${protocol}://${host}/boxes/${encodeURIComponent(box.code)}`;
  const qrDataUrl = showQr ? await QRCode.toDataURL(boxUrl, { margin: 1, width: 260 }) : null;
  const detailCopy = {
    az: {
      noLocation: "Yer qeydi yoxdur",
      boxes: "Qutular",
      createQr: "QR kod yarat",
      partTypes: "Hissə növü",
      totalUnits: "Cəmi ədəd",
      addExisting: "Mövcud hissəni bu qutuya əlavə et",
      addToBox: "Qutuya hissə əlavə et",
      createNew: "Yeni hissəni birbaşa bu qutuda yarat",
      name: "Hissənin adı",
      keywords: "Axtarış sözləri",
      minStock: "Minimum stok",
      createAndAdd: "Yarat və əlavə et",
      inside: "içindəki hissələr",
      units: "ədəd",
      empty: "Bu qutu boşdur.",
      qrAlt: "üçün QR kod",
      stock: {
        addTitle: "Stok əlavə et", selectPart: "Hissə", choosePart: "Hissə seç", box: "Qutu", chooseBox: "Qutu seç",
        quantity: "Say", note: "Qeyd", addButton: "Stoka əlavə et", toolsTitle: "Stoku dəyiş", remove: "Çıxar",
        newQuantity: "Yeni say", correct: "Düzəlt", move: "Köçür", targetBox: "Hədəf qutu"
      } satisfies StockFormsCopy
    },
    de: {
      noLocation: "Keine Standortnotiz",
      boxes: "Boxen",
      createQr: "QR-Code erstellen",
      partTypes: "Teilearten",
      totalUnits: "Einheiten gesamt",
      addExisting: "Vorhandenes Teil zu dieser Box hinzufügen",
      addToBox: "Teil zur Box hinzufügen",
      createNew: "Neues Teil direkt in dieser Box erstellen",
      name: "Teilename",
      keywords: "Suchwörter",
      minStock: "Mindestbestand",
      createAndAdd: "Erstellen und hinzufügen",
      inside: "Inhalt",
      units: "Einheiten",
      empty: "Diese Box ist leer.",
      qrAlt: "QR-Code für",
      stock: {
        addTitle: "Bestand hinzufügen", selectPart: "Teil", choosePart: "Teil wählen", box: "Box", chooseBox: "Box wählen",
        quantity: "Anzahl", note: "Notiz", addButton: "Zum Bestand hinzufügen", toolsTitle: "Bestand ändern", remove: "Entnehmen",
        newQuantity: "Neue Anzahl", correct: "Korrigieren", move: "Verschieben", targetBox: "Zielbox"
      } satisfies StockFormsCopy
    },
    en: {
      noLocation: "No location note",
      boxes: "Boxes",
      createQr: "Create QR code",
      partTypes: "Part types",
      totalUnits: "Total units",
      addExisting: "Add an existing part to this box",
      addToBox: "Add part to box",
      createNew: "Create a new part directly in this box",
      name: "Part name",
      keywords: "Search keywords",
      minStock: "Minimum stock",
      createAndAdd: "Create and add",
      inside: "contents",
      units: "units",
      empty: "This box is empty.",
      qrAlt: "QR code for",
      stock: {
        addTitle: "Add stock", selectPart: "Part", choosePart: "Choose part", box: "Box", chooseBox: "Choose box",
        quantity: "Quantity", note: "Note", addButton: "Add to stock", toolsTitle: "Change stock", remove: "Remove",
        newQuantity: "New quantity", correct: "Correct", move: "Move", targetBox: "Target box"
      } satisfies StockFormsCopy
    },
    ru: {
      noLocation: "Место не указано",
      boxes: "Коробки",
      createQr: "Создать QR-код",
      partTypes: "Типов деталей",
      totalUnits: "Всего единиц",
      addExisting: "Добавить существующую деталь в эту коробку",
      addToBox: "Добавить деталь в коробку",
      createNew: "Создать новую деталь сразу в этой коробке",
      name: "Название детали",
      keywords: "Слова для поиска",
      minStock: "Минимальный остаток",
      createAndAdd: "Создать и добавить",
      inside: "содержимое",
      units: "ед.",
      empty: "Эта коробка пустая.",
      qrAlt: "QR-код для",
      stock: {
        addTitle: "Добавить остаток", selectPart: "Деталь", choosePart: "Выберите деталь", box: "Коробка", chooseBox: "Выберите коробку",
        quantity: "Количество", note: "Заметка", addButton: "Добавить на склад", toolsTitle: "Изменить остаток", remove: "Списать",
        newQuantity: "Новое количество", correct: "Исправить", move: "Переместить", targetBox: "Целевая коробка"
      } satisfies StockFormsCopy
    }
  }[locale];

  return (
    <div>
      <PageHeader title={box.code} description={box.locationNote || detailCopy.noLocation}>
        <Link
          href="/boxes"
          className="inline-flex min-h-10 items-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800"
        >
          {detailCopy.boxes}
        </Link>
        <Link
          href={`/boxes/${box.code}?qr=1`}
          className="inline-flex min-h-10 items-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          {detailCopy.createQr}
        </Link>
      </PageHeader>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <section className="panel-pad">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">{detailCopy.partTypes}</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(box.stockItems.length)}</dd>
              </div>
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">{detailCopy.totalUnits}</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(totalPieces)}</dd>
              </div>
            </dl>
            {box.description ? <p className="mt-4 text-sm text-zinc-700">{box.description}</p> : null}
          </section>

          {qrDataUrl ? (
            <section className="panel-pad">
              <h2 className="mb-3 text-base font-bold text-zinc-950">QR kod</h2>
              <img src={qrDataUrl} alt={`${detailCopy.qrAlt} ${box.code}`} className="h-[260px] w-[260px] rounded-md border border-zinc-200" />
              <p className="mt-3 break-all text-xs text-zinc-600">{boxUrl}</p>
            </section>
          ) : null}

          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">{detailCopy.addExisting}</h2>
            <AddStockForm products={products} boxes={boxes} storageBoxId={box.id} redirectTo={redirectTo} title={detailCopy.addToBox} copy={detailCopy.stock} />
          </section>

          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">{detailCopy.createNew}</h2>
            <form action={addNewProductToBoxAction} className="grid gap-3">
              <input type="hidden" name="storageBoxId" value={box.id} />
              <input type="hidden" name="redirectTo" value={redirectTo} />
              <label className="grid gap-1 text-sm font-medium text-zinc-700">
                {detailCopy.name}
                <input name="name" required className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
              </label>
              <div className="grid gap-3 sm:grid-cols-1">
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  {detailCopy.stock.quantity}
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
                {detailCopy.keywords}
                <input name="synonyms" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
              </label>
              <div className="grid gap-3 sm:grid-cols-1">
                <label className="grid gap-1 text-sm font-medium text-zinc-700">
                  {detailCopy.minStock}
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
              <SubmitButton>{detailCopy.createAndAdd}</SubmitButton>
            </form>
          </section>
        </div>

        <section className="panel">
          <div className="border-b border-zinc-200 px-4 py-3">
              <h2 className="font-bold text-zinc-950">{box.code} {detailCopy.inside}</h2>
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
                    </div>
                    <div className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-bold text-white">
                      {formatNumber(item.quantity)} {detailCopy.units}
                    </div>
                  </div>
                  <StockTools
                    productId={item.productId}
                    storageBoxId={box.id}
                    currentQuantity={item.quantity}
                    boxes={boxes}
                    redirectTo={redirectTo}
                    copy={detailCopy.stock}
                  />
                </div>
              ))
            ) : (
              <div className="p-4 text-sm text-zinc-600">{detailCopy.empty}</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
