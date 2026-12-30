import Link from "next/link";

export default function FindDesignersPage() {
  return (
    <section className="pt-28">
      <div className="bg-[#20242b] px-5 py-16 text-white lg:px-10"><div className="mx-auto max-w-[1440px]"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1ea0eb]">Professional directory · Preview</p><h1 className="mt-4 text-5xl font-semibold sm:text-6xl">Find designers</h1><p className="mt-5 max-w-2xl leading-7 text-white/65">Explore the intended directory structure. Profiles and verification states will populate after Supabase integration.</p></div></div>
      <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit border border-[#dfe3ea] bg-white p-5"><h2 className="font-semibold">Refine search</h2><div className="mt-5 grid gap-5 text-sm text-[#687188]">{["Project type","Location","Style","Service","Price range","Team size","Language"].map(x=><div key={x} className="border-t border-[#dfe3ea] pt-4">{x}</div>)}</div></aside>
          <div><div className="flex flex-wrap gap-2 border-b border-[#dfe3ea] pb-5"><span className="bg-[#007e21] px-4 py-2 text-sm font-semibold text-white">Designers</span><Link href="/find/contractors" className="border border-[#dfe3ea] px-4 py-2 text-sm font-semibold">Contractors</Link></div><div className="grid gap-5 pt-8 md:grid-cols-2">{["Architecture","Interior design","Landscape","Engineering"].map((x,index)=><article key={x} className="border border-[#dfe3ea] bg-white"><div className={`h-44 ${index%2?"bg-[#fe7f2d]/85":"bg-[#1ea0eb]/85"}`} /><div className="p-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#687188]">Demo category</p><h2 className="mt-3 text-xl font-semibold">{x}</h2><p className="mt-3 text-sm text-[#687188]">Illustrative work and provider cards appear here only after reviewed demo or real data is connected.</p></div></article>)}</div></div>
        </div>
      </div>
    </section>
  );
}
