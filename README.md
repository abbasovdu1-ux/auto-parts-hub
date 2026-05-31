# Auto Parts Hub

Auto Parts Hub is a simple inventory web app for a small Mercedes auto-parts shop. It helps you find parts quickly by name, model code such as `W211` or `W210`, synonyms, and storage box code. The app manages products, boxes, stock quantities, manual sale carts, stock movement history, Excel import/export, low-stock lists, and QR codes for box pages.

This is not a cashier, payment, tax, invoice, or ERP system.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- PostgreSQL for Neon/Vercel

## Install

```bash
npm install
```

Create a local environment file:

```bash
copy .env.example .env
```

Then replace the example values in `.env` with your Neon or PostgreSQL connection strings.

## Environment Variables

`DATABASE_URL` is the pooled connection string used by the app and Vercel.

`DIRECT_URL` is the direct connection string used by Prisma for `db push`, migrations, and schema changes when pooling is enabled.

Example Neon values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DBNAME?sslmode=require&pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DBNAME?sslmode=require"
```

Do not commit `.env`, database passwords, `.next`, or `node_modules`.

## Prepare Database

Generate Prisma client, create/update the PostgreSQL tables, and seed 50 empty boxes from `B-001` to `B-050`:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

## Run Locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Build

```bash
npm run build
```

For production preview after a build:

```bash
npm run start
```

## Useful Commands

```bash
npm run lint
npm run prisma:push
npm run prisma:seed
npm run studio
```

## Project Structure

```text
app/                  Next.js pages and API routes
components/           Reusable UI components
lib/                  Prisma client, queries, server actions, search, import logic
prisma/schema.prisma  PostgreSQL database models
prisma/seed.ts        Empty B-001 to B-050 box seed
public/               Avangard logo and static assets
```

## Excel Import

Product columns:

```text
name, category, synonyms, description, purchasePrice, sellingPrice, minStock
```

Box columns:

```text
code, locationNote, description
```

Stock columns:

```text
productName, boxCode, quantity, sellingPrice
```

The stock import creates missing products and boxes, updates existing product + box quantities, and writes `IMPORT` records to stock history when quantities change.

## Deploy To Vercel

You can deploy the app to Vercel for a free public `*.vercel.app` link:

1. Push this repository to GitHub.
2. Create a Neon PostgreSQL database.
3. Copy the pooled connection string to `DATABASE_URL`.
4. Copy the direct connection string to `DIRECT_URL`.
5. Go to Vercel and choose **Add New Project**.
6. Import the GitHub repository.
7. Add `DATABASE_URL` and `DIRECT_URL` in Vercel environment variables.
8. Set the install command to `npm install`.
9. Set the build command to `npm run build`.
10. Deploy.

After the first deploy, run the database setup from your laptop with the same Neon URLs:

```bash
npm run prisma:push
npm run prisma:seed
```

## QR Codes

Each box has a page like:

```text
/boxes/B-001
```

The box page can generate a QR code for that URL. After Vercel deployment, QR codes can point to the public Vercel URL.
