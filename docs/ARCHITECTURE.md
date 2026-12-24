# Full Strength — Architecture Audit & Roadmap

## 1. Current architecture

| Layer | Implementation |
|---|---|
| Frontend | React 19 + Vite + TS + Tailwind v4, `HashRouter`, TanStack Query, react-hook-form, Recharts |
| API client | `src/api/client.ts` — thin `fetch` wrapper over one Apps Script URL (`VITE_GAS_API_URL`) |
| Backend | `gas/Code.js` — Google Apps Script web app, `action` query/body param dispatch |
| Database | Google Sheets: `Workouts` (ID, Date, Name) and `Exercises` (one row per exercise: workout ID, name, weight, unit, sets, reps, notes, media URLs, exercise notes) |
| Media | Base64 upload through Apps Script into Google Drive |
| Deploy | `gh-pages` to `/full-strenght/` |

Routes: `/` (workout list), `/workouts/new`, `/workouts/:id[/edit]`, `/exercises`, `/exercises/:name`.

## 2. Findings

### Security (critical)
- **No authentication or authorization.** The Apps Script is deployed as "Anyone"; anyone with the URL can read, edit, or delete all data.
- **One shared dataset.** There is no user concept, so private per-user history is impossible.
- **`.env` is tracked in git** and holds the API URL, which acts as the only "secret". Rotate the deployment after auth ships.
- Base64 uploads go to Drive with no server-side size/type validation.

### Data model
- An exercise entry stores a single `weight × sets × reps`. Real sessions vary per set, so per-set data, RPE and true PR detection are not possible.
- Weights are strings; units can be mixed (kg/lb/BW) with no normalization.
- IDs are client-generated; updates delete and re-append rows (not atomic).
- Exercises are not first-class: the "library" is derived from history.

### Frontend / UX
- `WorkoutForm.tsx` (664 lines) and `ExerciseDetail.tsx` (714 lines) mix data, state and UI.
- Branding mismatch ("MAX STRENGTH" vs Full Strength).
- Only two tabs; no progress view, no PRs, no profile.
- Single 716 kB JS chunk; no route-level code splitting.
- No tests before this work.

### Positives to preserve
- Mobile-first dark theme, autocomplete and "Use Previous" autofill, delete confirmations, volume/weight charts.

## 3. Target architecture

- **Backend**: managed Postgres + Auth (recommended: a *new dedicated* Supabase project) with row-level security so every row is bound to `auth.uid()`. Authorization is enforced in the database.
- **Schema**: `profiles`, `exercises`, `workouts`, `workout_exercises`, `sets` (weight, reps, unit, RPE), all with `user_id` and RLS.
- **Auth**: email sign-up with verification, login/logout, password recovery, profile, account deletion (server function).
- **Frontend**: keep the `src/api` boundary; add a `domain/` layer of pure, tested functions (volume, estimated 1RM, PRs, frequency).
- **Migration**: one-time import of existing Sheet rows into the signed-in user's account. The Sheet is never modified or deleted.

## 4. Roadmap

| # | Milestone | Status |
|---|---|---|
| M0 | Audit, architecture doc, test runner | done |
| M1 | Domain analytics (volume, e1RM, PRs, frequency) with tests | done |
| M2 | Progress page on current data | next |
| M3 | Design system, rebrand, navigation, code-splitting | planned |
| M4 | Fast workout logger (per-set entry) | planned |
| M5 | Backend + auth + RLS + data import (needs approval to create infra) | blocked on approval |
| M6 | Profile, account deletion, security review, performance pass | planned |
