"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="flex min-h-[70vh] items-center justify-center px-5 pt-20 text-center"><div><h1 className="font-serif text-5xl">The page could not be displayed.</h1><button onClick={reset} className="mt-8 bg-[#171717] px-5 py-3 text-white">Try again</button></div></section>}
