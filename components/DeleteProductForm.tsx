"use client";

import { Trash2 } from "lucide-react";
import { deleteProductAction } from "../lib/actions";
import { SubmitButton } from "./SubmitButton";

export function DeleteProductForm({
  id,
  label,
  confirmMessage
}: {
  id: string;
  label: string;
  confirmMessage: string;
}) {
  return (
    <form
      action={deleteProductAction}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="redirectTo" value="/products" />
      <SubmitButton className="inline-flex min-h-9 items-center justify-center rounded-md bg-red-700 px-3 py-1 text-sm font-semibold text-white transition hover:bg-red-800" pendingText="...">
        <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
        {label}
      </SubmitButton>
    </form>
  );
}
