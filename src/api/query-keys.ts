export const pokemonKeys = {
  all: ["pokemon"] as const,
  lists: () => [...pokemonKeys.all, "list"] as const,
  list: (limit: number, offset: number) =>
    [...pokemonKeys.lists(), { limit, offset }] as const,
  details: () => [...pokemonKeys.all, "detail"] as const,
  detail: (id: number | string) => [...pokemonKeys.details(), id] as const,
} as const

export const speciesKeys = {
  all: ["species"] as const,
  detail: (id: number | string) => [...speciesKeys.all, id] as const,
} as const

export const evolutionKeys = {
  all: ["evolution"] as const,
  detail: (id: number) => [...evolutionKeys.all, id] as const,
} as const

export const typeKeys = {
  all: ["type"] as const,
  list: () => [...typeKeys.all, "list"] as const,
  detail: (name: string) => [...typeKeys.all, name] as const,
} as const

export const abilityKeys = {
  all: ["ability"] as const,
  detail: (id: number | string) => [...abilityKeys.all, id] as const,
} as const

export const generationKeys = {
  all: ["generation"] as const,
  detail: (id: number | string) => [...generationKeys.all, id] as const,
} as const

export const moveKeys = {
  all: ["move"] as const,
  lists: () => [...moveKeys.all, "list"] as const,
  list: (limit: number, offset: number) => [...moveKeys.lists(), { limit, offset }] as const,
  detail: (idOrName: number | string) => [...moveKeys.all, idOrName] as const,
} as const

export const encounterKeys = {
  all: ["encounter"] as const,
  detail: (id: number | string) => [...encounterKeys.all, id] as const,
} as const

export const pokedexKeys = {
  all: ["pokedex"] as const,
  detail: (idOrName: number | string) => [...pokedexKeys.all, idOrName] as const,
} as const

export const itemKeys = {
  all: ["item"] as const,
  lists: () => [...itemKeys.all, "list"] as const,
  list: (limit: number, offset: number) => [...itemKeys.lists(), { limit, offset }] as const,
  detail: (idOrName: number | string) => [...itemKeys.all, idOrName] as const,
} as const
