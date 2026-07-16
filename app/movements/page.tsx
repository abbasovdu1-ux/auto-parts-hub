import { MovementType } from "@prisma/client";
import Link from "next/link";
import { cookies } from "next/headers";
import { formatDate, formatNumber } from "../../lib/format";
import { getMovements } from "../../lib/queries";
import { PageHeader } from "../../components/PageHeader";
import { isLocale, messages, type Locale } from "../../lib/i18n";
import { ScrollReveal } from "../../components/ScrollReveal";

export const dynamic = "force-dynamic";

type MovementsPageProps = {
  searchParams?: {
    q?: string;
    type?: string;
    date?: string;
  };
};

const historyCopy: Record<Locale, {
  title: string;
  description: string;
  type: string;
  all: string;
  date: string;
  filter: string;
  target: string;
  note: string;
  notFound: string;
  placeholder: string;
  types: Record<MovementType, string>;
}> = {
  az: {
    title: "Stok tarixçəsi",
    description: "Əlavə, satış, düzəliş və köçürmə əməliyyatları burada görünür.",
    type: "Növ",
    all: "Hamısı",
    date: "Tarix",
    filter: "Filtrlə",
    target: "Hədəf",
    note: "Qeyd",
    notFound: "Stok əməliyyatı tapılmadı.",
    placeholder: "Hissə, qutu, qeyd...",
    types: { ADD: "Əlavə", SALE: "Satış", REMOVE: "Çıxarış", CORRECTION: "Düzəliş", MOVE: "Köçürmə", IMPORT: "Import" }
  },
  de: {
    title: "Verlauf",
    description: "Alle Bestandsänderungen, Verkäufe, Korrekturen und Bewegungen.",
    type: "Typ",
    all: "Alle",
    date: "Datum",
    filter: "Filtern",
    target: "Ziel",
    note: "Notiz",
    notFound: "Keine Bestandsbewegungen gefunden.",
    placeholder: "Teil, Box, Notiz...",
    types: { ADD: "Zugang", SALE: "Verkauf", REMOVE: "Abgang", CORRECTION: "Korrektur", MOVE: "Verschiebung", IMPORT: "Import" }
  },
  en: {
    title: "History",
    description: "All stock additions, sales, corrections and movements appear here.",
    type: "Type",
    all: "All",
    date: "Date",
    filter: "Filter",
    target: "Target",
    note: "Note",
    notFound: "No stock movements found.",
    placeholder: "Part, box, note...",
    types: { ADD: "Add", SALE: "Sale", REMOVE: "Remove", CORRECTION: "Correction", MOVE: "Move", IMPORT: "Import" }
  },
  ru: {
    title: "История",
    description: "Здесь отображаются добавления, продажи, корректировки и перемещения остатков.",
    type: "Тип",
    all: "Все",
    date: "Дата",
    filter: "Фильтр",
    target: "Цель",
    note: "Заметка",
    notFound: "Операции по складу не найдены.",
    placeholder: "Деталь, коробка, заметка...",
    types: { ADD: "Добавление", SALE: "Продажа", REMOVE: "Списание", CORRECTION: "Коррекция", MOVE: "Перемещение", IMPORT: "Import" }
  }
};

export default async function MovementsPage({ searchParams }: MovementsPageProps) {
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";
  const copy = messages[locale];
  const pageCopy = historyCopy[locale];
  const movements = await getMovements({
    query: searchParams?.q,
    type: searchParams?.type,
    date: searchParams?.date
  });

  return (
    <div>
      <ScrollReveal>
        <PageHeader title={pageCopy.title} description={pageCopy.description} />
      </ScrollReveal>

      <ScrollReveal delay={100}>
        <form action="/movements" className="panel-pad mb-4 grid gap-3 md:grid-cols-[1fr_180px_180px_auto] md:items-end">
          <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {copy.search}
            <input name="q" defaultValue={searchParams?.q ?? ""} placeholder={pageCopy.placeholder} className="field h-10" />
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {pageCopy.type}
            <select name="type" defaultValue={searchParams?.type ?? ""} className="field h-10">
              <option value="">{pageCopy.all}</option>
              {Object.values(MovementType).map((type) => (
                <option key={type} value={type}>{pageCopy.types[type]}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            {pageCopy.date}
            <input name="date" type="date" defaultValue={searchParams?.date ?? ""} className="field h-10" />
          </label>
          <button className="primary-button min-h-10">{pageCopy.filter}</button>
        </form>
      </ScrollReveal>

      <ScrollReveal delay={160}>
        <div className="overflow-x-auto panel">
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
            <thead className="bg-zinc-50 dark:bg-zinc-950/50">
              <tr>
                <th className="table-head">{pageCopy.date}</th>
                <th className="table-head">{copy.part}</th>
                <th className="table-head">{copy.box}</th>
                <th className="table-head">{pageCopy.target}</th>
                <th className="table-head">{pageCopy.type}</th>
                <th className="table-head">{copy.quantity}</th>
                <th className="table-head">{pageCopy.note}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 bg-white dark:divide-zinc-800 dark:bg-zinc-900">
              {movements.map((movement) => (
                <tr key={movement.id}>
                  <td className="table-cell">{formatDate(movement.createdAt)}</td>
                  <td className="table-cell">
                    <Link href={`/products/${movement.product.id}`} className="font-semibold text-amber-700 dark:text-amber-300">{movement.product.name}</Link>
                  </td>
                  <td className="table-cell">
                    {movement.storageBox ? <Link href={`/boxes/${movement.storageBox.code}`} className="font-semibold text-amber-700 dark:text-amber-300">{movement.storageBox.code}</Link> : "-"}
                  </td>
                  <td className="table-cell">
                    {movement.targetStorageBox ? <Link href={`/boxes/${movement.targetStorageBox.code}`} className="font-semibold text-amber-700 dark:text-amber-300">{movement.targetStorageBox.code}</Link> : "-"}
                  </td>
                  <td className="table-cell">{pageCopy.types[movement.type]}</td>
                  <td className="table-cell">{formatNumber(movement.quantity)}</td>
                  <td className="table-cell">{movement.note || "-"}</td>
                </tr>
              ))}
              {movements.length === 0 ? (
                <tr>
                  <td className="table-cell" colSpan={7}>{pageCopy.notFound}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </ScrollReveal>
    </div>
  );
}
