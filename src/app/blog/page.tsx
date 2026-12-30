import { getTranslations } from "next-intl/server";
import { PublicDataState } from "@/components/public-data-state";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.blog");
  return { title: t("title") };
}

export default async function BlogPage() {
  const t = await getTranslations("publicSite.blog");
  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
      </header>
      <PublicDataState status="empty" title={t("emptyTitle")} message={t("emptyDescription")} />
    </main>
  );
}
