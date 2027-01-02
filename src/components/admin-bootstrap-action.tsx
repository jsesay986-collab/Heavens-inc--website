"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export function AdminBootstrapAction() {
  const router = useRouter();
  const t = useTranslations("adminBootstrap");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function activateAdminAccess() {
    setSubmitting(true);
    setStatus("");
    try {
      const response = await fetch("/api/admin/bootstrap", { method: "POST" });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setStatus(t(errorMessage(result.error)));
        return;
      }
      router.replace("/dashboard/admin");
      router.refresh();
    } catch {
      setStatus(t("networkError"));
    } finally {
      setSubmitting(false);
    }
  }

  function errorMessage(error?: string) {
    switch (error) {
      case "sign_in_required": return "signInRequired";
      case "email_not_authorized": return "emailNotAuthorized";
      case "email_not_confirmed": return "emailNotConfirmed";
      case "setup_already_completed": return "setupAlreadyCompleted";
      case "setup_not_configured": return "setupNotConfigured";
      default: return "setupFailed";
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={submitting}
        onClick={() => void activateAdminAccess()}
        className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? t("activating") : t("activate")}
      </button>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-black/75">{status}</p>
    </div>
  );
}
