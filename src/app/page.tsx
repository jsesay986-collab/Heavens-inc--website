import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Droplets,
  Hammer,
  House,
  Landmark,
  KeyRound,
  MapPin,
  Paintbrush,
  SearchCheck,
  ShieldCheck,
  BadgeDollarSign,
  Wrench,
  Zap,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui";
import { Card, CardBody } from "@/components/ui/card";
import { PublicDataState } from "@/components/public-data-state";
import { getLocalizedName, getPublicJobs, getPublicProfessionals } from "@/lib/public-marketplace";

function formatMoney(amount: number | null, currency: string, locale: string) {
  if (amount === null) return null;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function HomePage() {
  const locale = await getLocale();
  const [t, jobsT, howT, jobs, professionals] = await Promise.all([
    getTranslations("publicSite.home"),
    getTranslations("publicSite.jobs"),
    getTranslations("publicSite.how"),
    getPublicJobs({}, 3),
    getPublicProfessionals({}, 3),
  ]);

  const steps = howT.raw("steps") as { title: string; description: string }[];
  const buildingServices = t.raw("buildingServices") as { title: string; description: string }[];
  const workCategories = (t.raw("workCategories") as { name: string; slug: string }[]).map((category) => {
    const icons: Record<string, typeof Building2> = {
      architecture: Building2,
      interior: House,
      landscape: Paintbrush,
      "steel-structure": Hammer,
      "curtain-wall": Building2,
      construction: Wrench,
      electrical: Zap,
      plumbing: Droplets,
    };
    return { ...category, icon: icons[category.slug] ?? Building2 };
  });
  const trades = t.raw("trades") as { value: string; label: string }[];
  const serviceIcons = [MapPin, Landmark, SearchCheck, Building2, KeyRound, BadgeDollarSign];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-white pb-14 pt-28 sm:pt-32 lg:min-h-[620px] lg:pb-20">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[44%] bg-gradient-to-br from-[#1EA0EB]/10 via-[#007E21]/5 to-transparent lg:block" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1.08fr_.92fr] lg:gap-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#1EA0EB]/30 bg-[#1EA0EB]/10 px-4 py-2 text-sm font-semibold text-black">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#007E21]" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-6 text-[2.65rem] font-bold leading-[1.08] tracking-tight text-black sm:text-5xl lg:text-[4.25rem]">
              {t("title")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-black/75">{t("description")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="inline-flex min-h-14 items-center justify-center rounded-lg bg-[#FE7F2D] px-6 py-4 text-base font-semibold text-black shadow-sm hover:bg-[#f57220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]">
                {t("getStarted")} <ArrowRight aria-hidden="true" className="ml-2 h-5 w-5" />
              </Link>
              <Link href="#building-services" className="inline-flex min-h-14 items-center justify-center rounded-lg border border-[#1EA0EB] px-6 py-4 text-base font-semibold text-[#1EA0EB] hover:bg-[#1EA0EB]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]">
                {t("exploreServices")}
              </Link>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#007E21]">
              <MapPin aria-hidden="true" className="h-4 w-4" /> {t("sierraLeone")}
            </p>
          </div>

          <div className="relative min-h-[390px]" aria-label={t("heroVisualLabel")}>
            <div className="absolute left-0 top-0 h-[78%] w-[86%] overflow-hidden rounded-[2rem] border border-black/5 bg-gradient-to-br from-[#1EA0EB]/15 to-[#007E21]/10 shadow-2xl">
              <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg,rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
              <div className="absolute inset-x-8 bottom-8 flex items-end justify-between">
                <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white/80 bg-white/70 text-[#1EA0EB] shadow-lg">
                  <House aria-hidden="true" className="h-16 w-16" />
                </div>
                <span className="mb-2 rounded-full border border-white/70 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#007E21]">{t("photoSlot")}</span>
              </div>
            </div>
            <div className="absolute bottom-0 right-0 grid w-[72%] gap-3 rounded-2xl border border-white bg-white p-4 shadow-xl sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#007E21]/10 text-[#007E21]"><ShieldCheck aria-hidden="true" className="h-5 w-5" /></span>
                <p className="text-sm font-bold text-black">{t("heroCardTitle")}</p>
              </div>
              <p className="text-sm leading-6 text-black/65">{t("heroCardDescription")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-2 max-w-7xl px-5 pb-14 lg:px-8">
        <Card variant="glass" className="rounded-2xl border border-white bg-white/80 shadow-xl">
          <CardBody className="p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-black">{t("searchTitle")}</h2>
            <form action="/contractors" method="get" className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
              <label className="grid gap-2 text-sm font-medium text-black">
                {t("trade")}
                <select name="trade" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
                  <option value="">{t("allTrades")}</option>
                  {trades.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium text-black">
                {t("location")}
                <input
                  name="location"
                  type="search"
                  placeholder={t("locationPlaceholder")}
                  className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base"
                />
              </label>
              <div className="flex items-end">
                <Button type="submit" size="lg" className="w-full md:w-auto">
                  {t("search")} <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </section>

      <section id="building-services" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold leading-tight text-black sm:text-4xl">{t("buildingServicesTitle")}</h2>
          <p className="mt-4 text-base leading-7 text-black/70 sm:text-lg">{t("buildingServicesIntro")}</p>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {buildingServices.map((service, index) => {
            const Icon = serviceIcons[index];
            return (
              <Card key={service.title} variant="bordered" className="group flex h-full flex-col rounded-2xl border-white/70 bg-white p-6 shadow-lg">
                <CardBody className="flex h-full flex-col p-0">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${index % 3 === 0 ? "bg-[#1EA0EB]/10 text-[#1EA0EB]" : index % 3 === 1 ? "bg-[#FE7F2D]/10 text-[#FE7F2D]" : "bg-[#007E21]/10 text-[#007E21]"}`}>
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold leading-snug text-black">{service.title}</h3>
                  <p className="mt-3 flex-1 text-base leading-7 text-black/70">{service.description}</p>
                  <Link href={`/contact?service=${encodeURIComponent(service.title)}`} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-[#1EA0EB] px-5 py-3 text-sm font-semibold text-[#1EA0EB] hover:bg-[#1EA0EB]/10 sm:w-auto">
                    {t("buildingServicesAction")} <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
                  </Link>
                </CardBody>
              </Card>
            );
          })}
        </div>
        <p className="mt-8 text-center text-lg font-semibold text-black">{t("buildingServicesClosing")}</p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-black">{t("jobsTitle")}</h2>
            <p className="mt-2 text-base text-black/70">{t("jobsDescription")}</p>
          </div>
          <Link href="/jobs" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#1EA0EB] hover:underline">
            {t("viewJobs")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        {jobs.status !== "ready" ? (
          <PublicDataState
            status={jobs.status}
            title={jobsT(jobs.status === "error" ? "errorTitle" : "unconfiguredTitle")}
            message={jobsT(jobs.status === "error" ? "errorDescription" : "unconfiguredDescription")}
          />
        ) : jobs.data.length === 0 ? (
          <PublicDataState status="empty" title={t("noJobsTitle")} message={t("noJobsDescription")} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.data.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="group">
                <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80 transition-shadow group-hover:shadow-xl">
                  <CardBody className="grid h-full gap-4 p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-sm font-semibold text-black">
                        {getLocalizedName(job.trade_name, locale) ?? job.trade_slug ?? "—"}
                      </span>
                      <span className="text-sm text-black/65">{job.views} {jobsT("views")}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-black group-hover:text-[#1EA0EB]">{job.title}</h3>
                      <p className="mt-2 line-clamp-2 text-base leading-6 text-black/70">{job.description}</p>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 self-end text-sm">
                      <div><dt className="text-black/60">{jobsT("location")}</dt><dd className="font-medium text-black">{job.location}</dd></div>
                      <div><dt className="text-black/60">{jobsT("budget")}</dt><dd className="font-medium text-black">{formatMoney(job.budget_amount, job.budget_currency, locale) ?? "—"}</dd></div>
                    </dl>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="bg-[#007E21] py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">{howT("title")}</h2>
            <p className="mt-3 text-base leading-7 text-white/90">{howT("description")}</p>
          </div>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-white/30 bg-white/10 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold text-[#007E21]">{index + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/90">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <Link href="/how-it-works" className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
              {howT("title")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <h2 className="mb-7 text-3xl font-bold text-black">{t("workTitle")}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {workCategories.map(({ name, slug, icon: Icon }, index) => (
            <Link key={slug} href={`/work/${slug}`} className="group">
              <Card className={`h-full min-h-40 rounded-2xl border border-white p-6 shadow-md transition-shadow group-hover:shadow-xl ${index % 3 === 0 ? "bg-[#1EA0EB]/10" : index % 3 === 1 ? "bg-[#FE7F2D]/10" : "bg-[#007E21]/10"}`}>
                <CardBody className="flex h-full flex-col justify-between gap-8 p-0">
                  <Icon aria-hidden="true" className="h-8 w-8 text-[#1EA0EB]" />
                  <span className="flex items-center justify-between text-lg font-semibold text-black">
                    {name}<ArrowRight aria-hidden="true" className="h-5 w-5 text-[#1EA0EB] transition-transform group-hover:translate-x-1" />
                  </span>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-7">
          <h2 className="text-3xl font-bold text-black">{t("professionalsTitle")}</h2>
          <p className="mt-2 text-base text-black/70">{t("noProfessionalsDescription")}</p>
        </div>
        {professionals.status !== "ready" ? (
          <PublicDataState
            status={professionals.status}
            title={jobsT(professionals.status === "error" ? "errorTitle" : "unconfiguredTitle")}
            message={jobsT(professionals.status === "error" ? "errorDescription" : "unconfiguredDescription")}
          />
        ) : professionals.data.length === 0 ? (
          <PublicDataState status="empty" title={t("noProfessionalsTitle")} message={t("noProfessionalsDescription")} />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {professionals.data.map((professional) => (
              <Link key={professional.professional_id} href={`/professionals/${professional.slug}`} className="group">
                <Card variant="glass" className="h-full rounded-2xl border border-white bg-white/80 group-hover:shadow-xl">
                  <CardBody className="grid gap-3 p-6">
                    <h3 className="text-xl font-semibold text-black group-hover:text-[#1EA0EB]">
                      {professional.company_name ?? professional.full_name ?? "—"}
                    </h3>
                    <p className="text-base text-black/70">{[professional.city, professional.country].filter(Boolean).join(", ") || "—"}</p>
                    <p className="text-sm text-black/70">{professional.trades?.join(", ") || "—"}</p>
                    <span className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#1EA0EB]">
                      {t("professional")} <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </span>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="px-5 py-12 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#1EA0EB]/15 to-[#007E21]/10 p-8 sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-black">{t("joinTitle")}</h2>
            <p className="mt-3 text-base leading-7 text-black/75">{t("joinDescription")}</p>
          </div>
          <Link href="/register/professional" className="inline-flex min-h-14 shrink-0 items-center justify-center rounded-lg bg-[#FE7F2D] px-6 py-4 font-semibold text-black hover:bg-[#f57220]">
            {t("joinAction")}
          </Link>
        </div>
      </section>
    </>
  );
}
