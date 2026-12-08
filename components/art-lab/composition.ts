/**
 * Scene composer.
 *
 * The existing plate scatters props uniformly over the ground, which is why it
 * reads as confetti rather than a place: there is no negative space for the eye
 * to travel through, no size hierarchy, and nothing to anchor on. A look-and-
 * find page is built the other way round — a few big landmarks, patches of one
 * species together, a path or clearing carving negative space, then small
 * clutter filling what's left.
 *
 * This module produces that arrangement from a catalogue of prop names. It
 * knows nothing about how a prop is drawn, so the same composition can be
 * rendered with vendored SVG files or with procedural components.
 */

export type PropRole = "landmark" | "canopy" | "shrub" | "detail";

export interface CatalogEntry {
  name: string;
  role: PropRole;
  /** height / width, so a prop keeps its shape at any size. */
  ratio: number;
  /** Props sharing a cluster tag are drawn together into one patch. */
  cluster?: string;
  weight?: number;
}

export interface ComposedProp {
  id: string;
  name: string;
  role: PropRole;
  /** Centre x and baseline (feet) y, in plate units. */
  x: number;
  y: number;
  w: number;
  h: number;
  flipX: boolean;
  z: number;
  /** Per-instance colour shift, so a hundred ferns aren't one flat green. */
  hue: number;
  saturate: number;
  brightness: number;
  /** 0 at the horizon, 1 at the bottom edge. */
  depth: number;
}

export interface ComposeOptions {
  width: number;
  height: number;
  /** Fraction of height where the ground starts. */
  horizon: number;
  seed: number;
  catalog: CatalogEntry[];
  /** Nominal width of a shrub at full depth; everything scales off this. */
  baseUnit?: number;
  /** Multiplier on every generated count. */
  density?: number;
}

export interface Composition {
  props: ComposedProp[];
  /** Centre of the path at a given depth, for debugging and for the backdrop. */
  pathX: (depth: number) => number;
  pathHalfWidth: (depth: number) => number;
  clearings: { x: number; y: number; r: number }[];
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Gentle recession. The old scale ramp was squared and ran 0.45 to 1.15, which
 * shrank everything near the horizon into indistinguishable specks. Picture
 * books tilt the ground up and keep objects readable all the way back, so this
 * is close to linear and bottoms out much higher.
 */
function depthScale(depth: number): number {
  return 0.62 + 0.38 * depth;
}

export function compose({
  width,
  height,
  horizon,
  seed,
  catalog,
  baseUnit = 96,
  density = 1,
}: ComposeOptions): Composition {
  const rng = mulberry32(seed);
  const horizonY = height * horizon;
  const groundH = height - horizonY;

  const yAt = (depth: number) => horizonY + groundH * depth;
  const depthAt = (y: number) => (y - horizonY) / groundH;

  const byRole = (role: PropRole) => catalog.filter((c) => c.role === role);
  const clusterTags = Array.from(
    new Set(catalog.map((c) => c.cluster).filter(Boolean) as string[])
  );

  const pick = <T,>(items: T[]): T => items[Math.floor(rng() * items.length)];

  /*
   * The path. A spline through three control points, from the bottom edge up
   * to the horizon. Nothing but ground detail is allowed inside its corridor,
   * which is where the plate gets its negative space.
   */
  const ctrl = [0.2 + rng() * 0.6, 0.15 + rng() * 0.7, 0.25 + rng() * 0.5].map(
    (t) => t * width
  );
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const pathX = (depth: number) => {
    const d = Math.max(0, Math.min(1, depth));
    if (d < 0.5) {
      const t = smooth(d / 0.5);
      return ctrl[2] + (ctrl[1] - ctrl[2]) * t;
    }
    const t = smooth((d - 0.5) / 0.5);
    return ctrl[1] + (ctrl[0] - ctrl[1]) * t;
  };
  const pathHalfWidth = (depth: number) =>
    width * (0.035 + 0.1 * Math.max(0, Math.min(1, depth)));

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
      const dy = (y - c.y) * 1.6; // glades read as ellipses on a tilted ground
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

  const props: ComposedProp[] = [];
  let n = 0;

  const push = (
    entry: CatalogEntry,
    x: number,
    y: number,
    w: number,
    opts: { hue?: number; fore?: boolean } = {}
  ) => {
    const depth = depthAt(y);
    const h = w * entry.ratio;
    const hue = opts.hue ?? (rng() - 0.5) * 24;
    props.push({
      id: `p${n++}`,
      name: entry.name,
      role: entry.role,
      x,
      y,
      w,
      h,
      flipX: rng() > 0.5,
      z: Math.round(y) + (opts.fore ? 100_000 : 0),
      hue: hue + (rng() - 0.5) * 10,
      /*
       * Far things lose contrast and colour. Doing it per prop rather than with
       * one haze layer over the plate means the recession survives zooming in,
       * and the near props keep their full colour.
       */
      saturate: 0.72 + 0.4 * depth,
      brightness: 1.1 - 0.16 * depth,
      depth,
    });
  };

  const area = (width * groundH) / 1_000_000;

  /* 1. Landmarks: a handful, very large, each one an anchor for the eye. */
  const landmarks = byRole("landmark").length ? byRole("landmark") : byRole("canopy");
  const landmarkCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < landmarkCount; i++) {
    for (let tries = 0; tries < 60; tries++) {
      const depth = 0.2 + rng() * 0.75;
      const x = rng() * width;
      const y = yAt(depth);
      const w = baseUnit * (1.9 + rng() * 1.1) * depthScale(depth);
      if (onPath(x, depth, 1.4) || inClearing(x, y)) continue;
      if (!clearOfBigs(x, y, w * 0.5)) continue;
      bigs.push({ x, y, r: w * 0.5 });
      push(pick(landmarks), x, y, w);
      break;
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
        const w = baseUnit * (1.5 + rng() * 1.1) * depthScale(depth);
        if (onPath(x, depth, 1.1) || inClearing(x, y)) continue;
        if (!clearOfBigs(x, y, w * 0.34)) continue;
        bigs.push({ x, y, r: w * 0.34 });
        push(pick(canopy), x, y, w);
        break;
      }
    }
  }

  /* 3. Patches: one species at a time, so the plate reads as a place with
   *    flower beds and fern banks rather than an even sprinkle of everything. */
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
      const patchHue = (rng() - 0.5) * 120;
      const spread = baseUnit * (0.9 + rng() * 1.6) * depthScale(depth);
      const count = 5 + Math.floor(rng() * 9);

      for (let k = 0; k < count; k++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng());
        const x = cx + Math.cos(a) * spread * r * 1.5;
        const y = cy + Math.sin(a) * spread * r * 0.55;
        if (x < -40 || x > width + 40 || y < horizonY || y > height + 40) continue;
        const d = depthAt(y);
        const w = baseUnit * (0.34 + rng() * 0.2) * depthScale(d) * (1 - 0.25 * r);
        push(pick(members), x, y, w, { hue: patchHue });
      }
    }
  }

  /* 4. Shrubs: scattered cover between the patches. These do most of the
   *    hiding, so they are the one layer that is allowed near the path verge. */
  if (shrubs.length) {
    const shrubCount = Math.round(115 * area * density);
    for (let i = 0; i < shrubCount; i++) {
      const depth = 0.05 + rng() * 0.95;
      const x = rng() * width;
      const y = yAt(depth);
      if (onPath(x, depth, 0.85) || inClearing(x, y, 0.8)) continue;
      const w = baseUnit * (0.5 + rng() * 0.85) * depthScale(depth);
      push(pick(shrubs), x, y, w);
    }
  }

  /* 5. Ground detail: the small clutter, including on the path itself, which
   *    is what keeps the negative space from looking swept clean. */
  const details = byRole("detail");
  if (details.length) {
    const detailCount = Math.round(210 * area * density);
    for (let i = 0; i < detailCount; i++) {
      const depth = Math.sqrt(rng());
      const x = rng() * width;
      const y = yAt(depth);
      const w = baseUnit * (0.28 + rng() * 0.24) * depthScale(depth);
      push(pick(details), x, y, w);
    }
  }

  /* 6. Foreground frame: a few outsized props cropped by the bottom edge, so
   *    the plate has a near plane and the nearest Pokemon are genuinely
   *    part-hidden rather than merely small. */
  const framers = shrubs.length ? shrubs : details;
  if (framers.length) {
    const frameCount = 3 + Math.floor(rng() * 4);
    for (let i = 0; i < frameCount; i++) {
      const x = rng() * width;
      const y = height + groundH * (0.05 + rng() * 0.22);
      const w = baseUnit * (2.0 + rng() * 1.6);
      push(pick(framers), x, y, w, { fore: true });
    }
  }

  props.sort((a, b) => a.z - b.z);

  return { props, pathX, pathHalfWidth, clearings };
}

