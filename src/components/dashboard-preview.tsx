import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Bell,
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Card, CardBody } from "@/components/ui/card";

export type DashboardRole = "client" | "professional" | "admin";

const roleNavigation: Record<DashboardRole, { key: string; icon: typeof LayoutDashboard }[]> = {
  client: [
    { key: "overview", icon: LayoutDashboard }, { key: "profile", icon: Users },
    { key: "jobs", icon: BriefcaseBusiness }, { key: "matches", icon: ShieldCheck },
    { key: "quotes", icon: FileText }, { key: "meetings", icon: LayoutDashboard },
    { key: "messages", icon: MessageSquare }, { key: "contracts", icon: FileText },
    { key: "notifications", icon: Bell }, { key: "settings", icon: Settings },
  ],
  professional: [
    { key: "overview", icon: LayoutDashboard }, { key: "profile", icon: Users },
    { key: "verification", icon: ShieldCheck }, { key: "portfolio", icon: BriefcaseBusiness },
    { key: "jobs", icon: BriefcaseBusiness }, { key: "quotes", icon: FileText },
    { key: "meetings", icon: LayoutDashboard }, { key: "messages", icon: MessageSquare },
    { key: "contracts", icon: FileText }, { key: "commissions", icon: FileText },
    { key: "notifications", icon: Bell }, { key: "settings", icon: Settings },
  ],
  admin: [
    { key: "overview", icon: LayoutDashboard }, { key: "users", icon: Users },
    { key: "reviews", icon: ShieldCheck }, { key: "jobs", icon: BriefcaseBusiness },
    { key: "quotes", icon: FileText }, { key: "meetings", icon: LayoutDashboard },
    { key: "messages", icon: MessageSquare }, { key: "contracts", icon: FileText },
    { key: "payments", icon: FileText }, { key: "system", icon: Settings },
  ],
};

export async function DashboardPreview({ role }: { role: DashboardRole }) {
  const t = await getTranslations("dashboardPreview");
  const cards = role === "admin" ? ["users", "reviews", "jobs", "payments"] : ["jobs", "quotes", role === "client" ? "meetings" : "verification"];

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-16 pt-28 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{t("title")}</p>
          <h1 className="mt-2 text-3xl font-bold text-black sm:text-4xl">{t(role)}</h1>
        </div>
        <button type="button" disabled className="inline-flex min-h-11 items-center rounded-lg bg-[#FE7F2D] px-5 font-semibold text-black opacity-75">{t("primaryAction")}</button>
      </div>
      <p className="mb-6 rounded-xl border border-[#1EA0EB]/30 bg-[#1EA0EB]/5 p-4 text-base leading-7 text-black/80">{t("notice")}</p>
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label={t(role)} className="grid content-start gap-1 rounded-2xl border border-white bg-white/80 p-3 shadow-md sm:grid-cols-2 lg:grid-cols-1">
          {roleNavigation[role].map(({ key, icon: Icon }) => (
            <a key={key} href={`#${key}`} className="inline-flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-black/75 hover:bg-[#1EA0EB]/10 hover:text-black">
              <Icon aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />{t(key)}
            </a>
          ))}
        </nav>
        <div className="grid content-start gap-6">
          <section id="overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((key) => (
              <Card key={key} variant="glass" className="rounded-2xl border border-white bg-white/80 shadow-md">
                <CardBody className="p-5">
                  <p className="text-sm font-medium text-black/65">{t(key)}</p>
                  <p className="mt-2 text-2xl font-bold text-black">{t("notConnected")}</p>
                </CardBody>
              </Card>
            ))}
          </section>
          <Card variant="glass" className="rounded-2xl border border-white bg-white/80 shadow-md">
            <CardBody className="p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-black">{t("overview")}</h2>
              <div className="mt-5 rounded-xl bg-[#1EA0EB]/5 p-5">
                <p className="font-semibold text-black">{t("emptyTitle")}</p>
                <p className="mt-2 text-base leading-7 text-black/70">{t("emptyDescription")}</p>
              </div>
            </CardBody>
          </Card>
          <div className="grid gap-5 xl:grid-cols-2">
            {roleNavigation[role].slice(1).map(({ key }) => (
              <Card key={key} id={key} variant="glass" className="rounded-2xl border border-white bg-white/80">
                <CardBody className="p-6">
                  <h2 className="text-lg font-semibold text-black">{t(key)}</h2>
                  <p className="mt-3 text-base leading-7 text-black/70">{t("emptyDescription")}</p>
                  <p className="mt-4 text-sm font-semibold text-[#1EA0EB]">{t("notConnected")}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-8">
        <Link href="/design-review/dashboards" className="inline-flex min-h-11 items-center font-semibold text-[#1EA0EB] hover:underline">{t("chooseRole")}</Link>
      </div>
    </main>
  );
}
