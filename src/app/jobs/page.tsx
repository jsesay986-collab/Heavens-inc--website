import Link from "next/link";
import { CalendarDays, Eye, MapPin } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui";
import { Card, CardBody } from "@/components/ui/card";
import { PublicDataState } from "@/components/public-data-state";
import {
  getBoundedNumber,
  getPublicJobs,
  getSearchParam,
  type PublicJob,
} from "@/lib/public-marketplace";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const currencies = ["USD", "EUR", "XOF", "GBP", "CNY"] as const;
const pageSize = 12;

function daysLeft(deadline: string | null, locale: string) {
  if (!deadline) return null;
  const remaining = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000);
  return new Intl.NumberFormat(locale).format(Math.max(0, remaining));
}

function money(amount: number | null, currency: string, locale: string) {
  if (amount === null) return null;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(amount);
}

function jobCard(job: PublicJob, locale: string, t: (key: string) => string) {
  const remaining = daysLeft(job.deadline, locale);
  const budget = money(job.budget_amount, job.budget_currency, locale);
  return (
    <li key={job.id}>
      <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80 shadow-md transition-shadow hover:shadow-xl">
        <CardBody className="grid h-full content-start gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-sm font-semibold text-[#1EA0EB]">
              {job.trade_slug ?? job.project_type_slug ?? "—"}
            </span>
            {remaining !== null && <span className="text-sm text-black/65">{remaining} {t("daysLeft")}</span>}
          </div>
          <h2 className="text-xl font-semibold text-black">{job.title}</h2>
          <p className="line-clamp-3 text-base leading-7 text-black/75">{job.description}</p>
          <div className="grid gap-2 text-sm text-black/70">
            <p className="flex items-center gap-2"><MapPin aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{job.location}</p>
            {job.size && <p>{t("size")}: {job.size}</p>}
            {budget && <p className="font-medium text-black">{budget}</p>}
            <p className="flex items-center gap-2"><Eye aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{job.views} {t("views")}</p>
            {job.deadline && <p className="flex items-center gap-2"><CalendarDays aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(job.deadline))}</p>}
          </div>
          <Link href={`/jobs/${job.id}`} className="mt-auto inline-flex min-h-11 items-center justify-center rounded-lg border border-[#1EA0EB] px-4 font-semibold text-[#1EA0EB] hover:bg-[#1EA0EB]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]">
            {t("viewDetails")}
          </Link>
        </CardBody>
      </Card>
    </li>
  );
}

export async function generateMetadata() {
  const t = await getTranslations("publicSite.jobs");
  return { title: t("title"), description: t("description") };
}

export default async function JobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const t = await getTranslations("publicSite.jobs");
  const locale = await getLocale();
  const trade = getSearchParam(params, "trade", 50);
  const projectType = getSearchParam(params, "projectType", 50);
  const location = getSearchParam(params, "location");
  const currencyParam = getSearchParam(params, "currency", 3);
  const currency = currencies.find((value) => value === currencyParam);
  const budgetMin = getBoundedNumber(params.budgetMin);
  const budgetMax = getBoundedNumber(params.budgetMax);
  const requestedSort = getSearchParam(params, "sort", 20);
  const sort = ["newest", "oldest", "budget_low", "budget_high"].includes(requestedSort ?? "")
    ? requestedSort as "newest" | "oldest" | "budget_low" | "budget_high"
    : "newest";
  const page = getBoundedNumber(params.page, 1, 1_000) ?? 1;
  const currencyRequired = !currency && (budgetMin !== undefined || budgetMax !== undefined || sort.startsWith("budget_"));
  const result = await getPublicJobs({
    trade,
    projectType,
    location,
    currency,
    budgetMin,
    budgetMax,
    sort,
    page,
  });
  const pageHref = (nextPage: number) => {
    const query = new URLSearchParams();
    for (const key of ["trade", "projectType", "location", "currency", "budgetMin", "budgetMax", "sort"]) {
      const value = getSearchParam(params, key, 100);
      if (value) query.set(key, value);
    }
    query.set("page", String(nextPage));
    return `/jobs?${query.toString()}`;
  };
  const totalPages = result.status === "ready" ? Math.max(1, Math.ceil(result.total / pageSize)) : 1;

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>

      <form action="/jobs" method="get" className="mb-8 rounded-2xl border border-white bg-white/80 p-5 shadow-lg backdrop-blur-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-2 text-sm font-medium text-black">{t("trade")}
            <input name="trade" defaultValue={trade} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("projectType")}
            <input name="projectType" defaultValue={projectType} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("location")}
            <input name="location" type="search" defaultValue={location} placeholder={t("locationPlaceholder")} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("currency")}
            <select name="currency" defaultValue={currency ?? ""} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="">{t("chooseCurrency")}</option>
              {currencies.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("budgetMin")}
            <input name="budgetMin" type="number" min="0" defaultValue={budgetMin} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("budgetMax")}
            <input name="budgetMax" type="number" min="0" defaultValue={budgetMax} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-medium text-black">{t("sort")}
            <select name="sort" defaultValue={sort} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="newest">{t("newest")}</option><option value="oldest">{t("oldest")}</option>
              <option value="budget_low">{t("budgetLow")}</option><option value="budget_high">{t("budgetHigh")}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{t("apply")}</Button>
          <Link href="/jobs" className="inline-flex min-h-11 items-center rounded-lg px-4 font-semibold text-[#1EA0EB] hover:underline">{t("clear")}</Link>
          <p role={currencyRequired ? "status" : undefined} className="basis-full text-sm text-black/65">{currencyRequired ? `⚠ ${t("currencyRequired")}` : t("currencyNote")}</p>
        </div>
      </form>

      {result.status === "unconfigured" || result.status === "error" ? (
        <PublicDataState status={result.status} title={t(result.status === "error" ? "errorTitle" : "unconfiguredTitle")} message={t(result.status === "error" ? "errorDescription" : "unconfiguredDescription")} />
      ) : result.status === "ready" && !result.data.length ? (
        <PublicDataState status="empty" title={t("noResultsTitle")} message={t("noResultsDescription")} />
      ) : result.status === "ready" ? (
        <>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{result.data.map((job) => jobCard(job, locale, t))}</ul>
          {totalPages > 1 && (
            <nav aria-label={t("pagination")} className="mt-8 flex items-center justify-center gap-4">
              {page > 1 ? <Link href={pageHref(page - 1)} className="inline-flex min-h-11 items-center px-3 font-semibold text-[#1EA0EB]">{t("previous")}</Link> : <span className="px-3 text-black/50">{t("previous")}</span>}
              <span className="text-sm text-black/75">{t("page")} {page} / {totalPages}</span>
              {page < totalPages ? <Link href={pageHref(page + 1)} className="inline-flex min-h-11 items-center px-3 font-semibold text-[#1EA0EB]">{t("next")}</Link> : <span className="px-3 text-black/50">{t("next")}</span>}
            </nav>
          )}
        </>
      ) : null}
    </main>
  );
}
