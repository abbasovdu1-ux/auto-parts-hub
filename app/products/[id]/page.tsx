import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { formatDate, formatNumber } from "../../../lib/format";
import { getBoxOptions, getProductDetail } from "../../../lib/queries";
import { isLocale, messages } from "../../../lib/i18n";
import { FlashMessage } from "../../../components/FlashMessage";
import { PageHeader } from "../../../components/PageHeader";
import { ProductForm } from "../../../components/ProductForm";
import { AddStockForm, StockFormsCopy, StockTools } from "../../../components/StockForms";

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
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];

  if (!product) notFound();

  const total = product.stockItems.reduce((sum, item) => sum + item.quantity, 0);
  const redirectTo = `/products/${product.id}`;
  const detailCopy = {
    az: {
      totalCount: "Cəmi say",
      minStock: "Minimum stok",
      keywords: "Axtarış sözləri",
      note: "Qeyd",
      addStock: "Stok əlavə et",
      editPart: "Hissə məlumatını düzəlt",
      where: "Bu hissə haradadır",
      noLocation: "Yer qeydi yoxdur",
      units: "ədəd",
      notInBoxes: "Bu hissə hələ heç bir qutuya əlavə edilməyib.",
      history: "Stok tarixçəsi",
      date: "Tarix",
      type: "Növ",
      target: "Hədəf",
      noMovements: "Hələ stok əməliyyatı yoxdur.",
      movementTypes: { ADD: "Əlavə", SALE: "Satış", REMOVE: "Çıxarış", CORRECTION: "Düzəliş", MOVE: "Köçürmə", IMPORT: "Import" },
      stock: {
        addTitle: "Stok əlavə et", selectPart: "Hissə", choosePart: "Hissə seç", box: "Qutu", chooseBox: "Qutu seç",
        quantity: "Say", note: "Qeyd", addButton: "Stoka əlavə et", toolsTitle: "Stoku dəyiş", remove: "Çıxar",
        newQuantity: "Yeni say", correct: "Düzəlt", move: "Köçür", targetBox: "Hədəf qutu"
      } satisfies StockFormsCopy
    },
    de: {
      totalCount: "Gesamtanzahl",
      minStock: "Mindestbestand",
      keywords: "Suchwörter",
      note: "Notiz",
      addStock: "Bestand hinzufügen",
      editPart: "Teiledaten bearbeiten",
      where: "Wo liegt dieses Teil?",
      noLocation: "Keine Standortnotiz",
      units: "Einheiten",
      notInBoxes: "Dieses Teil wurde noch keiner Box hinzugefügt.",
      history: "Bestandsverlauf",
      date: "Datum",
      type: "Typ",
      target: "Ziel",
      noMovements: "Noch keine Bestandsbewegungen.",
      movementTypes: { ADD: "Zugang", SALE: "Verkauf", REMOVE: "Entnahme", CORRECTION: "Korrektur", MOVE: "Umbuchung", IMPORT: "Import" },
      stock: {
        addTitle: "Bestand hinzufügen", selectPart: "Teil", choosePart: "Teil wählen", box: "Box", chooseBox: "Box wählen",
        quantity: "Anzahl", note: "Notiz", addButton: "Zum Bestand hinzufügen", toolsTitle: "Bestand ändern", remove: "Entnehmen",
        newQuantity: "Neue Anzahl", correct: "Korrigieren", move: "Verschieben", targetBox: "Zielbox"
      } satisfies StockFormsCopy
    },
    en: {
      totalCount: "Total count",
      minStock: "Minimum stock",
      keywords: "Search keywords",
      note: "Note",
      addStock: "Add stock",
      editPart: "Edit part details",
      where: "Where is this part?",
      noLocation: "No location note",
      units: "units",
      notInBoxes: "This part has not been added to any box yet.",
      history: "Stock history",
      date: "Date",
      type: "Type",
      target: "Target",
      noMovements: "No stock movements yet.",
      movementTypes: { ADD: "Added", SALE: "Sale", REMOVE: "Removed", CORRECTION: "Correction", MOVE: "Moved", IMPORT: "Import" },
      stock: {
        addTitle: "Add stock", selectPart: "Part", choosePart: "Choose part", box: "Box", chooseBox: "Choose box",
        quantity: "Quantity", note: "Note", addButton: "Add to stock", toolsTitle: "Change stock", remove: "Remove",
        newQuantity: "New quantity", correct: "Correct", move: "Move", targetBox: "Target box"
      } satisfies StockFormsCopy
    },
    ru: {
      totalCount: "Всего",
      minStock: "Минимальный остаток",
      keywords: "Слова для поиска",
      note: "Заметка",
      addStock: "Добавить остаток",
      editPart: "Изменить данные детали",
      where: "Где находится эта деталь",
      noLocation: "Место не указано",
      units: "ед.",
      notInBoxes: "Эта деталь ещё не добавлена ни в одну коробку.",
      history: "История склада",
      date: "Дата",
      type: "Тип",
      target: "Цель",
      noMovements: "Операций со складом пока нет.",
      movementTypes: { ADD: "Добавление", SALE: "Продажа", REMOVE: "Списание", CORRECTION: "Коррекция", MOVE: "Перемещение", IMPORT: "Импорт" },
      stock: {
        addTitle: "Добавить остаток", selectPart: "Деталь", choosePart: "Выберите деталь", box: "Коробка", chooseBox: "Выберите коробку",
        quantity: "Количество", note: "Заметка", addButton: "Добавить на склад", toolsTitle: "Изменить остаток", remove: "Списать",
        newQuantity: "Новое количество", correct: "Исправить", move: "Переместить", targetBox: "Целевая коробка"
      } satisfies StockFormsCopy
    }
  }[locale];

  return (
    <div>
      <PageHeader title={product.name} description={copy.part}>
        <Link
          href="/products"
          className="inline-flex min-h-10 items-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800"
        >
          {copy.productsTitle}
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
                <dt className="text-zinc-500">{detailCopy.totalCount}</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(total)}</dd>
              </div>
              <div className="rounded-md bg-zinc-50 p-3">
                <dt className="text-zinc-500">{detailCopy.minStock}</dt>
                <dd className="mt-1 text-xl font-bold text-zinc-950">{formatNumber(product.minStock)}</dd>
              </div>
            </dl>
            {product.synonyms ? (
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase text-zinc-500">{detailCopy.keywords}</div>
                <p className="mt-1 text-sm text-zinc-700">{product.synonyms}</p>
              </div>
            ) : null}
            {product.description ? (
              <div className="mt-4">
                <div className="text-xs font-semibold uppercase text-zinc-500">{detailCopy.note}</div>
                <p className="mt-1 text-sm text-zinc-700">{product.description}</p>
              </div>
            ) : null}
          </section>

          <section className="panel-pad" id="stock">
            <h2 className="mb-3 text-base font-bold text-zinc-950">{detailCopy.addStock}</h2>
            <AddStockForm boxes={boxes} productId={product.id} redirectTo={redirectTo} copy={detailCopy.stock} />
          </section>

          <details className="panel-pad">
            <summary className="cursor-pointer text-sm font-bold text-zinc-900">{detailCopy.editPart}</summary>
            <div className="mt-4">
              <ProductForm product={product} redirectTo={redirectTo} compact />
            </div>
          </details>
        </div>

        <div className="grid gap-4">
          <section className="panel">
            <div className="border-b border-zinc-200 px-4 py-3">
              <h2 className="font-bold text-zinc-950">{detailCopy.where}</h2>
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
                        <div className="text-sm text-zinc-600">{item.storageBox.locationNote || detailCopy.noLocation}</div>
                      </div>
                      <div className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-bold text-white">
                        {formatNumber(item.quantity)} {detailCopy.units}
                      </div>
                    </div>
                    <StockTools
                      productId={product.id}
                      storageBoxId={item.storageBoxId}
                      currentQuantity={item.quantity}
                      boxes={boxes}
                      redirectTo={redirectTo}
                      copy={detailCopy.stock}
                    />
                  </div>
                ))
              ) : (
                <div className="p-4 text-sm text-zinc-600">{detailCopy.notInBoxes}</div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="border-b border-zinc-200 px-4 py-3">
              <h2 className="font-bold text-zinc-950">{detailCopy.history}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-200">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="table-head">{detailCopy.date}</th>
                    <th className="table-head">{detailCopy.type}</th>
                    <th className="table-head">{copy.box}</th>
                    <th className="table-head">{detailCopy.target}</th>
                    <th className="table-head">{copy.quantity}</th>
                    <th className="table-head">{detailCopy.note}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {product.movements.map((movement) => (
                    <tr key={movement.id}>
                      <td className="table-cell">{formatDate(movement.createdAt)}</td>
                      <td className="table-cell">{detailCopy.movementTypes[movement.type]}</td>
                      <td className="table-cell">{movement.storageBox?.code || "-"}</td>
                      <td className="table-cell">{movement.targetStorageBox?.code || "-"}</td>
                      <td className="table-cell">{formatNumber(movement.quantity)}</td>
                      <td className="table-cell">{movement.note || "-"}</td>
                    </tr>
                  ))}
                  {product.movements.length === 0 ? (
                    <tr>
                      <td className="table-cell" colSpan={6}>
                        {detailCopy.noMovements}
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
