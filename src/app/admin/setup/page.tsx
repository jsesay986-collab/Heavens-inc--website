import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AdminBootstrapAction } from "@/components/admin-bootstrap-action";

export default async function AdminSetupPage() {
  const t = await getTranslations("adminBootstrap");
  return (
    <main className="mx-auto max-w-2xl px-5 pb-20 pt-28 sm:pt-36">
      <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#007E21]">{t("eyebrow")}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">{t("title")}</h1>
        <p className="mt-4 leading-7 text-black/70">{t("description")}</p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm leading-6 text-black/75">
          <li>{t("stepCreateAccount")}</li>
          <li>{t("stepConfirmEmail")}</li>
          <li>{t("stepActivate")}</li>
        </ol>
        <AdminBootstrapAction />
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/signup" className="min-h-11 inline-flex items-center font-semibold text-[#1EA0EB] hover:underline">{t("createAccountLink")}</Link>
          <Link href="/login" className="min-h-11 inline-flex items-center font-semibold text-[#1EA0EB] hover:underline">{t("loginLink")}</Link>
        </div>
      </section>
    </main>
  );
}
