import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.help");
  return { title: t("title"), description: t("description") };
}

export default async function HelpPage() {
  const t = await getTranslations("publicSite.help");
  return (
    <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      <Card variant="glass" className="rounded-2xl border border-white bg-white/80"><CardBody className="p-6 sm:p-8"><p className="text-base leading-7 text-black/75">{t("placeholder")}</p></CardBody></Card>
    </main>
  );
}
