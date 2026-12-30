import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const foundationSql = readFileSync(
  new URL("../../supabase/migrations/20261228190000_marketplace_foundation.sql", import.meta.url),
  "utf8",
);
const signupRoute = readFileSync(
  new URL("../../src/app/api/auth/signup/route.ts", import.meta.url),
  "utf8",
);

describe("database privacy foundation", () => {
  it("keeps partner signup writes aligned with tables in the foundation migration", () => {
    const signupTables = [...signupRoute.matchAll(/\.from\("([a-z_]+)"\)/g)].map((match) => match[1]);
    const uniqueTables = [...new Set(signupTables)];

    expect(uniqueTables.length).toBeGreaterThan(0);
    for (const table of uniqueTables) {
      expect(foundationSql).toMatch(new RegExp(`create table if not exists public\\.${table}\\s*\\(`, "i"));
    }
    expect(signupRoute).toMatch(/accountType === "buyer" \? "client" : "professional"/);
    expect(foundationSql).toMatch(/provider_category text check/i);
  });

  it("keeps private contact columns out of the public professional directory", () => {
    const directoryView = foundationSql.match(
      /create or replace view public\.professional_directory[\s\S]*?\bas([\s\S]*?)from public\.users/i,
    )?.[1];

    expect(directoryView).toBeDefined();
    expect(directoryView).not.toMatch(/\bu\.(email|phone|whatsapp|contact_method)\b/i);
  });

  it("keeps portfolio owner IDs and contact fields out of the public work view", () => {
    const workView = foundationSql.match(
      /create or replace view public\.published_portfolios[\s\S]*?\bas([\s\S]*?)from public\.portfolios/i,
    )?.[1];

    expect(workView).toBeDefined();
    expect(workView).not.toMatch(/\bp\.user_id\b/i);
    expect(workView).not.toMatch(/\b(email|phone|whatsapp|contact_method)\b/i);
    expect(foundationSql).toMatch(/and public\.is_public_professional\(p\.user_id\)/i);
  });

  it("does not expose job client IDs or private job-file paths in the public jobs view", () => {
    const jobView = foundationSql.match(
      /create or replace view public\.published_jobs[\s\S]*?\bas([\s\S]*?)where j\.status/i,
    )?.[1];

    expect(jobView).toBeDefined();
    expect(jobView).not.toMatch(/\bj\.client_id\b/i);
    expect(jobView).not.toMatch(/job_files|storage_path|file_name/i);
  });

  it("releases profile contacts only after both parties accept the recorded terms", () => {
    const contactPolicy = foundationSql.match(
      /create policy "Accepted commission terms release participant contacts"[\s\S]*?\n\);/i,
    )?.[0];

    expect(contactPolicy).toMatch(/client_commission_terms_accepted_at is not null/i);
    expect(contactPolicy).toMatch(/professional_commission_terms_accepted_at is not null/i);
    expect(contactPolicy).toMatch(/status in \('signed', 'active', 'completed'\)/i);
    expect(contactPolicy).toMatch(/commission_terms_version is not null/i);
  });

  it("does not grant authenticated users role mutation policies", () => {
    expect(foundationSql).toMatch(/alter table public\.user_roles enable row level security/i);
    expect(foundationSql).not.toMatch(
      /create policy\s+"[^"]+"\s+on\s+public\.user_roles\s+for\s+(insert|update|delete)/i,
    );
  });

  it("keeps super-admin assignment private and prevents public self-assignment", () => {
    expect(foundationSql).toMatch(/create table if not exists public\.super_admins[\s\S]*?references auth\.users/i);
    expect(foundationSql).toMatch(/alter table public\.super_admins enable row level security/i);
    expect(foundationSql).toMatch(/revoke all on public\.super_admins from anon, authenticated/i);
    expect(foundationSql).toMatch(/grant select on public\.super_admins to authenticated/i);
    expect(foundationSql).toMatch(/create policy "Super admins can view their own assignment" on public\.super_admins for select using \(user_id = auth\.uid\(\)\)/i);
    expect(foundationSql).toMatch(/select 1 from public\.super_admins sa where sa\.user_id = auth\.uid\(\)/i);
    expect(foundationSql).not.toMatch(
      /create policy\s+"[^"]+"\s+on\s+public\.super_admins\s+for\s+(insert|update|delete)/i,
    );
  });

  it("limits inquiry reads and updates to admins", () => {
    expect(foundationSql).toMatch(/alter table public\.inquiries enable row level security/i);
    expect(foundationSql).toMatch(/create policy "Admins can view inquiries" on public\.inquiries for select using \(public\.is_current_user_admin\(\)\)/i);
    expect(foundationSql).toMatch(/create policy "Admins can update inquiries" on public\.inquiries for update using \(public\.is_current_user_admin\(\)\)/i);
    expect(foundationSql).not.toMatch(/create policy\s+"[^"]+"\s+on\s+public\.inquiries\s+for\s+select\s+using\s*\(true\)/i);
  });

  it("only lets accounts read roles assigned to themselves", () => {
    expect(foundationSql).toMatch(/create policy "Users can view own roles" on public\.user_roles for select using \(user_id = auth\.uid\(\)\)/i);
    expect(foundationSql).toMatch(/create policy "Users can view their assigned role names" on public\.roles for select using \(\s*exists/i);
  });

  it("prevents clients from publishing jobs and limits message updates to read state", () => {
    expect(foundationSql).toMatch(/create policy "Users can create jobs" on public\.jobs for insert with check \(\s*client_id = auth\.uid\(\) and status = 'submitted'/i);
    expect(foundationSql).toMatch(/create policy "Admins can update all jobs" on public\.jobs for update/i);
    expect(foundationSql).toMatch(/revoke update on public\.messages from authenticated/i);
    expect(foundationSql).toMatch(/grant update \(read, read_at\) on public\.messages to authenticated/i);
  });
});
