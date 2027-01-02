import { getLocale, getTranslations } from "next-intl/server";
import { ManagementActions } from "@/components/management-actions";
import { requireCompanyManager } from "@/lib/management/access";
import { loadManagementWorkspace } from "@/lib/management/workspace";
import { formatDate } from "@/lib/format-date";

export default async function ManagementDashboard() {
  const access = await requireCompanyManager();
  const [t, locale, result] = await Promise.all([
    getTranslations("managementWorkspace"),
    getLocale(),
    loadManagementWorkspace(access.admin),
  ]);

  if (result.status === "error") {
    console.error("Could not load the company management workspace.", result.error);
  }

  if (result.status !== "ready") {
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 lg:px-8">
        <h1 className="text-3xl font-bold text-black">{t("title")}</h1>
        <section role={result.status === "error" ? "alert" : "status"} className="mt-6 rounded-2xl border border-[#1EA0EB]/30 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t(result.status === "error" ? "loadErrorTitle" : "notConfiguredTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t(result.status === "error" ? "loadErrorDescription" : "notConfiguredDescription")}</p>
        </section>
      </main>
    );
  }

  const { accounts, staff, invitations, profileAccess, metrics } = result.data;
  const roleLabel = (role: string) => role === "manager" ? t("managerRole") : t("staffRole");
  const profileRoleLabel = (roles: string[]) => roles.map((role) => {
    if (role === "client") return t("clientRole");
    if (role === "professional") return t("professionalRole");
    if (role === "admin" || role === "super_admin") return t("superAdminRole");
    return role;
  }).join(", ") || t("roleNotAssigned");
  const lastSeenLabel = (value: string | null) => value ? formatDate(value, locale, true) : t("neverSignedIn");

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{t("eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-bold text-black sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-black/70">{t("description")}</p>
      </header>

      <section aria-label={t("reportsTitle")} className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["totalAccounts", metrics.totalAccounts],
          ["confirmedAccounts", metrics.confirmedAccounts],
          ["firstLoginAccounts", metrics.accountsWithFirstLogin],
          ["activeAccountsLast30Days", metrics.activeAccountsLast30Days],
          ["pendingInvitations", metrics.pendingInvitations],
          ["totalStaff", metrics.totalStaff],
          ["staffActiveLast30Days", metrics.staffActiveLast30Days],
          ["professionalsAwaitingReview", metrics.professionalsAwaitingReview],
        ].map(([key, value]) => (
          <article key={key} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-black/65">{t(String(key))}</h2>
            <p className="mt-2 text-3xl font-bold text-black">{value}</p>
          </article>
        ))}
      </section>

      {result.data.staffManagementReady ? (
        <>
          <ManagementActions
            canInviteManagers={access.isSuperAdmin}
            accounts={accounts}
            staff={staff}
            profileAccess={profileAccess}
          />
          <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-xl font-semibold text-black">{t("invitationListTitle")}</h2>
            {invitations.length === 0 ? (
              <p className="mt-4 text-sm text-black/70">{t("noInvitations")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-black/10">
                {invitations.map((invitation) => (
                  <li key={invitation.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                    <div>
                      <p className="break-words font-semibold text-black">{invitation.email}</p>
                      <p className="mt-1 text-sm text-black/70">{roleLabel(invitation.role)}</p>
                    </div>
                    <p className="text-sm text-black/65">{t("expiresOn", { date: formatDate(invitation.expiresAt, locale, true) })}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <section role="status" className="mt-8 rounded-2xl border border-[#1EA0EB]/30 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t("staffToolsNotConfiguredTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t("staffToolsNotConfiguredDescription")}</p>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold text-black">{t("accountsTitle")}</h2>
        <p className="mt-2 text-sm text-black/65">{t("accountsDescription")}</p>
        {accounts.length === 0 ? (
          <p className="mt-4 text-sm text-black/70">{t("noAccounts")}</p>
        ) : (
          <ul className="mt-4 grid gap-3 xl:grid-cols-2">
            {accounts.map((account) => (
              <li key={account.id} className="rounded-xl border border-black/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-black">{account.displayName || t("nameNotProvided")}</h3>
                    {account.companyName && <p className="mt-1 text-sm text-black/65">{account.companyName}</p>}
                  </div>
                  <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-xs font-semibold text-black">
                    {account.emailConfirmed ? t("emailConfirmed") : t("emailUnconfirmed")}
                  </span>
                </div>
                <dl className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
                  <div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("email")}</dt><dd className="mt-1 break-words text-sm text-black">{account.email}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("accountType")}</dt><dd className="mt-1 text-sm text-black">{profileRoleLabel(account.roles)}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("location")}</dt><dd className="mt-1 text-sm text-black">{account.location || t("notProvided")}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("lastSignIn")}</dt><dd className="mt-1 text-sm text-black">{lastSeenLabel(account.lastSignInAt)}</dd></div>
                  {account.phone && <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("phone")}</dt><dd className="mt-1 break-words text-sm text-black">{account.phone}</dd></div>}
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("registered")}</dt><dd className="mt-1 text-sm text-black">{formatDate(account.createdAt, locale)}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
