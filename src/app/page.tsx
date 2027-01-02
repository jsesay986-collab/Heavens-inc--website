import Link from "next/link";
import NextImage from "next/image";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Droplets,
  Hammer,
  House,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Package,
  Search,
  Sun,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui";
import { Card, CardBody } from "@/components/ui/card";
import { HomepageSiteScene } from "@/components/homepage-site-scene";
import { PublicDataState } from "@/components/public-data-state";
import { getLocalizedName, getPublicJobs, getPublicProfessionals } from "@/lib/public-marketplace";
import type { HomepageSceneLink, HomepageSceneStage } from "@/lib/homepage-scene";

type BusinessDivision = {
  title: string;
  description: string;
};

type ClientService = {
  title: string;
  description: string;
};

type PhotoSlot = {
  title: string;
  src: string | null;
};

function formatMoney(amount: number | null, currency: string, locale: string) {
  if (amount === null) return null;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getWorkCategoryLink(
  workCategories: { name: string; slug: string }[],
  slug: string
): HomepageSceneLink {
  const category = workCategories.find((item) => item.slug === slug);
  if (!category) throw new Error(`Missing homepage work category: ${slug}`);
  return { label: category.name, href: `/work/${category.slug}` };
}

export default async function HomePage() {
  const locale = await getLocale();
  const [t, jobsT, directoryT, howT, jobs, professionals] = await Promise.all([
    getTranslations("publicSite.home"),
    getTranslations("publicSite.jobs"),
    getTranslations("publicSite.directory"),
    getTranslations("publicSite.how"),
    getPublicJobs({}, 3),
    getPublicProfessionals({}, 3),
  ]);
  const businessDivisions = t.raw("businessDivisions") as BusinessDivision[];
  const clientServices = t.raw("buildingServices") as ClientService[];
  const workCategories = t.raw("workCategories") as { name: string; slug: string }[];
  const sceneStageCopy = t.raw("siteSceneStages") as Omit<HomepageSceneStage, "links">[];
  const trades = t.raw("trades") as { value: string; label: string }[];
  const steps = howT.raw("steps") as { title: string; description: string }[];
  const contactSceneLink = { label: t("buildingServicesAction"), href: "/contact" };
  const sceneStageLinks: HomepageSceneLink[][] = [
    [contactSceneLink],
    [getWorkCategoryLink(workCategories, "architecture")],
    [contactSceneLink],
    [
      getWorkCategoryLink(workCategories, "steel-structure"),
      getWorkCategoryLink(workCategories, "construction"),
    ],
    [getWorkCategoryLink(workCategories, "curtain-wall")],
    [
      getWorkCategoryLink(workCategories, "electrical"),
      getWorkCategoryLink(workCategories, "plumbing"),
    ],
    [getWorkCategoryLink(workCategories, "interior")],
    [getWorkCategoryLink(workCategories, "landscape")],
    [contactSceneLink],
    [contactSceneLink],
    [{ label: t("findContractors"), href: "/contractors" }],
  ];
  if (sceneStageCopy.length !== sceneStageLinks.length) {
    throw new Error("Homepage scene translations must include all 11 stages.");
  }
  const sceneStages: HomepageSceneStage[] = sceneStageCopy.map((stage, index) => {
    const links = sceneStageLinks[index];
    if (!links) throw new Error(`Missing homepage scene links for stage ${index + 1}.`);
    return { ...stage, links };
  });
  const photoSlots: PhotoSlot[] = [
    { title: businessDivisions[0]?.title ?? "", src: null },
    { title: businessDivisions[1]?.title ?? "", src: null },
    { title: businessDivisions[2]?.title ?? "", src: null },
  ];

  const divisionIcons = [
    Sun,
    Building2,
    Hammer,
    House,
    Droplets,
    Leaf,
    ClipboardCheck,
    Package,
  ];
  return (
    <div className="bg-white">
      <section aria-labelledby="home-title" className="border-b border-black/10 bg-white pt-28 sm:pt-32">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 sm:pb-16 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:px-8 lg:pb-20">
          <div className="max-w-3xl">
            <p className="site-eyebrow text-[#007E21]">
              {t("companyName")}
            </p>
            <h1 id="home-title" className="type-display mt-5 max-w-[13ch] text-black">
              {t("title")}
            </h1>
            <p className="type-lead mt-5 max-w-2xl text-black/70">
              {t("description")}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className="motion-standard inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#FE7F2D] px-6 py-3 font-semibold text-black transition-colors hover:bg-[#f57220] sm:w-auto"
              >
                {t("getStarted")}
                <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="#building-services"
                className="motion-standard inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-[#1EA0EB] px-6 py-3 font-semibold text-black underline decoration-[#1EA0EB] decoration-2 underline-offset-4 transition-colors hover:bg-[#1EA0EB]/10 sm:w-auto"
              >
                {t("exploreServices")}
              </Link>
            </div>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#007E21]/20 bg-white px-4 py-2 text-sm font-medium text-black/75">
              <MapPin aria-hidden="true" className="h-4 w-4 text-[#007E21]" />
              {t("sierraLeone")}
            </p>
          </div>

          <aside aria-label={t("approachLabel")} className="rounded-2xl border border-[#1EA0EB]/25 bg-[#1EA0EB]/5 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-1 w-9 rounded-full bg-[#FE7F2D]" />
              <p className="site-eyebrow text-[#007E21]">{t("approachLabel")}</p>
            </div>
            <p className="mt-5 max-w-sm font-serif text-3xl leading-tight text-black sm:text-4xl">
              {t("tagline")}
            </p>
            <ol className="mt-7">
              {(t.raw("approachSteps") as string[]).map((step, index) => (
                <li key={step} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 border-t border-black/10 py-4 first:border-t-0 first:pt-0 last:pb-0">
                  <span className="text-sm font-semibold tabular-nums text-[#007E21]">
                    0{index + 1}
                  </span>
                  <span className="font-semibold text-black">{step}</span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <section aria-labelledby="photo-gallery-title" className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-5 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007E21]">
            {t("photoGalleryEyebrow")}
          </p>
          <h2 id="photo-gallery-title" className="mt-2 text-2xl font-bold text-black sm:text-3xl">
            {t("photoGalleryTitle")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-black/70">{t("photoGalleryDescription")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {photoSlots.map((slot) => (
            <figure key={slot.title} className="overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="relative aspect-[4/3] bg-[#1EA0EB]/5">
                {slot.src ? (
                  <NextImage
                    src={slot.src}
                    alt={t("photoAlt", { title: slot.title })}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 400px"
                    className="object-cover"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={t("photoPlaceholder")}
                    className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center text-black/60"
                  >
                    <ImageIcon aria-hidden="true" className="h-8 w-8 text-[#1EA0EB]" />
                    <span className="text-sm font-medium">{t("photoPlaceholder")}</span>
                  </div>
                )}
              </div>
              <figcaption className="px-4 py-3 text-sm font-semibold text-black">{slot.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section aria-labelledby="professional-search" className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="rounded-2xl border border-black/10 bg-white p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <Search aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#007E21]" />
            <div>
              <h2 id="professional-search" className="text-xl font-semibold text-black sm:text-2xl">
                {t("searchTitle")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-black/65">{t("searchDescription")}</p>
            </div>
          </div>
          <form action="/contractors" method="get" className="mt-5 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-2 text-sm font-medium text-black">
              {t("trade")}
              <select name="trade" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
                <option value="">{t("allTrades")}</option>
                {trades.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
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
                {t("search")}
                <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </section>

      <section id="divisions" className="scroll-mt-24 bg-gray-50 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007E21]">
              {t("divisionsEyebrow")}
            </p>
            <h2 className="mt-2 text-3xl font-bold leading-tight text-black sm:text-4xl">
              {t("divisionsTitle")}
            </h2>
            <p className="mt-3 text-base leading-7 text-black/70">
              {t("divisionsDescription")}
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {businessDivisions.map((division, index) => {
              const Icon = divisionIcons[index] ?? Building2;
              return (
                <Card key={division.title} className="h-full rounded-xl border border-black/10 bg-white shadow-none">
                  <CardBody className="p-5">
                    <Icon aria-hidden="true" className="h-6 w-6 text-[#1EA0EB]" />
                    <h3 className="mt-4 text-lg font-semibold leading-snug text-black">
                      {division.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-black/70">
                      {division.description}
                    </p>
                  </CardBody>
                </Card>
              );
            })}
          </div>
          <div className="mt-8 border-t border-black/10 pt-6">
            <h3 className="text-sm font-semibold text-black">{t("workTitle")}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {workCategories.map(({ name, slug }) => (
                <Link
                  key={slug}
                  href={`/work/${slug}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-sm font-medium text-black underline decoration-[#1EA0EB] underline-offset-4 hover:bg-[#1EA0EB]/10"
                >
                  {name}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#1EA0EB]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="building-services" className="scroll-mt-24 border-y border-black/10 bg-gray-50 py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <div className="max-w-xl">
            <p className="site-eyebrow text-[#007E21]">{t("clientServicesEyebrow")}</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-black sm:text-4xl">
              {t("buildingServicesTitle")}
            </h2>
            <p className="mt-4 text-base leading-7 text-black/70">
              {t("buildingServicesIntro")}
            </p>
          </div>
          <div>
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {clientServices.map((service, index) => (
                <li key={service.title} className="border-t border-black/15 py-5">
                  <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1EA0EB]/30 bg-white text-xs font-semibold tabular-nums text-[#007E21]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold leading-snug text-black">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-black/70">
                        {service.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-4 border-t border-black/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-base font-medium leading-7 text-black/75">{t("buildingServicesClosing")}</p>
              <Link
                href="/contact"
                className="motion-standard inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black transition-colors hover:bg-[#f57220]"
              >
                {t("buildingServicesAction")}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomepageSiteScene
        eyebrow={t("siteSceneEyebrow")}
        title={t("siteSceneTitle")}
        description={t("siteSceneDescription")}
        loadAction={t("siteSceneLoadAction")}
        loadingLabel={t("siteSceneLoading")}
        unavailableMessage={t("siteSceneUnavailable")}
        staticNotice={t("siteSceneStaticNotice")}
        focusLabel={t("siteSceneFocusLabel")}
        instructions={t("siteSceneInstructions")}
        viewerAction={t("siteSceneViewerAction")}
        stages={sceneStages}
      />

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-black">{t("jobsTitle")}</h2>
            <p className="mt-2 text-base text-black/70">{t("jobsDescription")}</p>
          </div>
          <Link href="/jobs" className="inline-flex min-h-11 items-center gap-2 font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4">
            {t("viewJobs")}
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />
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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.data.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`} className="group">
                <Card className="h-full rounded-xl border border-black/10 shadow-none transition-shadow group-hover:shadow-md">
                  <CardBody className="grid h-full gap-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-sm font-semibold text-black">
                        {getLocalizedName(job.trade_name, locale) ?? job.trade_slug ?? "—"}
                      </span>
                      <span className="text-sm text-black/65">{job.views} {jobsT("views")}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-black group-hover:text-[#007E21]">{job.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-black/70">{job.description}</p>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 self-end text-sm">
                      <div>
                        <dt className="text-black/60">{jobsT("location")}</dt>
                        <dd className="font-medium text-black">{job.location}</dd>
                      </div>
                      <div>
                        <dt className="text-black/60">{jobsT("budget")}</dt>
                        <dd className="font-medium text-black">
                          {formatMoney(job.budget_amount, job.budget_currency, locale) ?? "—"}
                        </dd>
                      </div>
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
          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-xl border border-white/30 bg-white/10 p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-base font-bold text-[#007E21]">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/90">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="mt-7 text-center">
            <Link href="/how-it-works" className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
              {howT("title")}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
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
            title={directoryT(professionals.status === "error" ? "errorTitle" : "unconfiguredTitle")}
            message={directoryT(professionals.status === "error" ? "errorDescription" : "unconfiguredDescription")}
          />
        ) : professionals.data.length === 0 ? (
          <PublicDataState
            status="empty"
            title={t("noProfessionalsTitle")}
            message={t("noProfessionalsDescription")}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {professionals.data.map((professional) => (
              <Link
                key={professional.professional_id}
                href={`/professionals/${professional.slug}`}
                className="group"
              >
                <Card className="h-full rounded-xl border border-black/10 shadow-none transition-shadow group-hover:shadow-md">
                  <CardBody className="grid gap-3 p-5">
                    <h3 className="text-lg font-semibold text-black group-hover:text-[#007E21]">
                      {professional.company_name ?? professional.full_name ?? "—"}
                    </h3>
                    <p className="text-sm text-black/70">
                      {[professional.city, professional.country].filter(Boolean).join(", ") || "—"}
                    </p>
                    <p className="text-sm text-black/70">{professional.trades?.join(", ") || "—"}</p>
                    <span className="inline-flex min-h-10 items-center gap-2 font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4">
                      {t("professional")}
                      <ArrowRight aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />
                    </span>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="bg-[#1EA0EB]/10 py-10 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-black sm:text-3xl">{t("marketplaceTitle")}</h2>
            <p className="mt-2 text-base leading-7 text-black/70">{t("marketplaceDescription")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/jobs" className="inline-flex min-h-11 items-center rounded-lg border border-black/20 bg-white px-4 py-2 font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4 hover:bg-[#1EA0EB]/10">
              {t("viewJobs")}
            </Link>
            <Link href="/contractors" className="inline-flex min-h-11 items-center rounded-lg border border-black/20 bg-white px-4 py-2 font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4 hover:bg-[#1EA0EB]/10">
              {t("findContractors")}
            </Link>
            <Link href="/post-job" className="inline-flex min-h-11 items-center rounded-lg bg-[#FE7F2D] px-4 py-2 font-semibold text-black hover:bg-[#f57220]">
              {t("postJobAction")}
              <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </Link>
            <Link href="/register/professional" className="inline-flex min-h-11 items-center rounded-lg border border-black/20 bg-white px-4 py-2 font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4 hover:bg-[#1EA0EB]/10">
              {t("joinAction")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
