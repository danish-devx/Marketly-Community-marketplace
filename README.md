# Marketly — beginner e-commerce CRUD

A small community product marketplace made with React, JavaScript, Redux Toolkit Query, Tailwind CSS, Express, and Supabase.

## What it does

- Anyone can browse and search public product listings.
- People can create an account or sign in with email and password.
- Signed-in users can create, edit, and delete only their own products.
- Product photos are uploaded to Supabase Storage.
- Supabase Row Level Security (RLS) protects product rows and image uploads. Express forwards the signed-in user's access token to Supabase; it does not use a service-role key.

This practice project intentionally stops at product CRUD. It does not include a cart, checkout, or payment flow.

## 1. Create your Supabase project

1. Create a Supabase project and open its **SQL Editor**.
2. Copy all of [`supabase/setup.sql`](./supabase/setup.sql) into a new SQL query and run it.
3. In **Project Settings → API**, copy the project URL and the publishable key (or legacy anon key).
4. In **Authentication → Providers → Email**, keep email/password enabled. For quick local practice, you can turn off email confirmation; otherwise, users need to confirm their email before signing in.

The SQL script creates the `products_marketly` table, a public-read image bucket, and RLS policies. Product inserts, edits, deletes, and image uploads are limited to the authenticated owner. The service-role key is not needed for this app.

If you already ran an earlier version of the SQL setup that created `public.products`, run [`supabase/rename-products-table.sql`](./supabase/rename-products-table.sql) once instead of running the setup script again. It renames the existing table without deleting its rows or RLS policies.

## 2. Configure local environment

Create `client/.env` from `client/.env.example` and `server/.env` from `server/.env.example`. Put your Supabase URL and publishable/anon key in both files. Keep the environment files private; do not commit them.

The frontend variables begin with `VITE_` because Vite exposes those values to the browser. Only use the Supabase publishable/anon key there—never put a service-role or secret key in frontend code.

## 3. Install and run

Use Node.js 18 or newer:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The Express API runs at `http://localhost:4000`.

Useful commands:

```bash
npm run build
npm run check
```

## A quick tour of the code

- `client/src/App.jsx` — page layout, auth session, product list, and owner-only buttons.
- `client/src/services/api.js` — RTK Query endpoints and access-token header.
- `client/src/components/ProductForm.jsx` — create/edit form and image upload.
- `server/src/productRoutes.js` — beginner-sized Express routes and input checks.
- `server/src/supabase.js` — public Supabase client and per-request authenticated client.
- `supabase/setup.sql` — database, Storage bucket, and RLS policies for SQL Editor.

The UI only shows edit/delete controls to the product owner, but that is not the security boundary. The database and Storage RLS policies enforce ownership even if someone manually sends an API request.
