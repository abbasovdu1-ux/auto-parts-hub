"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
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
  { href: "/", icon: LayoutDashboard },
  { href: "/products", icon: PackageSearch },
  { href: "/boxes", icon: Boxes },
  { href: "/cart", icon: ShoppingCart },
  { href: "/import-export", icon: FileSpreadsheet },
  { href: "/low-stock", icon: TriangleAlert },
  { href: "/movements", icon: History }
];

export function NavLinks({ labels }: { labels: readonly string[] }) {
  const pathname = usePathname();
  const currentPath = pathname ?? "";

  return (
    <nav className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
      {links.map((link, index) => {
        const Icon = link.icon;
        const active = link.href === "/" ? currentPath === "/" : currentPath.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative flex min-h-11 shrink-0 items-center gap-3 overflow-hidden rounded-md px-3 py-2 text-sm font-medium transition ${
              active
                ? "text-white dark:text-zinc-950"
                : "text-zinc-700 hover:bg-white hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
            }`}
          >
            {active ? <motion.span layoutId="sidebar-active" className="absolute inset-0 rounded-md bg-zinc-900 dark:bg-amber-500" transition={{ type: "spring", stiffness: 360, damping: 30 }} /> : null}
            <Icon className="relative h-4 w-4" aria-hidden="true" />
            <span className="relative">{labels[index]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
