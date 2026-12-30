import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("publicSite.postJob");
  return { title: t("successTitle") };
}

export default async function PostJobSuccessPage() {
  const t = await getTranslations("publicSite.postJob");
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-28">
      <Card variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-lg">
        <CardBody className="grid justify-items-center gap-5 p-8 text-center sm:p-12">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#007E21]/10 text-[#007E21]"><CheckCircle2 aria-hidden="true" className="h-9 w-9" /></span>
          <h1 className="text-3xl font-bold text-black">{t("successTitle")}</h1>
          <p className="max-w-xl text-base leading-7 text-black/75">{t("successDescription")}</p>
          <Link href="/jobs" className="inline-flex min-h-11 items-center rounded-lg border border-[#1EA0EB] px-5 font-semibold text-[#1EA0EB] hover:bg-[#1EA0EB]/10">{t("backToJobs")}</Link>
        </CardBody>
      </Card>
    </main>
  );
}
