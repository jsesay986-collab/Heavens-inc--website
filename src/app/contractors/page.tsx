import { getTranslations } from "next-intl/server";
import { ProfessionalDirectory } from "@/components/professional-directory";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata() {
  const t = await getTranslations("publicSite.directory");
  return { title: t("contractorsTitle") };
}

export default async function ContractorsPage({ searchParams }: Props) {
  const t = await getTranslations("publicSite.directory");
  return <ProfessionalDirectory title={t("contractorsTitle")} searchParams={await searchParams} />;
}
