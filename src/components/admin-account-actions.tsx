"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { ManagedAccount } from "@/lib/management/workspace";

export function AdminAccountActions({ accounts }: { accounts: ManagedAccount[] }) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("adminDashboard");
  const [status, setStatus] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function updateStatus(account: ManagedAccount) {
    const nextStatus = account.suspended ? "active" : "suspended";
    setUpdatingId(account.id);
    setStatus("");
    try {
      const response = await fetch("/api/admin/accounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: account.id, status: nextStatus }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setStatus(t(errorMessage(result.error)));
        return;
      }
      setStatus(t(nextStatus === "suspended" ? "suspendSuccess" : "restoreSuccess", { name: account.displayName || account.email }));
      router.refresh();
    } catch {
      setStatus(t("networkError"));
    } finally {
      setUpdatingId("");
    }
  }

  function errorMessage(error?: string) {
    switch (error) {
      case "cannot_change_own_access": return "cannotChangeOwnAccess";
      case "admin_account_protected": return "adminProtected";
      case "account_not_found": return "accountNotFound";
      case "not_configured": return "notConfigured";
      case "unauthorized":
      case "forbidden": return "forbidden";
      default: return "updateFailed";
    }
  }

  function roleLabel(role: string) {
    switch (role) {
      case "client": return t("clientRole");
      case "professional": return t("professionalRole");
      case "admin": return t("adminRole");
      case "super_admin": return t("superAdminRole");
      default: return role;
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold text-black">{t("accountsTitle")}</h2>
      <p className="mt-2 text-sm leading-6 text-black/70">{t("accountsDescription")}</p>
      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-black/75">{status}</p>
      {accounts.length === 0 ? (
        <p className="mt-4 text-sm text-black/70">{t("noAccounts")}</p>
      ) : (
        <ul className="mt-3 grid gap-3 xl:grid-cols-2">
          {accounts.map((account) => {
            const protectedAccount = account.roles.includes("admin") || account.roles.includes("super_admin");
            return (
              <li key={account.id} className="rounded-xl border border-black/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-black">{account.displayName || t("nameNotProvided")}</h3>
                    <p className="mt-1 break-words text-sm text-black/70">{account.email}</p>
                    {account.companyName && <p className="mt-1 text-sm text-black/65">{account.companyName}</p>}
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.suspended ? "bg-[#FE7F2D]/15 text-black" : "bg-[#007E21]/10 text-[#007E21]"}`}>
                    {t(account.suspended ? "suspended" : "active")}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("accountType")}</dt><dd className="mt-1 text-black">{account.roles.map(roleLabel).join(", ") || t("notProvided")}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("lastSignIn")}</dt><dd className="mt-1 text-black">{account.lastSignInAt ? new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en", { dateStyle: "medium" }).format(new Date(account.lastSignInAt)) : t("neverSignedIn")}</dd></div>
                  {account.location && <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("location")}</dt><dd className="mt-1 text-black">{account.location}</dd></div>}
                </dl>
                {!protectedAccount && (
                  <button
                    type="button"
                    disabled={updatingId === account.id}
                    onClick={() => void updateStatus(account)}
                    className="mt-4 min-h-11 rounded-lg border border-black/20 px-4 text-sm font-semibold text-black hover:border-[#FE7F2D] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updatingId === account.id
                      ? t("updating")
                      : t(account.suspended ? "restoreAccount" : "suspendAccount")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
