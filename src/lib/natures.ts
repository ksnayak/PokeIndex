export type StatKey = "attack" | "defense" | "special-attack" | "special-defense" | "speed"

export interface Nature {
  name: string
  increased: StatKey | null
  decreased: StatKey | null
}

export const NATURES: readonly Nature[] = [
  { name: "hardy",   increased: null,              decreased: null },
  { name: "lonely",  increased: "attack",          decreased: "defense" },
  { name: "brave",   increased: "attack",          decreased: "speed" },
  { name: "adamant", increased: "attack",          decreased: "special-attack" },
  { name: "naughty", increased: "attack",          decreased: "special-defense" },
  { name: "bold",    increased: "defense",         decreased: "attack" },
  { name: "docile",  increased: null,              decreased: null },
  { name: "relaxed", increased: "defense",         decreased: "speed" },
  { name: "impish",  increased: "defense",         decreased: "special-attack" },
  { name: "lax",     increased: "defense",         decreased: "special-defense" },
  { name: "timid",   increased: "speed",           decreased: "attack" },
  { name: "hasty",   increased: "speed",           decreased: "defense" },
  { name: "serious", increased: null,              decreased: null },
  { name: "jolly",   increased: "speed",           decreased: "special-attack" },
  { name: "naive",   increased: "speed",           decreased: "special-defense" },
  { name: "modest",  increased: "special-attack",  decreased: "attack" },
  { name: "mild",    increased: "special-attack",  decreased: "defense" },
  { name: "quiet",   increased: "special-attack",  decreased: "speed" },
  { name: "bashful", increased: null,              decreased: null },
  { name: "rash",    increased: "special-attack",  decreased: "special-defense" },
  { name: "calm",    increased: "special-defense", decreased: "attack" },
  { name: "gentle",  increased: "special-defense", decreased: "defense" },
  { name: "sassy",   increased: "special-defense", decreased: "speed" },
  { name: "careful", increased: "special-defense", decreased: "special-attack" },
  { name: "quirky",  increased: null,              decreased: null },
]

export const STAT_LABELS: Record<StatKey, string> = {
  "attack": "Attack",
  "defense": "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  "speed": "Speed",
}

/** Given a pokemon's base stats, return the nature that best fits their highest/lowest stats */
export function suggestNatures(stats: Record<StatKey, number>): Nature[] {
  const sorted = (Object.entries(stats) as [StatKey, number][]).sort((a, b) => b[1] - a[1])
  const highestStat = sorted[0]?.[0]
  const lowestStat = sorted[sorted.length - 1]?.[0]
  if (!highestStat || !lowestStat || highestStat === lowestStat) return []
  return NATURES.filter(
    (n) => n.increased === highestStat && n.decreased === lowestStat,
  )
}
