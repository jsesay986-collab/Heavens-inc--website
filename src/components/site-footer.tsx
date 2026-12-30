import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer className="bg-[#007E21] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-4 lg:px-10">
        <div className="md:col-span-1">
          <p className="flex items-center gap-3 text-lg font-bold tracking-[0.12em]"><Image src="/heavens-logo-transparent.png" alt="" width={48} height={48} className="h-12 w-12 object-contain" />HEAVENS INC.</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/90">{t("brandDescription")}</p>
        </div>
        <div className="grid gap-3 text-sm">
          <Link href="/designers">{t("findDesigners")}</Link>
          <Link href="/contractors">{t("findContractors")}</Link>
          <Link href="/jobs">{t("jobs")}</Link>
          <Link href="/register/professional">{t("joinProfessional")}</Link>
        </div>
        <div className="grid gap-3 text-sm">
          <Link href="/about">{t("about")}</Link>
          <Link href="/contact">{t("contact")}</Link>
          <Link href="/help">{t("help")}</Link>
          <Link href="/how-it-works">{t("howItWorks")}</Link>
        </div>
        <div className="grid gap-3 text-sm">
          <Link href="/legal/terms">{t("terms")}</Link>
          <Link href="/legal/privacy">{t("privacy")}</Link>
          <Link href="/legal/cookies">{t("cookies")}</Link>
          <Link href="/cookie-settings">{t("cookieSettings")}</Link>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-4 text-xs text-white/80 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#FE7F2D]" />{t("underDevelopment")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>
              {t("developedBy")} <a href="https://quozira.com" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2 hover:text-white">quozira.com</a>
              {" "}· <a href="mailto:Develop@quozira.com" className="font-semibold underline underline-offset-2 hover:text-white">Develop@quozira.com</a>
            </p>
            <Link href="/admin" className="font-semibold underline underline-offset-2 hover:text-white">{t("adminLogin")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
