import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "../components/AppShell";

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
  return (
    <html lang="az">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
