import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui";
import { ProgressSteps } from "@/components/ui/progress-steps";

type RegistrationRole = "client" | "professional";

const fieldClass = "min-h-11 w-full rounded-lg border border-black/20 bg-white px-3 text-base text-black";
const currencies: [string, string][] = ["USD", "EUR", "XOF", "GBP", "CNY"].map((currency): [string, string] => [currency, currency]);
const languages: [string, string][] = [
  ["en", "English"], ["fr", "Français"], ["es", "Español"], ["ar", "العربية"], ["zh", "中文"],
];

function InputField({ label, required, type = "text", accept }: { label: string; required?: boolean; type?: string; accept?: string }) {
  return (
    <label className="grid gap-2 text-base font-medium text-black">
      {label}{required ? " *" : ""}
      <input type={type} required={required} accept={accept} className={fieldClass} />
    </label>
  );
}

function SelectField({ label, options, required }: { label: string; options: [string, string][]; required?: boolean }) {
  return (
    <label className="grid gap-2 text-base font-medium text-black">
      {label}{required ? " *" : ""}
      <select required={required} className={fieldClass}>
        <option value="">—</option>
        {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    </label>
  );
}

export async function RegistrationPreview({ role }: { role: RegistrationRole }) {
  const [t, common, preview, professionals] = await Promise.all([
    getTranslations("auth"),
    getTranslations("common"),
    getTranslations("registrationPreview"),
    getTranslations("professionals"),
  ]);
  const steps = [
    { id: "profile", label: preview("profileStep"), status: "current" as const },
    { id: "review", label: preview("reviewStep"), status: "pending" as const },
  ];
  const title = t(role === "client" ? "clientRegistration" : "professionalRegistration");

  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{preview("eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{preview("description")}</p>
      </header>
      <div className="mb-6 rounded-xl border border-[#1EA0EB]/30 bg-[#1EA0EB]/5 p-4 text-base leading-7 text-black/80">
        <strong>{preview("noticeTitle")}</strong> {preview("notice")}
      </div>
      <div className="mb-7"><ProgressSteps steps={steps} /></div>
      <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-lg">
        <CardBody className="grid gap-8 p-6 sm:p-8">
          {role === "client" ? (
            <>
              <section>
                <h2 className="mb-5 text-2xl font-semibold text-black">{preview("identity")}</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField label={t("fullName")} required />
                  <InputField label={t("company")} />
                  <InputField label={t("photo")} type="file" accept="image/*" />
                  <SelectField label={t("clientType")} required options={[["individual", t("individual")], ["company", t("companyType")]]} />
                </div>
              </section>
              <section>
                <h2 className="mb-5 text-2xl font-semibold text-black">{preview("contactDetails")}</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField label={t("email")} type="email" required />
                  <InputField label={t("phone")} type="tel" required />
                  <SelectField label={t("contactMethod")} options={[["email", t("email")], ["phone", t("phone")], ["whatsapp", t("whatsapp")]]} />
                </div>
              </section>
              <section>
                <h2 className="mb-5 text-2xl font-semibold text-black">{preview("preferences")}</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField label={t("country")} required />
                  <InputField label={t("city")} required />
                  <InputField label={t("area")} />
                  <SelectField label={t("language")} required options={languages} />
                  <SelectField label={t("currency")} options={currencies} />
                </div>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="mb-5 text-2xl font-semibold text-black">{preview("identity")}</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField label={t("fullName")} required />
                  <InputField label={t("company")} />
                  <InputField label={t("photo")} type="file" accept="image/*" required />
                  <InputField label={t("email")} type="email" required />
                  <InputField label={t("phone")} type="tel" required />
                  <InputField label={t("whatsapp")} type="tel" />
                  <InputField label={t("country")} required />
                  <InputField label={t("city")} required />
                  <InputField label={t("areasServed")} required />
                  <InputField label={professionals("languages")} required />
                  <SelectField label={t("currency")} options={currencies} />
                  <InputField label={t("trades")} required />
                  <InputField label={t("services")} required />
                  <InputField label={t("experience")} type="number" required />
                  <InputField label={t("teamSize")} type="number" />
                  <InputField label={t("portfolio")} type="file" accept="image/*,.pdf" required />
                  <InputField label={t("licences")} />
                  <InputField label={t("certificates")} />
                  <InputField label={t("registrationNumber")} />
                  <InputField label={t("priceRangeMin")} type="number" />
                  <InputField label={t("priceRangeMax")} type="number" />
                  <SelectField label={professionals("availability")} options={[["available", professionals("available")], ["busy", professionals("busy")]]} />
                </div>
              </section>
            </>
          )}
          <section className="grid gap-4 border-t border-black/10 pt-6">
            <label className="flex min-h-11 items-start gap-3 text-base text-black">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#1EA0EB]" />
              <span>{t("termsAccepted")} *</span>
            </label>
            <label className="flex min-h-11 items-start gap-3 text-base text-black">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#1EA0EB]" />
              <span>{t("marketingConsent")}</span>
            </label>
          </section>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">
            <Link href="/register/account-type" className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{common("back")}</Link>
            <Button type="button" size="lg" disabled>{preview("continue")}</Button>
          </div>
          <p className="text-sm text-black/70">{preview("accountPrompt")} <Link href="/login" className="font-semibold text-[#1EA0EB] hover:underline">{t("login")}</Link></p>
        </CardBody>
      </Card>
    </main>
  );
}
