import { Download } from "lucide-react";
import { applyImportAction } from "../../lib/actions";
import { FlashMessage } from "../../components/FlashMessage";
import { ImportPreview } from "../../components/ImportPreview";
import { PageHeader } from "../../components/PageHeader";

type ImportExportPageProps = {
  searchParams?: {
    message?: string;
    error?: string;
    importErrors?: string;
  };
};

const exports = [
  { kind: "inventory", label: "Tam anbar Excel faylı" },
  { kind: "products", label: "Hissələr" },
  { kind: "boxes", label: "Qutular" },
  { kind: "stock", label: "Stok sayları" },
  { kind: "low-stock", label: "Az qalanlar" },
  { kind: "movements", label: "Stok tarixçəsi" }
];

export default function ImportExportPage({ searchParams }: ImportExportPageProps) {
  return (
    <div>
      <PageHeader title="Excel" description="Excel-dən əvvəlcə ön baxış et, sonra anbara tətbiq et." />
      <FlashMessage message={searchParams?.message} error={searchParams?.error} details={searchParams?.importErrors} />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <section className="panel-pad">
          <h2 className="mb-3 text-base font-bold text-zinc-950">Excel yüklə</h2>
          <div className="grid gap-2">
            {exports.map((item) => (
              <a
                key={item.kind}
                href={`/api/export?kind=${item.kind}`}
                className="inline-flex min-h-10 items-center justify-between rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                <span>{item.label}</span>
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-zinc-950">Ön baxışla import</h2>
          <ImportPreview applyAction={applyImportAction} />
        </section>
      </div>
    </div>
  );
}
