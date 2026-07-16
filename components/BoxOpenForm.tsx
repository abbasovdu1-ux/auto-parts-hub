import { Search } from "lucide-react";
import { openBoxAction } from "../lib/actions";
import { SubmitButton } from "./SubmitButton";

type BoxOpenFormCopy = {
  label?: string;
  placeholder?: string;
  submit?: string;
  pending?: string;
};

export function BoxOpenForm({ compact = false, copy }: { compact?: boolean; copy?: BoxOpenFormCopy }) {
  const text = {
    label: copy?.label ?? "Qutunu aç",
    placeholder: copy?.placeholder ?? "Qutu kodu yaz: B-025",
    submit: copy?.submit ?? "Aç",
    pending: copy?.pending ?? "Açılır..."
  };

  return (
    <form action={openBoxAction} className={`flex w-full gap-2 ${compact ? "" : "max-w-xl"}`}>
      <label className="sr-only" htmlFor={compact ? "boxCodeCompact" : "boxCode"}>
        {text.label}
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          id={compact ? "boxCodeCompact" : "boxCode"}
          name="boxCode"
          placeholder={text.placeholder}
          className="h-11 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm outline-none ring-zinc-900 transition focus:ring-2"
        />
      </div>
      <SubmitButton className="primary-button min-h-11 px-5" pendingText={text.pending}>
        {text.submit}
      </SubmitButton>
    </form>
  );
}
