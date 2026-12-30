"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

export default function SignupPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const locale = useLocale();
  const [accountType, setAccountType] = useState<"buyer" | "provider">("buyer");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(t("creatingAccount"));
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(data) as Record<string, string>;
    const payload = {
      ...values,
      accountType,
      locale,
      services: data.getAll("services").map(String),
    };
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { needsEmailVerification?: boolean };
      if (response.ok) {
        if (result.needsEmailVerification) {
          setStatus(t("checkEmail"));
          return;
        }
        router.push("/dashboard");
        return;
      }
      setStatus(response.status === 503 ? t("signupNotConfigured") : t("signupFailed"));
    } catch {
      setStatus(t("loginNetworkError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-5 pb-20 pt-28 sm:pt-36">
      <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-xl sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">{t("signup")}</h1>
        <form onSubmit={submit} className="mt-7 grid gap-5">
          <fieldset>
            <legend className="text-sm font-semibold text-black">{t("accountType")}</legend>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
              <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-black">
                <input type="radio" name="accountType" checked={accountType === "buyer"} onChange={() => setAccountType("buyer")} />
                {t("client")}
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-black">
                <input type="radio" name="accountType" checked={accountType === "provider"} onChange={() => setAccountType("provider")} />
                {t("professional")}
              </label>
            </div>
          </fieldset>
          {accountType === "provider" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-black">
                {t("providerCategory")}
                <select name="providerCategory" required className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base">
                  <option value="design">{t("design")}</option>
                  <option value="construction_engineering">{t("constructionEngineering")}</option>
                  <option value="product_supplier">{t("productSupplier")}</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-black">
                {t("entityType")}
                <select name="entityType" required className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base">
                  <option value="company">{t("companyType")}</option>
                  <option value="individual">{t("individual")}</option>
                </select>
              </label>
            </div>
          )}
          {accountType === "provider" && (
            <fieldset>
              <legend className="text-sm font-semibold text-black">{t("services")}</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  ["architecture", t("architecture")],
                  ["engineering", t("engineering")],
                  ["construction", t("construction")],
                  ["product-supply", t("productSupply")],
                ].map(([value, label]) => (
                  <label key={value} className="flex min-h-11 items-center gap-2 text-sm text-black">
                    <input type="checkbox" name="services" value={value} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("fullName")}
            <input required name="name" autoComplete="name" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("country")}
            <input required name="country" autoComplete="country-name" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("city")}
            <input name="city" autoComplete="address-level2" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-black">
              {t("email")}
              <input required type="email" name="email" autoComplete="email" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">
              {t("phone")}
              <input required type="tel" name="phone" autoComplete="tel" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("password")}
            <input required type="password" minLength={8} name="password" autoComplete="new-password" className="min-h-12 w-full rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <button disabled={submitting} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black hover:bg-[#f57220] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? t("creatingAccount") : t("createAccount")}
          </button>
          <p role="status" aria-live="polite" className="min-h-6 text-sm text-black/75">{status}</p>
        </form>
        <p className="mt-2 text-sm text-black/70">{t("alreadyHaveAccount")} <Link href="/login" className="font-semibold text-[#1EA0EB] hover:underline">{t("login")}</Link></p>
      </div>
    </section>
  );
}
