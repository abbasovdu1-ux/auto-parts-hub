import Link from "next/link";
import { cookies } from "next/headers";
import { cancelCartAction, completeCartAction, removeCartItemAction, updateCartItemQuantityAction } from "../../lib/actions";
import { formatDate, formatNumber } from "../../lib/format";
import { getOpenCart } from "../../lib/queries";
import { FlashMessage } from "../../components/FlashMessage";
import { PageHeader } from "../../components/PageHeader";
import { SubmitButton } from "../../components/SubmitButton";
import { isLocale, messages, type Locale } from "../../lib/i18n";
import { ScrollReveal } from "../../components/ScrollReveal";

export const dynamic = "force-dynamic";

type CartPageProps = {
  searchParams?: {
    message?: string;
    error?: string;
  };
};

const cartCopy: Record<Locale, {
  title: string;
  description: string;
  findPart: string;
  emptyTitle: string;
  emptyText: string;
  update: string;
  remove: string;
  openCart: string;
  created: string;
  totalInCart: string;
  pieces: string;
  complete: string;
  cancel: string;
  saving: string;
  removing: string;
  completing: string;
  cancelling: string;
}> = {
  az: {
    title: "Satış səbəti",
    description: "Kassa deyil. Satılan hissələri stokdan çıxarmaq üçün iş səbətidir.",
    findPart: "Hissə axtar",
    emptyTitle: "Açıq satış səbəti boşdur.",
    emptyText: "Hissəni axtarış səhifəsindən səbətə əlavə et.",
    update: "Yenilə",
    remove: "Sil",
    openCart: "Açıq səbət",
    created: "Yaradıldı",
    totalInCart: "Səbətdə cəmi",
    pieces: "ədəd",
    complete: "Satışı tamamla",
    cancel: "Səbəti ləğv et",
    saving: "Yadda saxlanılır...",
    removing: "Silinir...",
    completing: "Tamamlanır...",
    cancelling: "Ləğv edilir..."
  },
  de: {
    title: "Verkaufskorb",
    description: "Kein Kassensystem, sondern ein Arbeitskorb zum Abbuchen verkaufter Teile.",
    findPart: "Teil suchen",
    emptyTitle: "Der offene Verkaufskorb ist leer.",
    emptyText: "Füge ein Teil über die Suche zum Korb hinzu.",
    update: "Aktualisieren",
    remove: "Entfernen",
    openCart: "Offener Korb",
    created: "Erstellt",
    totalInCart: "Im Korb gesamt",
    pieces: "Stück",
    complete: "Verkauf abschließen",
    cancel: "Korb abbrechen",
    saving: "Speichert...",
    removing: "Entfernt...",
    completing: "Schließt ab...",
    cancelling: "Bricht ab..."
  },
  en: {
    title: "Sales cart",
    description: "Not a cash register. This is a work cart for removing sold parts from stock.",
    findPart: "Find part",
    emptyTitle: "The open sales cart is empty.",
    emptyText: "Add a part from the search page.",
    update: "Update",
    remove: "Remove",
    openCart: "Open cart",
    created: "Created",
    totalInCart: "Total in cart",
    pieces: "pcs",
    complete: "Complete sale",
    cancel: "Cancel cart",
    saving: "Saving...",
    removing: "Removing...",
    completing: "Completing...",
    cancelling: "Cancelling..."
  },
  ru: {
    title: "Корзина продаж",
    description: "Это не касса, а рабочая корзина для списания проданных деталей со склада.",
    findPart: "Найти деталь",
    emptyTitle: "Открытая корзина продаж пустая.",
    emptyText: "Добавь деталь в корзину со страницы поиска.",
    update: "Обновить",
    remove: "Удалить",
    openCart: "Открытая корзина",
    created: "Создана",
    totalInCart: "Всего в корзине",
    pieces: "шт.",
    complete: "Завершить продажу",
    cancel: "Отменить корзину",
    saving: "Сохраняется...",
    removing: "Удаляется...",
    completing: "Завершается...",
    cancelling: "Отменяется..."
  }
};

