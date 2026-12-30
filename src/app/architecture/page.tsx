import { PageHeading } from "@/components/page-heading";
const items=["Residential","Commercial","Industrial","Interior","Exterior","Planning and design"];
export default function ArchitecturePage(){return <><PageHeading eyebrow="Architecture" title="Designed from context to detail." /><section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10"><div className="grid gap-px bg-[#171717]/20 sm:grid-cols-2 lg:grid-cols-3">{items.map(x=><div key={x} className="bg-[#f5f2ea] p-8"><h2 className="font-serif text-3xl">{x}</h2></div>)}</div></section></>}
