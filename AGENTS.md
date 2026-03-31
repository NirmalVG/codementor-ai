<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# CodeMentor AI — AGENTS.md

> This file is the source of truth for AI agents (Claude Code, Cursor, Copilot) working on this codebase.
> Read this fully before writing or modifying any code.

---

## Project Overview

**CodeMentor AI** is a full-stack AI-powered coding mentor and pair programmer platform.
Users can chat with an AI, get code reviewed, track their learning progress, and manage sessions.

**Core stack:**

- **Frontend**: Next.js 16, TypeScript, Tailwind CSS v4
- **Backend**: Next.js API routes (App Router)
- **ORM**: Prisma (singleton pattern — see below)
- **Database**: PostgreSQL via Supabase
- **Auth**: Supabase Auth (`@supabase/ssr`)
- **AI**: Gemini 2.0 Flash (primary) + Groq `llama-3.3-70b-versatile` (fallback)
- **Deployment**: Vercel (frontend + API routes)

---

## Project Structure

```
codementor-ai/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Login page
│   │   └── signup/page.tsx         # Signup page
│   ├── auth/
│   │   └── callback/route.ts       # Supabase OAuth callback
│   ├── chat/
│   │   ├── page.tsx                # New chat landing
│   │   └── [sessionId]/page.tsx    # Active chat session
│   ├── dashboard/
│   │   └── page.tsx                # Progress + skill heatmap
│   ├── review/
│   │   └── page.tsx                # Code review flow
│   ├── api/
│   │   ├── chat/route.ts           # AI chat endpoint (streaming)
│   │   └── review/route.ts         # Code review endpoint
│   ├── layout.tsx
│   └── page.tsx                    # Root redirect → /chat or /login
├── components/
│   ├── chat/
│   │   ├── ChatWindow.tsx
│   │   ├── MessageBubble.tsx
│   │   └── ChatInput.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── TopNav.tsx
│   └── ui/                         # Shared UI primitives
├── lib/
│   ├── prisma.ts                   # Prisma singleton
│   ├── gemini.ts                   # Gemini 2.0 Flash client
│   ├── groq.ts                     # Groq fallback client
│   └── supabase/
│       ├── client.ts               # Browser Supabase client
│       ├── server.ts               # Server Supabase client
│       └── proxy.ts                # updateSession() for proxy.ts
├── prisma/
│   └── schema.prisma
├── proxy.ts                        # Next.js 16 route proxy (replaces middleware.ts)
├── .env                            # Prisma DB URLs only
├── .env.local                      # All other secrets (Next.js)
└── AGENTS.md                       # This file
```

---

## Environment Variables

### `.env` — Prisma only

```env
DATABASE_URL="postgresql://..."     # Pooled (pgbouncer) — runtime
DIRECT_URL="postgresql://..."       # Direct — migrations only
```

### `.env.local` — Next.js

```env
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""
GEMINI_API_KEY=""
GROQ_API_KEY=""
```

> Never merge these two files. Prisma cannot read `.env.local`.
> Never commit either file to git.

---

## Prisma Rules

### Always use the singleton

```ts
// lib/prisma.ts — ONLY import from here
import { prisma } from "@/lib/prisma"
```

Never instantiate `new PrismaClient()` anywhere else. The singleton prevents connection pool exhaustion in Next.js dev mode (hot reload creates new instances otherwise).

### Schema models

| Model      | Purpose                                        |
| ---------- | ---------------------------------------------- |
| `User`     | Auth identity, linked to Supabase Auth UID     |
| `Session`  | A single chat conversation                     |
| `Message`  | Individual messages within a session           |
| `Review`   | Code review submissions and AI feedback        |
| `Progress` | Per-user topic counts (upserted, not inserted) |

### Migration workflow

```bash
# After any schema change:
npx prisma migrate dev --name <describe_change>

# After pulling schema changes from git:
npx prisma migrate deploy

# Regenerate types after schema change:
npx prisma generate
```

Never edit migration SQL files manually.

---

## Auth Rules

### Next.js 16 — use `proxy.ts` not `middleware.ts`

```ts
// proxy.ts (root) — entry point
export async function proxy(request: NextRequest) { ... }

// NOT:
export async function middleware(request: NextRequest) { ... }
```

### Supabase client selection

| Context                      | Client to use            |
| ---------------------------- | ------------------------ |
| React Client Component       | `lib/supabase/client.ts` |
| Server Component / API Route | `lib/supabase/server.ts` |
| `proxy.ts` session refresh   | `lib/supabase/proxy.ts`  |

### Session validation in server code

```ts
// ✅ Correct — validates JWT every time
const { data } = await supabase.auth.getClaims()

// ❌ Never use in server code — does not revalidate token
const { data } = await supabase.auth.getSession()
```

### Protected routes

The following routes require authentication — enforced in `proxy.ts`:

- `/chat`
- `/chat/[sessionId]`
- `/dashboard`
- `/review`

