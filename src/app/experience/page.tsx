"use client";

import dynamic from "next/dynamic";
import { PageHeading } from "@/components/page-heading";

const DemoViewer = dynamic(() => import("@/components/demo-viewer").then(m => m.DemoViewer), { ssr:false, loading: () => <div className="h-[70vh] bg-[#aaa] p-10">Loading demonstration viewer…</div> });

export default function ExperiencePage() {
  return (
    <>
      <PageHeading eyebrow="Interactive 3D" title="Experience the demonstration villa." description="Demonstration model only. It is not a representation of a real project." />
      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10"><DemoViewer /></section>
      <section className="mx-auto max-w-[1440px] px-5 pb-20 lg:px-10"><h2 className="font-serif text-4xl">Controls</h2><p className="mt-4 text-[#77736d]">Use W, A, S, D or arrow keys to move and the mouse to look. On touch devices, use the floor controls and on-screen guidance; touch joystick support is implemented as a follow-up to device hardware testing.</p></section>
    </>
  );
}
