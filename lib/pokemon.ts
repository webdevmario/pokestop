import { titleCase, type Entity, type FacetDef, type Pack } from "@webdevmario/pack-play";

/**
 * One Pokemon row as served by /api/pokemon, matching the shape written by
 * scripts/import-pokemon.mjs. Sprite URLs are not stored on the row; build them
 * with getSpriteUrl / getOfficialArtUrl below.
 *
 * This is the wire format and stays deliberately lean: the engine's `Entity`
 * fields are all derivable from `id`, so sending them would roughly double a
 * 500-row response for nothing. Call `toEntity` on the client instead.
 */
export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  order: number;
  types: string[];
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  generation: string;
  region: string;
  color: string;
  evolution_chain: { id: number; name: string; order: number }[];
}

/**
 * A Pokemon row as the engine sees it. Keeps every raw field, so the pokedex
 * modal, the detail card and hide & seek can go on reading `height`,
 * `evolution_chain` and the rest while the game modes see only `Entity`.
 */
export interface PokemonEntity extends Pokemon, Entity {
  id: number;
  /** Always set by `toEntity`, so the silhouette round needs no assertion. */
  artUrl: string;
}

/**
 * Rows PokeAPI has no `front_default` game sprite for. Rendering one gives an
 * invisible, unclickable box, so anything that places sprites on screen must
 * exclude these. Re-derive with a `pokemonsprites { sprites }` query if the
 * dataset is ever re-imported.
 *
 * Checked against PokeAPI on 2026-10-02: 11 of 1351 rows.
 */
export const IDS_WITHOUT_SPRITE: ReadonlySet<number> = new Set([
  10158, // pikachu-starter
  10159, // eevee-starter
  10264, // koraidon-limited-build
  10265, // koraidon-sprinting-build
  10266, // koraidon-swimming-build
  10267, // koraidon-gliding-build
  10268, // miraidon-low-power-mode
  10269, // miraidon-drive-mode
  10270, // miraidon-aquatic-mode
  10271, // miraidon-glide-mode
  10301, // zygarde-mega
]);

export function hasSprite(id: number): boolean {
  return !IDS_WITHOUT_SPRITE.has(id);
}

/**
 * Rows with no official artwork. A different set from IDS_WITHOUT_SPRITE, so
 * anything showing the large art (the silhouette round, the Pokedex modal)
 * needs this one.
 *
 * Checked against PokeAPI on 2026-10-02: 12 of 1351 rows.
 */
export const IDS_WITHOUT_OFFICIAL_ART: ReadonlySet<number> = new Set([
  10143, // mimikyu-busted
  10145, // mimikyu-totem-busted
  10264, // koraidon-limited-build
  10265, // koraidon-sprinting-build
  10266, // koraidon-swimming-build
  10267, // koraidon-gliding-build
  10268, // miraidon-low-power-mode
  10269, // miraidon-drive-mode
  10270, // miraidon-aquatic-mode
  10271, // miraidon-glide-mode
  10322, // tatsugiri-curly-mega
  10323, // tatsugiri-droopy-mega
]);

export function hasOfficialArt(id: number): boolean {
  return !IDS_WITHOUT_OFFICIAL_ART.has(id);
}

const SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export function getSpriteUrl(id: number): string {
  return `${SPRITE_BASE}/${id}.png`;
}

export function getOfficialArtUrl(id: number): string {
  return `${SPRITE_BASE}/other/official-artwork/${id}.png`;
}

/** The normal type's, for a type we have no colors for. */
export const FALLBACK_COLORS = { bg: "#A8A77A", text: "#fff" };

