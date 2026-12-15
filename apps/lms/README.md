# LMS modules on ARAS

Product modules rebuilt with ARAS tokens, components and patterns, so every module looks and works the same.
Each module keeps its features; only the look, structure and accessibility change.

| Module | Routes | Status |
|---|---|---|
| Training requests | `#/training-requests` (manager), `#/admin/training-requests` (admin) | Done |
| Dashboards | `#/admin` (admin, also `#/`), `#/home` (learner) | Done |
| Surveys | `#/surveys` (learner: list, take, my answers), `#/admin/surveys` (admin: list, builder, results) | Done |

## Run it

```bash
pnpm install
pnpm --filter @tamilarasan/aras-lms dev
```

Sample data only, kept in memory (`src/training/store.tsx`). Reloading the page resets it.
Add `?fail` to a list URL (for example `#/admin/training-requests?fail`) to see the error state.

## What each module must use

- `AppShell` for the frame (light SaaS sidebar), `PageHeader` as the first thing on every page
- `DataTable` for lists, `StatsCard` for counts, `EmptyState` for empty pages
- ARAS form fields (`Input`, `Textarea`, `Select`, `FileField`) inside `Form`
- States: loading, empty, error and success on every page

## Not in ARAS yet

- `Callout` (inline message box) in `src/training/Callout.tsx`, marked `TODO(aras): candidate component`.
  It moves into ARAS when a second module needs it.
