# CONTEXT.md

Domain glossary and key decisions for **AI 免费权益雷达** (ai-free-benefits-radar) — a Chinese-language site that compares official, verifiable free benefits of AI products.

> This file is the glossary source of truth. Engineering skills should use these exact terms when naming concepts in issues, refactors, or proposals.

## What this project is

A trustworthy, sustainably-updated site that collects and compares **official** free benefits of AI products. It deliberately does **not** index shared keys, account reselling, cracks, region-bypass, multi-account arbitrage, unverified relays, or anything violating a platform's ToS.

## Core vocabulary

- **Offer（权益条目）**: a single recorded free benefit from one provider/product. The atomic unit of the registry.
- **Provider / Product**: `providerName` (company/platform) vs `productName` (specific product/API). Keep them distinct.
- **Registry（注册表）**: the single source of truth at `data/registry.yaml`. All pages are derived from it at build time. Never edit generated outputs directly.
- **Curation files**: `blocklist` (permanently blocked domains/providers), `watchlist` (review every 90 days), `dismissed` (rejected leads, prevents re-review), `sources` (evidence pages).
- **Offer type（权益类型）**: `long-term-free` | `signup-credit` | `limited-time` | `student` | `oss-program`.
- **Category（类别）**: `llm-api` | `ai-coding` | `image` | `audio` | `vector` | `cloud`.
- **Region（地区）**: `cn` | `global` | specific country/region.
- **Status（状态）**: `verified` (人工确认) | `needs-review` (待复核) | `expiring` (即将结束) | `ended` (已结束，保留不删，进归档).
- **sourceConfidence（来源置信度）**: `high` | `medium` | `low`. `medium`/`low` must not be presented as verified fact.
- **card_required / phone_required / invite_required**: gating requirements. `card_required: false` is the high-value filter ("无需绑卡").
- **commercial_use**: whether the benefit allows commercial use.
- **openai_compatible**: whether the API exposes an OpenAI-SDK-compatible endpoint.
- **Evidence（证据）**: every factual claim must link to an official source (`officialUrl` / `officialTermsUrl` / `evidenceUrl`). Forums/social/aggregators are leads only, never evidence.
- **Probe（探测）**: the CI job (`scripts/probe.mjs`) that periodically fetches public official pages; on change it flips status to `needs-review` and appends to the change log. It **never auto-publishes new benefit conclusions**.
- **Change log / history**: append-only `data/history.jsonl` recording added/changed/expired/recovered events, each tied to official evidence. No silent edits.
- **needs-login**: a field/claim that requires login to view (price/quota) — must be marked "需登录确认", never as verified.

## Facts vs. editorial judgment

The site separates **facts** (amount, limits, validity, models, card requirement, region, commercial restrictions) from **editorial judgment** (value-for-money, fit, recommendation). The comparison page's "性价比" is explicitly **not** an objective metric; its basis must be shown.

## Hard constraints

- Every public conclusion must be traceable to an official source + verification timestamp.
- Expired offers are archived, not deleted; original link + last-valid time + expiry reason are preserved.
- No user API keys, account passwords, or sensitive info is stored.
- Outbound links are plain redirects; no invite-code tampering or injected affiliate params unless a partnership is disclosed.

## Tech stack (for issue/refactor vocabulary)

- Next.js 15 App Router + TypeScript + Tailwind CSS, `output: 'export'` (static, no DB).
- `npm run build` exports to `out/` (in this sandbox, `AI_RADAR_DISTDIR` redirects the `.next` cache outside the workspace to avoid the safe-delete guard).
- `npm run validate` runs `scripts/validate.mjs` (cross-file consistency, freetier-check style).
- CI: `.github/workflows/ci.yml` (build + validate + deploy GitHub Pages; weekly probe).