export const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  normal: FALLBACK_COLORS,
  fire: { bg: "#EE8130", text: "#fff" },
  water: { bg: "#6390F0", text: "#fff" },
  electric: { bg: "#F7D02C", text: "#333" },
  grass: { bg: "#7AC74C", text: "#fff" },
  ice: { bg: "#96D9D6", text: "#333" },
  fighting: { bg: "#C22E28", text: "#fff" },
  poison: { bg: "#A33EA1", text: "#fff" },
  ground: { bg: "#E2BF65", text: "#333" },
  flying: { bg: "#A98FF3", text: "#fff" },
  psychic: { bg: "#F95587", text: "#fff" },
  bug: { bg: "#A6B91A", text: "#fff" },
  rock: { bg: "#B6A136", text: "#fff" },
  ghost: { bg: "#735797", text: "#fff" },
  dragon: { bg: "#6F35FC", text: "#fff" },
  dark: { bg: "#705746", text: "#fff" },
  steel: { bg: "#B7B7CE", text: "#333" },
  fairy: { bg: "#D685AD", text: "#fff" },
};

export const GENERATIONS = [
  { value: "generation-i", label: "Gen I — Kanto" },
  { value: "generation-ii", label: "Gen II — Johto" },
  { value: "generation-iii", label: "Gen III — Hoenn" },
  { value: "generation-iv", label: "Gen IV — Sinnoh" },
  { value: "generation-v", label: "Gen V — Unova" },
  { value: "generation-vi", label: "Gen VI — Kalos" },
  { value: "generation-vii", label: "Gen VII — Alola" },
  { value: "generation-viii", label: "Gen VIII — Galar" },
  { value: "generation-ix", label: "Gen IX — Paldea" },
];

export const ALL_TYPES = Object.keys(TYPE_COLORS);

export function formatPokemonId(id: number): string {
  return `#${id.toString().padStart(4, "0")}`;
}

/**
 * The facets the engine drives filters, silhouette distractors and quiz
 * questions from.
 *
 * The weights reproduce the hand-rolled `similarityScore` the silhouette round
 * used before the engine existed: a shared primary type is worth 4, any other
 * shared type 2, the same generation 1, the same colour 2. Shape data isn't in
 * the dataset, so these are the attributes that most affect how alike two
 * Pokemon look at a glance.
 *
 * `region` carries no weight: it is a function of `generation`, so scoring both
 * would double-count the same fact.
 */
export const POKEMON_FACETS: FacetDef[] = [
  {
    key: "type",
    label: "Type",
    kind: "multi",
    primaryWeight: 4,
    weight: 2,
    values: ALL_TYPES.map((value) => ({ value, label: titleCase(value) })),
    quiz: { prompt: "Which of these is a {value} type?" },
  },
  {
    key: "generation",
    label: "Generation",
    kind: "single",
    weight: 1,
    // Declared rather than derived: a derived label would read "Gen i".
    values: GENERATIONS,
  },
  { key: "region", label: "Region", kind: "single" },
  {
    key: "color",
    label: "Color",
    kind: "single",
    weight: 2,
    quiz: { prompt: "Which of these is mostly {value}?" },
  },
];

/** Adds the engine's fields to a raw row. Pure, so it is safe to map on render. */
export function toEntity(row: Pokemon): PokemonEntity {
  return {
    ...row,
    imageUrl: getSpriteUrl(row.id),
    artUrl: getOfficialArtUrl(row.id),
    facets: {
      type: row.types,
      generation: row.generation,
      region: row.region,
      color: row.color,
    },
  };
}

export function toEntities(rows: readonly Pokemon[]): PokemonEntity[] {
  return rows.map(toEntity);
}

/**
 * Wraps rows in a pack. Call it with the whole dataset on the server, or with
 * a fetched page client-side — the modes only ever look at `facets` and the
 * `hasImage`/`hasArt` predicates, never at how many rows there are.
 */
export function createPokemonPack(rows: readonly Pokemon[]): Pack<PokemonEntity> {
  return {
    id: "pokemon",
    label: "Pokémon",
    entities: toEntities(rows),
    facets: POKEMON_FACETS,
    formatId: (entity) => formatPokemonId(entity.id),
    hasImage: (entity) => hasSprite(entity.id),
    hasArt: (entity) => hasOfficialArt(entity.id),
  };
}

/**
 * A pack with no rows, for the client: the game pages hold their own fetched
 * pool and pass it to the modes, so all they need from the pack is the facet
 * definitions and the asset predicates.
 */
export const POKEMON_PACK: Pack<PokemonEntity> = createPokemonPack([]);
