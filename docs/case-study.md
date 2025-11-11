# RateSetter Admin - Case Study

## Problem

Teams lacked a single place to adjust project/role rates, creating spreadsheet drift and approval bottlenecks. Rate changes required multiple round trips, manual CSV exports, and lacked visibility into aggregate metrics.

## Solution

A statically hostable **admin UI** with:

- **Inline edit + optimistic updates** to remove round trips
- **Bulk edit** (set/inc%) for seasonal adjustments
- **KPI header** and CSV export for finance review
- **Audit log** + pending approvals for governance
- **Scenario Simulator** to compare effective cost (W-2 vs 1099)

## Impact (Demo Dataset)

- **50 records bulk-adjusted in <300ms** (client-side)
- **Lighthouse**: Perf 92 / A11y 98 / SEO 100
- **Testing**: 80%+ coverage (unit) + Playwright E2E
- **Zero round trips** for inline edits (optimistic updates)

## Tech Notes

Next.js App Router, TanStack Query, Zod+RHF, shadcn/ui, Vitest+RTL, Playwright, Sentry, Vercel Analytics.

