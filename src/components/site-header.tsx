"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "./locale-switcher";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("header");
  const links = [
    [t("home"), "/"],
    [t("findDesigners"), "/designers"],
    [t("findContractors"), "/contractors"],
    [t("jobs"), "/jobs"],
    [t("howItWorks"), "/how-it-works"],
    [t("blog"), "/blog"],
    [t("about"), "/about"],
    [t("contact"), "/contact"],
    [t("help"), "/help"],
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#1EA0EB]/20 bg-white text-[#1EA0EB]">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center px-5 lg:px-8 2xl:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image src="/heavens-logo-transparent.png" alt="" width={54} height={54} className="h-13 w-13 object-contain" priority />
          <span className="max-w-32 text-[15px] font-bold leading-[1.05] tracking-[0.16em]">HEAVENS INC.</span>
        </Link>
        <nav aria-label="Primary" className="mx-auto hidden h-full items-stretch xl:flex">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="flex items-center px-3 text-center text-[13px] leading-4 text-[#1EA0EB] hover:text-[#FE7F2D] 2xl:px-4">
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <LocaleSwitcher />
          <Link href="/login" className="px-2 py-3 text-sm font-semibold text-gray-900 hover:text-[#1EA0EB]">{t("login")}</Link>
          <Link href="/register/account-type" className="bg-[#FE7F2D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#e5721f]">{t("signup")}</Link>
          <Link href="/post-job" className="bg-[#1EA0EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1a8fd4]">{t("postJob")}</Link>
        </div>
        <button className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center xl:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-primary-nav" aria-label={open ? t("closeMenu") : t("openMenu")}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-primary-nav" className="grid max-h-[calc(100vh-80px)] overflow-auto border-t border-[#1EA0EB]/20 bg-white px-5 py-3 xl:hidden">
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-[#1EA0EB]/10 py-4 text-sm">{label}</Link>)}
          <div className="py-4"><LocaleSwitcher /></div>
          <div className="grid grid-cols-2 gap-3 pb-3">
            <Link href="/login" onClick={() => setOpen(false)} className="border border-[#1EA0EB] px-4 py-3 text-center font-semibold">{t("login")}</Link>
            <Link href="/register/account-type" className="bg-[#FE7F2D] px-4 py-3 text-center font-semibold text-white">{t("signup")}</Link>
          </div>
          <Link href="/post-job" onClick={() => setOpen(false)} className="bg-[#1EA0EB] px-4 py-3 text-center font-semibold text-white">{t("postJob")}</Link>
        </nav>
      )}
    </header>
  );
}
