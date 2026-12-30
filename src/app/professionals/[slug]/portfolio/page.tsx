import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PublicDataState } from "@/components/public-data-state";
import { Card, CardBody } from "@/components/ui/card";
import { getPublicProfessional } from "@/lib/public-marketplace";

type Props = { params: Promise<{ slug: string }> };

export default async function ProfessionalPortfolioPage({ params }: Props) {
  const [{ slug }, t, profileT] = await Promise.all([
    params,
    getTranslations("publicSite.work"),
    getTranslations("publicSite.profile"),
  ]);
  const result = await getPublicProfessional(slug);
  if (result.status === "not_found") notFound();
  if (result.status === "unconfigured" || result.status === "error") {
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
        <PublicDataState status={result.status} title={profileT(result.status === "error" ? "errorTitle" : "unconfiguredTitle")} message={profileT(result.status === "error" ? "error" : "unconfigured")} />
      </main>
    );
  }

  const { professional, portfolio } = result;
  const name = professional.company_name ?? professional.full_name ?? "—";
  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8">
      <Link href={`/professionals/${slug}`} className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{profileT("backToProfile")}</Link>
      <header className="mb-8 mt-4">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{name}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-black">{profileT("portfolio")}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      {!portfolio.length ? (
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80">
          <CardBody className="p-8 text-center"><p className="text-base text-black/75">{profileT("noPortfolio")}</p></CardBody>
        </Card>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {portfolio.map((item) => (
            <li key={item.id}>
              <Card variant="glass" className="h-full overflow-hidden rounded-2xl border border-white bg-white/85 shadow-md">
                <div className="flex min-h-52 items-center justify-center bg-gradient-to-br from-[#1EA0EB]/15 via-white to-[#FE7F2D]/15 px-6 text-center text-base font-medium text-black/70">{t("photoPlaceholder")}</div>
                <CardBody className="grid gap-3 p-6">
                  <h2 className="text-xl font-semibold text-black">{item.title}</h2>
                  {item.description && <p className="text-base leading-7 text-black/75">{item.description}</p>}
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-black/65">
                    {item.location && <span>{item.location}</span>}
                    {item.year && <span>{item.year}</span>}
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
