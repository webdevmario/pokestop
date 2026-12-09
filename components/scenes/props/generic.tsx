import {
  Base,
  EdgeLeaves,
  Sheen,
  faceted,
  ink,
  lobed,
  mark,
  rngFor,
  trunk,
  type PropComponent,
} from "./shared";

/**
 * The shape library every theme draws from.
 *
 * These are deliberately generic forms — a broadleaf tree, a lobed shrub, a
 * faceted rock, a tapered spire — that take all their colour from the theme
 * palette. A spire is a stalagmite in the cave, an obsidian shard on the
 * volcano and a crystal where the accents are bright; the geometry is the same
 * and only the ramp changes. Drawing each theme's props from scratch would have
 * meant sixty-odd components, almost all of them the same shape twice.
 *
 * Shapes that only make sense in one place (a palm, a mausoleum, a lava flow)
 * live in that theme's own file.
 */

/* ----------------------------------------------------------------- canopy */

/** Broadleaf: tapered forked trunk under overlapping lobed leaf masses. */
export const LeafTree: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 10;
  const masses = [
    { cx: 50 + lean, cy: 30, rx: 36, ry: 27, n: 11, fill: p.foliage[1] },
    { cx: 30 + lean, cy: 42, rx: 25, ry: 20, n: 9, fill: p.foliage[2] },
    { cx: 70 + lean, cy: 40, rx: 26, ry: 20, n: 9, fill: p.foliage[2] },
    { cx: 52 + lean, cy: 22, rx: 24, ry: 18, n: 9, fill: p.foliage[3] },
  ];
  return (
    <g>
      <Base p={p} rx={30} />
      <path d={trunk(lean)} fill={p.wood[0]} {...ink(p, 2.4)} />
      <g fill="none" stroke={p.wood[0]} strokeWidth={4} strokeLinecap="round">
        <path d={`M ${48 + lean} 58 Q ${38 + lean} 50 ${32 + lean} 42`} />
        <path d={`M ${53 + lean} 56 Q ${64 + lean} 48 ${70 + lean} 41`} />
      </g>
      {masses.map((m, i) => (
        <path
          key={i}
          d={lobed(m.cx, m.cy, m.rx, m.ry, m.n, rng)}
          fill={m.fill}
          {...ink(p, 2.3)}
        />
      ))}
      <EdgeLeaves p={p} rng={rng} cx={50 + lean} cy={30} rx={34} ry={25} count={7} />
      <Sheen d={`M ${34 + lean} 20 Q ${50 + lean} 10 ${66 + lean} 20`} />
    </g>
  );
};

/** Conifer: tiers with a needle-fringed lower edge rather than flat sides. */
export const Conifer: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const tiers = 4 + Math.floor(rng() * 2);
  const paths: JSX.Element[] = [];
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const cy = 86 - f * 68;
    const half = 10 + (1 - f) * 28;
    const drop = 12 + (1 - f) * 6;
    // Zigzag the lower edge so the silhouette has needles in it.
    const teeth = 5 + Math.round((1 - f) * 4);
    let d = `M ${50 - half} ${cy + drop}`;
    for (let i = 0; i < teeth; i++) {
      const x0 = 50 - half + ((i + 0.5) / teeth) * half * 2;
      const x1 = 50 - half + ((i + 1) / teeth) * half * 2;
      d += ` L ${x0.toFixed(1)} ${(cy + drop - 5 - rng() * 3).toFixed(1)} L ${x1.toFixed(1)} ${(cy + drop).toFixed(1)}`;
    }
    d += ` L 50 ${(cy - 16).toFixed(1)} Z`;
    paths.push(
      <path
        key={t}
        d={d}
        fill={t % 2 ? p.foliage[0] : p.foliage[1]}
        {...ink(p, 2.2)}
      />
    );
  }
  return (
    <g>
      <Base p={p} rx={24} />
      <path d="M46 99 L46 78 L54 78 L54 99 Z" fill={p.wood[0]} {...ink(p, 2.2)} />
      {paths}
      <Sheen d="M50 14 Q56 24 54 34" width={2.4} opacity={0.2} />
    </g>
  );
};