/**
 * Places sprites across the plate, then nudges most of them against a shrub so
 * they are overlapped by it. Even coverage on its own is findable-but-boring;
 * the hiding has to come from the props, not from making the sprites small.
 */
export function placeSprites<T>({
  entries,
  composition,
  width,
  height,
  horizon,
  seed,
  size,
}: {
  entries: T[];
  composition: Composition;
  width: number;
  height: number;
  horizon: number;
  seed: number;
  size: number;
}): { entry: T; x: number; y: number; size: number; flipX: boolean; z: number }[] {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const horizonY = height * horizon;
  const groundH = height - horizonY;

  // Candidate hiding spots: anything a sprite could stand behind.
  const cover = composition.props.filter(
    (p) => p.role === "shrub" || p.role === "canopy" || p.role === "landmark"
  );

  const cols = Math.ceil(Math.sqrt(entries.length * (width / groundH)));
  const rows = Math.ceil(entries.length / cols);

  return entries.map((entry, i) => {
    // Jittered grid: even coverage without the clumps of pure random.
    const cx = ((i % cols) + 0.5 + (rng() - 0.5) * 0.8) / cols;
    const cy = (Math.floor(i / cols) + 0.5 + (rng() - 0.5) * 0.8) / rows;

    let x = cx * width;
    let y = horizonY + cy * groundH;

    // Two in three tuck in behind nearby cover.
    if (cover.length && rng() < 0.66) {
      let best = cover[0];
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
      if (Math.sqrt(bestD) < width * 0.12) {
        // Just behind its baseline, offset sideways under the mass.
        x = best.x + (rng() - 0.5) * best.w * 0.75;
        y = best.y - best.h * (0.05 + rng() * 0.3);
      }
    }

    x = Math.max(size * 0.6, Math.min(width - size * 0.6, x));
    y = Math.max(horizonY + size * 0.6, Math.min(height - size * 0.2, y));

    const depth = (y - horizonY) / groundH;
    return {
      entry,
      x,
      y,
      size: size * (0.72 + 0.4 * depth),
      flipX: rng() > 0.5,
      z: Math.round(y),
    };
  });
}
