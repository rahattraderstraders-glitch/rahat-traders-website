# RAHAT TRADER'S — Supabase setup

## 1. Create the project
1. Open https://supabase.com/dashboard and create a Supabase project.
2. In **Project Settings → API**, copy the Project URL and the **publishable/anon** client key.
3. In the project folder, copy `.env.example` to `.env` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_WHATSAPP_NUMBER` (international format, digits only; for Bangladesh use `8801...`)

Never use a `service_role` or secret key in the browser, `.env` variables beginning with `VITE_`, Git, or this project.

## 2. Create the database
1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` in this project and copy/paste all of it.
3. Click **Run**. This creates the tables, row-level security policies, admin allow-list, and image bucket.

## 3. Create and authorize the administrator
1. Open **Authentication → Users → Add user** and create the admin email/password.
2. Copy the user's UUID from the Users table.
3. In **SQL Editor**, run this query, replacing the placeholder with that exact UUID:

```sql
insert into public.admin_users (user_id)
values ('PASTE-ADMIN-USER-UUID-HERE');
```

4. In **Authentication → Settings**, turn off public sign-ups if customers do not need accounts. Only users whose UUID is in `admin_users` can manage products, images and orders.
5. Use the admin email/password in the website's **Admin** sign-in panel.

Do not add ordinary customers to `admin_users`.

## 4. Run the website
Install Node.js LTS, then in a terminal opened in this folder run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173). For a production build run `npm run build`.

## 5. Add products
Sign in using the authorized admin account, then use **Add a product**. You can upload an image (up to 5 MB; JPG/PNG/WebP) or paste an image URL.

## Notes about orders and security
- Product browsing works with the public client key and the public read policy.
- Checkout inserts the order and its line items, then opens WhatsApp with a prefilled message if a WhatsApp number is configured.
- The browser must never receive a Supabase `service_role` key.
- Admin privileges are checked against `public.admin_users` by database RLS policies; being merely signed in is not sufficient.
- The customer checkout currently trusts the browser-provided total and line items. Before accepting online payments or treating orders as tamper-proof, move checkout creation into a Supabase Edge Function or other trusted server endpoint that validates product prices and quantities server-side.
- Add CAPTCHA/rate limiting and stricter input validation before exposing a high-traffic public checkout.