/** Pale-barked tree: light trunk with bark scars and an airy broken canopy. */
export const PaleTree: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 12;
  return (
    <g>
      <Base p={p} rx={20} />
      <path
        d={`M46 99 Q48 64 ${48 + lean} 40 L ${56 + lean} 40 Q54 66 56 99 Z`}
        fill={p.wood[1]}
        {...ink(p, 2.2)}
      />
      <g stroke={p.ink} strokeWidth={1.8} strokeLinecap="round" opacity={0.6}>
        {Array.from({ length: 5 }, (_, i) => {
          const y = 48 + i * 10 + rng() * 4;
          return <path key={i} d={`M ${46 + rng() * 2} ${y} l ${4 + rng() * 4} 0`} />;
        })}
      </g>
      {[
        { cx: 32 + lean, cy: 30, rx: 20, ry: 15, fill: p.foliage[3] },
        { cx: 68 + lean, cy: 26, rx: 21, ry: 16, fill: p.foliage[2] },
        { cx: 50 + lean, cy: 16, rx: 19, ry: 14, fill: p.foliage[3] },
      ].map((m, i) => (
        <path
          key={i}
          d={lobed(m.cx, m.cy, m.rx, m.ry, 8, rng, 0.26)}
          fill={m.fill}
          {...ink(p, 2.1)}
        />
      ))}
    </g>
  );
};

