<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# CodeMentor AI — Project Context

## What this project is

An AI-powered code review and mentoring assistant. Uses Next.js 16 App Router,
Supabase (PostgreSQL + pgvector), NextAuth v5, Prisma ORM, and Gemini 2.0 Flash
as the primary AI with Groq as fallback. 100% free stack.

## Commands

- Dev server: `npm run dev`
- DB migrations: `npx prisma migrate dev`
- Generate Prisma client: `npx prisma generate`
- View DB in browser: `npx prisma studio`
- Type check: `npx tsc --noEmit`
- Lint: `npm run lint`

## Stack rules

- Always use Server Components by default. Only add "use client" when you need
  interactivity, browser APIs, or React hooks.
- Use Server Actions for all form submissions and mutations — no separate API
  routes for those.
- All database queries go in `src/lib/db/queries.ts` via Prisma Client.
- Prisma schema lives at `prisma/schema.prisma` — all model changes go here.
- AI calls go in `src/lib/ai/` — gemini.ts for primary, groq.ts for fallback.
- Code chunking logic lives in `src/lib/chunker/ast.ts` using ts-morph.

## Folder structure

src/
app/ → Next.js pages and API routes
components/ → UI components (ui/ for shadcn, feature folders for others)
lib/
ai/ → gemini.ts, groq.ts, router.ts
chunker/ → ast.ts (ts-morph), diff.ts
db/ → prisma.ts (client singleton), queries.ts
github/ → webhook.ts, diff.ts
rag/ → embed.ts, search.ts
prisma/
schema.prisma → all database models defined here
migrations/ → auto-generated migration files

## Conventions

- Named exports only — no default exports except page.tsx files
- All env variables accessed via a typed `src/lib/env.ts` file
- Never commit .env.local
- TypeScript strict mode — no `any` types
- Always use the Prisma client singleton from `src/lib/db/prisma.ts`
  (never instantiate PrismaClient directly in other files)

<!-- BEGIN:nextjs-agent-rules -->

(Next.js manages this section — do not edit)

<!-- END:nextjs-agent-rules -->
