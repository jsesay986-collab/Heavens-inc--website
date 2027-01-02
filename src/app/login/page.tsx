"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useTranslations } from "next-intl";

function LoginConfigurationNotice() {
  const searchParams = useSearchParams();
  const t = useTranslations("auth");
  if (searchParams.get("error") !== "auth-not-configured") return null;
  return <p role="alert" className="mt-4 rounded-lg border border-[#FE7F2D]/40 bg-[#FE7F2D]/10 p-3 text-sm text-black">{t("loginNotConfigured")}</p>;
}

export default function LoginPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus(t("signingIn"));
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const result = await response.json() as { error?: string };
      if (response.ok) {
        router.push("/dashboard");
        return;
      }
      setStatus(response.status === 401 ? t("loginInvalid") : response.status === 503 ? t("loginNotConfigured") : result.error ?? t("loginFailed"));
    } catch {
      setStatus(t("loginNetworkError"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-lg px-5 pb-20 pt-28 sm:pt-36">
      <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-xl sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">{t("login")}</h1>
        <p className="mt-3 text-base leading-7 text-black/70">{t("loginDescription")}</p>
        <p className="mt-3 text-sm leading-6 text-black/65">{t("staffLoginNotice")}</p>
        <Suspense fallback={null}>
          <LoginConfigurationNotice />
        </Suspense>
        <form onSubmit={submit} className="mt-7 grid gap-5">
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("email")}
            <input required type="email" name="email" autoComplete="email" className="min-h-12 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("password")}
            <input required type="password" name="password" autoComplete="current-password" className="min-h-12 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <button disabled={submitting} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black hover:bg-[#f57220] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? t("signingIn") : t("login")}
          </button>
          <p role="status" aria-live="polite" className="min-h-6 text-sm text-black/75">{status}</p>
        </form>
        <Link href="/auth/reset" className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">
          {t("forgotPassword")}
        </Link>
        <Link href="/admin/setup" className="mt-1 inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">
          {t("adminSetupLink")}
        </Link>
      </div>
    </section>
  );
}
