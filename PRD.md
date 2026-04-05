# Pokédex Web App — PRD

> **v1.0 · 2025 · Frontend SPA / PWA**  
> Stack: React 19 · TypeScript · TanStack · PokéAPI

---

## 01 — Overview & Objective

A high-performance, production-grade Pokédex SPA that demonstrates advanced frontend engineering — TanStack ecosystem mastery, complex UI state (team builder, compare), deep caching strategy, and virtualized rendering. Built as a portfolio centerpiece that doubles as a genuinely great Pokémon tool.

---

## 02 — Tech Stack

### Core
| Layer | Technology |
|---|---|
| UI Framework | React 19 + Compiler |
| Language | TypeScript (strict mode) |
| Build Tool | Vite |
| Styling | Tailwind CSS + shadcn/ui |

### Data & Routing
| Layer | Technology | Notes |
|---|---|---|
| Server State | TanStack Query | Aggressive caching, no duplicate fetches |
| Routing | TanStack Router | File-based, type-safe params |
| Validation | Zod | Schema inference for all API responses |
| List Rendering | TanStack Virtual | Virtualize 1000+ Pokémon at 60fps |
| Request Control | TanStack Pacer | Debounce / throttle search requests |

### State & Forms
| Layer | Technology | Notes |
|---|---|---|
| UI / Global State | Zustand | persist middleware → localStorage |
| Forms | React Hook Form + Zod Resolver | Filter form, URL-synced |

### UI Enhancements
| Library | Purpose |
|---|---|
| Framer Motion | Page transitions, stat bar animations |
| Recharts | Radar chart (compare), stat visualizations |
| clsx / tailwind-merge | Conditional class handling |

### Optional / PWA
- Vite PWA Plugin + Workbox — service worker, offline support
- React Intersection Observer — infinite scroll trigger

### Dev Tooling
- ESLint + Prettier
- TypeScript ESLint (strict rules)
- React Query Devtools

---

## 03 — Feature Scope

| ID | Feature | Priority | Description |
|---|---|---|---|
| F-01 | Pokémon Listing | Core | Virtualized grid with infinite scroll (toggleable to pagination). Skeleton loaders. Card shows sprite, name, ID, types. |
| F-02 | Detail Page | Core | Full Pokémon profile — sprites, types, animated stat bars, abilities, height/weight. Tabs: Stats / Abilities / Moves. |
| F-03 | Search & Filters | Core | Debounced name search with suggestions. Multi-select type filter. Stat range sliders (HP, Attack, Speed). Sort by name / stat / ID. |
| F-04 | Evolution Chain Viewer | Core | Visual tree of full evolution chain. Clickable nodes navigate to that Pokémon's detail page. |
| F-05 | Type Effectiveness | Core | Per-Pokémon breakdown: weak against, strong against, resistant to, immune to. Derived from dual-type logic. |
| F-06 | Favorites | Core | Add/remove from any card or detail page. Persisted to localStorage. Dedicated `/favorites` route. |
| F-07 | Compare Mode | Core | Side-by-side comparison of 2 Pokémon — stat bars, radar chart, type matchup diff. |
| F-08 | Team Builder | **Highlight** | Build a team of up to 6. View aggregated stats, coverage gaps, and type weakness overview. Save/load multiple named teams locally. |
| F-09 | Offline Mode / PWA | Optional | Service worker caches visited Pokémon. Offline browsing of previously loaded data. App install prompt. |
| F-10 | Local Analytics | Optional | Track most viewed and most favorited Pokémon. Displayed on a `/stats` page. No external services. |

### UI/UX Requirements (all features)
- Dark / light theme toggle
- Skeleton loaders on all async content
- Toast notifications (shadcn) for add/remove actions
- Mobile-first responsive design (320px minimum)
- Smooth transitions via Framer Motion

---

## 04 — Data Flow

```
UI Event
  → TanStack Query (cache check)
    → PokéAPI (fetch, if cache miss)
      → Zod (validate response shape)
        → Normalized cache
          → Component (via custom hook)
```

**Caching strategy:**
- Pokémon list: `staleTime: Infinity` (names/IDs never change)
- Pokémon detail: `staleTime: 1h`, `gcTime: 24h`
- Evolution chains: `staleTime: Infinity`
- Type data: `staleTime: Infinity`, prefetch all on app load

**Error handling:** All Zod validation failures render a fallback UI — they never crash the component tree. Network errors surface via React Query's `isError` state with a retry prompt.

---

## 05 — State Strategy

| Concern | Tool | Implementation Notes |
|---|---|---|
| Server data (Pokémon, chains, types) | TanStack Query | `staleTime` and `gcTime` tuned per resource type |
| UI state (favorites, team, compare slots) | Zustand | `persist` middleware syncs to `localStorage` |
| Filter / search form state | React Hook Form + Zod | Search params reflected in URL via TanStack Router |
| Route & navigation state | TanStack Router | File-based routes, fully type-safe path params |

---

## 06 — Project Structure

```
src/
├── routes/               # TanStack Router (file-based)
│   ├── index.tsx         # /  → listing page
│   ├── pokemon.$id.tsx   # /pokemon/:id → detail
│   ├── favorites.tsx     # /favorites
│   ├── compare.tsx       # /compare
│   ├── team.tsx          # /team
│   └── stats.tsx         # /stats (optional analytics)
│
├── features/
│   ├── pokemon/          # List, detail, sprites, evolution
│   ├── filters/          # Search, type picker, stat range
│   ├── team-builder/     # Core highlight feature
│   ├── compare/          # Side-by-side, radar chart
│   └── favorites/        # Store + dedicated page
│
├── api/                  # PokéAPI client, query key factory
├── schemas/              # Zod schemas + inferred TS types
├── store/                # Zustand slices (favorites, team, compare)
├── hooks/                # Shared query + utility hooks
├── components/           # Shared UI primitives (Card, Badge, etc.)
└── utils/                # Type helpers, formatters
```

---

## 07 — Non-Functional Requirements

| Requirement | Target |
|---|---|
| Initial load time | < 2s on average connection |
| List scroll performance | 60fps, virtualized rendering (TanStack Virtual) |
| API efficiency | Zero duplicate calls per session |
| Minimum viewport | 320px width (mobile-first) |
| Accessibility | ARIA roles, keyboard navigation, focus management |
| Type safety | Strict TypeScript + Zod throughout; no `any`, no unsafe casting |
| Route lazy loading | All routes code-split; each chunk < 50kb gzipped |

---

## 08 — Success Criteria

1. **List scrolls without jank** — virtual rendering handles 1000+ Pokémon at 60fps
2. **Revisiting a Pokémon is instant** — no spinner, served from cache
3. **Team Builder correctly identifies coverage gaps** — type weakness overview is accurate across all 6 slots
4. **All API responses are validated** — invalid shapes show a fallback, never crash
5. **Filter state survives a page refresh** — search params are URL-synced
6. **Zero TypeScript errors in strict mode** — no runtime type assertions in production code
7. **Any reviewer can clone, run, and understand the architecture in under 10 minutes**

---

## 09 — Out of Scope

- User accounts or any backend
- Competitive / battle simulation
- Move damage calculations
- Non-English language support (v1)
- External analytics (no tracking scripts)

---

*Pokédex Web App · PRD v1.0 · Data source: PokéAPI (public) · License: MIT*
