# KNOX CONNECT

A black-and-electric-blue social platform monorepo for web, Android and iOS.

## Workspace

- `apps/web` — Next.js web client
- `apps/mobile` — Expo / React Native mobile client
- `packages/shared` — shared TypeScript types and validation contracts
- `supabase` — database design reference and local Supabase configuration

## Requirements

- Node.js 22.13+
- pnpm 10.26+
- Git
- A Supabase project (create one only when ready to configure the backend)

## Install

```bash
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev:web
```

For the mobile client:

```bash
pnpm dev:mobile
```

## Environment setup

1. Create a Supabase project.
2. Copy the project URL and publishable key into `.env.local`.
3. Keep secret/service keys server-side only. Never put them in `NEXT_PUBLIC_*` variables or the mobile app.
4. Apply database changes only after reviewing `supabase/SCHEMA-REFERENCE.sql` and the RLS policies.
5. Configure Auth redirect URLs for local, preview and production domains.

## Production readiness

This repository is the initial production-oriented foundation, not a finished social network. Before public launch, complete:
- database migrations and RLS tests,
- authentication and account recovery flows,
- upload limits, MIME validation and media moderation,
- rate limits and abuse controls,
- privacy policy, terms and account deletion,
- monitoring, backups and incident response,
- device testing and app-store review.

Do not store passwords yourself. Use the managed authentication provider.
