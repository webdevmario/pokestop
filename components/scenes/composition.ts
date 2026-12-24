import type { Pokemon } from "@/lib/pokemon";

import { mulberry32 } from "./layout";
import type { CatalogEntry, PlacedMon, PlacedProp, PropRole, Theme } from "./types";

/**
 * Scene composer.
 *
 * The plate used to scatter props uniformly over the ground, which is why it
 * read as confetti rather than as a place: no negative space for the eye to
 * travel through, no size hierarchy, nothing to anchor on. A look-and-find
 * page is built the other way round — a few big landmarks, patches of one
 * species together, a path and clearings carving negative space, then small
 * clutter filling what is left.
 *
 * This module produces that arrangement from a theme's catalogue. It knows
 * nothing about how any prop is drawn.
 */

export interface Composition {
  props: PlacedProp[];
  /** Centre of the path at a given depth. The backdrop paints it. */
  pathX: (depth: number) => number;
  pathHalfWidth: (depth: number) => number;
  clearings: { x: number; y: number; r: number }[];
}

/**
 * Gentle recession. The old ramp was squared and ran 0.45 to 1.15, which shrank
 * everything near the horizon into indistinguishable specks. Picture books tilt
 * the ground up and keep objects readable all the way back, so this is close to
 * linear and bottoms out much higher.
 */
function depthScale(depth: number): number {
  return 0.62 + 0.38 * depth;
}

/** Nominal width of a shrub at full depth; every prop size scales off this. */
const BASE_UNIT = 96;

export interface ComposeOptions {
  theme: Theme;
  width: number;
  height: number;
  seed: number;
  /** Difficulty multiplier on top of the theme's own density. */
  densityMultiplier?: number;
}