/** Bare tree: forking branches and nothing on them. */
export const BareTree: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 14;

  /**
   * Recursive fork. Three levels is enough to read as a crown.
   *
   * Each limb bows *perpendicular to its own direction*, away from the fork it
   * came off, rather than taking a random control-point offset. The random
   * version let sibling branches curve back across each other, and a pair of
   * thick round-capped strokes that cross twice draws a closed ring — the
   * plate was dotted with little black O shapes among the trees.
   */
  const limbs: JSX.Element[] = [];
  const grow = (
    x: number,
    y: number,
    angle: number,
    len: number,
    w: number,
    depth: number,
    bowDir: number
  ) => {
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    const bow = len * 0.12 * bowDir;
    const cx = (x + x2) / 2 + Math.cos(angle + Math.PI / 2) * bow;
    const cy = (y + y2) / 2 + Math.sin(angle + Math.PI / 2) * bow;
    limbs.push(
      <path
        key={`${depth}-${limbs.length}`}
        d={`M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
        fill="none"
        stroke={p.wood[0]}
        strokeWidth={w}
        strokeLinecap="round"
      />
    );
    if (depth === 0) return;
    const spread = 0.5 + rng() * 0.4;
    grow(x2, y2, angle - spread, len * (0.62 + rng() * 0.16), w * 0.62, depth - 1, -1);
    grow(x2, y2, angle + spread, len * (0.62 + rng() * 0.16), w * 0.62, depth - 1, 1);
  };
  grow(50, 96, -Math.PI / 2 + lean * 0.01, 34, 7.5, 3, lean > 0 ? 1 : -1);

  return (
    <g>
      <Base p={p} rx={22} />
      {limbs}
      {/*
       * No surviving leaves. They were a nicety — "it isn't purely graphic" —
       * and they cost far more than they gave: a leaf is a small ellipse in
       * foliage[1] with the shared ink outline, and on a dark plate that fill
       * sits so close to the ground that only the outline reads. Every bare
       * tree in the graveyard wore a handful of little empty rings.
       *
       * A decoration that needs the fill to contrast with the ground does not
       * belong on a prop that only appears in the dark themes.
       */}
    </g>
  );
};

/* ----------------------------------------------------------------- shrubs */

/** Leafy shrub: lobed mass, leaves over the crown, a few stems showing. */
export const Shrub: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lobes = 9 + Math.floor(rng() * 4);
  return (
    <g>
      <Base p={p} rx={40} cy={98} />
      <path d={lobed(50, 62, 44, 33, lobes, rng, 0.2)} fill={p.foliage[1]} {...ink(p, 2.4)} />
      <path d={lobed(42, 54, 26, 18, 8, rng, 0.24)} fill={p.foliage[2]} {...ink(p, 2)} />
      <path d={lobed(66, 62, 22, 16, 8, rng, 0.24)} fill={p.foliage[3]} {...ink(p, 2)} />
      <EdgeLeaves p={p} rng={rng} cx={50} cy={62} rx={40} ry={30} count={9} arc="top" />
      <g {...mark(p.foliage[0], 1.6, 0.6)}>
        <path d="M44 94 Q46 80 42 70 M58 95 Q56 82 62 72" />
      </g>
    </g>
  );
};

/** Berry bramble: darker mass with fruit scattered over it. */
export const BerryShrub: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={38} />
      <path d={lobed(50, 64, 42, 32, 11, rng, 0.24)} fill={p.foliage[0]} {...ink(p, 2.4)} />
      <path d={lobed(58, 56, 24, 17, 8, rng, 0.26)} fill={p.foliage[1]} {...ink(p, 2)} />
      <g stroke={p.ink} strokeWidth={1.3}>
        {Array.from({ length: 10 }, (_, i) => (
          <circle
            key={i}
            cx={16 + rng() * 68}
            cy={44 + rng() * 42}
            r={3 + rng() * 1.6}
            fill={rng() > 0.4 ? p.accents[0] : p.accents[3]}
          />
        ))}
      </g>
    </g>
  );
};

/** Boulder: faceted, with a lichen cap and a couple of cracks. */
export const Boulder: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const d = faceted(rng, { rx: 44, ry: 40, points: 7, jitter: 10 });
  return (
    <g>
      <Base p={p} rx={42} />
      <path d={d} fill={p.stone[1]} {...ink(p, 2.4)} />
      {/* Lit side: the same silhouette, scaled in from the shaded edge. */}
      <path
        d={d}
        fill="#ffffff"
        opacity={0.15}
        transform="translate(-4 -5) scale(0.92) translate(4 5)"
      />
      <path
        d={lobed(44, 44, 28, 10, 8, rng, 0.3)}
        fill={p.foliage[2]}
        {...ink(p, 1.8)}
      />
      <g {...mark(p.stone[0], 1.4, 0.55)}>
        <path d={`M ${34 + rng() * 10} 62 L ${44 + rng() * 10} 92`} />
        <path d={`M ${62 + rng() * 8} 58 L ${68 + rng() * 8} 90`} />
      </g>
    </g>
  );
};

/** Fallen log: end grain, bark lines, a fungus shelf and a moss patch. */
export const Log: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={44} />
      <path
        d="M8 62 L88 58 Q98 58 98 74 Q98 90 88 90 L8 94 Q0 94 0 78 Q0 62 8 62 Z"
        fill={p.wood[0]}
        {...ink(p, 2.4)}
      />
      <ellipse cx={9} cy={78} rx={9} ry={16} fill={p.wood[1]} {...ink(p, 2.2)} />
      <ellipse cx={9} cy={78} rx={5} ry={9} fill="none" stroke={p.ink} strokeWidth={1.4} opacity={0.5} />
      <g {...mark(p.wood[1], 1.5, 0.45)}>
        <path d="M24 66 L84 63 M22 86 L86 83 M30 76 L80 74" />
      </g>
      <g {...ink(p, 1.6)} fill={p.accents[1]}>
        {Array.from({ length: 3 }, (_, i) => (
          <ellipse key={i} cx={34 + i * 18 + rng() * 6} cy={60 - rng() * 3} rx={7} ry={3.4} />
        ))}
      </g>
      <path d={lobed(66, 58, 18, 7, 7, rng, 0.3)} fill={p.foliage[2]} {...ink(p, 1.8)} />
    </g>
  );
};

/** Hollow stump: a landmark-scale anchor with somewhere to hide inside. */
export const HollowStump: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={44} />
      <path
        d="M14 98 Q10 52 24 30 Q34 14 50 14 Q68 14 78 32 Q92 56 88 98 Z"
        fill={p.wood[0]}
        {...ink(p, 2.6)}
      />
      {/* Cut rim, lighter, so the top reads as an opening. */}
      <path
        d="M24 30 Q34 14 50 14 Q68 14 78 32 Q62 26 48 28 Q34 30 24 30 Z"
        fill={p.wood[1]}
        opacity={0.75}
      />
      <path
        d="M38 98 Q34 66 44 54 Q52 46 60 54 Q70 66 66 98 Z"
        fill={p.ink}
        opacity={0.85}
        {...ink(p, 2.2)}
      />
      <g {...mark(p.wood[1], 1.5, 0.45)}>
        <path d="M22 86 Q26 60 32 44 M78 84 Q76 58 70 42" />
      </g>
      <path d={lobed(34, 26, 22, 11, 8, rng, 0.28)} fill={p.foliage[2]} {...ink(p, 2)} />
      <path d={lobed(70, 30, 18, 9, 7, rng, 0.28)} fill={p.foliage[3]} {...ink(p, 2)} />
      <g {...ink(p, 1.4)} fill={p.accents[1]}>
        <ellipse cx={18} cy={74} rx={5} ry={2.4} />
        <ellipse cx={21} cy={81} rx={4} ry={2} />
      </g>
    </g>
  );
};

/** Flat slab, tilted. Reads as broken rock, cooled crust or a stepping stone. */
export const Slab: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const tilt = (rng() - 0.5) * 10;
  return (
    <g>
      <Base p={p} rx={44} />
      <path
        d={`M4 ${(84 + tilt).toFixed(1)} L ${(26 + rng() * 8).toFixed(1)} ${(68 + tilt).toFixed(1)} L ${(74 + rng() * 8).toFixed(1)} ${(70 - tilt).toFixed(1)} L 96 ${(86 - tilt).toFixed(1)} L 92 96 L 8 96 Z`}
        fill={p.stone[1]}
        {...ink(p, 2.4)}
      />
      <path
        d={`M ${(26 + rng() * 8).toFixed(1)} ${(68 + tilt).toFixed(1)} L ${(74 + rng() * 8).toFixed(1)} ${(70 - tilt).toFixed(1)} L 88 ${(80 - tilt).toFixed(1)} L 16 ${(80 + tilt).toFixed(1)} Z`}
        fill="#ffffff"
        opacity={0.16}
      />
      <g {...mark(p.stone[0], 1.4, 0.5)}>
        <path d={`M ${(30 + rng() * 20).toFixed(1)} 74 L ${(44 + rng() * 20).toFixed(1)} 94`} />
      </g>
    </g>
  );
};

/**
 * Tapered spikes, built once and keyed two ways.
 *
 * A single grey spire was the first version and it was the worst thing on the
 * plate: a cave filled with identical stone cones reads as traffic furniture,
 * not as crystal. The shape is right, the fill is what carries the theme, so
 * the colour source is a parameter and each theme picks one.
 */
function spires(
  rng: () => number,
  fill: (i: number) => string,
  rim: string,
  inkProps: ReturnType<typeof ink>
) {
  const count = 2 + Math.floor(rng() * 3);
  return Array.from({ length: count }, (_, i) => {
    const x = 50 + (i - (count - 1) / 2) * (22 + rng() * 10);
    const h = 54 + rng() * 40 - i * 4;
    const half = 9 + rng() * 6;
    const skew = (rng() - 0.5) * 8;
    const tipY = 97 - h;
    return (
      <g key={i}>
        <path
          d={`M ${(x - half).toFixed(1)} 97 L ${(x + skew).toFixed(1)} ${tipY.toFixed(1)} L ${(x + half).toFixed(1)} 97 Z`}
          fill={fill(i)}
          {...inkProps}
        />
        {/* Lit facet down one side: what separates a prism from a triangle. */}
        <path
          d={`M ${(x + skew).toFixed(1)} ${tipY.toFixed(1)} L ${(x + half).toFixed(1)} 97 L ${(x + half * 0.2).toFixed(1)} 97 Z`}
          fill="#ffffff"
          opacity={0.22}
        />
        <path
          d={`M ${(x - half).toFixed(1)} 97 L ${(x + skew).toFixed(1)} ${tipY.toFixed(1)}`}
          fill="none"
          stroke={rim}
          strokeWidth={1.8}
          opacity={0.6}
        />
      </g>
    );
  });
}

/** Crystal: each prism takes its own accent, so a cluster is not one colour. */
export const CrystalSpire: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={30} />
      {spires(
        rng,
        (i) => p.accents[(i + Math.floor(seed)) % p.accents.length],
        "#ffffff",
        ink(p, 2.2)
      )}
    </g>
  );
};

/** Obsidian: near-black glass with a hot rim light off the vents. */
export const DarkSpire: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={30} />
      {spires(rng, () => p.wood[0], p.accents[0], ink(p, 2.2))}
    </g>
  );
};

/** Low earth mound with a few tufts rooted in it. */
export const Mound: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={46} />
      <path d={lobed(50, 86, 46, 20, 9, rng, 0.14)} fill={p.stone[0]} {...ink(p, 2.3)} />
      <path d={lobed(42, 80, 26, 11, 7, rng, 0.2)} fill={p.stone[1]} opacity={0.5} stroke="none" />
      <g stroke={p.foliage[1]} strokeWidth={2.4} strokeLinecap="round" fill="none">
        {Array.from({ length: 6 }, (_, i) => {
          const x = 22 + rng() * 56;
          const h = 10 + rng() * 14;
          return <path key={i} d={`M ${x.toFixed(1)} 84 Q ${(x + 3).toFixed(1)} ${(84 - h * 0.6).toFixed(1)} ${(x + 7).toFixed(1)} ${(84 - h).toFixed(1)}`} />;
        })}
      </g>
    </g>
  );
};

/* ----------------------------------------------------------------- detail */

/** Fern: arching fronds with pinnae down each spine. */
export const Fern: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const fronds = 5 + Math.floor(rng() * 3);
  return (
    <g>
      <Base p={p} rx={26} />
      {Array.from({ length: fronds }, (_, i) => {
        const t = fronds === 1 ? 0.5 : i / (fronds - 1);
        const dir = t < 0.5 ? -1 : 1;
        const spread = (Math.abs(t - 0.5) * 2) ** 0.8;
        const tipX = 50 + dir * spread * (34 + rng() * 12);
        const tipY = 22 + spread * 30 + rng() * 8;
        const len = Math.hypot(tipX - 50, tipY - 96);
        const pinnae = 7;
        const parts: JSX.Element[] = [];
        for (let k = 1; k <= pinnae; k++) {
          const f = k / pinnae;
          // Walk the spine with a quadratic so pinnae follow the arch.
          const mx = 50 + dir * spread * 10;
          const my = 52;
          const px = (1 - f) ** 2 * 50 + 2 * (1 - f) * f * mx + f * f * tipX;
          const py = (1 - f) ** 2 * 96 + 2 * (1 - f) * f * my + f * f * tipY;
          const pl = (1 - f * 0.75) * len * 0.2;
          parts.push(
            <path
              key={k}
              d={`M ${px.toFixed(1)} ${py.toFixed(1)} l ${(-pl * 0.7).toFixed(1)} ${(-pl * 0.5).toFixed(1)} M ${px.toFixed(1)} ${py.toFixed(1)} l ${(pl * 0.7).toFixed(1)} ${(-pl * 0.5).toFixed(1)}`}
            />
          );
        }
        return (
          <g
            key={i}
            stroke={i % 2 ? p.foliage[1] : p.foliage[2]}
            strokeWidth={2.4}
            fill="none"
            strokeLinecap="round"
          >
            <path
              d={`M 50 96 Q ${(50 + dir * spread * 10).toFixed(1)} 52 ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
            />
            {parts}
          </g>
        );
      })}
    </g>
  );
};

