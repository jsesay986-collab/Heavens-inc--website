import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card, CardBody } from "@/components/ui/card";

export default async function AccountTypePage() {
  const [t, preview] = await Promise.all([
    getTranslations("auth"),
    getTranslations("registrationPreview"),
  ]);
  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-28">
      <header className="mb-8 max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1EA0EB]">{preview("eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-black sm:text-5xl">{t("accountType")}</h1>
        <p className="mt-4 text-lg leading-8 text-black/75">{preview("notice")}</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {(["client", "professional"] as const).map((role) => (
          <Card key={role} variant="glass" className="rounded-2xl border border-white bg-white/85 shadow-md">
            <CardBody className="grid gap-5 p-6 sm:p-8">
              <h2 className="text-2xl font-semibold text-black">{t(role)}</h2>
              <p className="text-base leading-7 text-black/75">{preview(role === "client" ? "clientDescription" : "professionalDescription")}</p>
              <Link href={`/register/${role}`} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black hover:bg-[#f57220]">{preview("continue")}</Link>
            </CardBody>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-center text-base text-black/70">{preview("accountPrompt")} <Link href="/login" className="font-semibold text-[#1EA0EB] hover:underline">{t("login")}</Link></p>
    </main>
  );
}
