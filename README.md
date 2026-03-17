# Seawolf Market

Seawolf Market is a campus resale platform built for Stony Brook students. The goal of the project is to make buying and selling around campus easier while still keeping student verification, moderation, messaging, and admin controls in place.

This project started as a simple marketplace idea and grew into a full-stack app with listings, saved items, chat between buyers and sellers, AI-assisted posting, verification review, and report moderation.

## What the app does

- lets students create and manage listings
- lets buyers browse, save, and message sellers
- supports student verification and admin review
- includes report workflows for listings and messages
- uses AI to help generate listing descriptions and categories
- supports image uploads for listings

## Tech stack

- Next.js
- TypeScript
- PostgreSQL
- Prisma
- Auth.js / NextAuth
- Zod
- OpenAI API
- Cloudinary
- Neon
- Vercel

## Main features

### User features

- sign up and sign in
- create, edit, and delete listings
- upload listing photos
- browse and search listings
- save listings for later
- message sellers directly
- get AI help while creating a listing

### Admin features

- review student verification requests
- review reports
- manage flagged listings from the admin dashboard
- update user roles

## Project structure

Here are the main folders that matter:

- `src/app`
  - pages, routes, and UI
- `src/components`
  - reusable UI pieces
- `src/lib`
  - helpers, Prisma client, validation, uploads, and shared logic
- `prisma`
  - database schema and migrations
- `public`
  - static files and images

## Environment variables

Create a local env file first:

```bash
cp .env.example .env.local
```

The main variables used in this project are:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-5.1"
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
```

## Running the project locally

Install dependencies:

```bash
npm install
```

Generate the Prisma client:

```bash
npm run prisma:generate
```

If you are using the local Docker database:

```bash
npm run db:start
npm run prisma:migrate
```

Start the dev server:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Useful commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:studio
```

## Database setup

This project uses Prisma with PostgreSQL.

The schema is here:

- `prisma/schema.prisma`

The migrations are here:

- `prisma/migrations`

For local development, a Docker Postgres setup is included through `docker-compose.yml`.

For deployment, Neon was used as the hosted PostgreSQL option.

## Image uploads

Listing images can work in two ways:

- local fallback for development
- Cloudinary for production-style storage

If Cloudinary keys are present, uploads go there. If not, the app can still use local file storage during development.

## Deployment notes

This repo is prepared for Vercel deployment.

Important scripts:

```bash
npm run vercel-build
npm run prisma:deploy
```

`vercel-build` does three things:

1. generates the Prisma client
2. runs production migrations
3. builds the Next.js app

## Current status

The app currently includes:

- authentication
- listings
- search and filters
- saved listings
- messaging
- AI-assisted posting
- student verification
- moderation and reports
- admin controls

## Notes

This project was built as a campus marketplace experience, so a lot of the design and workflow decisions were made around what students actually need:

- quick posting
- easy contact between buyer and seller
- clear listing details
- moderation tools for safety

## Future improvements

Some good next steps would be:

- better live or real-time chat updates
- stronger seller review/rating logic
- more analytics on the admin side
- more polished mobile UI
- automated testing

## Author

Built as a full-stack marketplace project for the Stony Brook resale use case.
