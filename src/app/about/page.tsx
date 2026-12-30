import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.about");
  return { title: t("title"), description: t("description") };
}

export default async function AboutPage() {
  const t = await getTranslations("publicSite.about");
  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2">
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80">
          <CardBody className="p-6 sm:p-8"><h2 className="text-2xl font-semibold text-black">{t("teamTitle")}</h2><p className="mt-3 text-base leading-7 text-black/75">{t("teamPlaceholder")}</p></CardBody>
        </Card>
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80">
          <CardBody className="p-6 sm:p-8"><h2 className="text-2xl font-semibold text-black">{t("historyTitle")}</h2><p className="mt-3 text-base leading-7 text-black/75">{t("historyPlaceholder")}</p></CardBody>
        </Card>
      </div>
    </main>
  );
}
