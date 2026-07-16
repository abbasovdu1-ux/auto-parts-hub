import { Download } from "lucide-react";
import { cookies } from "next/headers";
import { applyImportAction } from "../../lib/actions";
import { FlashMessage } from "../../components/FlashMessage";
import { ImportPreview } from "../../components/ImportPreview";
import { PageHeader } from "../../components/PageHeader";
import { ScrollReveal } from "../../components/ScrollReveal";
import { isLocale, type Locale } from "../../lib/i18n";

type ImportExportPageProps = {
  searchParams?: {
    message?: string;
    error?: string;
    importErrors?: string;
  };
};

const excelCopy: Record<Locale, {
  title: string;
  description: string;
  exportTitle: string;
  importTitle: string;
  exports: Record<string, string>;
}> = {
  az: {
    title: "Excel",
    description: "Excel-dən əvvəlcə ön baxış et, sonra anbara tətbiq et.",
    exportTitle: "Excel yüklə",
    importTitle: "Ön baxışla import",
    exports: {
      inventory: "Tam anbar Excel faylı",
      products: "Hissələr",
      boxes: "Qutular",
      stock: "Stok sayları",
      "low-stock": "Az qalanlar",
      movements: "Stok tarixçəsi"
    }
  },
  de: {
    title: "Excel",
    description: "Prüfe Excel-Dateien zuerst in der Vorschau und übernimm sie dann ins Lager.",
    exportTitle: "Excel exportieren",
    importTitle: "Import mit Vorschau",
    exports: {
      inventory: "Komplette Lagerdatei",
      products: "Teile",
      boxes: "Boxen",
      stock: "Bestände",
      "low-stock": "Niedriger Bestand",
      movements: "Bestandsverlauf"
    }
  },
  en: {
    title: "Excel",
    description: "Preview Excel data first, then apply it to the warehouse.",
    exportTitle: "Download Excel",
    importTitle: "Import with preview",
    exports: {
      inventory: "Full warehouse file",
      products: "Parts",
      boxes: "Boxes",
      stock: "Stock quantities",
      "low-stock": "Low stock",
      movements: "Stock history"
    }
  },
  ru: {
    title: "Excel",
    description: "Сначала проверь Excel в предпросмотре, потом примени данные к складу.",
    exportTitle: "Скачать Excel",
    importTitle: "Импорт с предпросмотром",
    exports: {
      inventory: "Полный файл склада",
      products: "Запчасти",
      boxes: "Коробки",
      stock: "Остатки",
      "low-stock": "Мало на складе",
      movements: "История склада"
    }
  }
};

const exportKinds = ["inventory", "products", "boxes", "stock", "low-stock", "movements"] as const;

export default function ImportExportPage({ searchParams }: ImportExportPageProps) {
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = excelCopy[locale];

  return (
    <div>
      <ScrollReveal>
        <PageHeader title={copy.title} description={copy.description} />
      </ScrollReveal>
      <FlashMessage message={searchParams?.message} error={searchParams?.error} details={searchParams?.importErrors} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <ScrollReveal delay={100}>
          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950 dark:text-zinc-50">{copy.exportTitle}</h2>
            <div className="grid gap-2">
              {exportKinds.map((kind) => (
                <a key={kind} href={`/api/export?kind=${kind}`} className="secondary-button min-h-10 justify-between">
                  <span>{copy.exports[kind]}</span>
                  <Download className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={160}>
          <section>
            <h2 className="mb-3 text-base font-bold text-zinc-950 dark:text-zinc-50">{copy.importTitle}</h2>
            <ImportPreview applyAction={applyImportAction} locale={locale} />
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
