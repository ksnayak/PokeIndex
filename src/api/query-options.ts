import { queryOptions } from "@tanstack/react-query"

import { AbilitySchema } from "@/schemas/ability"
import { NamedAPIResourceListSchema } from "@/schemas/common"
import { EncounterListSchema } from "@/schemas/encounter"
import { EvolutionChainSchema } from "@/schemas/evolution"
import { GenerationSchema } from "@/schemas/generation"
import { ItemSchema } from "@/schemas/item"
import { MoveSchema } from "@/schemas/move"
import { PokemonListResponseSchema, PokemonSchema } from "@/schemas/pokemon"
import { PokemonSpeciesSchema } from "@/schemas/species"
import { TypeDetailSchema, TypeWithPokemonSchema } from "@/schemas/type"

import { fetchFromApi } from "./client"
import { endpoints } from "./endpoints"
import {
  abilityKeys,
  encounterKeys,
  evolutionKeys,
  generationKeys,
  itemKeys,
  moveKeys,
  pokemonKeys,
  speciesKeys,
  typeKeys,
} from "./query-keys"

export const pokemonListQueryOptions = (limit: number, offset = 0) =>
  queryOptions({
    queryKey: pokemonKeys.list(limit, offset),
    queryFn: () =>
      fetchFromApi(endpoints.pokemonList(limit, offset), PokemonListResponseSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const pokemonDetailQueryOptions = (id: number | string) =>
  queryOptions({
    queryKey: pokemonKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.pokemon(id), PokemonSchema),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  })

export const speciesQueryOptions = (id: number | string) =>
  queryOptions({
    queryKey: speciesKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.species(id), PokemonSpeciesSchema),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  })

export const evolutionChainQueryOptions = (id: number) =>
  queryOptions({
    queryKey: evolutionKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.evolutionChain(id), EvolutionChainSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const typeDetailQueryOptions = (name: string) =>
  queryOptions({
    queryKey: typeKeys.detail(name),
    queryFn: () => fetchFromApi(endpoints.type(name), TypeDetailSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const typeWithPokemonQueryOptions = (name: string) =>
  queryOptions({
    queryKey: [...typeKeys.detail(name), "pokemon"] as const,
    queryFn: () => fetchFromApi(endpoints.type(name), TypeWithPokemonSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const abilityQueryOptions = (id: number | string) =>
  queryOptions({
    queryKey: abilityKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.ability(id), AbilitySchema),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  })

export const generationQueryOptions = (id: number | string) =>
  queryOptions({
    queryKey: generationKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.generation(id), GenerationSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const moveListQueryOptions = (limit = 1000, offset = 0) =>
  queryOptions({
    queryKey: moveKeys.list(limit, offset),
    queryFn: () => fetchFromApi(endpoints.moveList(limit, offset), NamedAPIResourceListSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const moveQueryOptions = (idOrName: number | string) =>
  queryOptions({
    queryKey: moveKeys.detail(idOrName),
    queryFn: () => fetchFromApi(endpoints.move(idOrName), MoveSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const encounterQueryOptions = (id: number | string) =>
  queryOptions({
    queryKey: encounterKeys.detail(id),
    queryFn: () => fetchFromApi(endpoints.pokemonEncounters(id), EncounterListSchema),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  })

export const itemListQueryOptions = (limit = 3000, offset = 0) =>
  queryOptions({
    queryKey: itemKeys.list(limit, offset),
    queryFn: () => fetchFromApi(endpoints.itemList(limit, offset), NamedAPIResourceListSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })

export const itemQueryOptions = (idOrName: number | string) =>
  queryOptions({
    queryKey: itemKeys.detail(idOrName),
    queryFn: () => fetchFromApi(endpoints.item(idOrName), ItemSchema),
    staleTime: Infinity,
    gcTime: Infinity,
  })
