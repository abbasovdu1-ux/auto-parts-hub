import Link from "next/link";
import { cookies } from "next/headers";
import { AlertTriangle, BarChart3, PackagePlus, Search, ShoppingCart, Warehouse } from "lucide-react";
import { addToCartAction } from "../lib/actions";
import { formatNumber } from "../lib/format";
import { getDashboardProducts, getDashboardStats, totalQuantity } from "../lib/queries";
import { BoxOpenForm } from "../components/BoxOpenForm";
import { FlashMessage } from "../components/FlashMessage";
import { PageHeader } from "../components/PageHeader";
import { SubmitButton } from "../components/SubmitButton";
import { isLocale, messages } from "../lib/i18n";
import { HeroPartScene } from "../components/HeroPartScene";
import { ScrollReveal } from "../components/ScrollReveal";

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
  const stats = await getDashboardStats();
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];
  const dashboardCopy = {
    az: { boxPlaceholder: "Qutu kodu yaz: B-025", boxPending: "Açılır...", cartPending: "Əlavə edilir..." },
    de: { boxPlaceholder: "Boxcode eingeben: B-025", boxPending: "Wird geöffnet...", cartPending: "Wird hinzugefügt..." },
    en: { boxPlaceholder: "Enter box code: B-025", boxPending: "Opening...", cartPending: "Adding..." },
    ru: { boxPlaceholder: "Введите код коробки: B-025", boxPending: "Открываем...", cartPending: "Добавляем..." }
  }[locale];

  const statCards = [
    { label: copy.totalParts, value: stats.totalParts, icon: BarChart3, tone: "text-amber-600" },
    { label: copy.totalUnits, value: stats.totalUnits, icon: Warehouse, tone: "text-zinc-700 dark:text-zinc-200" },
    { label: copy.lowStockParts, value: stats.lowStockParts, icon: AlertTriangle, tone: "text-red-600" },
    { label: copy.salesToday, value: stats.salesToday, icon: ShoppingCart, tone: "text-emerald-600" }
  ];

  return (
    <div>
      <ScrollReveal>
        <section className="hero-band">
          <div className="grid min-h-[280px] gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col justify-center px-5 py-6 sm:px-7 lg:py-8">
              <div className="mb-3 inline-flex w-fit rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
                Avangard Auto Parts
              </div>
              <h1 className="max-w-2xl text-3xl font-black leading-tight text-white sm:text-4xl">
                {copy.searchTitle}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300 sm:text-base">
                {copy.searchDescription}
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-zinc-300">
                <span className="rounded-md bg-white/10 px-3 py-2">W211</span>
                <span className="rounded-md bg-white/10 px-3 py-2">W210</span>
                <span className="rounded-md bg-white/10 px-3 py-2">W203</span>
                <span className="rounded-md bg-amber-400 px-3 py-2 text-zinc-950">OEM</span>
              </div>
            </div>
            <HeroPartScene />
          </div>
        </section>
      </ScrollReveal>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      <ScrollReveal delay={120}>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="panel-pad dashboard-stat flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{item.label}</div>
                <div className="mt-1 text-2xl font-black text-zinc-950 dark:text-zinc-50">{formatNumber(item.value)}</div>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-md bg-zinc-100 dark:bg-zinc-800 ${item.tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>
      </ScrollReveal>

      <ScrollReveal delay={180}>
      <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
        <form action="/" className="panel-pad search-panel">
          <label htmlFor="q" className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            1. {copy.searchPart}
          </label>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input id="q" name="q" defaultValue={query} placeholder={copy.searchPlaceholder} autoFocus className="field h-14 pl-12 pr-4 text-lg" />
            </div>
            <button className="primary-button min-h-14 px-5">{copy.search}</button>
          </div>
        </form>

        <div className="panel-pad min-h-[130px]">
          <div className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-200">2. {copy.openBoxStep}</div>
          <BoxOpenForm compact copy={{ label: copy.openBox, placeholder: dashboardCopy.boxPlaceholder, submit: copy.openBox, pending: dashboardCopy.boxPending }} />
        </div>
      </div>
      </ScrollReveal>

      <div className="mt-5 grid gap-4">
        {products.length === 0 ? (
          <div className="panel-pad text-sm text-zinc-600 dark:text-zinc-300">{copy.noResults}</div>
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
                        <h2 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">{product.name}</h2>
                        <div className="mt-1 flex flex-wrap gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                          <span>{copy.total}: {formatNumber(total)}</span>
                        </div>
                      </div>
                      {total <= product.minStock ? (
                        <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-200">
                          {copy.low}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-md border border-zinc-200 dark:border-zinc-800">
                      <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
                        <thead className="bg-zinc-50 dark:bg-zinc-950/50">
                          <tr>
                            <th className="table-head">{copy.box}</th>
                            <th className="table-head">{copy.count}</th>
                            <th className="table-head">{copy.location}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                          {availableStock.length ? (
                            availableStock.map((item) => (
                              <tr key={item.id}>
                                <td className="table-cell">
                                  <Link href={`/boxes/${item.storageBox.code}`} className="font-semibold text-amber-700 dark:text-amber-300">
                                    {item.storageBox.code}
                                  </Link>
                                </td>
                                <td className="table-cell">{formatNumber(item.quantity)}</td>
                                <td className="table-cell">{item.storageBox.locationNote || "-"}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td className="table-cell" colSpan={3}>{copy.noStock}</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid content-start gap-2">
                    <form action={addToCartAction} className="grid gap-2 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950">
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="redirectTo" value={`/${query ? `?q=${encodeURIComponent(query)}` : ""}`} />
                      <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        {copy.sellFrom}
                        <select name="storageBoxId" disabled={availableStock.length === 0} required className="field h-10">
                          {availableStock.map((item) => (
                            <option key={item.id} value={item.storageBoxId}>
                              {item.storageBox.code} ({item.quantity})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        {copy.quantity}
                        <input name="quantity" type="number" min="1" step="1" defaultValue="1" disabled={availableStock.length === 0} className="field h-10" />
                      </label>
                      <SubmitButton disabled={availableStock.length === 0} pendingText={dashboardCopy.cartPending}>
                        <PackagePlus className="mr-2 h-4 w-4" aria-hidden="true" />
                        {copy.addToCart}
                      </SubmitButton>
                    </form>
                    <Link href={`/products/${product.id}`} className="secondary-button min-h-10">{copy.openPart}</Link>
                    <Link href={`/products/${product.id}#stock`} className="secondary-button min-h-10">{copy.changeStock}</Link>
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
