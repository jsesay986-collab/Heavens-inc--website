import { Suspense } from "react";
import { PageHeading } from "@/components/page-heading";
import { notFound } from "next/navigation";

async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== "demonstration-villa") notFound();
  return (
    <>
      <PageHeading eyebrow="Demonstration · Concept" title="Demonstration villa" />
      <section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10"><p className="max-w-2xl leading-8 text-[#77736d]">This is sample demonstration content, not a real Heavens Inc. project or completed work.</p></section>
    </>
  );
}

export default function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<div className="min-h-[60vh] pt-40 text-center">Loading project…</div>}><Project params={params} /></Suspense>;
}
