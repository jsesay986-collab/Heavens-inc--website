import { PageHeading } from "@/components/page-heading";
const items=["Business plans","Feasibility studies","Investment planning","Cost estimation","Consultancy"];
export default function PlanningPage(){return <><PageHeading eyebrow="Business Planning" title="Build a defensible path from idea to investment." /><section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10"><div className="grid gap-6 md:grid-cols-2">{items.map(x=><article key={x} className="border border-[#171717]/20 p-8"><h2 className="font-serif text-3xl">{x}</h2></article>)}</div></section></>}
