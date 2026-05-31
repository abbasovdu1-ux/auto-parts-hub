"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  PackageSearch,
  ShoppingCart,
  TriangleAlert
} from "lucide-react";

const links = [
  { href: "/", label: "Axtarış", icon: LayoutDashboard },
  { href: "/products", label: "Hissələr", icon: PackageSearch },
  { href: "/boxes", label: "Qutular", icon: Boxes },
  { href: "/cart", label: "Satış səbəti", icon: ShoppingCart },
  { href: "/import-export", label: "Excel", icon: FileSpreadsheet },
  { href: "/low-stock", label: "Az qalanlar", icon: TriangleAlert },
  { href: "/movements", label: "Tarixçə", icon: History }
];

export function NavLinks() {
  const pathname = usePathname();
  const currentPath = pathname ?? "";

  return (
    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
      {links.map((link) => {
        const Icon = link.icon;
        const active = link.href === "/" ? currentPath === "/" : currentPath.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
              active ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-white hover:text-zinc-950"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
