"use client";

import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";

export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("common");
  return (
    <label className="inline-flex items-center gap-2 text-sm text-[#20242b]">
      <span className="hidden 2xl:inline">{t("language")}</span>
      <select
        aria-label={t("language")}
        className="max-w-28 border border-[#007e21]/30 bg-white px-2 py-2.5 text-sm"
        defaultValue={locale}
        onChange={(event) => {
          document.cookie = `NEXT_LOCALE=${event.target.value}; path=/; max-age=31536000`;
          window.location.reload();
        }}
      >
        <option value="en">English</option>
        <option value="fr">Français</option>
      </select>
    </label>
  );
}
