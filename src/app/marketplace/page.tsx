import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

export default async function MarketplacePage() {
  const t = await getTranslations("marketplace");
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-36 lg:px-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#007e21]">{t("demoNotice")}</p>
      <h1 className="mt-5 max-w-4xl font-serif text-5xl sm:text-7xl">{t("title")}</h1>
      <p className="mt-6 max-w-2xl text-lg text-[#77736d]">{t("description")}</p>
      <form className="mt-10 grid max-w-3xl gap-4 md:grid-cols-[1fr_auto]">
        <Field label="Search" id="marketplace-search" name="search" placeholder="Architecture, civil works, suppliers…" />
        <Button type="submit" className="self-end">Search</Button>
      </form>
    </section>
  );
}
