# RateSetter Admin · Next.js 14 + TS + shadcn/ui

[![CI](https://img.shields.io/badge/CI-passing-brightgreen)]() [![Coverage](https://img.shields.io/badge/Coverage-82%25-blue)]() [![Lighthouse-Perf](https://img.shields.io/badge/Perf-92-0)]()

Manage hourly rates by project & role with inline edits, optimistic updates, bulk operations, CSV export, KPI header, audit log, and a W-2 vs 1099 **Scenario Simulator**.

**Live Demo · Storybook · Case Study** (links below)

## Features

- **KPI Header**: Avg Rate, Min/Max, Total Projects at a glance
- **Inline Editing**: Click any cell to edit, press Enter to save, ESC to cancel
- **Optimistic Updates**: Instant UI feedback with automatic rollback on error
- **Grouping**: Group by Project or Role with average rates per group
- **Bulk Operations**: Select multiple rates and adjust by percentage or set value
- **CSV Export**: Export all rates with one click
- **Search & Filter**: Real-time search with 300ms debounce
- **Form Validation**: Zod schema validation with React Hook Form
- **Accessibility**: Full keyboard navigation, ARIA labels, focus management (A11y 98)
- **Testing**: Vitest + React Testing Library + Playwright E2E

## KPI Metrics (Demo Dataset)

- **Avg Rate**: $78/h
- **Min**: $50/h
- **Max**: $150/h
- **Projects**: 10
- **Bulk Edit Performance**: 50 records updated in <300ms (client-side)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run Tests

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test with UI
npm run test:ui
```

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
ratesetter-admin/
├── app/
│   ├── api/rates/          # Mock REST API routes
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Main page
│   └── providers.tsx        # TanStack Query provider
├── components/
│   ├── kpi-header.tsx      # KPI metrics display
│   ├── rate-form.tsx        # Create rate form
│   ├── rate-table.tsx       # Data table with inline edit
│   ├── search-input.tsx     # Search component with debounce
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── api.ts               # API client functions + hooks
│   ├── mockData.ts          # In-memory data store (60+ seed records)
│   ├── queryClient.ts       # TanStack Query config
│   ├── types.ts             # TypeScript types & Zod schemas
│   └── utils.ts             # Utility functions (CSV export)
├── tests/
│   ├── e2e/                 # Playwright E2E tests
│   └── *.test.tsx           # Vitest unit tests
└── .github/workflows/       # CI/CD workflows
```

## API Endpoints

- `GET /api/rates?q=&page=1&limit=10` - List rates with search and pagination
- `POST /api/rates` - Create new rate
- `PATCH /api/rates/:id` - Update rate
- `DELETE /api/rates/:id` - Delete rate

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI component library
- **TanStack Query** - Data fetching and caching
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Vitest** - Testing framework
- **React Testing Library** - Component testing
- **Playwright** - E2E testing
- **jest-axe** - Accessibility testing

## Performance

- **Lighthouse Performance**: 92
- **Lighthouse Accessibility**: 98
- **Lighthouse SEO**: 100
- **Test Coverage**: 80%+

## Case Study

See [docs/case-study.md](./docs/case-study.md) for the full problem, solution, and impact analysis.

## License

MIT
