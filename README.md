# Auto Parts Hub

Auto Parts Hub is a simple local inventory web app for a small Mercedes auto-parts shop. It helps you find parts quickly by name, model code such as `W211` or `W210`, synonyms, and storage box code. The app manages products, boxes, stock quantities, manual sale carts, stock movement history, Excel import/export, low-stock lists, and QR codes for box pages.

This is not a cashier, payment, tax, invoice, or ERP system.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Prisma
- SQLite for the first local version

## Install

```bash
npm install
```

Create a local environment file:

```bash
copy .env.example .env
```

Generate Prisma client and create the local SQLite database:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

The seed creates 50 empty boxes from `B-001` to `B-050`.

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

## Environment Variables

Local SQLite:

```env
DATABASE_URL="file:./dev.db"
```

Do not commit `.env`, local database files, `.next`, or `node_modules`.

## Project Structure

```text
app/                  Next.js pages and API routes
components/           Reusable UI components
lib/                  Prisma client, queries, server actions, search, import logic
prisma/schema.prisma  Database models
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
2. Go to Vercel and choose **Add New Project**.
3. Import the GitHub repository.
4. Set the build command to `npm run build`.
5. Set the install command to `npm install`.
6. Add the required environment variable `DATABASE_URL`.
7. Deploy.

Important: the current project uses SQLite for local work. Vercel does not provide permanent writable local disk storage for SQLite databases. For a real always-online version, use a hosted database such as Neon, Supabase, or Vercel Postgres and update `prisma/schema.prisma` from `sqlite` to `postgresql` before deploying production inventory data.

## QR Codes

Each box has a page like:

```text
/boxes/B-001
```

The box page can generate a QR code for that URL. On localhost, phone scanning only works when the phone can reach your computer on the same network. After Vercel deployment, QR codes can point to the public Vercel URL.
