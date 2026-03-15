# SBU Reselling Platform

Campus marketplace foundation for Stony Brook University students.

## Stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS 4
- Zod for schema validation

## Project goals

- Student-only marketplace access
- Role-based permissions for buyers, sellers, and admins
- Prisma + PostgreSQL for persistence
- OpenAI-assisted listing categorization and description generation
- Real-time messaging between buyers and sellers

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in the values:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

## Deployment prep

This repo is prepared for a Vercel-style deployment with Prisma migrations.

Relevant scripts:

```bash
npm run vercel-build
npm run prisma:deploy
```

What `vercel-build` does:

1. generates the Prisma client
2. runs production migrations with `prisma migrate deploy`
3. builds the Next.js app

A [`vercel.json`](/Users/aneeshkasam/Documents/GitHub/SBU-Reselling-Platform/vercel.json) file is included so Vercel uses that build command automatically.

## Production environment variables

For production you should set:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="generate-a-random-secret"
NEXTAUTH_URL="https://your-production-domain.vercel.app"
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-5.1"
```

To generate a secure auth secret locally:

```bash
openssl rand -base64 32
```

## Recommended deployment path

1. Push this repo to GitHub
2. Create a hosted PostgreSQL database
3. Add the production env vars in Vercel
4. Import the repo into Vercel
5. Let Vercel run `npm run vercel-build`
6. Test auth, listings, messaging, admin routes, and AI assist on the live URL

## Image storage

Listing images are now production-ready when Cloudinary is configured.

Set these environment variables in production:

```env
CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```

Current behavior:

- if Cloudinary env vars are present, uploads go to Cloudinary
- if they are not present, uploads fall back to local filesystem storage for development

That means:

- local development still works without extra setup
- production deployment can use durable hosted image storage

## Database workflow

The Prisma schema already has an initial SQL migration at:

`prisma/migrations/20260314000000_init/migration.sql`

Once PostgreSQL is available, the normal local flow is:

```bash
npm run db:start
npm run prisma:migrate
npm run prisma:generate
```

Useful commands:

```bash
npm run prisma:studio
npm run db:stop
```

## Local PostgreSQL

A `docker-compose.yml` file is included for local Postgres.

Default local connection:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sbu_marketplace"
```

## Current foundation

- App Router project scaffolded
- Shared validation folder added under `src/lib/validation`
- Server environment validation helper added under `src/lib/env.ts`
- Marketplace landing page replaces the default template

## Current implementation steps

1. Add Cloudinary env vars in production
2. Deploy to Vercel with hosted PostgreSQL
3. Add testing and production hardening
4. Improve admin control workflows
5. Polish real-time or near-real-time messaging updates
