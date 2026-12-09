import type { ThemePalette } from "../types";

/**
 * Shared drawing helpers for the scene prop library.
 *
 * Every prop is authored in a 100x100 viewBox with its feet on y=100, draws
 * only from the theme palette, and wears the same ink outline. That shared
 * outline is what keeps a pine, a mausoleum and a crystal reading as pages from
 * one book rather than as unrelated clip art.
 *
 * Two rules the art depends on:
 *
 *  - **Geometry is generated from the instance seed**, not fixed. The old props
 *    varied only by a horizontal flip, which is why a plate of them read as
 *    wallpaper. Every mass, blade and stem here is built in a loop off `seed`,
 *    so no two bushes are the same shape.
 *  - **Masses have broken edges.** A bush is a lobed outline with leaves
 *    breaking its silhouette, not an ellipse; a conifer has needle fringe, not
 *    a flat triangle hypotenuse. `lobed` is what does this.
 *
 * Shading is built from stacked semi-transparent paths rather than SVG
 * gradients or <defs> patterns: a plate renders several hundred props, and
 * gradients and patterns both need ids, which would collide across instances.
 */

export interface PropProps {
  p: ThemePalette;
  seed: number;
}

export type PropComponent = (props: PropProps) => JSX.Element;

/** Per-instance RNG. Same seed, same prop, every render. */
export function rngFor(seed: number) {
  let a = Math.imul(seed, 0x9e3779b9);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The outline every prop shares. */
export function ink(p: ThemePalette, width = 2.3) {
  return {
    stroke: p.ink,
    strokeWidth: width,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
}

/** Thin interior marks: grain, cracks, veins. Never a second outline weight. */
export function mark(color: string, width = 1.4, opacity = 0.55) {
  return {
    stroke: color,
    strokeWidth: width,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
    opacity,
  };
}

/**
 * Soft contact shadow at the base. Grounds a prop against the plate so it
 * doesn't look pasted on; drawn first so everything else sits over it.
 */
export function Base({
  p,
  rx = 34,
  cy = 97,
  cx = 50,
}: {
  p: ThemePalette;
  rx?: number;
  cy?: number;
  cx?: number;
}) {
  return (
    <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.17} fill={p.ink} opacity={0.18} />
  );
}

/**
 * A closed outline of overlapping bumps around an ellipse.
 *
 * This is the single most important helper in the library: it is what makes a
 * leaf mass read as foliage. The silhouette is broken all the way round rather
 * than being a smooth curve, and each control point is bulged outward from the
 * centre so every bump is round rather than a kink.
 */
export function lobed(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lobes: number,
  rng: () => number,
  jitter = 0.22
): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const k = 1 + (rng() - 0.5) * 2 * jitter;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    const mx = (cur[0] + next[0]) / 2;
    const my = (cur[1] + next[1]) / 2;
    const bx = mx + (mx - cx) * 0.38;
    const by = my + (my - cy) * 0.38;
    d += ` Q ${bx.toFixed(1)} ${by.toFixed(1)} ${next[0].toFixed(1)} ${next[1].toFixed(1)}`;
  }
  return d + " Z";
}

/**
 * A jagged closed outline — rock, crystal, cinder. Straight segments round a
 * half-ellipse sitting on the ground line, so the shape reads as faceted
 * rather than as a pebble.
 */
export function faceted(
  rng: () => number,
  {
    cx = 50,
    baseY = 96,
    rx = 44,
    ry = 40,
    points = 7,
    jitter = 10,
  }: {
    cx?: number;
    baseY?: number;
    rx?: number;
    ry?: number;
    points?: number;
    jitter?: number;
  } = {}
): string {
  const pts: string[] = [];
  for (let i = 0; i < points; i++) {
    const a = Math.PI + (i / (points - 1)) * Math.PI;
    const x = cx + Math.cos(a) * (rx + (rng() - 0.5) * jitter);
    const y = baseY - ry + Math.sin(a) * (ry + (rng() - 0.5) * jitter) + ry;
    pts.push(`L ${x.toFixed(1)} ${Math.min(y, baseY).toFixed(1)}`);
  }
  return `M ${(cx - rx).toFixed(1)} ${baseY} ${pts.join(" ")} L ${(cx + rx).toFixed(1)} ${baseY} Z`;
}

/** A tapered trunk with a slight lean, forked at the top. */
export function trunk(lean: number, topY = 52, halfW = 5.5): string {
  const bx = 50 - halfW;
  return `M ${bx.toFixed(1)} 99 Q ${(bx + 2 + lean * 0.4).toFixed(1)} ${(topY + (99 - topY) * 0.45).toFixed(1)} ${(50 - halfW * 0.75 + lean).toFixed(1)} ${topY} L ${(50 + halfW * 0.75 + lean).toFixed(1)} ${topY} Q ${(50 + halfW - 2 + lean * 0.4).toFixed(1)} ${(topY + (99 - topY) * 0.45).toFixed(1)} ${(50 + halfW).toFixed(1)} 99 Z`;
}

/**
 * Scattered leaves that break a mass's outline. Cheap, and the difference
 * between "shrub" and "green blob" at small sizes.
 */
export function EdgeLeaves({
  p,
  rng,
  cx,
  cy,
  rx,
  ry,
  count = 8,
  arc = "all",
  colorIndex = 3,
}: {
  p: ThemePalette;
  rng: () => number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count?: number;
  arc?: "all" | "top";
  colorIndex?: number;
}) {
  return (
    <g fill={p.foliage[colorIndex]} stroke={p.ink} strokeWidth={1.3}>
      {Array.from({ length: count }, (_, i) => {
        const a = arc === "top" ? Math.PI + rng() * Math.PI : rng() * Math.PI * 2;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={rx * 0.14}
            ry={rx * 0.08}
            transform={`rotate(${(rng() * 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
          />
        );
      })}
    </g>
  );
}

/** Specular highlight stroke, for the lit edge of a mass or a facet. */
export function Sheen({
  d,
  width = 3,
  opacity = 0.22,
}: {
  d: string;
  width?: number;
  opacity?: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke="#ffffff"
      strokeWidth={width}
      opacity={opacity}
      strokeLinecap="round"
    />
  );
}
