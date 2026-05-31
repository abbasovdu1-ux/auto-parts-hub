import Link from "next/link";
import { Search, Trash2 } from "lucide-react";
import { deleteBoxAction, saveBoxAction } from "../../lib/actions";
import { formatNumber } from "../../lib/format";
import { getBoxes } from "../../lib/queries";
import { BoxOpenForm } from "../../components/BoxOpenForm";
import { FlashMessage } from "../../components/FlashMessage";
import { PageHeader } from "../../components/PageHeader";
import { SubmitButton } from "../../components/SubmitButton";

export const dynamic = "force-dynamic";

type BoxesPageProps = {
  searchParams?: {
    q?: string;
    message?: string;
    error?: string;
    missingBox?: string;
  };
};

export default async function BoxesPage({ searchParams }: BoxesPageProps) {
  const query = searchParams?.q ?? "";
  const boxes = await getBoxes(query);
  const missingBox = searchParams?.missingBox;

  return (
    <div>
      <PageHeader title="Qutular" description="Fiziki qutuları kodla idarə et: B-001, B-025 və s." />
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      {missingBox ? (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-4">
          <div className="font-semibold text-amber-950">{missingBox} kodlu qutu yoxdur.</div>
          <form action={saveBoxAction} className="mt-3 grid gap-3 sm:grid-cols-[160px_1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="redirectTo" value="/boxes" />
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              Kod
              <input
                name="code"
                defaultValue={missingBox}
                className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              Yer qeydi
              <input name="locationNote" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
            </label>
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              Təsvir
              <input name="description" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
            </label>
            <SubmitButton>Qutu yarat</SubmitButton>
          </form>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">Qutunu aç</h2>
            <BoxOpenForm />
          </section>
          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">Yeni qutu əlavə et</h2>
            <BoxForm redirectTo="/boxes" />
          </section>
        </div>

        <div className="grid gap-4">
          <form action="/boxes" className="panel-pad">
            <label htmlFor="boxSearch" className="mb-2 block text-sm font-semibold text-zinc-700">
              Qutularda axtar
            </label>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="boxSearch"
                  name="q"
                  defaultValue={query}
                  placeholder="B-025, rəf, səbət..."
                  className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none ring-zinc-900 focus:ring-2"
                />
              </div>
              <button className="min-h-11 rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-700">
                Axtar
              </button>
            </div>
          </form>

          <div className="overflow-x-auto panel">
            <table className="min-w-full divide-y divide-zinc-200">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="table-head">Kod</th>
                  <th className="table-head">Yer</th>
                  <th className="table-head">Hissə</th>
                  <th className="table-head">Ədəd</th>
                  <th className="table-head">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 bg-white">
                {boxes.map((box) => {
                  const pieces = box.stockItems.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <tr key={box.id}>
                      <td className="table-cell">
                        <Link href={`/boxes/${box.code}`} className="font-bold text-sky-800">
                          {box.code}
                        </Link>
                        {box.description ? <div className="mt-1 text-xs text-zinc-500">{box.description}</div> : null}
                      </td>
                      <td className="table-cell">{box.locationNote || "-"}</td>
                      <td className="table-cell">{formatNumber(box.stockItems.length)}</td>
                      <td className="table-cell">{formatNumber(pieces)}</td>
                      <td className="table-cell">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/boxes/${box.code}`}
                            className="inline-flex min-h-9 items-center rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm font-semibold text-zinc-800"
                          >
                            Aç
                          </Link>
                          <details className="rounded-md border border-zinc-200 bg-zinc-50">
                            <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-zinc-800">Düzəlt</summary>
                            <div className="w-[min(620px,calc(100vw-3rem))] border-t border-zinc-200 p-3">
                              <BoxForm
                                id={box.id}
                                code={box.code}
                                locationNote={box.locationNote}
                                description={box.description}
                                redirectTo="/boxes"
                              />
                            </div>
                          </details>
                          <form action={deleteBoxAction}>
                            <input type="hidden" name="id" value={box.id} />
                            <input type="hidden" name="redirectTo" value="/boxes" />
                            <SubmitButton className="min-h-9 bg-red-700 px-3 py-1 hover:bg-red-800" pendingText="Silinir...">
                              <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                              Sil
                            </SubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {boxes.length === 0 ? (
                  <tr>
                    <td className="table-cell" colSpan={5}>
                      Qutu tapılmadı.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function BoxForm({
  id,
  code,
  locationNote,
  description,
  redirectTo
}: {
  id?: string;
  code?: string;
  locationNote?: string | null;
  description?: string | null;
  redirectTo: string;
}) {
  return (
    <form action={saveBoxAction} className="grid gap-3">
      <input type="hidden" name="id" value={id ?? ""} />
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        Kod
        <input
          name="code"
          required
          defaultValue={code ?? ""}
          placeholder="B-001"
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        Yer qeydi
        <input
          name="locationNote"
          defaultValue={locationNote ?? ""}
          placeholder="sol rəf, ikinci sıra"
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        Təsvir
        <textarea
          name="description"
          defaultValue={description ?? ""}
          rows={3}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
        />
      </label>
      <SubmitButton>{id ? "Qutunu yadda saxla" : "Qutu əlavə et"}</SubmitButton>
    </form>
  );
}
