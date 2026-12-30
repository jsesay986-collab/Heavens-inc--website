import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.how");
  return { title: t("title"), description: t("description") };
}

export default async function HowItWorksPage() {
  const t = await getTranslations("publicSite.how");
  const steps = t.raw("steps") as { title: string; description: string }[];
  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80 shadow-md">
              <CardBody className="p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1EA0EB] text-lg font-bold text-white">{index + 1}</span>
                <h2 className="mt-5 text-xl font-semibold text-black">{step.title}</h2>
                <p className="mt-3 text-base leading-7 text-black/75">{step.description}</p>
              </CardBody>
            </Card>
          </li>
        ))}
      </ol>
    </main>
  );
}
