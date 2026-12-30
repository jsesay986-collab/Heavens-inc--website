import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PublicDataState } from "@/components/public-data-state";
import { Card, CardBody } from "@/components/ui/card";
import { getLocalizedName, getPublicWork } from "@/lib/public-marketplace";

type Props = { params: Promise<{ slug: string }> };

const categories = {
  architecture: "architecture",
  interior: "interior",
  landscape: "landscape",
  "steel-structure": "steelStructure",
  "curtain-wall": "curtainWall",
  construction: "construction",
  electrical: "electrical",
  plumbing: "plumbing",
} as const;

export default async function WorkPage({ params }: Props) {
  const [{ slug }, locale, t, labels] = await Promise.all([
    params,
    getLocale(),
    getTranslations("publicSite.work"),
    getTranslations("work"),
  ]);
  const categoryKey = categories[slug as keyof typeof categories];
  if (!categoryKey) notFound();
  const result = await getPublicWork(slug);

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{labels(categoryKey)}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      {result.status === "unconfigured" || result.status === "error" ? (
        <PublicDataState status={result.status} title={t(result.status === "error" ? "errorTitle" : "unconfiguredTitle")} message={t(result.status === "error" ? "errorDescription" : "unconfiguredDescription")} />
      ) : result.status === "ready" && result.data.length === 0 ? (
        <PublicDataState status="empty" title={t("emptyTitle")} message={t("placeholder")} />
      ) : result.status === "ready" ? (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {result.data.map((item) => (
            <li key={item.id}>
              <Card variant="glass" className="h-full overflow-hidden rounded-2xl border border-white bg-white/85 shadow-md">
                <div className="flex min-h-52 items-center justify-center bg-gradient-to-br from-[#1EA0EB]/15 via-white to-[#FE7F2D]/15 px-6 text-center text-base font-medium text-black/70">{t("photoPlaceholder")}</div>
                <CardBody className="grid gap-3 p-6">
                  <div className="flex flex-wrap gap-2">
                    {(getLocalizedName(item.project_type_name, locale) ?? item.project_type_slug) && <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-sm font-medium text-black">{getLocalizedName(item.project_type_name, locale) ?? item.project_type_slug}</span>}
                    {(getLocalizedName(item.design_style_name, locale) ?? item.design_style_slug) && <span className="rounded-full bg-[#FE7F2D]/15 px-3 py-1 text-sm font-medium text-black">{getLocalizedName(item.design_style_name, locale) ?? item.design_style_slug}</span>}
                  </div>
                  <h2 className="text-xl font-semibold text-black">{item.title}</h2>
                  {item.description && <p className="line-clamp-3 text-base leading-7 text-black/75">{item.description}</p>}
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-black/65">{item.location && <span>{item.location}</span>}{item.year && <span>{item.year}</span>}</div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}
