import { Search } from "lucide-react";
import { openBoxAction } from "../lib/actions";
import { SubmitButton } from "./SubmitButton";

export function BoxOpenForm({ compact = false }: { compact?: boolean }) {
  return (
    <form action={openBoxAction} className={`flex w-full gap-2 ${compact ? "" : "max-w-xl"}`}>
      <label className="sr-only" htmlFor={compact ? "boxCodeCompact" : "boxCode"}>
        Qutunu aç
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          id={compact ? "boxCodeCompact" : "boxCode"}
          name="boxCode"
          placeholder="Qutu kodu yaz: B-025"
          className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none ring-zinc-900 transition focus:ring-2"
        />
      </div>
      <SubmitButton className="bg-emerald-700 hover:bg-emerald-800" pendingText="Açılır...">
        Aç
      </SubmitButton>
    </form>
  );
}
