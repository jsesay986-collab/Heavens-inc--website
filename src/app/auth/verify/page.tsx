"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState, Suspense } from "react";

function VerifyForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    const result = await response.json();
    if (response.ok) router.push("/dashboard");
    else setStatus(result.error);
  }
  return (
    <section className="mx-auto max-w-md px-5 pb-20 pt-36">
      <h1 className="text-4xl font-semibold">Verify email</h1>
      <form onSubmit={submit} className="mt-8 grid gap-5">
        <label>Email<input required type="email" name="email" defaultValue={params.get("email") ?? ""} className="mt-2 w-full border p-3" /></label>
        <label>6-digit code<input required pattern="[0-9]{6}" name="code" className="mt-2 w-full border p-3" /></label>
        <button className="bg-[#17233b] px-5 py-3 font-semibold text-white">Verify</button>
        <p role="status">{status}</p>
      </form>
    </section>
  );
}

export default function VerifyPage() {
  return <Suspense fallback={<div className="p-20 pt-36">Loading…</div>}><VerifyForm /></Suspense>;
}
