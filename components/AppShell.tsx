import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { NavLinks } from "./NavLinks";
import { PreferencesControls } from "./PreferencesControls";
import type { Locale } from "../lib/i18n";
import { messages } from "../lib/i18n";

export function AppShell({ children, locale }: { children: ReactNode; locale: Locale }) {
  const copy = messages[locale];

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-950 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="hidden border-r border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
          <Link href="/" className="block">
            <Image src="/avangard-logo.svg" alt="Avangard Auto Parts" width={210} height={48} priority />
            <div className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{copy.warehouse}</div>
          </Link>
        </div>
        <div className="flex-1 px-4 py-5">
          <NavLinks labels={copy.nav} />
        </div>
        <PreferencesControls locale={locale} />
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-100/95 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 lg:hidden">
          <div className="mb-3 flex items-start justify-between gap-4">
            <Link href="/" className="min-w-0">
              <Image src="/avangard-logo.svg" alt="Avangard Auto Parts" width={170} height={39} priority />
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{copy.warehouse}</div>
            </Link>
            <PreferencesControls locale={locale} compact />
          </div>
          <NavLinks labels={copy.nav} />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
