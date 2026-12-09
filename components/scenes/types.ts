import type { Pokemon } from "@/lib/pokemon";

/**
 * A placed scene item. `width`/`height` are the final painted size in plate
 * units — depth scaling is baked in by the composer, so nothing downstream
 * multiplies by a scale factor.
 *
 * `y` is always the item's baseline (its feet), which is what the single
 * paint-order sort runs on.
 */
export interface Placed {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  flipX: boolean;
  /** Paint order. Derived from the baseline (`y`) so feet sort correctly. */
  z: number;
}

/** Per-instance colour shift, so a hundred ferns aren't one flat green. */
export interface Tint {
  /** Degrees of hue rotation. */
  hue: number;
  saturate: number;
  brightness: number;
}

export interface PlacedProp extends Placed {
  kind: "prop";
  prop: string;
  role: PropRole;
  /** Foreground props paint over everything and never take clicks. */
  layer: "mid" | "fore";
  /** Seeds the prop's own generated geometry, so no two are identical. */
  seed: number;
  tint: Tint;
  /** 0 at the horizon, 1 at the bottom edge. */
  depth: number;
}

export interface PlacedMon extends Placed {
  kind: "mon";
  pokemon: Pokemon;
  isTarget: boolean;
}

export type SceneItem = PlacedProp | PlacedMon;

/**
 * What a prop is for, which is what the composer arranges by. A look-and-find
 * plate is built from a few big anchors down to ground clutter, not from one
 * undifferentiated pool.
 */
export type PropRole = "landmark" | "canopy" | "shrub" | "detail";

export interface CatalogEntry {
  /** Key into the prop registry. */
  prop: string;
  role: PropRole;
  /** height / width, so a prop keeps its shape at any size. */
  ratio: number;
  /**
   * Props sharing a cluster tag are drawn together into one patch with one
   * shared hue, which is what makes a bank of ferns or a bed of flowers.
   */
  cluster?: string;
}

export interface ThemePalette {
  /** Sky / upper gradient stops, far to near. */
  sky: [string, string];
  /** Ground gradient stops, horizon to foreground. */
  ground: [string, string];
  /** Distant silhouette band just above the horizon. */
  distant: string;
  /** Colour the horizon haze fades to, for atmospheric perspective. */
  atmosphere: string;
  /** Outline colour shared by every prop, which is what unifies the art. */
  ink: string;
  /** The trail surface carved through the plate. */
  path: string;
  /** Foliage / canopy mass ramp, dark to light. */
  foliage: [string, string, string, string];
  /** Woody ramp (trunks, bark, driftwood), dark to light. */
  wood: [string, string];
  /** Stone ramp, dark to light. */
  stone: [string, string];
  /** Bright accents: blooms, berries, crystals, embers. */
  accents: [string, string, string, string];
  /** Tint laid over the whole plate to bind the palette together. */
  haze: string;
}

export interface Theme {
  id: string;
  name: string;
  /** One line of scene-setting copy, shown in the target banner. */
  intro: string;
  /** Fraction of scene height where the ground starts. */
  horizon: number;
  palette: ThemePalette;
  catalog: CatalogEntry[];
  /** Multiplier on every generated prop count. */
  density: number;
  /**
   * Degrees of per-instance hue rotation. Forest tolerates a wide spread;
   * a theme keyed to one colour (lava, crystal) needs a narrow one or the
   * variation reads as a mistake rather than as natural variety.
   */
  hueRange: number;
}
