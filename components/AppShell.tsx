import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { NavLinks } from "./NavLinks";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-950">
      <aside className="hidden border-r border-zinc-200 bg-zinc-50 lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="border-b border-zinc-200 px-6 py-5">
          <Link href="/" className="block">
            <Image src="/avangard-logo.svg" alt="Avangard Auto Parts" width={210} height={48} priority />
            <div className="mt-2 text-sm text-zinc-500">Mercedes ehtiyat hissələri anbarı</div>
          </Link>
        </div>
        <div className="flex-1 px-4 py-5">
          <NavLinks />
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-zinc-200 bg-zinc-100/95 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/" className="mb-3 block">
            <Image src="/avangard-logo.svg" alt="Avangard Auto Parts" width={170} height={39} priority />
            <div className="mt-1 text-xs text-zinc-500">Mercedes ehtiyat hissələri anbarı</div>
          </Link>
          <NavLinks />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
