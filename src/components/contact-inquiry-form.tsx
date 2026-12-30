"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui";

type Props = { professionalSlug?: string; initialTopic?: string };

export function ContactInquiryForm({ professionalSlug, initialTopic }: Props) {
  const [status, setStatus] = useState("");
  const t = useTranslations("publicSite.contactForm");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus(t("sending"));
    const fields = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        body: JSON.stringify(fields),
        headers: { "Content-Type": "application/json" },
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setStatus(result.error ?? t("error"));
        return;
      }
      form.reset();
      setStatus(t("success"));
    } catch {
      setStatus(t("error"));
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-white bg-white/80 p-6 shadow-lg sm:p-8">
      <label className="grid gap-2 text-sm font-semibold text-black">{t("name")}
        <input required name="name" autoComplete="name" minLength={2} maxLength={100} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-black">{t("email")}
          <input required type="email" name="email" autoComplete="email" maxLength={200} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-black">{t("telephone")}
          <input name="telephone" type="tel" autoComplete="tel" maxLength={50} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-semibold text-black">{t("topic")}
        <input required name="service" defaultValue={professionalSlug ? t("professionalRef", { slug: professionalSlug }) : initialTopic ?? ""} maxLength={100} className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base" />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-black">{t("description")}
        <textarea required name="description" minLength={20} maxLength={5000} rows={6} className="rounded-lg border border-black/20 bg-white px-3 py-2 text-base" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label className="flex min-h-11 items-start gap-3 text-sm text-black">
        <input required type="checkbox" name="consent" value="true" className="mt-1 h-4 w-4 accent-[#1EA0EB]" />
        <span>{t("consent")}</span>
      </label>
      <Button type="submit" size="lg" className="w-fit">{t("submit")}</Button>
      <p aria-live="polite" role="status" className="text-base text-black/75">{status}</p>
    </form>
  );
}