/** Grass tuft: curved blades of varying height. */
export const GrassTuft: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const blades = 7 + Math.floor(rng() * 5);
  return (
    <g>
      {Array.from({ length: blades }, (_, i) => {
        const x0 = 20 + (i / blades) * 60 + rng() * 6;
        const dir = x0 < 50 ? -1 : 1;
        const h = 34 + rng() * 44;
        return (
          <path
            key={i}
            d={`M ${x0.toFixed(1)} 98 Q ${(x0 + dir * 6).toFixed(1)} ${(98 - h * 0.6).toFixed(1)} ${(x0 + dir * (10 + rng() * 12)).toFixed(1)} ${(98 - h).toFixed(1)}`}
            fill="none"
            stroke={p.foliage[i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 1]}
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** Flower: curved stem, two leaves, petalled bloom with a seeded centre. */
export const Flower: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const color = p.accents[Math.floor(rng() * p.accents.length)];
  const petals = 5 + Math.floor(rng() * 3);
  const cx = 50 + (rng() - 0.5) * 16;
  const cy = 24 + rng() * 10;
  const r = 15 + rng() * 5;
  return (
    <g>
      <path
        d={`M 50 98 Q ${(50 + (cx - 50) * 0.3).toFixed(1)} 62 ${cx.toFixed(1)} ${(cy + r * 0.7).toFixed(1)}`}
        fill="none"
        stroke={p.foliage[1]}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path d={lobed(36, 70, 12, 6, 6, rng, 0.2)} fill={p.foliage[2]} {...ink(p, 1.6)} />
      <path d={lobed(64, 80, 11, 5.5, 6, rng, 0.2)} fill={p.foliage[2]} {...ink(p, 1.6)} />
      <g {...ink(p, 1.8)} fill={color}>
        {Array.from({ length: petals }, (_, i) => {
          const a = (i / petals) * 360;
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={cy - r * 0.6}
              rx={r * 0.42}
              ry={r * 0.66}
              transform={`rotate(${a.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
            />
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={r * 0.33} fill={p.accents[1]} {...ink(p, 1.8)} />
    </g>
  );
};

/**
 * Toadstool cluster: domed caps on short stems.
 *
 * Proportions matter more than detail at this size. The first pass gave the
 * stem more height than the cap, so a toadstool read as a pale post; the cap is
 * wide and takes the top half, and the stem is short.
 */
export const Fungus: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const caps = [
    { x: 50, s: 1, c: p.accents[0] },
    { x: 24 + rng() * 6, s: 0.64, c: p.accents[1] },
    { x: 74 + rng() * 6, s: 0.52, c: p.accents[0] },
  ];
  return (
    <g>
      <Base p={p} rx={30} />
      {caps.map((cap, i) => {
        const capW = 44 * cap.s;
        const capH = 26 * cap.s;
        const stemW = 11 * cap.s;
        const stemTop = 98 - 40 * cap.s;
        const capBase = stemTop + capH * 0.25;
        return (
          <g key={i}>
            <path
              d={`M ${(cap.x - stemW / 2).toFixed(1)} 97 Q ${(cap.x - stemW * 0.34).toFixed(1)} ${(capBase + 4).toFixed(1)} ${(cap.x - stemW * 0.42).toFixed(1)} ${capBase.toFixed(1)} L ${(cap.x + stemW * 0.42).toFixed(1)} ${capBase.toFixed(1)} Q ${(cap.x + stemW * 0.34).toFixed(1)} ${(capBase + 4).toFixed(1)} ${(cap.x + stemW / 2).toFixed(1)} 97 Z`}
              fill={p.stone[1]}
              {...ink(p, 2)}
            />
            <path
              d={`M ${(cap.x - capW / 2).toFixed(1)} ${capBase.toFixed(1)} Q ${cap.x.toFixed(1)} ${(capBase - capH * 1.9).toFixed(1)} ${(cap.x + capW / 2).toFixed(1)} ${capBase.toFixed(1)} Z`}
              fill={cap.c}
              {...ink(p, 2.4)}
            />
            <g fill="#ffffff" opacity={0.8} stroke={p.ink} strokeWidth={0.8}>
              {Array.from({ length: 3 }, (_, k) => (
                <circle
                  key={k}
                  cx={cap.x - capW * 0.3 + rng() * capW * 0.6}
                  cy={capBase - capH * (0.3 + rng() * 0.5)}
                  r={capW * (0.07 + rng() * 0.05)}
                />
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Low trefoil ground cover. */
export const Clover: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 18 + (i / 5) * 64 + rng() * 8;
        const y = 70 + rng() * 22;
        const r = 7 + rng() * 4;
        return (
          <g key={i}>
            <path
              d={`M ${x.toFixed(1)} 98 L ${x.toFixed(1)} ${(y + r).toFixed(1)}`}
              stroke={p.foliage[1]}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {[0, 120, 240].map((a) => (
              <ellipse
                key={a}
                cx={x}
                cy={y - r * 0.5}
                rx={r * 0.45}
                ry={r * 0.6}
                fill={i % 2 ? p.foliage[2] : p.foliage[3]}
                {...ink(p, 1.4)}
                transform={`rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})`}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Scattered pebbles. The cheapest way to stop ground reading as empty paint. */
export const Pebbles: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      {Array.from({ length: 5 + Math.floor(rng() * 4) }, (_, i) => {
        const x = 12 + rng() * 76;
        const y = 78 + rng() * 18;
        const r = 5 + rng() * 7;
        return (
          <g key={i}>
            <ellipse
              cx={x}
              cy={y}
              rx={r}
              ry={r * (0.6 + rng() * 0.2)}
              fill={i % 2 ? p.stone[1] : p.stone[0]}
              {...ink(p, 1.6)}
            />
            <ellipse
              cx={x - r * 0.25}
              cy={y - r * 0.3}
              rx={r * 0.45}
              ry={r * 0.28}
              fill="#ffffff"
              opacity={0.18}
            />
          </g>
        );
      })}
    </g>
  );
};
