const phases=[
 ["Foundation","Public shell, translations and content foundations","Complete"],
 ["Public marketplace","Directory, catalogue and project discovery","In progress"],
 ["Accounts","Supabase login, roles and verification","Next"],
 ["Provider profiles","Profiles, portfolio and verification","Planned"],
 ["Projects & quotes","Requirement lifecycle and proposals","Planned"],
 ["Transactions","Commission settings and contract tracking","Planned"],
 ["Products","Catalogue and quotation requests","Planned"],
 ["Operations","Messaging, notifications and administration","Planned"],
];
export default function RoadmapPage(){return <section className="pt-28"><div className="bg-[#20242b] px-5 py-16 text-white lg:px-10"><div className="mx-auto max-w-[1440px]"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1ea0eb]">Implementation plan</p><h1 className="mt-4 text-5xl font-semibold sm:text-6xl">Platform roadmap</h1><p className="mt-5 max-w-2xl leading-7 text-white/65">The public experience is being established first. Supabase, authentication and marketplace transactions remain separate follow-up phases.</p></div></div><div className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10"><div className="grid gap-px bg-[#dfe3ea]">{phases.map(([name,scope,status],index)=><article key={name} className="grid gap-5 bg-white p-6 md:grid-cols-[70px_1fr_1fr_120px] md:items-center"><span className="text-sm font-bold text-[#687188]">{String(index+1).padStart(2,"0")}</span><h2 className="text-xl font-semibold">{name}</h2><p className="text-sm leading-6 text-[#687188]">{scope}</p><span className={`w-fit px-3 py-1 text-xs font-bold ${status==="Complete"?"bg-[#007e21] text-white":status==="In progress"?"bg-[#fe7f2d] text-white":"border border-[#dfe3ea]"}`}>{status}</span></article>)}</div></div></section>}
