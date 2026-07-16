"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import type { Locale } from "../lib/i18n";
import { locales, messages } from "../lib/i18n";

export function PreferencesControls({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const copy = messages[locale];

  useEffect(() => setMounted(true), []);

  function changeLocale(nextLocale: string) {
    document.cookie = `locale=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  }

  const themeOptions = [
    { value: "light", label: copy.light, Icon: Sun },
    { value: "dark", label: copy.dark, Icon: Moon },
    { value: "system", label: copy.system, Icon: Monitor }
  ];

  return (
    <div className={compact ? "flex items-end gap-2" : "grid gap-3 border-t border-zinc-200 p-4 dark:border-zinc-800"}>
      <label className={`${compact ? "w-24" : ""} grid gap-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400`}>
        {copy.language}
        <select
          aria-label={copy.language}
          value={locale}
          onChange={(event) => changeLocale(event.target.value)}
          className="h-10 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-800 outline-none focus:border-amber-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          {locales.map((item) => (
            <option key={item} value={item}>
              {item.toUpperCase()}
            </option>
          ))}
        </select>
      </label>

      <div className={compact ? "min-w-28" : ""}>
        <div className="mb-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">{copy.theme}</div>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-200 p-1 dark:bg-zinc-800">
          {themeOptions.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={mounted && theme === value}
              onClick={() => setTheme(value)}
              className={`grid h-9 place-items-center rounded-md transition ${
                mounted && theme === value
                  ? "bg-white text-amber-700 shadow-sm dark:bg-zinc-700 dark:text-amber-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
