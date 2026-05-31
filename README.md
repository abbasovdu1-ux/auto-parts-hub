# Auto Parts Hub

Inventory web app for a small auto-parts shop.

The app helps find and manage parts by product name, model code, synonym, or storage box. It is designed for a manual warehouse workflow where parts are stored in physical boxes and updated by hand.

## Features

* Product search by name, model code, synonym, and box code
* Storage box management
* Stock quantity tracking
* Manual sale cart
* Stock movement history
* Low-stock overview
* Excel import/export
* QR links for box pages

This is not a cashier, tax, invoice, or full ERP system.

## Tech Stack

* Next.js
* TypeScript
* Tailwind CSS
* Prisma
* PostgreSQL
* Neon
* Vercel

## Local Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
copy .env.example .env
```

Add your PostgreSQL connection strings:

```env
DATABASE_URL=your_pooled_database_url
DIRECT_URL=your_direct_database_url
```

Prepare the database:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

Run the app:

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
npm run start
```

## Project Structure

```text
app/                  Next.js pages and API routes
components/           UI components
lib/                  Prisma client, queries, actions, import logic
prisma/schema.prisma  Database schema
prisma/seed.ts        Initial storage box seed
public/               Static assets
```

## Deployment

The project is deployed with Vercel and uses Neon PostgreSQL for persistent data.

Environment variables required in Vercel:

```env
DATABASE_URL
DIRECT_URL
```

## Links

Live Demo: https://auto-parts-hub-smoky.vercel.app/
GitHub: https://github.com/abbasovdu1-ux/auto-parts-hub

