import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import "./globals.css";
import { AppShell } from "../components/AppShell";
import { ThemeProvider } from "../components/ThemeProvider";
import { isLocale } from "../lib/i18n";

export const metadata: Metadata = {
  title: "Auto Parts Hub",
  description: "Avangard Mercedes ehtiyat hissələri üçün sadə anbar və qutu idarəetmə sistemi.",
  icons: {
    icon: "/avangard-favicon.svg",
    shortcut: "/avangard-favicon.svg",
    apple: "/avangard-favicon.svg"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const cookieLocale = cookies().get("locale")?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : "en";

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AppShell locale={locale}>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
