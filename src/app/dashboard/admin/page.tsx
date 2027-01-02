import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { AdminAccountActions } from "@/components/admin-account-actions";
import { ManagementActions } from "@/components/management-actions";
import { getAdminWorkspaceAccess } from "@/lib/admin/access";
import { formatDate } from "@/lib/format-date";
import { loadManagementWorkspace } from "@/lib/management/workspace";

export default async function AdminDashboard() {
  const access = await getAdminWorkspaceAccess();
  if (access.status === "unauthenticated") redirect("/login");
  if (access.status === "forbidden") redirect("/dashboard");

  const [t, management, locale, result] = await Promise.all([
    getTranslations("adminDashboard"),
    getTranslations("managementWorkspace"),
    getLocale(),
    access.status === "ready"
      ? loadManagementWorkspace(access.admin)
      : Promise.resolve(null),
  ]);

  if (access.status === "error" || result?.status === "error") {
    if (result?.status === "error") console.error("Could not load the admin account workspace.", result.error);
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 lg:px-8">
        <h1 className="text-3xl font-bold text-black">{t("title")}</h1>
        <section role="alert" className="mt-6 rounded-2xl border border-[#FE7F2D]/40 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t("loadErrorTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t("loadErrorDescription")}</p>
        </section>
      </main>
    );
  }

  if (access.status !== "ready" || !result || result.status === "unconfigured") {
    return (
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 lg:px-8">
        <h1 className="text-3xl font-bold text-black">{t("title")}</h1>
        <section role="status" className="mt-6 rounded-2xl border border-[#1EA0EB]/30 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t("notConfiguredTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t("notConfiguredDescription")}</p>
        </section>
      </main>
    );
  }

  const accounts = result.data.accounts;
  const metrics = [
    ["totalAccounts", accounts.length],
    ["activeAccounts", accounts.filter(({ suspended }) => !suspended).length],
    ["suspendedAccounts", accounts.filter(({ suspended }) => suspended).length],
    ["professionalsAwaitingReview", result.data.metrics.professionalsAwaitingReview],
  ] as const;

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{t("eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-bold text-black sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-black/70">{t("description")}</p>
      </header>
      <section aria-label={t("reportsTitle")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([key, value]) => (
          <article key={key} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-medium text-black/65">{t(key)}</h2>
            <p className="mt-2 text-3xl font-bold text-black">{value}</p>
          </article>
        ))}
      </section>
      {result.data.staffManagementReady ? (
        <>
          <ManagementActions
            canInviteManagers={access.isSuperAdmin}
            accounts={accounts}
            staff={result.data.staff}
            profileAccess={result.data.profileAccess}
          />
          <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-xl font-semibold text-black">{management("invitationListTitle")}</h2>
            {result.data.invitations.length === 0 ? (
              <p className="mt-4 text-sm text-black/70">{management("noInvitations")}</p>
            ) : (
              <ul className="mt-4 divide-y divide-black/10">
                {result.data.invitations.map((invitation) => (
                  <li key={invitation.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                    <div>
                      <p className="break-words font-semibold text-black">{invitation.email}</p>
                      <p className="mt-1 text-sm text-black/70">
                        {management(invitation.role === "manager" ? "managerRole" : "staffRole")}
                      </p>
                    </div>
                    <p className="text-sm text-black/65">
                      {management("expiresOn", { date: formatDate(invitation.expiresAt, locale, true) })}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <section role="status" className="mt-8 rounded-2xl border border-[#1EA0EB]/30 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{management("staffToolsNotConfiguredTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{management("staffToolsNotConfiguredDescription")}</p>
        </section>
      )}
      <AdminAccountActions accounts={accounts} />
    </main>
  );
}
