"use client";

import { ReactNode, useRef } from "react";
import { Plus, X } from "lucide-react";

export function ModalTrigger({
  title,
  triggerLabel,
  children,
  variant = "primary"
}: {
  title: string;
  triggerLabel: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerClass = variant === "primary" ? "primary-button" : "secondary-button";

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={triggerClass}
      >
        {variant === "primary" ? <Plus className="h-4 w-4" aria-hidden="true" /> : null}
        {triggerLabel}
      </button>
      <dialog ref={dialogRef} className="modal-panel w-[min(760px,calc(100vw-2rem))] rounded-lg p-0">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">{title}</h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </dialog>
    </>
  );
}