export default async function CartPage({ searchParams }: CartPageProps) {
  const cart = await getOpenCart();
  const totalPieces = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];
  const pageCopy = cartCopy[locale];

  return (
    <div>
      <ScrollReveal>
        <PageHeader title={pageCopy.title} description={pageCopy.description}>
          <Link href="/" className="secondary-button min-h-10">{pageCopy.findPart}</Link>
        </PageHeader>
      </ScrollReveal>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      {!cart || cart.items.length === 0 ? (
        <ScrollReveal delay={120}>
          <div className="panel-pad">
            <div className="font-semibold text-zinc-950 dark:text-zinc-50">{pageCopy.emptyTitle}</div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{pageCopy.emptyText}</p>
          </div>
        </ScrollReveal>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
          <ScrollReveal delay={100}>
            <div className="overflow-x-auto panel">
              <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
                <thead className="bg-zinc-50 dark:bg-zinc-950/50">
                  <tr>
                    <th className="table-head">{copy.part}</th>
                    <th className="table-head">{copy.box}</th>
                    <th className="table-head">{copy.quantity}</th>
                    <th className="table-head">{copy.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                  {cart.items.map((item) => (
                    <tr key={item.id}>
                      <td className="table-cell">
                        <Link href={`/products/${item.product.id}`} className="font-semibold text-amber-700 dark:text-amber-300">{item.product.name}</Link>
                      </td>
                      <td className="table-cell">
                        <Link href={`/boxes/${item.storageBox.code}`} className="font-semibold text-amber-700 dark:text-amber-300">{item.storageBox.code}</Link>
                      </td>
                      <td className="table-cell">{formatNumber(item.quantity)}</td>
                      <td className="table-cell">
                        <div className="flex flex-wrap gap-2">
                          <form action={updateCartItemQuantityAction} className="flex gap-2">
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="redirectTo" value="/cart" />
                            <input name="quantity" type="number" min="0" step="1" defaultValue={item.quantity} className="field h-9 w-20" />
                            <SubmitButton className="secondary-button min-h-9" pendingText={pageCopy.saving}>{pageCopy.update}</SubmitButton>
                          </form>
                          <form action={removeCartItemAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <SubmitButton className="inline-flex min-h-9 items-center justify-center rounded-md bg-red-700 px-3 py-1 text-sm font-semibold text-white transition hover:bg-red-800" pendingText={pageCopy.removing}>
                              {pageCopy.remove}
                            </SubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={180}>
            <aside className="panel-pad h-fit">
              <div className="text-sm text-zinc-500 dark:text-zinc-400">{pageCopy.openCart}</div>
              <div className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{pageCopy.created}: {formatDate(cart.createdAt)}</div>
              <div className="mt-5 rounded-md bg-zinc-50 p-4 dark:bg-zinc-950">
                <div className="text-sm text-zinc-500 dark:text-zinc-400">{pageCopy.totalInCart}</div>
                <div className="mt-1 text-3xl font-black text-zinc-950 dark:text-zinc-50">{formatNumber(totalPieces)} {pageCopy.pieces}</div>
              </div>
              <div className="mt-4 grid gap-2">
                <form action={completeCartAction}>
                  <input type="hidden" name="cartId" value={cart.id} />
                  <SubmitButton className="inline-flex min-h-10 w-full items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800" pendingText={pageCopy.completing}>
                    {pageCopy.complete}
                  </SubmitButton>
                </form>
                <form action={cancelCartAction}>
                  <input type="hidden" name="cartId" value={cart.id} />
                  <SubmitButton className="secondary-button w-full" pendingText={pageCopy.cancelling}>{pageCopy.cancel}</SubmitButton>
                </form>
              </div>
            </aside>
          </ScrollReveal>
        </div>
      )}
    </div>
  );
}
