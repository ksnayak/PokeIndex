import {
  getTypeMultiplier,
  getDefensiveMultipliers,
  getWeaknesses,
  getResistances,
  getImmunities,
} from "@/lib/type-chart";

describe("getTypeMultiplier", () => {
  it("returns 2 for super effective (fire vs grass)", () => {
    expect(getTypeMultiplier("fire", "grass")).toBe(2);
  });

  it("returns 0.5 for not very effective (fire vs water)", () => {
    expect(getTypeMultiplier("fire", "water")).toBe(0.5);
  });

  it("returns 0 for immune (normal vs ghost)", () => {
    expect(getTypeMultiplier("normal", "ghost")).toBe(0);
  });

  it("returns 1 for neutral matchup", () => {
    expect(getTypeMultiplier("fire", "normal")).toBe(1);
  });

  it("returns 0 for ground vs flying", () => {
    expect(getTypeMultiplier("ground", "flying")).toBe(0);
  });

  it("returns 0 for electric vs ground", () => {
    expect(getTypeMultiplier("electric", "ground")).toBe(0);
  });
});

describe("getDefensiveMultipliers", () => {
  it("calculates single type multipliers for fire", () => {
    const multipliers = getDefensiveMultipliers(["fire"]);
    expect(multipliers.water).toBe(2);
    expect(multipliers.grass).toBe(0.5);
    expect(multipliers.fire).toBe(0.5);
    expect(multipliers.ground).toBe(2);
    expect(multipliers.rock).toBe(2);
    expect(multipliers.normal).toBe(1);
  });

  it("calculates dual type multipliers for water/ground", () => {
    const multipliers = getDefensiveMultipliers(["water", "ground"]);
    expect(multipliers.grass).toBe(4);
    expect(multipliers.electric).toBe(0);
    expect(multipliers.fire).toBe(0.5);
    expect(multipliers.rock).toBe(0.5);
  });
});

describe("getWeaknesses", () => {
  it("returns weaknesses for fire/flying (Charizard)", () => {
    const weaknesses = getWeaknesses(["fire", "flying"]);
    expect(weaknesses).toContain("rock");
    expect(weaknesses).toContain("water");
    expect(weaknesses).toContain("electric");
  });

  it("rock is 4x weak for fire/flying", () => {
    const multipliers = getDefensiveMultipliers(["fire", "flying"]);
    expect(multipliers.rock).toBe(4);
  });

  it("does not include resisted types as weaknesses", () => {
    const weaknesses = getWeaknesses(["fire", "flying"]);
    expect(weaknesses).not.toContain("grass");
    expect(weaknesses).not.toContain("bug");
  });
});

describe("getResistances", () => {
  it("returns resistances for steel type", () => {
    const resistances = getResistances(["steel"]);
    expect(resistances).toContain("normal");
    expect(resistances).toContain("grass");
    expect(resistances).toContain("ice");
    expect(resistances).toContain("flying");
    expect(resistances).toContain("psychic");
    expect(resistances).toContain("bug");
    expect(resistances).toContain("rock");
    expect(resistances).toContain("dragon");
    expect(resistances).toContain("steel");
    expect(resistances).toContain("fairy");
  });

  it("does not include immunities in resistances", () => {
    const resistances = getResistances(["normal"]);
    expect(resistances).not.toContain("ghost");
  });

  it("returns resistances for fire/flying", () => {
    const resistances = getResistances(["fire", "flying"]);
    expect(resistances).toContain("fire");
    expect(resistances).toContain("fighting");
    expect(resistances).toContain("steel");
    expect(resistances).toContain("fairy");
    expect(resistances).toContain("bug");
    expect(resistances).toContain("grass");
  });
});

describe("getImmunities", () => {
  it("normal is immune to ghost", () => {
    const immunities = getImmunities(["normal"]);
    expect(immunities).toContain("ghost");
  });

  it("ground is immune to electric", () => {
    const immunities = getImmunities(["ground"]);
    expect(immunities).toContain("electric");
  });

  it("ghost is immune to normal and fighting", () => {
    const immunities = getImmunities(["ghost"]);
    expect(immunities).toContain("normal");
    expect(immunities).toContain("fighting");
  });

  it("flying is immune to ground", () => {
    const immunities = getImmunities(["flying"]);
    expect(immunities).toContain("ground");
  });

  it("returns empty for types with no immunities", () => {
    const immunities = getImmunities(["fire"]);
    expect(immunities).toHaveLength(0);
  });
});
