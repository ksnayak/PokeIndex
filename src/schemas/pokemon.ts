import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const PokemonListItemSchema = z.object({
  name: z.string(),
  url: z.string(),
})

export type PokemonListItem = z.infer<typeof PokemonListItemSchema>

export const PokemonStatSchema = z.object({
  base_stat: z.number(),
  stat: NamedAPIResourceSchema,
})

export type PokemonStat = z.infer<typeof PokemonStatSchema>

export const PokemonTypeSchema = z.object({
  slot: z.number(),
  type: NamedAPIResourceSchema,
})

export type PokemonType = z.infer<typeof PokemonTypeSchema>

export const PokemonAbilitySchema = z.object({
  ability: NamedAPIResourceSchema,
  is_hidden: z.boolean(),
  slot: z.number(),
})

export type PokemonAbility = z.infer<typeof PokemonAbilitySchema>

export const PokemonMoveSchema = z.object({
  move: NamedAPIResourceSchema,
})

export type PokemonMove = z.infer<typeof PokemonMoveSchema>

export const PokemonSpritesSchema = z.object({
  front_default: z.string().nullable(),
  front_shiny: z.string().nullable(),
  back_default: z.string().nullable(),
  back_shiny: z.string().nullable(),
  other: z.object({
    "official-artwork": z.object({
      front_default: z.string().nullable(),
      front_shiny: z.string().nullable(),
    }),
  }),
})

export type PokemonSprites = z.infer<typeof PokemonSpritesSchema>

export const PokemonCriesSchema = z.object({
  latest: z.string().nullable(),
  legacy: z.string().nullable(),
})

export type PokemonCries = z.infer<typeof PokemonCriesSchema>

export const PokemonSchema = z.object({
  id: z.number(),
  name: z.string(),
  height: z.number(),
  weight: z.number(),
  base_experience: z.number().nullable(),
  cries: PokemonCriesSchema,
  sprites: PokemonSpritesSchema,
  types: z.array(PokemonTypeSchema),
  stats: z.array(PokemonStatSchema),
  abilities: z.array(PokemonAbilitySchema),
  moves: z.array(PokemonMoveSchema),
})

export type Pokemon = z.infer<typeof PokemonSchema>

export const PokemonListResponseSchema = z.object({
  count: z.number(),
  results: z.array(PokemonListItemSchema),
})

export type PokemonListResponse = z.infer<typeof PokemonListResponseSchema>
