import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { DashboardPreview, type DashboardRole } from "@/components/dashboard-preview";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata() {
  const t = await getTranslations("dashboardPreview");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function DashboardDesignReviewPage({ searchParams }: Props) {
  const params = await searchParams;
  const requestedRole = typeof params.role === "string" ? params.role : "client";
  const role: DashboardRole = requestedRole === "professional" || requestedRole === "admin" ? requestedRole : "client";
  const t = await getTranslations("dashboardPreview");

  return (
    <>
      <nav aria-label={t("chooseRole")} className="mx-auto flex max-w-[1440px] flex-wrap gap-3 px-5 pt-24 lg:px-8">
        {(["client", "professional", "admin"] as const).map((item) => (
          <Link key={item} href={`/design-review/dashboards?role=${item}`} aria-current={role === item ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-lg border px-4 font-semibold ${role === item ? "border-[#1EA0EB] bg-[#1EA0EB]/10 text-black" : "border-black/20 text-black/70 hover:border-[#1EA0EB]"}`}>
            {t(item)}
          </Link>
        ))}
      </nav>
      <DashboardPreview role={role} />
    </>
  );
}
