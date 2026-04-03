export const endpoints = {
  pokemonList: (limit: number, offset = 0) =>
    `/pokemon?limit=${limit}&offset=${offset}`,
  moveList: (limit: number, offset = 0) =>
    `/move?limit=${limit}&offset=${offset}`,
  itemList: (limit: number, offset = 0) =>
    `/item?limit=${limit}&offset=${offset}`,
  item: (idOrName: number | string) => `/item/${idOrName}`,
  pokemon: (idOrName: number | string) => `/pokemon/${idOrName}`,
  pokemonEncounters: (id: number | string) =>
    `/pokemon/${id}/encounters`,
  species: (idOrName: number | string) => `/pokemon-species/${idOrName}`,
  evolutionChain: (id: number) => `/evolution-chain/${id}`,
  type: (idOrName: number | string) => `/type/${idOrName}`,
  ability: (idOrName: number | string) => `/ability/${idOrName}`,
  generation: (id: number | string) => `/generation/${id}`,
  move: (idOrName: number | string) => `/move/${idOrName}`,
  pokedex: (idOrName: number | string) => `/pokedex/${idOrName}`,
} as const