export function composeScene({
  theme,
  width,
  height,
  seed,
  densityMultiplier = 1,
}: ComposeOptions): Composition {
  const rng = mulberry32(seed);
  const { catalog, horizon } = theme;
  const density = theme.density * densityMultiplier;
  const hueRange = theme.hueRange;

  const horizonY = height * horizon;
  const groundH = height - horizonY;

  const yAt = (depth: number) => horizonY + groundH * depth;
  const depthAt = (y: number) => (y - horizonY) / groundH;

  const byRole = (role: PropRole) => catalog.filter((c) => c.role === role);
  const clusterTags = Array.from(new Set(catalog.map((c) => c.cluster).filter(Boolean) as string[]));

  /** Callers check that there is something to pick. */
  const pick = <T>(items: T[]) => items[Math.floor(rng() * items.length)] as T;

  /*
   * The path. A spline through three control points, from the bottom edge up to
   * the horizon. Nothing but ground detail is allowed inside its corridor,
   * which is where the plate gets its negative space.
   */
  const near = (0.2 + rng() * 0.6) * width;
  const middle = (0.15 + rng() * 0.7) * width;
  const far = (0.25 + rng() * 0.5) * width;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const pathX = (depth: number) => {
    const d = Math.max(0, Math.min(1, depth));
    if (d < 0.5) {
      const t = smooth(d / 0.5);
      return far + (middle - far) * t;
    }
    const t = smooth((d - 0.5) / 0.5);
    return middle + (near - middle) * t;
  };
  const pathHalfWidth = (depth: number) => width * (0.035 + 0.1 * Math.max(0, Math.min(1, depth)));

  const onPath = (x: number, depth: number, slack = 1) =>
    Math.abs(x - pathX(depth)) < pathHalfWidth(depth) * slack;

  /* Two or three glades, so the plate has rest beyond the path itself. */
  const clearings: { x: number; y: number; r: number }[] = [];
  const clearingCount = 2 + Math.floor(rng() * 2);
  for (let i = 0; i < clearingCount; i++) {
    const depth = 0.15 + rng() * 0.75;
    clearings.push({
      x: rng() * width,
      y: yAt(depth),
      r: width * (0.07 + rng() * 0.07),
    });
  }
  const inClearing = (x: number, y: number, slack = 1) =>
    clearings.some((c) => {
      const dx = x - c.x;
      // Glades read as ellipses on a ground plane tilted away from the viewer.
      const dy = (y - c.y) * 1.6;
      return dx * dx + dy * dy < (c.r * slack) ** 2;
    });

  /* Coarse occupancy, used only to keep the big shapes off each other. */
  const bigs: { x: number; y: number; r: number }[] = [];
  const clearOfBigs = (x: number, y: number, r: number) =>
    bigs.every((b) => {
      const dx = b.x - x;
      const dy = (b.y - y) * 1.3;
      return dx * dx + dy * dy > (b.r + r) ** 2;
    });

  const props: PlacedProp[] = [];
  let n = 0;

  const push = (
    entry: CatalogEntry,
    x: number,
    y: number,
    w: number,
    opts: { hue?: number; fore?: boolean } = {},
  ) => {
    const depth = depthAt(y);
    const hue = opts.hue ?? (rng() - 0.5) * hueRange;
    props.push({
      kind: "prop",
      id: `p${n++}`,
      prop: entry.prop,
      role: entry.role,
      layer: opts.fore ? "fore" : "mid",
      x,
      y,
      width: w,
      height: w * entry.ratio,
      flipX: rng() > 0.5,
      z: Math.round(y) + (opts.fore ? 100_000 : 0),
      seed: Math.floor(rng() * 1_000_000),
      tint: {
        hue: hue + (rng() - 0.5) * (hueRange * 0.4),
        /*
         * Far things lose contrast and colour. Doing it per prop rather than
         * with one haze layer over the plate means the recession survives
         * zooming in, and the near props keep their full colour.
         */
        saturate: 0.72 + 0.4 * depth,
        brightness: 1.1 - 0.16 * depth,
      },
      depth,
    });
  };

  const area = (width * groundH) / 1_000_000;

  /* 1. Landmarks: a handful, very large, each one an anchor for the eye. */
  const landmarks = byRole("landmark").length ? byRole("landmark") : byRole("canopy");
  if (landmarks.length) {
    const landmarkCount = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < landmarkCount; i++) {
      for (let tries = 0; tries < 60; tries++) {
        const depth = 0.2 + rng() * 0.75;
        const x = rng() * width;
        const y = yAt(depth);
        const w = BASE_UNIT * (1.9 + rng() * 1.1) * depthScale(depth);
        if (onPath(x, depth, 1.4) || inClearing(x, y)) continue;
        if (!clearOfBigs(x, y, w * 0.5)) continue;
        bigs.push({ x, y, r: w * 0.5 });
        push(pick(landmarks), x, y, w);
        break;
      }
    }
  }

  /* 2. Canopy: the tree line and the masses between the landmarks. */
  const canopy = byRole("canopy");
  if (canopy.length) {
    const canopyCount = Math.round(34 * area * density);
    for (let i = 0; i < canopyCount; i++) {
      for (let tries = 0; tries < 30; tries++) {
        // Biased toward the far half, so the back of the plate has a skyline.
        const depth = Math.pow(rng(), 1.5);
        const x = rng() * width;
        const y = yAt(depth);
        const w = BASE_UNIT * (1.5 + rng() * 1.1) * depthScale(depth);
        if (onPath(x, depth, 1.1) || inClearing(x, y)) continue;
        if (!clearOfBigs(x, y, w * 0.34)) continue;
        bigs.push({ x, y, r: w * 0.34 });
        push(pick(canopy), x, y, w);
        break;
      }
    }
  }

  /*
   * 3. Patches: one species at a time, so the plate reads as a place with
   *    flower beds and fern banks rather than an even sprinkle of everything.
   */
  const shrubs = byRole("shrub");
  if (clusterTags.length) {
    const patchCount = Math.round(22 * area * density);
    for (let i = 0; i < patchCount; i++) {
      const tag = pick(clusterTags);
      const members = catalog.filter((c) => c.cluster === tag);
      const depth = 0.08 + rng() * 0.92;
      const cx = rng() * width;
      const cy = yAt(depth);
      if (onPath(cx, depth, 0.7)) continue;

      // One hue for the whole patch: a bed of tulips is one colour, not six.
      const patchHue = (rng() - 0.5) * hueRange * 4;
      const spread = BASE_UNIT * (0.9 + rng() * 1.6) * depthScale(depth);
      const count = 5 + Math.floor(rng() * 9);

      for (let k = 0; k < count; k++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng());
        const x = cx + Math.cos(a) * spread * r * 1.5;
        const y = cy + Math.sin(a) * spread * r * 0.55;
        if (x < -40 || x > width + 40 || y < horizonY || y > height + 40) continue;
        const d = depthAt(y);
        const w = BASE_UNIT * (0.34 + rng() * 0.2) * depthScale(d) * (1 - 0.25 * r);
        push(pick(members), x, y, w, { hue: patchHue });
      }
    }
  }

  /*
   * 4. Shrubs: scattered cover between the patches. These do most of the
   *    hiding, so they are the one layer allowed near the path verge.
   */
  if (shrubs.length) {
    const shrubCount = Math.round(115 * area * density);
    for (let i = 0; i < shrubCount; i++) {
      const depth = 0.05 + rng() * 0.95;
      const x = rng() * width;
      const y = yAt(depth);
      if (onPath(x, depth, 0.85) || inClearing(x, y, 0.8)) continue;
      const w = BASE_UNIT * (0.5 + rng() * 0.85) * depthScale(depth);
      push(pick(shrubs), x, y, w);
    }
  }

  /*
   * 5. Ground detail: the small clutter, including on the path itself, which
   *    is what keeps the negative space from looking swept clean.
   */
  const details = byRole("detail");
  if (details.length) {
    const detailCount = Math.round(210 * area * density);
    for (let i = 0; i < detailCount; i++) {
      const depth = Math.sqrt(rng());
      const x = rng() * width;
      const y = yAt(depth);
      const w = BASE_UNIT * (0.28 + rng() * 0.24) * depthScale(depth);
      push(pick(details), x, y, w);
    }
  }

  /*
   * 6. Foreground frame: a few outsized props cropped by the bottom edge, so
   *    the plate has a near plane and the nearest Pokemon are genuinely
   *    part-hidden rather than merely small.
   */
  const framers = shrubs.length ? shrubs : details;
  if (framers.length) {
    const frameCount = 3 + Math.floor(rng() * 4);
    for (let i = 0; i < frameCount; i++) {
      const x = rng() * width;
      const y = height + groundH * (0.05 + rng() * 0.22);
      const w = BASE_UNIT * (2.0 + rng() * 1.6);
      push(pick(framers), x, y, w, { fore: true });
    }
  }

  props.sort((a, b) => a.z - b.z);

  return { props, pathX, pathHalfWidth, clearings };
}

