import type { ThemePalette, Tint } from "../types";

import * as beach from "./beach";
import * as cave from "./cave";
import * as generic from "./generic";
import * as graveyard from "./graveyard";
import type { PropComponent } from "./shared";
import * as volcano from "./volcano";

/**
 * Every prop, keyed by the name a theme's catalogue refers to.
 *
 * Most names resolve to a shape from `generic.tsx`, which takes all its colour
 * from the theme palette: a `spire` is a stalagmite underground, an obsidian
 * shard on the volcano and a crystal wherever the accents are bright. Only the
 * shapes that would be nonsense elsewhere — a palm, a mausoleum, a lava flow —
 * live in a theme's own file.
 *
 * Aliases are deliberate. `driftwood` and `log` are the same geometry under
 * different ramps, and redrawing one of them would mean two things to maintain
 * and two chances to drift.
 */
export const PROP_COMPONENTS: Record<string, PropComponent> = {
  // Forest
  "hollow-stump": generic.HollowStump,
  oak: generic.LeafTree,
  pine: generic.Conifer,
  birch: generic.PaleTree,
  bush: generic.Shrub,
  bramble: generic.BerryShrub,
  boulder: generic.Boulder,
  log: generic.Log,
  fern: generic.Fern,
  grass: generic.GrassTuft,
  clover: generic.Clover,
  flower: generic.Flower,
  mushroom: generic.Fungus,

  // Cave
  "cave-column": cave.CaveColumn,
  "crystal-cluster": cave.CrystalCluster,
  "cave-pool": cave.CavePool,
  "glow-fungus": cave.GlowFungus,
  "crystal-spire": generic.CrystalSpire,
  "crystal-shard": generic.CrystalSpire,
  "rock-slab": generic.Slab,
  rubble: generic.Pebbles,
  "cave-moss": generic.Clover,

  // Beach
  palm: beach.Palm,
  umbrella: beach.Umbrella,
  shells: beach.Shells,
  starfish: beach.Starfish,
  coral: beach.Coral,
  tidepool: beach.Tidepool,
  "beach-rock": generic.Boulder,
  driftwood: generic.Log,
  "dune-bush": generic.Shrub,
  "dune-grass": generic.GrassTuft,
  "beach-stone": generic.Pebbles,

  // Graveyard
  mausoleum: graveyard.Mausoleum,
  tomb: graveyard.Tomb,
  "tomb-cross": graveyard.TombCross,
  lantern: graveyard.Lantern,
  fence: graveyard.IronFence,
  candles: graveyard.Candles,
  "bare-tree": generic.BareTree,
  mound: generic.Mound,
  "crypt-slab": generic.Slab,
  "dead-grass": generic.GrassTuft,
  "night-bloom": generic.Flower,

  // Volcano
  basalt: volcano.BasaltColumns,
  vent: volcano.SmokeVent,
  "lava-flow": volcano.LavaFlow,
  embers: volcano.EmberCluster,
  "cinder-tuft": volcano.CinderTuft,
  obsidian: generic.DarkSpire,
  "scorched-tree": generic.BareTree,
  "lava-rock": generic.Boulder,
  crust: generic.Slab,
  "ash-pebbles": generic.Pebbles,
};

interface RenderProps {
  prop: string;
  palette: ThemePalette;
  seed: number;
  tint: Tint;
  /** Foreground props hide Pokemon but must never intercept their clicks. */
  interactive: boolean;
}

export function SceneProp({ prop, palette, seed, tint, interactive }: RenderProps) {
  const Component = PROP_COMPONENTS[prop] ?? generic.Shrub;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      /*
       * Hit-testing lives here, not on the wrapper div. An HTML div captures
       * clicks across its whole box including transparent corners, which would
       * make a tree's bounding box an invisible wall over the Pokemon beside
       * it. `visiblePainted` limits the SVG to its actual painted geometry, so
       * only the pixels you can see block a click.
       */
      style={{
        overflow: "visible",
        pointerEvents: interactive ? "visiblePainted" : "none",
        /*
         * The per-instance colour shift. Rounded, so a plate of 400 props
         * produces a few dozen distinct filter strings rather than 400.
         */
        filter: `hue-rotate(${tint.hue.toFixed(0)}deg) saturate(${tint.saturate.toFixed(2)}) brightness(${tint.brightness.toFixed(2)})`,
      }}
    >
      <Component p={palette} seed={seed} />
    </svg>
  );
}
