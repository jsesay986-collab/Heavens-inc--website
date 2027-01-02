import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ContactInquiryForm } from "@/components/contact-inquiry-form";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata() {
  const t = await getTranslations("publicSite.contact");
  return { title: t("title"), description: t("description") };
}

export default async function ContactPage({ searchParams }: Props) {
  const [params, t] = await Promise.all([
    searchParams,
    getTranslations("publicSite.contact"),
  ]);
  const professional = typeof params.professional === "string" ? params.professional.slice(0, 100) : undefined;
  const service = typeof params.service === "string" ? params.service.slice(0, 100) : undefined;
  const departments = t.raw("departments") as { name: string; email: string }[];

  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("title")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{t("description")}</p>
      </header>
      <ContactInquiryForm professionalSlug={professional} initialTopic={service} />
      <section aria-labelledby="department-emails-title" className="mt-8">
        <h2 id="department-emails-title" className="text-2xl font-bold text-black">
          {t("departmentsTitle")}
        </h2>
        <p className="mt-2 text-sm leading-6 text-black/70">{t("departmentEmailsNotice")}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {departments.map((department) => (
            <li
              key={department.email}
              className="flex flex-col gap-1 rounded-xl border border-black/10 bg-white p-4"
            >
              <span className="font-semibold text-black">{department.name}</span>
              <span className="break-all text-sm text-black/75">{department.email}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#1EA0EB]/20 bg-[#1EA0EB]/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold text-black">{t("partnerPrompt")}</p>
        <Link href="/register/professional" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#1EA0EB] px-5 py-3 font-semibold text-[#1EA0EB] hover:bg-white">
          {t("partnerAction")}
        </Link>
      </div>
    </main>
  );
}
