import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefcaseBusiness, Languages, MapPin, Users, UserRound } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { PublicDataState } from "@/components/public-data-state";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { getPublicProfessional } from "@/lib/public-marketplace";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const result = await getPublicProfessional(slug);
  if (result.status !== "ready") return { title: "Professional profile" };
  const name = result.professional.company_name ?? result.professional.full_name ?? "Professional profile";
  return { title: name, description: result.professional.trades?.join(", ") ?? undefined };
}

export default async function ProfessionalProfilePage({ params }: Props) {
  const [{ slug }, locale, t, labels] = await Promise.all([
    params,
    getLocale(),
    getTranslations("publicSite.profile"),
    getTranslations("professionals"),
  ]);
  const result = await getPublicProfessional(slug);
  if (result.status === "not_found") notFound();
  if (result.status === "unconfigured" || result.status === "error") {
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
        <PublicDataState status={result.status} title={t(result.status === "error" ? "errorTitle" : "unconfiguredTitle")} message={t(result.status === "error" ? "error" : "unconfigured")} />
      </main>
    );
  }

  const { professional, portfolio } = result;
  const name = professional.company_name ?? professional.full_name ?? "—";
  const location = [professional.city, professional.country].filter(Boolean).join(", ");
  const priceRange = professional.price_range_min === null && professional.price_range_max === null
    ? null
    : [professional.price_range_min, professional.price_range_max]
        .map((amount) => amount === null ? null : new Intl.NumberFormat(locale, {
          style: "currency",
          currency: professional.currency,
          currencyDisplay: "code",
          maximumFractionDigits: 0,
        }).format(amount))
        .filter(Boolean)
        .join(" – ");

  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-28 lg:px-8">
      <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-lg">
        <CardBody className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-8">
          <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#1EA0EB]/10 text-[#1EA0EB]">
            <UserRound aria-hidden="true" className="h-12 w-12" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{labels("approved")}</p>
            <h1 className="mt-2 break-words text-3xl font-bold tracking-tight text-black sm:text-4xl">{name}</h1>
            <p className="mt-3 text-lg font-medium text-black/80">{professional.trades?.join(", ") || "—"}</p>
            <p className="mt-3 flex items-center gap-2 text-base text-black/70">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1EA0EB]" />{location || "—"}
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3"><BriefcaseBusiness aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#1EA0EB]" /><div><dt className="text-sm text-black/65">{labels("experience")}</dt><dd className="font-semibold text-black">{professional.experience_years === null ? "—" : `${professional.experience_years} ${t("yearsExperience")}`}</dd></div></div>
              <div className="flex items-start gap-3"><Users aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#1EA0EB]" /><div><dt className="text-sm text-black/65">{labels("teamSize")}</dt><dd className="font-semibold text-black">{professional.team_size ?? "—"}</dd></div></div>
              <div className="flex items-start gap-3"><Languages aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#1EA0EB]" /><div><dt className="text-sm text-black/65">{labels("languages")}</dt><dd className="font-semibold text-black">{professional.languages?.join(", ") || "—"}</dd></div></div>
              {priceRange && <div><dt className="text-sm text-black/65">{labels("priceRange")}</dt><dd className="font-semibold text-black">{priceRange}</dd></div>}
            </dl>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`/contact?professional=${encodeURIComponent(professional.slug)}`} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 text-center font-semibold text-black hover:bg-[#f57220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]">
                {t("contactAction")}
              </Link>
              <Link href={`/professionals/${professional.slug}/portfolio`} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#1EA0EB] px-5 py-3 font-semibold text-[#1EA0EB] hover:bg-[#1EA0EB]/10">
                {t("portfolio")}
              </Link>
            </div>
            <p className="mt-3 text-sm leading-6 text-black/65">{t("contactDescription")}</p>
          </div>
        </CardBody>
      </Card>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80">
          <CardHeader><h2 className="text-xl font-semibold text-black">{t("services")}</h2></CardHeader>
          <CardBody className="p-6">
            {professional.services?.length ? <ul className="flex flex-wrap gap-2">{professional.services.map((service) => <li key={service} className="rounded-full bg-[#1EA0EB]/10 px-3 py-2 text-sm font-medium text-black">{service}</li>)}</ul> : <p className="text-base text-black/70">—</p>}
          </CardBody>
        </Card>
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80">
          <CardHeader><h2 className="text-xl font-semibold text-black">{t("areas")}</h2></CardHeader>
          <CardBody className="p-6">
            {professional.areas_served?.length ? <ul className="flex flex-wrap gap-2">{professional.areas_served.map((area) => <li key={area} className="rounded-full bg-[#007E21]/10 px-3 py-2 text-sm font-medium text-black">{area}</li>)}</ul> : <p className="text-base text-black/70">—</p>}
          </CardBody>
        </Card>
      </div>

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-black">{t("portfolio")}</h2>
          {portfolio.length > 0 && <Link href={`/professionals/${professional.slug}/portfolio`} className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{labels("portfolio")}</Link>}
        </div>
        {portfolio.length === 0 ? (
          <Card variant="glass" className="rounded-2xl border border-white bg-white/80"><CardBody className="p-6"><p className="text-base text-black/70">{t("noPortfolio")}</p></CardBody></Card>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.slice(0, 3).map((item) => (
              <li key={item.id}>
                <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80">
                  <div className="flex min-h-36 items-center justify-center rounded-t-2xl bg-gradient-to-br from-[#1EA0EB]/15 to-[#FE7F2D]/10 px-5 text-center text-sm font-medium text-black/70">{t("photoPlaceholder")}</div>
                  <CardBody className="p-5"><h3 className="text-lg font-semibold text-black">{item.title}</h3>{item.location && <p className="mt-2 text-sm text-black/70">{item.location}</p>}{item.year && <p className="mt-1 text-sm text-black/70">{item.year}</p>}</CardBody>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
