# Heavens Inc. website

## Setup
1. Copy `.env.example` to `.env.local` and provide approved Supabase, Resend and notification values.
2. Run `npm install`, `npm run dev`, and open `http://localhost:3000`.
3. Set `NEXT_PUBLIC_SITE_URL` to the approved production origin before deployment. The sitemap uses `https://example.com` only as a placeholder until then.

## Database status
`supabase/migrations/20261228190000_marketplace_foundation.sql` is the versioned foundation migration. The other SQL files in `supabase/` are older overlapping drafts and must not be applied. Prefer the Supabase migration workflow; an approved first-time bootstrap through SQL Editor must run transactionally and record its version in `supabase_migrations.schema_migrations`. Never reset or change a live database without written approval. The migration keeps contact fields private until both contract parties accept the recorded commission terms. Commission percentage and payer are intentionally not pre-seeded; an administrator must configure them.

## Environment
Public Supabase variables are browser-safe; service-role and email keys must remain server-only. The inquiry route uses the service role and should only run in a trusted server environment.

## 3D models
The `/experience` route includes a primitive two-floor demonstration villa. A future manifest/GLB implementation should define model URL, start point, floors, rooms, tour stops, hotspots and collision meshes. GLBs should be Draco/Meshopt compressed where practical and textures KTX2 where supported.

## Administration
`/admin` redirects to the server-protected admin workspace at `/dashboard/admin`. It lists customer/professional accounts, provides suspension controls, and includes staff invitations and profile access management. Only admin and super-admin roles can enter it. The service-role key is used only on the server.

For initial access, set `HEAVENS_ADMIN_EMAIL` to the exact admin email in the hosting provider's server environment (never commit the address). Create a normal account with that email at `/signup`, verify it, and sign in. Then use `/admin/setup` once to assign the first super-admin role. The bootstrap endpoint accepts only that verified signed-in email and stops after the first super-admin is assigned. Keep the Supabase public key, service-role key, and site URL configured as described below. Staff invitation controls also require the company staff migration to be applied.

## Company staff workspace
The protected `/dashboard/management` workspace is available to super-admins and active company managers. Super-admins can invite staff and managers; managers can invite staff only. Managers can assign staff access to individual account profiles and choose whether the assigned staff member can see contact details. Staff see only profiles assigned to them. Managers can suspend or restore staff access; only super-admins can change manager access. Public customer/professional signup does not grant company staff access.

The staff workspace requires `supabase/migrations/20261229223000_company_staff_management.sql` in addition to the foundation migration. It has not been applied to the live Supabase project yet; do not test invitations or staff management against live data until that migration is approved and applied. This feature also requires the server-side Supabase service-role key and configured Auth email delivery.

## Deployment
Set all environment variables in the hosting provider, configure the production domain in sitemap/robots and Supabase Auth redirect URLs, enable Supabase email confirmation, configure production SMTP for reliable delivery, apply migrations/policies, then run `npm run lint && npm run build`.

## Handover blockers
The foundation migration is applied and verified in the Supabase project. No Auth users or super-admin assignments exist yet; the company staff migration is also pending. Local runtime keys and `HEAVENS_ADMIN_EMAIL` are not configured. Configure the confirmed admin email and Supabase public/service-role keys in the hosting provider, apply the company staff migration, then create and verify the first admin account and activate it at `/admin/setup`. Notification email credentials, the production domain, and confirmed company facts/photography are still needed. The live email-confirmation toggle and delivery settings must also be checked before testing sign-up. Never put service-role or email credentials in chat or source control. The project contains explicitly labelled demonstration content.

## Marketplace Phase 1 foundation
- English and French message catalogs and a cookie-based locale switch are included.
- RTL is prepared by setting `dir="rtl"` for locale `ar`; Arabic catalogs and routing remain for a later phase.
- `/marketplace` is a labelled demonstration shell.
- `supabase/mvp_marketplace.sql` is a draft MVP schema with currency codes, roles, organisations, projects, proposals, verification and private-document storage.
- Vitest and Playwright foundations are included.

The separate marketplace draft requires review and must not be applied. The versioned foundation migration establishes the current RLS and storage policies; broader marketplace workflows still need implementation and testing with multiple Supabase accounts.

## Account foundation
- Supabase SSR utilities and proxy-based session refresh are included.
- Buyer/provider signup, email confirmation, login, password reset and update routes are implemented behind environment configuration. With Supabase Auth's “Confirm email” option enabled, signup sends a verification link; normal later logins do not resend it.
- Signup persists account profiles and client/professional roles using the versioned foundation migration. Provider profiles begin in draft review status.
- `/dashboard` routes accounts by server-side role lookup; super-admin assignments remain separate from public signup.
- The admin workspace lists confirmed accounts only after their first sign-in and shows their current Auth email and saved profile.
- Runtime account actions require `NEXT_PUBLIC_SUPABASE_URL`, either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, the Supabase Auth redirect allow-list, enabled email confirmation and production SMTP. The live email settings still need verification.

## Public site design review
- Public job and professional listings read only from the `published_jobs`, `professional_directory`, and `published_portfolios` views in the reviewed migration. Public views intentionally omit client identity and professional contact fields.
- Public contact inquiries do not require sign-in. Private marketplace contact fields remain unavailable until both contract parties accept the recorded commission terms.
- `/signup` supports account creation. `/register/account-type`, `/register/client`, `/register/professional`, `/post-job`, and `/design-review/dashboards` remain design previews and do not save drafts, upload files, create jobs, or perform dashboard actions.
- Real company facts, licensed project photography, approved listings, and portfolio images are not supplied; public pages use explicit placeholders or database empty/unconfigured states instead of invented examples.
