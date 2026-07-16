import Link from "next/link";
import { cookies } from "next/headers";
import { AlertTriangle } from "lucide-react";
import { formatNumber } from "../../lib/format";
import { getLowStockProducts } from "../../lib/queries";
import { isLocale, messages, type Locale } from "../../lib/i18n";
import { PageHeader } from "../../components/PageHeader";
import { ScrollReveal } from "../../components/ScrollReveal";

export const dynamic = "force-dynamic";

const lowStockCopy: Record<Locale, {
  title: string;
  description: string;
  current: string;
  minimum: string;
  boxes: string;
  noItems: string;
  critical: string;
}> = {
  az: {
    title: "Az qalanlar",
    description: "Minimum stokdan az və ya ona bərabər olan Mercedes hissələri.",
    current: "Hazırda",
    minimum: "Minimum",
    boxes: "Qutular",
    noItems: "Az qalan hissə yoxdur.",
    critical: "Diqqət"
  },
  de: {
    title: "Niedriger Bestand",
    description: "Mercedes-Teile, deren Bestand unter oder genau auf dem Mindestbestand liegt.",
    current: "Aktuell",
    minimum: "Minimum",
    boxes: "Boxen",
    noItems: "Keine Teile mit niedrigem Bestand.",
    critical: "Achtung"
  },
  en: {
    title: "Low stock",
    description: "Mercedes parts where current stock is below or equal to the minimum level.",
    current: "Current",
    minimum: "Minimum",
    boxes: "Boxes",
    noItems: "No low-stock parts.",
    critical: "Attention"
  },
  ru: {
    title: "Мало на складе",
    description: "Детали Mercedes, где текущий остаток меньше или равен минимальному уровню.",
    current: "Сейчас",
    minimum: "Минимум",
    boxes: "Коробки",
    noItems: "Деталей с низким остатком нет.",
    critical: "Внимание"
  }
};

function productText(product: Awaited<ReturnType<typeof getLowStockProducts>>[number]) {
  return [product.name, product.synonyms, product.description].filter(Boolean).join(" ");
}

function extractModel(product: Awaited<ReturnType<typeof getLowStockProducts>>[number]) {
  const text = productText(product).toUpperCase();
  return ["W211", "W210", "W203", "W202", "W212"].find((model) => text.includes(model)) ?? "-";
}

function extractOem(product: Awaited<ReturnType<typeof getLowStockProducts>>[number]) {
  const match = productText(product).match(/\bA?\d{3}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/i);
  return match?.[0].replace(/\s+/g, "") ?? "-";
}

export default async function LowStockPage() {
  const products = await getLowStockProducts();
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];
  const pageCopy = lowStockCopy[locale];

  return (
    <div>
      <ScrollReveal>
        <PageHeader title={pageCopy.title} description={pageCopy.description} />
      </ScrollReveal>

      <ScrollReveal delay={120}>
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {pageCopy.critical}
            </div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">{products.length} {copy.part.toLowerCase()}</div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[820px] w-full divide-y divide-zinc-200 dark:divide-zinc-800">
              <thead className="bg-zinc-50 dark:bg-zinc-950/50">
                <tr>
                  <th className="table-head">{copy.part}</th>
                  <th className="table-head">{copy.model}</th>
                  <th className="table-head">{copy.oem}</th>
                  <th className="table-head">{pageCopy.current}</th>
                  <th className="table-head">{pageCopy.minimum}</th>
                  <th className="table-head">{pageCopy.boxes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
                {products.map((product) => (
                  <tr key={product.id} className="transition hover:bg-amber-50/60 dark:hover:bg-zinc-800/70">
                    <td className="table-cell min-w-64">
                      <Link href={`/products/${product.id}`} className="font-bold text-zinc-950 hover:text-amber-700 dark:text-zinc-50 dark:hover:text-amber-300">
                        {product.name}
                      </Link>
                    </td>
                    <td className="table-cell">
                      <span className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {extractModel(product)}
                      </span>
                    </td>
                    <td className="table-cell font-mono text-xs">{extractOem(product)}</td>
                    <td className="table-cell font-black text-red-700 dark:text-red-300">{formatNumber(product.total)}</td>
                    <td className="table-cell">{formatNumber(product.minStock)}</td>
                    <td className="table-cell">
                      {product.stockItems.length ? (
                        <div className="flex flex-wrap gap-2">
                          {product.stockItems.map((item) => (
                            <Link key={item.id} href={`/boxes/${item.storageBox.code}`} className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-bold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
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
                    <td className="table-cell" colSpan={6}>{pageCopy.noItems}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
