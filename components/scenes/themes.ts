import type { Theme } from "./types";

/**
 * Five illustrated plates.
 *
 * A theme is a palette plus a catalogue. The palette is four ramps — foliage,
 * wood, stone, accents — rather than the three flat prop tones this used to
 * carry; that change is most of why a plate no longer reads as one hue with a
 * haze over it. The catalogue says which shapes appear and what each is *for*
 * (`role`), which is what the composer arranges by.
 *
 * `cluster` tags group a species into patches: a bank of ferns, a bed of
 * blooms, a scatter of the same litter, each sharing one hue.
 */
export const THEMES: Theme[] = [
  {
    id: "forest",
    name: "Viridian Forest",
    intro:
      "Sunlight filters through the canopy of Viridian Forest, where shy Pokémon nestle in the ferns.",
    horizon: 0.26,
    density: 1,
    hueRange: 26,
    palette: {
      sky: ["#bfe3c8", "#8fcba3"],
      ground: ["#6aa86a", "#3d7d43"],
      distant: "#79b57f",
      atmosphere: "#cfe8d4",
      ink: "#1b3a20",
      path: "#c9b88a",
      foliage: ["#255f27", "#3f8233", "#61ae4e", "#8ed16a"],
      wood: ["#6b4a2a", "#c9ae86"],
      stone: ["#6f6c67", "#9d9a94"],
      accents: ["#e8503a", "#f7b32b", "#f2638f", "#a86ad6"],
      haze: "rgba(120, 190, 130, 0.06)",
    },
    catalog: [
      { prop: "hollow-stump", role: "landmark", ratio: 1.0 },
      { prop: "oak", role: "canopy", ratio: 1.05 },
      { prop: "pine", role: "canopy", ratio: 1.45 },
      { prop: "birch", role: "canopy", ratio: 1.3 },
      { prop: "bush", role: "shrub", ratio: 0.78 },
      { prop: "bramble", role: "shrub", ratio: 0.8 },
      { prop: "boulder", role: "shrub", ratio: 0.72 },
      { prop: "log", role: "shrub", ratio: 0.55 },
      { prop: "fern", role: "detail", ratio: 0.95, cluster: "greens" },
      { prop: "grass", role: "detail", ratio: 0.8, cluster: "greens" },
      { prop: "clover", role: "detail", ratio: 0.7, cluster: "greens" },
      { prop: "flower", role: "detail", ratio: 1.1, cluster: "blooms" },
      { prop: "mushroom", role: "detail", ratio: 0.95, cluster: "fungi" },
    ],
  },
  {
    id: "cave",
    name: "Mt. Moon Cave",
    intro:
      "Deep inside Mt. Moon, crystal light glitters off damp stone and something stirs in the dark.",
    horizon: 0.3,
    density: 0.9,
    // Narrow: the palette is keyed to one cold hue, and a wide shift here
    // reads as a mistake rather than as natural variety.
    hueRange: 16,
    palette: {
      sky: ["#2a2b45", "#1b1c30"],
      ground: ["#44466b", "#20213a"],
      distant: "#2a2b47",
      atmosphere: "#3a3c60",
      ink: "#11122a",
      path: "#4a4c74",
      foliage: ["#2b4a52", "#3a6b6b", "#4f9a8f", "#76c7b0"],
      wood: ["#3a2f3f", "#6a5a6e"],
      stone: ["#3c3e62", "#787cb4"],
      accents: ["#9f8fff", "#6fd6e8", "#ffd1f0", "#b6f5c8"],
      haze: "rgba(120, 130, 220, 0.06)",
    },
    catalog: [
      { prop: "cave-column", role: "landmark", ratio: 1.6 },
      { prop: "crystal-cluster", role: "canopy", ratio: 1.1 },
      { prop: "crystal-spire", role: "canopy", ratio: 1.4 },
      { prop: "boulder", role: "shrub", ratio: 0.72 },
      { prop: "rock-slab", role: "shrub", ratio: 0.5 },
      { prop: "cave-pool", role: "shrub", ratio: 0.34 },
      { prop: "glow-fungus", role: "detail", ratio: 0.8, cluster: "fungi" },
      { prop: "cave-moss", role: "detail", ratio: 0.7, cluster: "greens" },
      { prop: "rubble", role: "detail", ratio: 0.55, cluster: "litter" },
      { prop: "crystal-shard", role: "detail", ratio: 1.3, cluster: "crystals" },
    ],
  },
  {
    id: "beach",
    name: "Cerulean Beach",
    intro:
      "Warm surf laps the shore at Cerulean Beach, and the dune grass is hiding more than it lets on.",
    horizon: 0.34,
    density: 0.85,
    hueRange: 22,
    palette: {
      sky: ["#9fd8f2", "#cfeaf7"],
      ground: ["#edd9a0", "#d2b471"],
      distant: "#4f9ec4",
      atmosphere: "#cfe9f5",
      ink: "#3a2a12",
      path: "#f3e6bd",
      foliage: ["#2f6b3a", "#3f8c4a", "#6fba63", "#9ad67f"],
      wood: ["#8a6136", "#d8bb8d"],
      stone: ["#8d8577", "#c0b6a3"],
      accents: ["#ff8fab", "#ffd166", "#5ec5d6", "#f0845a"],
      haze: "rgba(255, 228, 160, 0.06)",
    },
    catalog: [
      { prop: "palm", role: "landmark", ratio: 1.35 },
      { prop: "palm", role: "canopy", ratio: 1.35 },
      { prop: "dune-bush", role: "canopy", ratio: 0.78 },
      { prop: "beach-rock", role: "shrub", ratio: 0.72 },
      { prop: "driftwood", role: "shrub", ratio: 0.5 },
      { prop: "umbrella", role: "shrub", ratio: 1.05 },
      { prop: "tidepool", role: "shrub", ratio: 0.36 },
      { prop: "dune-grass", role: "detail", ratio: 0.85, cluster: "greens" },
      { prop: "shells", role: "detail", ratio: 0.75, cluster: "shore" },
      { prop: "starfish", role: "detail", ratio: 0.8, cluster: "shore" },
      { prop: "coral", role: "detail", ratio: 1.0, cluster: "reef" },
      { prop: "beach-stone", role: "detail", ratio: 0.55, cluster: "litter" },
    ],
  },
  {
    id: "graveyard",
    name: "Lavender Night",
    intro:
      "Lanterns flicker over Lavender Night, where the quiet between the stones is never quite empty.",
    horizon: 0.28,
    density: 1.05,
    hueRange: 14,
    palette: {
      sky: ["#2b1c48", "#140d26"],
      ground: ["#3d2a5c", "#1a1230"],
      distant: "#4a3370",
      atmosphere: "#3b2a5c",
      ink: "#120c20",
      path: "#4f3c6e",
      foliage: ["#2a2444", "#3d3a5e", "#55627a", "#7d8aa0"],
      wood: ["#3c3340", "#7a6e74"],
      stone: ["#4a4066", "#9d94bd"],
      accents: ["#9b7fd4", "#6fa8d8", "#e0b878", "#c87fa8"],
      haze: "rgba(160, 120, 220, 0.07)",
    },
    catalog: [
      { prop: "mausoleum", role: "landmark", ratio: 0.95 },
      /*
       * A lamp post is a landmark, not canopy. At canopy size and canopy
       * counts the plate filled with lanterns twice the height of the
       * headstones, which read as floating lamps rather than as a graveyard.
       */
      { prop: "lantern", role: "landmark", ratio: 1.5 },
      { prop: "bare-tree", role: "canopy", ratio: 1.25 },
      { prop: "tomb", role: "shrub", ratio: 1.1 },
      { prop: "tomb-cross", role: "shrub", ratio: 1.3 },
      { prop: "crypt-slab", role: "shrub", ratio: 0.5 },
      { prop: "fence", role: "shrub", ratio: 0.6 },
      { prop: "mound", role: "shrub", ratio: 0.42 },
      { prop: "dead-grass", role: "detail", ratio: 0.8, cluster: "greens" },
      { prop: "night-bloom", role: "detail", ratio: 1.1, cluster: "blooms" },
      { prop: "candles", role: "detail", ratio: 0.85, cluster: "lights" },
    ],
  },
  {
    id: "volcano",
    name: "Volcano Path",
    intro:
      "Heat shimmers along Volcano Path, and embers drift past rocks that still glow from within.",
    horizon: 0.3,
    density: 0.85,
    hueRange: 12,
    palette: {
      sky: ["#5c2a18", "#2c1208"],
      ground: ["#6e3a1d", "#331708"],
      distant: "#8f4620",
      atmosphere: "#7a3a1c",
      ink: "#170806",
      path: "#8a4a22",
      foliage: ["#2a1a12", "#3e2a1c", "#5c3b22", "#7d5230"],
      wood: ["#241310", "#4a2c1c"],
      stone: ["#241512", "#4a3630"],
      accents: ["#ff7a1f", "#ffb03a", "#ffe08a", "#ff4d3a"],
      haze: "rgba(255, 120, 40, 0.07)",
    },
    catalog: [
      { prop: "basalt", role: "landmark", ratio: 1.0 },
      { prop: "vent", role: "landmark", ratio: 1.0 },
      { prop: "obsidian", role: "canopy", ratio: 1.5 },
      { prop: "scorched-tree", role: "canopy", ratio: 1.25 },
      { prop: "lava-rock", role: "shrub", ratio: 0.72 },
      { prop: "crust", role: "shrub", ratio: 0.5 },
      { prop: "lava-flow", role: "shrub", ratio: 0.34 },
      { prop: "embers", role: "detail", ratio: 0.7, cluster: "sparks" },
      { prop: "cinder-tuft", role: "detail", ratio: 0.8, cluster: "greens" },
      { prop: "ash-pebbles", role: "detail", ratio: 0.55, cluster: "litter" },
    ],
  },
];

export function themeById(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
