# DesignAI — Figma to Code AI Platform

## Overview

A full-stack Figma-to-Code AI SaaS platform inspired by animaapp.com. Converts Figma designs and text prompts into production-ready React, HTML, Vue, or Next.js code using AI.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Clerk (whitelabel)
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 for code generation)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Features

- AI code generation from Figma URLs or text prompts
- Supports React, HTML, Vue, Next.js output
- Project dashboard with stats and activity feed
- Live code editor with syntax highlighting + live preview iframe
- Template gallery with category filters
- Deploy button (simulated deployment with unique URLs)
- Export history per project
- Clerk authentication with dark-themed branded sign-in/sign-up

## Pages

- `/` — Landing page (public) / redirects to dashboard when signed in
- `/sign-in` — Branded Clerk sign-in
- `/sign-up` — Branded Clerk sign-up
- `/dashboard` — Project management dashboard (auth required)
- `/projects/new` — Create new project (auth required)
- `/projects/:id` — Editor with AI generation + export + deploy (auth required)
- `/templates` — Template gallery (public)
- `/pricing` — Pricing page (public)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## DB Schema Tables

- `projects` — user projects with framework, status, figma URL
- `exports` — code exports per project
- `templates` — starter templates
- `deployments` — deployment records with URLs
- `activity` — activity feed events
- `conversations` / `messages` — OpenAI integration conversation history
