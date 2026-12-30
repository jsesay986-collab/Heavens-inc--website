import Link from "next/link";
import { BriefcaseBusiness, MapPin, UserRound } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui";
import { Card, CardBody } from "@/components/ui/card";
import { PublicDataState } from "@/components/public-data-state";
import {
  getBoundedNumber,
  getPublicProfessionals,
  getSearchParam,
} from "@/lib/public-marketplace";

const trades = [
  ["architect", "Architect"],
  ["designer", "Designer"],
  ["interior-designer", "Interior designer"],
  ["landscape-architect", "Landscape architect"],
  ["contractor", "Contractor"],
  ["engineer", "Engineer"],
  ["electrician", "Electrician"],
  ["plumber", "Plumber"],
  ["mason", "Mason"],
  ["painter", "Painter"],
];

const currencies = ["USD", "EUR", "XOF", "GBP", "CNY"] as const;

type Props = {
  title: string;
  designOnly?: boolean;
  searchParams: Record<string, string | string[] | undefined>;
};

function priceRange(min: number | null, max: number | null, currency: string, locale: string) {
  if (min === null && max === null) return null;
  const format = (amount: number) => new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(amount);
  if (min !== null && max !== null) return `${format(min)} – ${format(max)}`;
  return min !== null ? `From ${format(min)}` : `Up to ${format(max ?? 0)}`;
}

