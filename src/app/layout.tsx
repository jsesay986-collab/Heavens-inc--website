import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic, Noto_Sans_SC } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getLocaleDirection, resolveLocale } from "../../i18n/config";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
});

const notoChinese = Noto_Sans_SC({
  variable: "--font-chinese",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Heavens Inc. | Construction and Property Guidance", template: "%s | Heavens Inc." },
  description: "Construction, land, permit, supervision, contractor, real estate and mortgage guidance in Sierra Leone.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = resolveLocale(await getLocale());
  const messages = await getMessages();
  return (
    <html lang={locale} dir={getLocaleDirection(locale)} className={`${inter.variable} ${notoArabic.variable} ${notoChinese.variable}`}>
      <body className="min-h-full">
        <NextIntlClientProvider messages={messages}>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:m-3 focus:bg-white focus:p-3">Skip to content</a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