Unauthenticated requests redirect to `/login`.
Authenticated users visiting `/login` or `/signup` redirect to `/chat`.

---

## AI Integration Rules

### Gemini (primary)

```ts
import { geminiModel } from "@/lib/gemini"
// System prompt is set in lib/gemini.ts — do not override per-request
```

### Groq (fallback)

```ts
import { groq, GROQ_MODEL } from "@/lib/groq"
```

### Fallback pattern — always wrap Gemini calls

```ts
async function getAIResponse(prompt: string): Promise<string> {
  try {
    const result = await geminiModel.generateContent(prompt)
    return result.response.text()
  } catch (err) {
    console.warn("Gemini failed, falling back to Groq:", err)
    const completion = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
    })
    return completion.choices[0].message.content ?? ""
  }
}
```

Never call Groq directly without first attempting Gemini.

### Streaming responses

All chat API routes must stream — never wait for the full response before sending.
Use `ReadableStream` with `TransformStream` in API routes.

---

## Design System

### Aesthetic

Dark luxury — `#0A0A0A` background, `#C8973A` gold accent, `#F0EDE4` text.

### Fonts

- Headings: `Georgia, 'Times New Roman', serif` (italic)
- Body/UI: `'SF Mono', 'Fira Code', monospace`

### Key color tokens

```
Background:     #0A0A0A (page), #0D0D0D (sidebar), rgba(255,255,255,0.03) (cards)
Accent gold:    #C8973A (primary), rgba(200,151,58,0.2) (muted)
Text primary:   #F0EDE4
Text muted:     rgba(255,255,255,0.35–0.45)
Text faint:     rgba(255,255,255,0.18–0.25)
Borders:        rgba(255,255,255,0.06–0.10)
Error:          rgba(220,60,60,0.1) bg / #E07070 text
```

### Component conventions

- Border radius: `3px` (inputs, buttons), `4px` (cards)
- Button letter-spacing: `0.14–0.18em`, `text-transform: uppercase`
- Labels: `9–10px`, `letter-spacing: 0.14em`, `text-transform: uppercase`
- Never use Tailwind `rounded-xl` or `rounded-2xl` — breaks the sharp luxury aesthetic
- All transitions: `0.15s` ease

---

## Code Conventions

### File naming

- Pages: `page.tsx` (Next.js App Router convention)
- Components: `PascalCase.tsx`
- Utilities/lib: `camelCase.ts`
- API routes: `route.ts`

### Import aliases

Always use `@/` alias — never relative paths like `../../lib/prisma`.

```ts
// ✅
import { prisma } from "@/lib/prisma"

// ❌
import { prisma } from "../../lib/prisma"
```

### TypeScript

- Strict mode is on — no `any` unless absolutely unavoidable
- All Prisma query results should use inferred types — do not manually type what Prisma generates
- All API route handlers must type `request: Request` and return `Response`

### API route pattern

```ts
// app/api/*/route.ts
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getClaims() // ← not getSession

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // ... handler logic
}
```

---

## Progress Tracking Logic

The `Progress` model uses **upsert** — never insert directly:

```ts
await prisma.progress.upsert({
  where: { userId_topic: { userId, topic } },
  update: { count: { increment: 1 } },
  create: { userId, topic, count: 1 },
})
```

Topics are auto-detected from chat messages (e.g. "React", "Python", "SQL", "Next.js", "Prisma").
Detection logic lives in `lib/tracker.ts` — do not inline it in API routes.

---

## What NOT to do

- ❌ Do not use `middleware.ts` — this is Next.js 16, use `proxy.ts`
- ❌ Do not call `new PrismaClient()` outside `lib/prisma.ts`
- ❌ Do not use `supabase.auth.getSession()` in server code — use `getClaims()`
- ❌ Do not hardcode API keys — always use `process.env.*`
- ❌ Do not use relative imports — always use `@/` alias
- ❌ Do not create new Supabase clients inline — use the lib helpers
- ❌ Do not use Tailwind `rounded-xl` or larger on interactive elements
- ❌ Do not call Groq without first attempting Gemini

---

## Current Build Status

| Phase                       | Status         | Notes                         |
| --------------------------- | -------------- | ----------------------------- |
| Prisma schema + migration   | ✅ Done        | All 5 models live on Supabase |
| Supabase project setup      | ✅ Done        | Free tier                     |
| Auth clients + proxy.ts     | ✅ Done        |                               |
| Login + Chat UI             | ✅ Done        | Dark luxury aesthetic         |
| Real auth flow (sign in/up) | 🔄 In Progress |                               |
| AI Chat API route           | ⏳ Pending     |                               |
| Session history             | ⏳ Pending     |                               |
| Progress dashboard          | ⏳ Pending     |                               |
| Code review flow            | ⏳ Pending     |                               |
| Deploy to Vercel            | ⏳ Pending     |                               |

<!-- END:nextjs-agent-rules -->
