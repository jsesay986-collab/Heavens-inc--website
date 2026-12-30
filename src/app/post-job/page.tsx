import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.postJob");
  return { title: t("title"), description: t("description") };
}

export default async function PostJobPage() {
  const t = await getTranslations("publicSite.postJob");
  return (
    <main className="mx-auto max-w-4xl px-5 pb-16 pt-28">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-lg">
        <CardBody className="p-6 sm:p-8">
          <div className="mb-6 rounded-xl border border-[#1EA0EB]/30 bg-[#1EA0EB]/5 p-4">
            <h2 className="font-semibold text-black">{t("previewTitle")}</h2>
            <p className="mt-1 text-sm leading-6 text-black/75">{t("previewNotice")}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-black">{t("jobTitle")} *
              <input required className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("trade")} *
              <input required className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("projectType")}
              <input className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("location")} *
              <input required className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("size")}
              <input className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("budget")}
              <input type="number" min="0" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">{t("currency")}
              <select className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base"><option>USD</option><option>EUR</option><option>XOF</option><option>GBP</option><option>CNY</option></select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black sm:col-span-2">{t("descriptionLabel")} *
              <textarea required rows={6} className="rounded-lg border border-black/20 bg-white px-3 py-2 text-base" />
            </label>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register/client" className="inline-flex min-h-14 items-center justify-center rounded-lg bg-[#FE7F2D] px-6 py-4 font-semibold text-black hover:bg-[#f57220]">{t("next")}</Link>
            <Link href="/jobs" className="inline-flex min-h-14 items-center px-4 font-semibold text-[#1EA0EB] hover:underline">{t("backToJobs")}</Link>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