export async function ProfessionalDirectory({ title, designOnly = false, searchParams }: Props) {
  const locale = await getLocale();
  const t = await getTranslations("publicSite.directory");
  const requestedTrade = getSearchParam(searchParams, "trade", 50);
  const trade = trades.some(([slug]) => slug === requestedTrade) ? requestedTrade : undefined;
  const location = getSearchParam(searchParams, "location");
  const language = getSearchParam(searchParams, "language", 10);
  const currencyParam = getSearchParam(searchParams, "currency", 3);
  const currency = currencies.find((value) => value === currencyParam);
  const budgetMin = getBoundedNumber(searchParams.budgetMin);
  const budgetMax = getBoundedNumber(searchParams.budgetMax);
  const teamSize = getBoundedNumber(searchParams.teamSize, 1, 100_000);
  const experience = getBoundedNumber(searchParams.experience, 0, 100);
  const requestedSort = getSearchParam(searchParams, "sort", 20);
  const sort = ["name", "price_low", "price_high"].includes(requestedSort ?? "")
    ? requestedSort as "name" | "price_low" | "price_high"
    : "name";
  const page = getBoundedNumber(searchParams.page, 1, 1_000) ?? 1;
  const currencyRequired = !currency && (budgetMin !== undefined || budgetMax !== undefined || sort.startsWith("price_"));
  const designTrades = ["architect", "designer", "interior-designer", "landscape-architect"];
  const result = await getPublicProfessionals({
    trade,
    trades: designOnly ? designTrades : undefined,
    location,
    language,
    currency,
    budgetMin,
    budgetMax,
    teamSize,
    experience,
    sort,
    page,
  });

  function pageHref(nextPage: number) {
    const params = new URLSearchParams();
    for (const key of ["trade", "location", "language", "currency", "budgetMin", "budgetMax", "teamSize", "experience", "sort"]) {
      const value = getSearchParam(searchParams, key, 100);
      if (value) params.set(key, value);
    }
    params.set("page", String(nextPage));
    return `${designOnly ? "/designers" : "/contractors"}?${params.toString()}`;
  }

  const filterPageSize = 12;
  const totalPages = result.status === "ready" ? Math.max(1, Math.ceil(result.total / filterPageSize)) : 1;
  const dataState = result.status === "error" || result.status === "unconfigured" ? result.status : null;

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>

      <form action={designOnly ? "/designers" : "/contractors"} method="get" className="mb-8 rounded-2xl border border-white bg-white/80 p-5 shadow-lg backdrop-blur-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("trade")}
            <select name="trade" defaultValue={trade ?? ""} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="">{t("allTrades")}</option>
              {(designOnly ? trades.slice(0, 4) : trades).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("location")}
            <input name="location" type="search" defaultValue={location} placeholder={t("locationPlaceholder")} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("language")}
            <select name="language" defaultValue={language ?? ""} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="">{t("anyLanguage")}</option>
              {["en", "fr", "es", "ar", "zh"].map((value) => <option key={value} value={value}>{value.toUpperCase()}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("teamSize")}
            <input name="teamSize" type="number" min="1" defaultValue={teamSize} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("experience")}
            <input name="experience" type="number" min="0" max="100" defaultValue={experience} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("sort")}
            <select name="sort" defaultValue={sort} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="name">{t("sortName")}</option>
              <option value="price_low">{t("priceLow")}</option>
              <option value="price_high">{t("priceHigh")}</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("currency")}
            <select name="currency" defaultValue={currency ?? ""} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="">{t("chooseCurrency")}</option>
              {currencies.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("budgetMin")}
            <input name="budgetMin" type="number" min="0" defaultValue={budgetMin} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">
            {t("budgetMax")}
            <input name="budgetMax" type="number" min="0" defaultValue={budgetMax} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t("apply")}</Button>
          <Link href={designOnly ? "/designers" : "/contractors"} className="inline-flex min-h-11 items-center rounded-lg px-4 font-semibold text-[#1EA0EB] hover:underline">{t("clear")}</Link>
          <p role={currencyRequired ? "status" : undefined} className="basis-full text-sm text-black/65">{currencyRequired ? `⚠ ${t("currencyRequired")}` : t("currencyNote")}</p>
        </div>
      </form>

      {dataState ? (
        <PublicDataState
          status={dataState}
          title={t(dataState === "error" ? "errorTitle" : "unconfiguredTitle")}
          message={t(dataState === "error" ? "errorDescription" : "unconfiguredDescription")}
        />
      ) : result.status === "ready" && result.data.length === 0 ? (
        <PublicDataState status="empty" title={t("noProfilesTitle")} message={t("noProfilesDescription")} />
      ) : result.status === "ready" ? (
        <>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {result.data.map((professional) => (
              <li key={professional.professional_id}>
                <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80 shadow-md transition-shadow hover:shadow-xl">
                  <CardBody className="grid h-full content-start gap-4 p-6">
                    <div className="flex items-start gap-4">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1EA0EB]/10 text-[#1EA0EB]">
                        <UserRound aria-hidden="true" className="h-7 w-7" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="break-words text-xl font-semibold text-black">
                          {professional.company_name ?? professional.full_name ?? "—"}
                        </h2>
                        <p className="mt-1 text-base text-black/70">{professional.trades?.join(", ") || "—"}</p>
                      </div>
                    </div>
                    <p className="flex items-center gap-2 text-base text-black/70">
                      <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1EA0EB]" />
                      {[professional.city, professional.country].filter(Boolean).join(", ") || "—"}
                    </p>
                    <p className="flex items-center gap-2 text-base text-black/70">
                      <BriefcaseBusiness aria-hidden="true" className="h-4 w-4 shrink-0 text-[#1EA0EB]" />
                      {professional.experience_years !== null
                        ? `${professional.experience_years} ${t("yearsExperience")}`
                        : "—"}
                    </p>
                    {professional.services?.length ? (
                      <p className="line-clamp-2 text-sm text-black/70">{professional.services.join(", ")}</p>
                    ) : null}
                    {priceRange(professional.price_range_min, professional.price_range_max, professional.currency, locale) && (
                      <p className="text-sm font-medium text-black">
                        {priceRange(professional.price_range_min, professional.price_range_max, professional.currency, locale)}
                      </p>
                    )}
                    <Link href={`/professionals/${professional.slug}`} className="mt-auto inline-flex min-h-11 items-center gap-2 font-semibold text-[#1EA0EB] hover:underline">
                      {t("viewProfile")}
                    </Link>
                  </CardBody>
                </Card>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-4">
              {page > 1 ? <Link href={pageHref(page - 1)} className="inline-flex min-h-11 items-center px-3 font-semibold text-[#1EA0EB]">{locale === "fr" ? "Précédent" : "Previous"}</Link> : <span className="px-3 text-black/50">{locale === "fr" ? "Précédent" : "Previous"}</span>}
              <span className="text-sm text-black/75">{page} / {totalPages}</span>
              {page < totalPages ? <Link href={pageHref(page + 1)} className="inline-flex min-h-11 items-center px-3 font-semibold text-[#1EA0EB]">{locale === "fr" ? "Suivant" : "Next"}</Link> : <span className="px-3 text-black/50">{locale === "fr" ? "Suivant" : "Next"}</span>}
            </nav>
          )}
        </>
      ) : null}
    </div>
  );
}
