import {
  PokemonSchema,
  PokemonListResponseSchema,
} from "@/schemas/pokemon";

const validPokemonData = {
  id: 25,
  name: "pikachu",
  height: 4,
  weight: 60,
  base_experience: 112,
  cries: {
    latest: "https://example.com/cries/25.ogg",
    legacy: null,
  },
  sprites: {
    front_default: "https://example.com/front.png",
    front_shiny: "https://example.com/front_shiny.png",
    back_default: "https://example.com/back.png",
    back_shiny: null,
    other: {
      "official-artwork": {
        front_default: "https://example.com/official.png",
        front_shiny: null,
      },
    },
  },
  types: [
    { slot: 1, type: { name: "electric", url: "https://pokeapi.co/api/v2/type/13/" } },
  ],
  stats: [
    { base_stat: 35, stat: { name: "hp", url: "https://pokeapi.co/api/v2/stat/1/" } },
    { base_stat: 55, stat: { name: "attack", url: "https://pokeapi.co/api/v2/stat/2/" } },
  ],
  abilities: [
    {
      ability: { name: "static", url: "https://pokeapi.co/api/v2/ability/9/" },
      is_hidden: false,
      slot: 1,
    },
  ],
  moves: [
    { move: { name: "thunder-shock", url: "https://pokeapi.co/api/v2/move/84/" } },
  ],
};

describe("PokemonSchema", () => {
  it("parses valid pokemon data", () => {
    const result = PokemonSchema.parse(validPokemonData);
    expect(result.id).toBe(25);
    expect(result.name).toBe("pikachu");
    expect(result.types).toHaveLength(1);
    expect(result.stats).toHaveLength(2);
  });

  it("accepts null base_experience", () => {
    const data = { ...validPokemonData, base_experience: null };
    const result = PokemonSchema.parse(data);
    expect(result.base_experience).toBeNull();
  });

  it("throws on missing required field (name)", () => {
    const { name: _, ...missingName } = validPokemonData;
    expect(() => PokemonSchema.parse(missingName)).toThrow();
  });

  it("throws on missing required field (id)", () => {
    const { id: _, ...missingId } = validPokemonData;
    expect(() => PokemonSchema.parse(missingId)).toThrow();
  });

  it("throws on invalid type for height", () => {
    const data = { ...validPokemonData, height: "four" };
    expect(() => PokemonSchema.parse(data)).toThrow();
  });

  it("throws on missing sprites", () => {
    const { sprites: _, ...missingSprites } = validPokemonData;
    expect(() => PokemonSchema.parse(missingSprites)).toThrow();
  });
});

describe("PokemonListResponseSchema", () => {
  it("parses valid list response", () => {
    const data = {
      count: 1025,
      results: [
        { name: "bulbasaur", url: "https://pokeapi.co/api/v2/pokemon/1/" },
        { name: "ivysaur", url: "https://pokeapi.co/api/v2/pokemon/2/" },
      ],
    };
    const result = PokemonListResponseSchema.parse(data);
    expect(result.count).toBe(1025);
    expect(result.results).toHaveLength(2);
  });

  it("parses empty results", () => {
    const data = { count: 0, results: [] };
    const result = PokemonListResponseSchema.parse(data);
    expect(result.results).toHaveLength(0);
  });

  it("throws on missing count", () => {
    const data = { results: [] };
    expect(() => PokemonListResponseSchema.parse(data)).toThrow();
  });

  it("throws on invalid result item", () => {
    const data = { count: 1, results: [{ name: 123 }] };
    expect(() => PokemonListResponseSchema.parse(data)).toThrow();
  });
});
