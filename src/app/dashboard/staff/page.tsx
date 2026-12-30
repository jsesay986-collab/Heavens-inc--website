import { getLocale, getTranslations } from "next-intl/server";
import { requireCompanyStaff } from "@/lib/management/access";
import { loadStaffAssignedProfiles } from "@/lib/management/workspace";

export default async function StaffDashboard() {
  const access = await requireCompanyStaff();
  const [t, locale, result] = await Promise.all([
    getTranslations("staffWorkspace"),
    getLocale(),
    loadStaffAssignedProfiles(access.admin, access.user.id),
  ]);

  if (result.status === "error") {
    console.error("Could not load assigned company profiles.", result.error);
  }

  const dateFormatter = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en", { dateStyle: "medium" });

  return (
    <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-28 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{t("eyebrow")}</p>
        <h1 className="mt-2 text-3xl font-bold text-black sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-black/70">{t("description")}</p>
      </header>

      {result.status === "error" ? (
        <section role="alert" className="rounded-2xl border border-[#FE7F2D]/40 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t("loadErrorTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t("loadErrorDescription")}</p>
        </section>
      ) : result.profiles.length === 0 ? (
        <section className="rounded-2xl border border-black/10 bg-white p-6">
          <h2 className="text-xl font-semibold text-black">{t("emptyTitle")}</h2>
          <p className="mt-2 leading-7 text-black/70">{t("emptyDescription")}</p>
        </section>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {result.profiles.map((profile) => (
            <li key={profile.id} className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="break-words text-lg font-semibold text-black">{profile.displayName || t("nameNotProvided")}</h2>
              {profile.companyName && <p className="mt-1 text-sm text-black/65">{profile.companyName}</p>}
              <dl className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("accountType")}</dt><dd className="mt-1 text-sm text-black">{profile.accountType || t("notProvided")}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("location")}</dt><dd className="mt-1 text-sm text-black">{profile.location || t("notProvided")}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("services")}</dt><dd className="mt-1 text-sm text-black">{profile.services.join(", ") || t("notProvided")}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("registered")}</dt><dd className="mt-1 text-sm text-black">{dateFormatter.format(new Date(profile.createdAt))}</dd></div>
                {profile.email && <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("email")}</dt><dd className="mt-1 break-words text-sm text-black">{profile.email}</dd></div>}
                {profile.phone && <div><dt className="text-xs font-semibold uppercase tracking-wide text-black/55">{t("phone")}</dt><dd className="mt-1 break-words text-sm text-black">{profile.phone}</dd></div>}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