export interface MonPlacementConfig {
  targets: Pokemon[];
  decoys: Pokemon[];
  composition: Composition;
  sceneW: number;
  sceneH: number;
  theme: Theme;
  seed: number;
  /** Nominal sprite box; depth scaling is applied on top. */
  baseSize: number;
}

/**
 * Places Pokemon across the plate, then tucks most of them against a prop so
 * they are overlapped by it.
 *
 * Even coverage on its own is findable-but-boring, and shrinking the sprites to
 * compensate just makes the game an eye test. The hiding has to come from the
 * props, so two sprites in three are snapped to just behind whatever cover is
 * nearest. Targets are drawn from the same point set as decoys, so they can
 * never be found by spotting an odd one out.
 */
export function placeMons({
  targets,
  decoys,
  composition,
  sceneW,
  sceneH,
  theme,
  seed,
  baseSize,
}: MonPlacementConfig): PlacedMon[] {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const horizonY = sceneH * theme.horizon;
  const groundH = sceneH - horizonY;

  const all = [
    ...targets.map((p) => ({ pokemon: p, isTarget: true })),
    ...decoys.map((p) => ({ pokemon: p, isTarget: false })),
  ];

  // Shuffle the roster so targets don't take a predictable slice of the grid.
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const [a, b] = [all[i], all[j]];
    if (a && b) [all[i], all[j]] = [b, a];
  }

  // Candidate hiding spots: anything a sprite could stand behind.
  const cover = composition.props.filter(
    (p) => p.layer === "mid" && (p.role === "shrub" || p.role === "canopy" || p.role === "landmark"),
  );

  const cols = Math.max(1, Math.ceil(Math.sqrt(all.length * (sceneW / groundH))));
  const rows = Math.max(1, Math.ceil(all.length / cols));

  return all.map((entry, i) => {
    // Jittered grid: even coverage without the clumps of pure random.
    const gx = ((i % cols) + 0.5 + (rng() - 0.5) * 0.8) / cols;
    const gy = (Math.floor(i / cols) + 0.5 + (rng() - 0.5) * 0.8) / rows;

    let x = gx * sceneW;
    let y = horizonY + gy * groundH;

    if (cover.length && rng() < 0.66) {
      let best: PlacedProp | undefined;
      let bestD = Infinity;
      for (const c of cover) {
        const dx = c.x - x;
        const dy = c.y - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      if (best && Math.sqrt(bestD) < sceneW * 0.12) {
        // Just behind its baseline, offset sideways under the mass.
        x = best.x + (rng() - 0.5) * best.width * 0.75;
        y = best.y - best.height * (0.05 + rng() * 0.3);
      }
    }

    x = Math.max(baseSize * 0.6, Math.min(sceneW - baseSize * 0.6, x));
    y = Math.max(horizonY + baseSize * 0.6, Math.min(sceneH - baseSize * 0.2, y));

    const size = baseSize * (0.72 + 0.4 * ((y - horizonY) / groundH));

    return {
      kind: "mon" as const,
      id: `mon-${entry.pokemon.id}-${i}`,
      pokemon: entry.pokemon,
      isTarget: entry.isTarget,
      x,
      y,
      width: size,
      height: size,
      flipX: rng() > 0.5,
      z: Math.round(y),
    };
  });
}
