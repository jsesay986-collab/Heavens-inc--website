import { BriefcaseBusiness, Eye, MapPin, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Card, CardBody, CardHeader } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicPreview");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function PublicPageDesignReview() {
  const [t, profile, job] = await Promise.all([
    getTranslations("publicPreview"),
    getTranslations("publicSite.profile"),
    getTranslations("publicSite.jobDetails"),
  ]);
  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{t("eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("notice")}</p>
      </header>

      <section aria-labelledby="directory-layout">
        <h2 id="directory-layout" className="mb-4 text-2xl font-bold text-black">{t("directory")}</h2>
        <Card variant="glass" className="max-w-md rounded-2xl border border-white bg-white/85 shadow-md">
          <CardBody className="grid gap-4 p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#1EA0EB]/10 text-[#1EA0EB]"><UserRound aria-hidden="true" className="h-7 w-7" /></span>
              <div>
                <h3 className="text-xl font-semibold text-black">{profile("namePlaceholder")}</h3>
                <p className="mt-1 text-base text-black/70">{profile("tradePlaceholder")}</p>
              </div>
            </div>
            <p className="flex items-center gap-2 text-base text-black/70"><MapPin aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{profile("locationPlaceholder")}</p>
            <p className="flex items-center gap-2 text-base text-black/70"><BriefcaseBusiness aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{profile("experiencePlaceholder")}</p>
            <p className="text-sm text-black/70">{t("servicesPlaceholder")}</p>
            <span className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB]">{t("profileAction")}</span>
            <p className="text-sm text-black/65">{profile("contactDescription")}</p>
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="profile-layout" className="mt-12">
        <h2 id="profile-layout" className="mb-4 text-2xl font-bold text-black">{t("profile")}</h2>
        <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-md">
          <CardBody className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
            <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#1EA0EB]/10 text-[#1EA0EB]"><UserRound aria-hidden="true" className="h-10 w-10" /></span>
            <div>
              <p className="text-sm font-semibold text-[#1EA0EB]">{t("placeholderLabel")}</p>
              <h3 className="mt-2 text-3xl font-bold text-black">{profile("namePlaceholder")}</h3>
              <p className="mt-2 text-base text-black/75">{profile("tradePlaceholder")} · {profile("locationPlaceholder")}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div><h4 className="font-semibold text-black">{profile("services")}</h4><p className="mt-1 text-base text-black/70">{t("servicesPlaceholder")}</p></div>
                <div><h4 className="font-semibold text-black">{profile("areas")}</h4><p className="mt-1 text-base text-black/70">{t("areasPlaceholder")}</p></div>
              </div>
              <div className="mt-5 rounded-xl bg-gradient-to-br from-[#1EA0EB]/15 to-[#FE7F2D]/10 p-6 text-base text-black/70">{profile("photoPlaceholder")}</div>
              <p className="mt-3 text-sm leading-6 text-black/65">{profile("contactDescription")}</p>
            </div>
          </CardBody>
        </Card>
      </section>

      <section aria-labelledby="job-layout" className="mt-12">
        <h2 id="job-layout" className="mb-4 text-2xl font-bold text-black">{t("jobDetails")}</h2>
        <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-md">
          <CardHeader className="grid gap-4 border-b border-black/10 p-6 sm:p-8">
            <p className="text-sm font-semibold text-[#1EA0EB]">{t("placeholderLabel")}</p>
            <h3 className="text-3xl font-bold text-black">{t("jobTitlePlaceholder")}</h3>
            <div className="flex flex-wrap gap-5 text-base text-black/70">
              <span className="flex items-center gap-2"><MapPin aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{t("locationPlaceholder")}</span>
              <span className="flex items-center gap-2"><Eye aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{t("viewsPlaceholder")}</span>
            </div>
          </CardHeader>
          <CardBody className="grid gap-6 p-6 sm:p-8">
            <div><h4 className="text-xl font-semibold text-black">{job("description")}</h4><p className="mt-2 text-base leading-7 text-black/75">{t("descriptionPlaceholder")}</p></div>
            <dl className="grid gap-4 rounded-xl bg-[#1EA0EB]/5 p-5 sm:grid-cols-3">
              <div><dt className="text-sm text-black/65">{job("projectType")}</dt><dd className="mt-1 font-semibold text-black">{t("projectTypePlaceholder")}</dd></div>
              <div><dt className="text-sm text-black/65">{job("size")}</dt><dd className="mt-1 font-semibold text-black">{t("sizePlaceholder")}</dd></div>
              <div><dt className="text-sm text-black/65">{job("budget")}</dt><dd className="mt-1 font-semibold text-black">{t("budgetPlaceholder")}</dd></div>
            </dl>
            <p className="text-base text-black/70">{job("deadline")}: {t("deadlinePlaceholder")}</p>
          </CardBody>
        </Card>
      </section>
    </main>
  );
}
