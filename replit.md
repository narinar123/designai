# DesignAI — Figma to Code AI Platform

## Overview

A full-stack Figma-to-Code AI SaaS platform inspired by animaapp.com. Converts Figma designs and text prompts into production-ready React, HTML, Vue, or Next.js code using AI (OpenAI GPT-5.2).

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: 24
- **Package manager**: pnpm
- **TypeScript**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (`lib/db`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval — OpenAPI spec → React Query hooks + Zod schemas
- **Build**: esbuild (ESM bundle via `build.mjs`)
- **Auth**: Clerk (whitelabel dark theme)
- **AI**: OpenAI via Replit AI Integrations (`@workspace/integrations-openai-ai-server`)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui (wouter routing)

## Features

- AI code generation from Figma URLs or text prompts (React/HTML/Vue/Next.js)
- Project dashboard with search, framework filter, stats, and activity feed
- Live code editor with syntax highlighting + live iframe preview
- Template gallery with 10+ real templates, category filters, and "Use Template" pre-fill
- Deploy button — creates deployment record, transitions to "live" after 3s, URL shown in editor
- Export history per project, with one-click download
- Clerk authentication with branded dark-themed sign-in/sign-up pages
- Rate limiting: AI generation capped at 10 req/min per IP
- Auth enforcement: all `/api/projects`, `/api/deployments`, `/api/activity`, `/api/ai` routes require Clerk auth
- User-scoped data: all reads/writes filtered by authenticated userId
- Graceful shutdown: SIGTERM/SIGINT handlers with 10s drain timeout

## Pages

| Path | Auth | Description |
|------|------|-------------|
| `/` | Public | Landing page (redirects to `/dashboard` when signed in) |
| `/sign-in` | Public | Branded Clerk sign-in |
| `/sign-up` | Public | Branded Clerk sign-up |
| `/dashboard` | Required | Project grid with stats, search, filter, activity feed |
| `/projects/new` | Required | Create project from Figma URL or prompt; pre-fills from `?template=ID` |
| `/projects/:id` | Required | Editor: AI generation, code view, iframe preview, deploy, download |
| `/templates` | Public | Template gallery with category filters and "Use Template" button |
| `/pricing` | Public | Three-tier pricing page |

## Key Commands

```bash
# Typecheck all packages
pnpm run typecheck

# Regenerate API hooks + Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev)
pnpm --filter @workspace/db run push

# Seed templates table
pnpm --filter @workspace/db run seed

# Dev servers (managed by Replit workflows)
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/figma-to-code run dev
```

## Workspace Packages

| Package | Type | Purpose |
|---------|------|---------|
| `@workspace/api-server` | artifact | Express API server |
| `@workspace/figma-to-code` | artifact | React + Vite frontend |
| `@workspace/db` | lib | Drizzle schema, migrations, seed |
| `@workspace/api-spec` | lib | OpenAPI spec + Orval codegen config |
| `@workspace/api-zod` | lib | Generated Zod schemas from spec |
| `@workspace/api-client-react` | lib | Generated React Query hooks from spec |
| `@workspace/integrations-openai-ai-server` | lib | OpenAI client via Replit AI proxy |

## DB Schema Tables

| Table | Description |
|-------|-------------|
| `projects` | User projects (userId, name, framework, figmaUrl, status, thumbnailUrl) |
| `exports` | Code exports per project (framework, code, cssCode, prompt) |
| `templates` | Starter templates (10 seeded: Landing, Dashboard, Marketing, Forms, Portfolio) |
| `deployments` | Deployment records (url, status: building→live) |
| `activity` | Activity feed events (project_created, export_generated, project_deployed) |
| `conversations` | AI chat sessions |
| `messages` | AI chat messages |

## API Routes

All routes under `/api`. Protected routes require Clerk auth header.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/healthz` | No | Health check |
| GET | `/projects` | Yes | List user's projects |
| POST | `/projects` | Yes | Create project |
| GET | `/projects/:id` | Yes | Get project |
| PUT | `/projects/:id` | Yes | Update project |
| DELETE | `/projects/:id` | Yes | Delete project |
| GET | `/projects/:id/exports` | Yes | List exports |
| POST | `/projects/:id/exports` | Yes | Create export |
| GET | `/dashboard/stats` | Yes | User stats (totals) |
| POST | `/ai/generate` | Yes (rate limited 10/min) | AI code generation |
| GET | `/templates` | No | List templates |
| GET | `/deployments` | Yes | List deployments |
| POST | `/deployments` | Yes | Create deployment |
| GET | `/activity` | Yes | User activity feed |

## Architecture Notes

- esbuild bundles api-server — do NOT import `zod` directly; use duck-typing for ZodError checks
- Clerk proxy middleware active only in production (NODE_ENV=production)
- `ALLOWED_ORIGINS` env var controls CORS (defaults to `*` in dev)
- All routes prefixed with `/api` — handled by shared proxy path routing
- Frontend uses relative URLs; shared reverse proxy routes `/api` to port 8080
- After AI generation, both exports query AND project query must be invalidated
- Deployment status: "building" → "live" after 3s backend setTimeout; frontend polls via 4s delayed invalidation
