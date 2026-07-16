import Link from "next/link";
import { cookies } from "next/headers";
import { Search, Trash2 } from "lucide-react";
import { deleteBoxAction, saveBoxAction } from "../../lib/actions";
import { formatNumber } from "../../lib/format";
import { getBoxes } from "../../lib/queries";
import { isLocale, messages } from "../../lib/i18n";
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
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];
  const boxesCopy = {
    az: {
      title: "Qutular",
      description: "Fiziki qutuları kodla idarə et: B-001, B-025 və s.",
      missing: "kodlu qutu yoxdur.",
      code: "Kod",
      locationNote: "Yer qeydi",
      descriptionLabel: "Təsvir",
      createBox: "Qutu yarat",
      openBox: "Qutunu aç",
      addBox: "Yeni qutu əlavə et",
      searchBoxes: "Qutularda axtar",
      placeholder: "B-025, rəf, səbət...",
      pieces: "Ədəd",
      noBoxes: "Qutu tapılmadı.",
      saveBox: "Qutunu yadda saxla",
      boxAdd: "Qutu əlavə et",
      locationPlaceholder: "sol rəf, ikinci sıra",
      deleting: "Silinir..."
    },
    de: {
      title: "Boxen",
      description: "Physische Lagerboxen per Code verwalten: B-001, B-025 usw.",
      missing: "existiert noch nicht.",
      code: "Code",
      locationNote: "Standortnotiz",
      descriptionLabel: "Beschreibung",
      createBox: "Box erstellen",
      openBox: "Box öffnen",
      addBox: "Neue Box hinzufügen",
      searchBoxes: "Boxen suchen",
      placeholder: "B-025, Regal, Korb...",
      pieces: "Einheiten",
      noBoxes: "Keine Box gefunden.",
      saveBox: "Box speichern",
      boxAdd: "Box hinzufügen",
      locationPlaceholder: "linkes Regal, zweite Reihe",
      deleting: "Wird gelöscht..."
    },
    en: {
      title: "Boxes",
      description: "Manage physical storage boxes by code: B-001, B-025, and more.",
      missing: "box does not exist yet.",
      code: "Code",
      locationNote: "Location note",
      descriptionLabel: "Description",
      createBox: "Create box",
      openBox: "Open box",
      addBox: "Add new box",
      searchBoxes: "Search boxes",
      placeholder: "B-025, shelf, cart...",
      pieces: "Units",
      noBoxes: "No box found.",
      saveBox: "Save box",
      boxAdd: "Add box",
      locationPlaceholder: "left shelf, second row",
      deleting: "Deleting..."
    },
    ru: {
      title: "Коробки",
      description: "Управляйте физическими коробками по коду: B-001, B-025 и т.д.",
      missing: "коробка ещё не существует.",
      code: "Код",
      locationNote: "Место",
      descriptionLabel: "Описание",
      createBox: "Создать коробку",
      openBox: "Открыть коробку",
      addBox: "Добавить коробку",
      searchBoxes: "Поиск по коробкам",
      placeholder: "B-025, полка, корзина...",
      pieces: "Единиц",
      noBoxes: "Коробка не найдена.",
      saveBox: "Сохранить коробку",
      boxAdd: "Добавить коробку",
      locationPlaceholder: "левая полка, второй ряд",
      deleting: "Удаляем..."
    }
  }[locale];

  return (
    <div>
      <PageHeader title={boxesCopy.title} description={boxesCopy.description} />
      <FlashMessage message={searchParams?.message} error={searchParams?.error} />

      {missingBox ? (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-4">
          <div className="font-semibold text-amber-950">{missingBox} {boxesCopy.missing}</div>
          <form action={saveBoxAction} className="mt-3 grid gap-3 sm:grid-cols-[160px_1fr_1fr_auto] sm:items-end">
            <input type="hidden" name="redirectTo" value="/boxes" />
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              {boxesCopy.code}
              <input
                name="code"
                defaultValue={missingBox}
                className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              {boxesCopy.locationNote}
              <input name="locationNote" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
            </label>
            <label className="grid gap-1 text-sm font-medium text-zinc-700">
              {boxesCopy.descriptionLabel}
              <input name="description" className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm" />
            </label>
            <SubmitButton>{boxesCopy.createBox}</SubmitButton>
          </form>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="grid content-start gap-4">
          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">{boxesCopy.openBox}</h2>
            <BoxOpenForm copy={{ label: copy.openBox, placeholder: `${boxesCopy.code}: B-025`, submit: copy.openBox }} />
          </section>
          <section className="panel-pad">
            <h2 className="mb-3 text-base font-bold text-zinc-950">{boxesCopy.addBox}</h2>
            <BoxForm redirectTo="/boxes" copy={boxesCopy} />
          </section>
        </div>

        <div className="grid gap-4">
          <form action="/boxes" className="panel-pad">
            <label htmlFor="boxSearch" className="mb-2 block text-sm font-semibold text-zinc-700">
              {boxesCopy.searchBoxes}
            </label>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="boxSearch"
                  name="q"
                  defaultValue={query}
                  placeholder={boxesCopy.placeholder}
                  className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none ring-zinc-900 focus:ring-2"
                />
              </div>
              <button className="min-h-11 rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white hover:bg-zinc-700">
                {copy.search}
              </button>
            </div>
          </form>

          <div className="overflow-x-auto panel">
            <table className="min-w-full divide-y divide-zinc-200">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="table-head">{boxesCopy.code}</th>
                  <th className="table-head">{copy.location}</th>
                  <th className="table-head">{copy.part}</th>
                  <th className="table-head">{boxesCopy.pieces}</th>
                  <th className="table-head">{copy.actions}</th>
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
                            {copy.open}
                          </Link>
                          <details className="rounded-md border border-zinc-200 bg-zinc-50">
                            <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-zinc-800">{copy.edit}</summary>
                            <div className="w-[min(620px,calc(100vw-3rem))] border-t border-zinc-200 p-3">
                              <BoxForm
                                id={box.id}
                                code={box.code}
                                locationNote={box.locationNote}
                                description={box.description}
                                redirectTo="/boxes"
                                copy={boxesCopy}
                              />
                            </div>
                          </details>
                          <form action={deleteBoxAction}>
                            <input type="hidden" name="id" value={box.id} />
                            <input type="hidden" name="redirectTo" value="/boxes" />
                            <SubmitButton className="min-h-9 bg-red-700 px-3 py-1 hover:bg-red-800" pendingText={boxesCopy.deleting}>
                              <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                              {copy.delete}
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
                      {boxesCopy.noBoxes}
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
  redirectTo,
  copy
}: {
  id?: string;
  code?: string;
  locationNote?: string | null;
  description?: string | null;
  redirectTo: string;
  copy: {
    code: string;
    locationNote: string;
    descriptionLabel: string;
    locationPlaceholder: string;
    saveBox: string;
    boxAdd: string;
  };
}) {
  return (
    <form action={saveBoxAction} className="grid gap-3">
      <input type="hidden" name="id" value={id ?? ""} />
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        {copy.code}
        <input
          name="code"
          required
          defaultValue={code ?? ""}
          placeholder="B-001"
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        {copy.locationNote}
        <input
          name="locationNote"
          defaultValue={locationNote ?? ""}
          placeholder={copy.locationPlaceholder}
          className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-sm"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium text-zinc-700">
        {copy.descriptionLabel}
        <textarea
          name="description"
          defaultValue={description ?? ""}
          rows={3}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm"
        />
      </label>
      <SubmitButton>{id ? copy.saveBox : copy.boxAdd}</SubmitButton>
    </form>
  );
}
