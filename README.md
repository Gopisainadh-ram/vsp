# VSP Cold Pressed Oils & Dry Fruits — Nx monorepo

```
apps/api        Node.js + Express + Socket.IO + Prisma (PostgreSQL)
apps/web        Angular 18 storefront, owner dashboard and chat
libs/shared     Types and permission rules used by BOTH apps
```
One `package.json`, one `npm install`, one `.env`.

## Run locally
1. Install Node.js 22 and PostgreSQL. Create an empty database named `vsp`.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in DATABASE_URL, the two secrets, WHATSAPP_ADMIN_NUMBER, SEED_ADMIN_PASSWORD.
4. `npm run db:migrate -- --name init`  (creates tables; keep the generated `migrations` folder)
5. `npm run db:seed`                     (owner account + sample products)
6. `npm run dev`                         (API on :4000, website on http://localhost:4200)

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | API + website together |
| `npm run serve:api` / `serve:web` | Run one app |
| `npm run build` | Production builds into `dist/apps/api` and `dist/apps/web` |
| `npm run start:api` | Run the built API (`NODE_ENV=production`, env vars set in the shell) |
| `npm run typecheck` | Type-check shared lib, API and web |
| `npm run db:migrate` / `db:deploy` / `db:seed` / `db:studio` | Database tasks |
| `npx nx graph` | See project dependencies |

## Production notes
The Netlify build is configured in `netlify.toml` and publishes `dist/apps/web/browser`. Angular's production configuration sends API, Socket.IO and gallery media requests to `https://vsp-api-hj8x.onrender.com`; local development continues to use the `/api` proxy. On Render, set `NODE_ENV=production`, `CORS_ORIGINS=https://vspoils.com,https://www.vspoils.com`, both JWT/OTP secrets, `DATABASE_URL`, `WHATSAPP_ADMIN_NUMBER`, and `SMTP_URL`/`MAIL_FROM` for verification email. The API allows both production domain variants even if only one is listed in `CORS_ORIGINS`. Production refresh cookies use `SameSite=None; Secure` and API requests include credentials. Use HTTPS and run `npm run db:deploy` (not `db:migrate`) on the server. A custom API domain under `vspoils.com` is recommended for browsers that block third-party cookies.

After applying migrations, seed the initial verified owner once using the production `DATABASE_URL`, `SEED_ADMIN_EMAIL`, and a strong `SEED_ADMIN_PASSWORD` (minimum 12 characters). In the Render Shell, run `npm run db:deploy` and then `npm run db:seed:deploy`; these commands use the service's configured environment variables without requiring a `.env` file. Locally, use `npm run db:seed` with those variables in `.env`. The seed also creates sample products with placeholder prices and stock; review, update, or deactivate all sample catalog entries in the admin dashboard before accepting orders. The live catalog stays empty until products have been seeded or created by an admin. Configure a reachable email SMTP provider in Render's `SMTP_URL` and `MAIL_FROM` settings before enabling email registration; verify the sender address with the provider. SMTP connection failures return a 503 instead of hanging for two minutes. Phone-based verification currently requires an SMS provider, which is not included.

## Security (OWASP Top 10)
Argon2id passwords, OTP verification, lockout, rotating httpOnly refresh cookie, short-lived access tokens, permission-based access control, zod validation on every input, Prisma parameterised queries, helmet + rate limits + CORS allow-list, upload allow-list with magic-byte checks, server-side pricing, atomic stock updates, redacted structured logs, one fixed outbound host (no SSRF).
Not included yet: CAPTCHA on guest checkout, owner 2FA, upload malware scanning.

## Before launch
Use the Owner dashboard to add products with their sizes, prices and current stock, adjust inventory, create verified user/admin accounts, and review or update customer orders. Customers can search, filter and sort the catalog to suit their preferences. Orders appear in the dashboard and are also sent through the configured WhatsApp notification (or the fallback link). Edit `apps/web/src/app/business.ts`, configure SMTP and an SMS provider (`apps/api/src/lib/notifier.ts`), and set WhatsApp Cloud API credentials.
