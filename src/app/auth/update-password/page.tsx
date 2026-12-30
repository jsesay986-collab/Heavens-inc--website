"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const t = useTranslations("auth");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirmPassword") ?? "")) {
      setStatus(t("passwordMismatch"));
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      await response.json();
      if (response.ok) {
        router.push("/dashboard");
        return;
      }
      setStatus(response.status === 503 ? t("loginNotConfigured") : t("passwordUpdateFailed"));
    } catch {
      setStatus(t("loginNetworkError"));
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <section className="mx-auto max-w-md px-5 pb-20 pt-28 sm:pt-36">
      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xl sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">Heavens Inc.</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">{t("chooseNewPassword")}</h1>
        <p className="mt-3 text-sm leading-6 text-black/70">{t("passwordSetupDescription")}</p>
        <form onSubmit={submit} className="mt-7 grid gap-5">
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("newPassword")}
            <input required type="password" name="password" minLength={8} maxLength={72} autoComplete="new-password" className="min-h-12 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("confirmPassword")}
            <input required type="password" name="confirmPassword" minLength={8} maxLength={72} autoComplete="new-password" className="min-h-12 rounded-lg border border-black/20 bg-white px-3 text-base" />
          </label>
          <button disabled={submitting} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? t("updatingPassword") : t("updatePassword")}
          </button>
          <p role="status" aria-live="polite" className="min-h-6 text-sm text-black/75">{status}</p>
        </form>
        <Link href="/login" className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{t("backToLogin")}</Link>
      </div>
    </section>
  );
}
