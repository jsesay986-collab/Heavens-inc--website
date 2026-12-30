import { PageHeading } from "@/components/page-heading";
const items=["Structural engineering","Civil engineering","Construction planning","Technical drawings","Building design","Project supervision"];
export default function EngineeringPage(){return <><PageHeading eyebrow="Engineering" title="Technical clarity through every phase." /><section className="mx-auto max-w-[1440px] px-5 py-20 lg:px-10"><ul className="grid gap-4 md:grid-cols-2">{items.map(x=><li className="border-b border-[#171717]/20 py-6 font-serif text-3xl" key={x}>{x}</li>)}</ul></section></>}
