# Luoma

Luoma is a Finnish/English AI-video sharing prototype built with plain HTML, CSS, JavaScript, and Supabase.

## Current status: private preview only

The interface reads public data from a real Supabase project. With PREVIEW_MODE true, the app uses an anonymous, non-persistent client session and disables sign-in, account changes, likes, subscriptions, publishing, reports, and account deletion. Demo tips do not move money or write tip rows. Existing public rows and public-bucket files may still be visible, so review them before sharing the preview.

The interface flag is not an access-control boundary. Before sharing this app publicly, disable new registrations in the Supabase Auth dashboard and apply the SQL release controls below. A user can bypass browser-only checks and call the public API directly, so the SQL controls and Supabase Auth settings are required.

Do not invite public users or accept real content until the production gates below are complete. Do not describe this build as legally compliant or production ready.

## Supabase SQL order

For a new project, apply these files in this order:

1. supbase/schema.sql
2. supbase/security-update.sql
3. supbase/video-upload.sql

For a project where schema.sql has already been applied, apply security-update.sql first and then video-upload.sql. Back up the project before running migrations and review the SQL in a staging project. security-update.sql is designed to be repeatable; the initial schema is intended for setup, not as a general migration runner.

The security update creates platform_settings with uploads and reports disabled. Verify the row is false after the migration.

Keep both settings false during preview. Do not set uploads_enabled to true until uploads, moderation, deletion, and legal review are complete. Do not enable reports until the reporting intake and moderation workflow are implemented and staffed. New account creation must also be disabled in Supabase Auth while this is a private preview.

The browser key in script.js is a Supabase publishable key. It is expected to be visible in browser code; it is not an admin secret. Never put a service-role or secret key in this repository or frontend.

## Before a public release

- **Backend security:** test row and storage policies using anonymous, ordinary user, creator, banned-user, and admin contexts. Confirm hidden videos, account roles, direct API requests, file ownership, view counting, and deletion. Enable RLS on every exposed table and grant only needed columns/actions.
- **Existing content:** review every existing database row and public Storage object before sharing. Remove material without documented publishing rights/consent and keep an auditable record of moderation decisions.
- **Account protection:** configure email confirmation, reset-password delivery, rate limits, bot protection, redirect allowlists, and recovery. The current UI does not yet include server-verified Turnstile.
- **Uploads and deletion:** verify actual file type and size server-side, safe public URLs, access controls, upload limits, storage cleanup, and failure recovery. Account deletion is disabled in this build: the SQL revokes the browser-callable delete RPC because it cannot remove Supabase Storage objects. Implement and test a server-side deletion endpoint that verifies the caller, removes every owned object, then deletes the Auth account before enabling account deletion.
- **Reporting and moderation:** build an easy, reasoned report/illegal-content notice form; collect the details required for notices; provide an active moderator workflow, decision notices, and a route for users to challenge decisions. The current report button is intentionally inactive in preview and is not a DSA notice-and-action process.
- **Privacy and terms:** replace the in-app privacy draft with accurate controller/contact details, purposes and legal bases, retention periods, data processors/transfers, user rights and deletion handling. Finalize creator/viewer terms, copyright and likeness rules, moderation policies, age rules, and payout terms with qualified counsel for the countries where you will operate.
- **AI labels:** keep visible labels, require the tool used, and review the EU AI Act Article 50 obligations for the service’s actual role and the content it hosts. A visible UI label alone should not be assumed to satisfy every applicable obligation.
- **Payments:** keep real tips and payouts off. Use server-verified Stripe Connect onboarding and webhooks, and settle tax, refund, dispute, payout, and prize-pool terms before enabling money.
- **Operations:** deploy with HTTPS and a tested Content Security Policy, backups, monitoring, rate limits, incident response, and security testing. Test mobile and desktop, assistive technology, upload failures, account deletion, and moderation before release.

The DSA contains notice and statement-of-reasons obligations for covered hosting services ([Regulation (EU) 2022/2065](https://eur-lex.europa.eu/eli/reg/2022/2065/oj/eng)). EU AI Act Article 50 transparency provisions apply from 2 August 2026, with duties that depend on the relevant provider/deployer role and content ([European Commission guidance](https://digital-strategy.ec.europa.eu/en/policies/guidelines-ai-transparency-obligations)). These references do not determine which legal obligations apply to Luoma. Get qualified legal advice before launch; software changes cannot guarantee freedom from legal issues.

## Local preview

Open index.html from VS Code with a local web server (for example, Live Server). Use a separate Supabase staging project for development. Keep PREVIEW_MODE true until all release gates are complete; the SQL settings are the backend-side default-off gate.
