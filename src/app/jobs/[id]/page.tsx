import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Eye, MapPin } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { PublicDataState } from "@/components/public-data-state";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { getLocalizedName, getPublicJob } from "@/lib/public-marketplace";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const result = await getPublicJob(id);
  if (result.status !== "ready") return { title: "Job request" };
  return { title: result.data[0].title, description: result.data[0].description };
}

export default async function JobDetailsPage({ params }: Props) {
  const [{ id }, locale, t] = await Promise.all([
    params,
    getLocale(),
    getTranslations("publicSite.jobDetails"),
  ]);
  const result = await getPublicJob(id);
  if (result.status === "not_found") notFound();
  if (result.status === "unconfigured" || result.status === "error") {
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
        <PublicDataState status={result.status} title={t(result.status === "error" ? "errorTitle" : "unconfiguredTitle")} message={t(result.status === "error" ? "errorDescription" : "unconfiguredDescription")} />
      </main>
    );
  }
  if (result.status !== "ready") return null;

  const job = result.data[0];
  const trade = getLocalizedName(job.trade_name, locale) ?? job.trade_slug;
  const projectType = getLocalizedName(job.project_type_name, locale) ?? job.project_type_slug;
  const budget = job.budget_amount === null
    ? null
    : new Intl.NumberFormat(locale, {
        style: "currency",
        currency: job.budget_currency,
        currencyDisplay: "code",
        maximumFractionDigits: 0,
      }).format(job.budget_amount);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 lg:px-8">
      <Link href="/jobs" className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{t("backToJobs")}</Link>
      <Card variant="glass" className="mt-5 rounded-2xl border border-white bg-white/85 shadow-lg">
        <CardHeader className="grid gap-4 border-b border-black/10 p-6 sm:p-8">
          <div className="flex flex-wrap gap-2">
            {trade && <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-sm font-semibold text-[#1EA0EB]">{trade}</span>}
            {projectType && <span className="rounded-full bg-[#FE7F2D]/20 px-3 py-1 text-sm font-semibold text-black">{projectType}</span>}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">{job.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-base text-black/70">
            <span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{job.location}</span>
            <span className="inline-flex items-center gap-2"><Eye aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{job.views} {t("views")}</span>
            <span className="inline-flex items-center gap-2"><CalendarDays aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(job.created_at))}</span>
          </div>
        </CardHeader>
        <CardBody className="grid gap-8 p-6 sm:p-8">
          <section>
            <h2 className="text-xl font-semibold text-black">{t("description")}</h2>
            <p className="mt-3 whitespace-pre-line text-base leading-8 text-black/80">{job.description}</p>
          </section>
          <dl className="grid gap-4 rounded-xl bg-[#1EA0EB]/5 p-5 sm:grid-cols-3">
            <div><dt className="text-sm text-black/65">{t("projectType")}</dt><dd className="mt-1 font-semibold text-black">{projectType ?? "—"}</dd></div>
            <div><dt className="text-sm text-black/65">{t("size")}</dt><dd className="mt-1 font-semibold text-black">{job.size ?? "—"}</dd></div>
            <div><dt className="text-sm text-black/65">{t("budget")}</dt><dd className="mt-1 font-semibold text-black">{budget ?? t("budgetNotProvided")}</dd></div>
          </dl>
          {job.deadline && (
            <p className="text-base text-black/70">
              {t("deadline")}: {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(job.deadline))}
            </p>
          )}
          <div className="rounded-xl border border-[#1EA0EB]/25 bg-white/70 p-5">
            <h2 className="text-lg font-semibold text-black">{t("applyTitle")}</h2>
            <p className="mt-2 text-base leading-7 text-black/75">{t("applyDescription")}</p>
            <Link href="/register/professional" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black hover:bg-[#f57220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]">
              {t("applyAction")}
            </Link>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
