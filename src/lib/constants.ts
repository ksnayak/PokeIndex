export const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2" as const;

export const POKEMON_TOTAL = 1025;

export const PAGE_SIZE = 24;

export const STAT_NAMES: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export const STAT_MAX = 255;

export const TYPE_COLORS: Record<string, string> = {
  normal: "bg-stone-400",
  fire: "bg-orange-500",
  water: "bg-blue-500",
  electric: "bg-yellow-400",
  grass: "bg-green-500",
  ice: "bg-cyan-400",
  fighting: "bg-red-700",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-indigo-400",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-yellow-700",
  ghost: "bg-purple-700",
  dragon: "bg-violet-700",
  dark: "bg-neutral-700",
  steel: "bg-slate-400",
  fairy: "bg-pink-300",
};

export const TYPE_TEXT_COLORS: Record<string, string> = {
  normal: "text-white",
  fire: "text-white",
  water: "text-white",
  electric: "text-black",
  grass: "text-white",
  ice: "text-black",
  fighting: "text-white",
  poison: "text-white",
  ground: "text-white",
  flying: "text-white",
  psychic: "text-white",
  bug: "text-white",
  rock: "text-white",
  ghost: "text-white",
  dragon: "text-white",
  dark: "text-white",
  steel: "text-white",
  fairy: "text-black",
};

export const GENERATION_RANGES: readonly {
  id: number
  name: string
  region: string
  start: number
  end: number
}[] = [
  { id: 1, name: "Generation I", region: "Kanto", start: 1, end: 151 },
  { id: 2, name: "Generation II", region: "Johto", start: 152, end: 251 },
  { id: 3, name: "Generation III", region: "Hoenn", start: 252, end: 386 },
  { id: 4, name: "Generation IV", region: "Sinnoh", start: 387, end: 493 },
  { id: 5, name: "Generation V", region: "Unova", start: 494, end: 649 },
  { id: 6, name: "Generation VI", region: "Kalos", start: 650, end: 721 },
  { id: 7, name: "Generation VII", region: "Alola", start: 722, end: 809 },
  { id: 8, name: "Generation VIII", region: "Galar", start: 810, end: 905 },
  { id: 9, name: "Generation IX", region: "Paldea", start: 906, end: 1025 },
]

export const TYPE_GRADIENTS: Record<string, string> = {
  normal: "from-stone-400/90 to-stone-500/90",
  fire: "from-orange-400/90 to-red-500/90",
  water: "from-blue-400/90 to-blue-600/90",
  electric: "from-yellow-300/90 to-amber-400/90",
  grass: "from-emerald-400/90 to-green-600/90",
  ice: "from-cyan-300/90 to-blue-400/90",
  fighting: "from-red-600/90 to-red-800/90",
  poison: "from-purple-400/90 to-purple-600/90",
  ground: "from-amber-500/90 to-orange-700/90",
  flying: "from-indigo-300/90 to-violet-400/90",
  psychic: "from-pink-400/90 to-rose-500/90",
  bug: "from-lime-400/90 to-green-500/90",
  rock: "from-yellow-600/90 to-amber-700/90",
  ghost: "from-purple-600/90 to-indigo-800/90",
  dragon: "from-violet-500/90 to-indigo-700/90",
  dark: "from-neutral-600/90 to-neutral-800/90",
  steel: "from-slate-300/90 to-slate-500/90",
  fairy: "from-pink-200/90 to-rose-400/90",
};
