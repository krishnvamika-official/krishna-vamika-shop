# Deployment

## Supabase

Use the existing project or create a Supabase project. If it does not already have `public.products`, create it using the SQL in [README.md](./README.md). Run migrations `202612170001_natural_living_shop.sql`, `202612170002_admin_activity_logs.sql`, and `202612170003_product_sections_instagram.sql` in that order in the SQL Editor. They configure admins, shared sales, price and activity history, 12 product sections, and five starter candle products.

The public anon key is used only for storefront product reads. Admin writes, audit history, and order recording use the server-only service-role key; never prefix that key with `NEXT_PUBLIC_` or expose it in browser code.

## Environment variables

Configure these values in `.env.local` for local development and in the deployment platform for production:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key; keep secret.
- `NEXTAUTH_SECRET` — a unique, random secret for NextAuth.
- `NEXTAUTH_URL` — production site URL (for example `https://your-domain.example`).
- `ADMIN_EMAIL` — main admin email.
- `ADMIN_PASSWORD` — a strong, unique main-admin password.

Use `.env.local.example` as the variable-name template. Do not deploy the example values.

## Deploy

Deploy the Next.js app to Vercel or another Node.js host, add the environment variables above, and deploy. Verify storefront sections and “Coming soon” states, main-admin sign-in, sub-admin creation, shared sales, product creation with a required section, Instagram-message checkout, price history, and admin activity logs after deployment.
