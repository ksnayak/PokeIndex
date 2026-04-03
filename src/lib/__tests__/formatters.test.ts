import {
  formatPokemonId,
  formatPokemonName,
  formatStatName,
  formatHeight,
  formatWeight,
  extractIdFromUrl,
} from "@/lib/formatters";

describe("formatPokemonId", () => {
  it("pads single digit ids", () => {
    expect(formatPokemonId(1)).toBe("#0001");
  });

  it("pads double digit ids", () => {
    expect(formatPokemonId(25)).toBe("#0025");
  });

  it("does not pad four digit ids", () => {
    expect(formatPokemonId(1000)).toBe("#1000");
  });

  it("handles ids longer than four digits", () => {
    expect(formatPokemonId(10000)).toBe("#10000");
  });
});

describe("formatPokemonName", () => {
  it("capitalizes the first letter", () => {
    expect(formatPokemonName("bulbasaur")).toBe("Bulbasaur");
  });

  it("replaces hyphens with spaces", () => {
    expect(formatPokemonName("mr-mime")).toBe("Mr mime");
  });

  it("replaces multiple hyphens", () => {
    expect(formatPokemonName("tapu-koko-totem")).toBe("Tapu koko totem");
  });
});

describe("formatStatName", () => {
  it("returns mapped name for known stats", () => {
    expect(formatStatName("hp")).toBe("HP");
    expect(formatStatName("special-attack")).toBe("Sp. Atk");
    expect(formatStatName("special-defense")).toBe("Sp. Def");
    expect(formatStatName("speed")).toBe("Speed");
  });

  it("capitalizes first letter for unknown stats", () => {
    expect(formatStatName("evasion")).toBe("Evasion");
  });
});

describe("formatHeight", () => {
  it("converts decimeters to meters", () => {
    expect(formatHeight(7)).toBe("0.7 m");
  });

  it("formats with one decimal place", () => {
    expect(formatHeight(17)).toBe("1.7 m");
  });

  it("handles zero", () => {
    expect(formatHeight(0)).toBe("0.0 m");
  });
});

describe("formatWeight", () => {
  it("converts hectograms to kilograms", () => {
    expect(formatWeight(69)).toBe("6.9 kg");
  });

  it("formats with one decimal place", () => {
    expect(formatWeight(1000)).toBe("100.0 kg");
  });

  it("handles zero", () => {
    expect(formatWeight(0)).toBe("0.0 kg");
  });
});

describe("extractIdFromUrl", () => {
  it("extracts id from pokemon url", () => {
    expect(extractIdFromUrl("https://pokeapi.co/api/v2/pokemon/25/")).toBe(25);
  });

  it("extracts id from url without trailing slash", () => {
    expect(extractIdFromUrl("https://pokeapi.co/api/v2/pokemon/1")).toBe(1);
  });

  it("extracts id from species url", () => {
    expect(
      extractIdFromUrl("https://pokeapi.co/api/v2/pokemon-species/150/"),
    ).toBe(150);
  });

  it("throws on invalid url", () => {
    expect(() => extractIdFromUrl("invalid")).toThrow(
      "Could not extract ID from URL: invalid",
    );
  });

  it("throws on url without numeric id", () => {
    expect(() => extractIdFromUrl("https://pokeapi.co/api/v2/pokemon/")).toThrow(
      "Could not extract ID from URL",
    );
  });
});
