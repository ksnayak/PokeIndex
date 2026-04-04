# PokéIndex

A comprehensive Pokémon reference and gaming web app built with React 19 and TypeScript.

## Features

### Pokédex
- Browse all 1025 Pokémon with virtualized infinite-scroll grid
- Animated sprites (Gen 1–5) with toggle
- Search with autocomplete, type/generation filters, and sorting
- Detailed Pokémon pages with stats, abilities, moves, type matchups, encounters, and evolution chains

### Team Builder
- Create and manage multiple teams of 6
- Type coverage analysis grid
- Persistent storage across sessions

### Compare
- Side-by-side stat comparison with radar charts
- Type matchup diff highlighting strengths and weaknesses

### Mini-Games
- **Who's That Pokémon** — silhouette guessing
- **Type Matchup Quiz** — test type effectiveness knowledge
- **Higher or Lower** — compare base stats
- **Memory Match** — card matching with 3 difficulty levels
- **Pokémon Wordle** — guess in 6 tries with attribute clues
- **Pokédex Bingo** — 5×5 bingo card with 45+ criteria

### Reference Pages
- **Move Browser** — searchable list of 1000+ moves with detail pages
- **Ability Pages** — effects, flavor text, and Pokémon with each ability
- **Nature Chart** — 5×5 grid with stat colors and nature suggester
- **Region Explorer** — 9 regions with Pokédex progress tracking
- **Item Encyclopedia** — 2000+ items with sprites, effects, and costs
- **Stat Explorer** — base stat distribution histograms per generation

### Pokédex Tracker
- Track which Pokémon you've viewed
- Per-generation and overall completion progress

### Other
- Command palette (Cmd+K) for quick navigation and Pokémon search
- Share cards with QR code (PNG export)
- Cry player with latest/legacy toggle
- PWA with offline support and sprite caching
- Dark/light theme
- Fully responsive layout

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19, TypeScript (strict) |
| Build | Vite 7 |
| Routing | TanStack Router v1 (file-based) |
| Data fetching | TanStack React Query v5 |
| Virtualization | TanStack React Virtual |
| State | Zustand with persist middleware |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion (motion/react) |
| Charts | Recharts v3 |
| Validation | Zod v4 |
| Icons | Phosphor Icons |
| PWA | vite-plugin-pwa + Workbox |
| E2E Testing | Playwright |
| API | PokeAPI v2 |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Type check
npm run typecheck

# Run tests
npm run test

# Run e2e tests
npm run test:e2e

# Production build
npm run build
```

## Project Structure

```
src/
���── api/            # API client, endpoints, query keys & options
├── components/
│   ├── layout/     # App shell, navbar, mobile nav
│   ├── shared/     # Reusable components (error boundaries, badges, etc.)
│   └── ui/         # Primitives (button, etc.)
��── features/
│   ├── compare/    # Side-by-side comparison
│   ├── evolution/  # Evolution chain visualization
│   ├── favorites/  # Favorite button and list
│   ├── filters/    # Search, type filter, generation filter, sort
│   ├── games/      # 6 mini-games
│   ├── pokemon/    # Card, grid, detail components, sprite gallery
│   ├── team-builder/ # Team management and coverage analysis
│   └── type-effectiveness/ # Type matchup grid
├── hooks/          # Shared hooks
├── lib/            # Constants, formatters, utilities
├── routes/         # File-based routes (TanStack Router)
├── schemas/        # Zod schemas for PokeAPI responses
└── store/          # Zustand stores (favorites, team, game, settings, etc.)
```

## License

MIT
