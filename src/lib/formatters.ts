import { STAT_NAMES } from "@/lib/constants";

export function formatPokemonId(id: number): string {
  return `#${String(id).padStart(4, "0")}`;
}

export function formatPokemonName(name: string): string {
  return name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatStatName(stat: string): string {
  return STAT_NAMES[stat] ?? stat.replace(/^\w/, (c) => c.toUpperCase());
}

export function formatHeight(decimeters: number): string {
  return `${(decimeters / 10).toFixed(1)} m`;
}

export function formatWeight(hectograms: number): string {
  return `${(hectograms / 10).toFixed(1)} kg`;
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  if (!match) {
    throw new Error(`Could not extract ID from URL: ${url}`);
  }
  return Number(match[1]);
}
