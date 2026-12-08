/**
 * Variant C props: still generated in code, but drawn properly.
 *
 * Three things separate these from the current prop library:
 *  - Geometry is built in loops from a per-instance seed, so no two bushes,
 *    ferns or flower stems are the same shape. The current props vary only by
 *    a horizontal flip, which is why a plate of them reads as wallpaper.
 *  - Masses have edges. A bush is a lobed outline with leaves breaking its
 *    silhouette, not an ellipse; a conifer has needle fringe, not a flat
 *    triangle hypotenuse.
 *  - Props carry their own colours instead of three theme tones, so a plate
 *    has hue variety before the composer's per-instance shift is applied.
 *
 * Every prop is authored in a 100x100 viewBox with its feet on y=100.
 */

export interface RichPropProps {
  seed: number;
}

export type RichProp = (props: RichPropProps) => JSX.Element;

function rngFor(seed: number) {
  let a = seed * 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INK = "#20351f";
const stroke = (w = 2.2, color = INK) => ({
  stroke: color,
  strokeWidth: w,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/** Soft contact shadow, so a prop sits on the ground instead of floating. */
function Base({ rx = 34, cy = 97 }: { rx?: number; cy?: number }) {
  return <ellipse cx={50} cy={cy} rx={rx} ry={rx * 0.17} fill={INK} opacity={0.18} />;
}

/**
 * A closed outline of overlapping bumps around an ellipse. This is what makes
 * a leaf mass read as foliage: the silhouette is broken all the way round
 * rather than being a smooth curve.
 */
function lobed(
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
    // Bulge the control point outward from the centre to make a round lobe.
    const bx = mx + (mx - cx) * 0.38;
    const by = my + (my - cy) * 0.38;
    d += ` Q ${bx.toFixed(1)} ${by.toFixed(1)} ${next[0].toFixed(1)} ${next[1].toFixed(1)}`;
  }
  return d + " Z";
}

/* ------------------------------------------------------------------ canopy */

/** Broadleaf: tapered forked trunk under three overlapping leaf masses. */
export const Oak: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 10;
  const masses = [
    { cx: 50 + lean, cy: 30, rx: 36, ry: 27, n: 11, fill: "#3f8233" },
    { cx: 30 + lean, cy: 42, rx: 25, ry: 20, n: 9, fill: "#4e9a3f" },
    { cx: 70 + lean, cy: 40, rx: 26, ry: 20, n: 9, fill: "#4e9a3f" },
    { cx: 52 + lean, cy: 22, rx: 24, ry: 18, n: 9, fill: "#74bd57" },
  ];
  return (
    <g>
      <Base rx={30} />
      <g {...stroke(2.4)} fill="#6b4a2a">
        <path
          d={`M ${44 + lean * 0.2} 99 Q ${46 + lean * 0.4} 70 ${45 + lean} 52 L ${55 + lean} 52 Q ${54 + lean * 0.4} 72 ${56 + lean * 0.2} 99 Z`}
        />
      </g>
      <g {...stroke(2.2)} fill="none" stroke="#5c3f23" strokeWidth={4}>
        <path d={`M ${48 + lean} 58 Q ${38 + lean} 50 ${32 + lean} 42`} />
        <path d={`M ${53 + lean} 56 Q ${64 + lean} 48 ${70 + lean} 41`} />
      </g>
      {masses.map((m, i) => (
        <path key={i} d={lobed(m.cx, m.cy, m.rx, m.ry, m.n, rng)} fill={m.fill} {...stroke(2.3)} />
      ))}
      {/* Individual leaves breaking the outline. */}
      <g fill="#8ed16a" stroke={INK} strokeWidth={1.3}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = rng() * Math.PI * 2;
          const x = 50 + lean + Math.cos(a) * 34;
          const y = 30 + Math.sin(a) * 25;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={5}
              ry={3}
              transform={`rotate(${(rng() * 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
            />
          );
        })}
      </g>
      <path
        d={`M ${34 + lean} 20 Q ${50 + lean} 10 ${66 + lean} 20`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={3}
        opacity={0.22}
        strokeLinecap="round"
      />
    </g>
  );
};

/** Conifer: tiers with a needle-fringed lower edge rather than flat sides. */
export const Pine: RichProp = ({ seed }) => {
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
      <path key={t} d={d} fill={t % 2 ? "#2f6b2b" : "#3d8534"} {...stroke(2.2)} />
    );
  }
  return (
    <g>
      <Base rx={24} />
      <path d="M46 99 L46 78 L54 78 L54 99 Z" fill="#5c3f23" {...stroke(2.2)} />
      {paths}
      <path
        d="M50 14 Q56 24 54 34"
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.4}
        opacity={0.2}
        strokeLinecap="round"
      />
    </g>
  );
};

/** Birch: pale trunk with bark scars and an airy, broken canopy. */
export const Birch: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 12;
  return (
    <g>
      <Base rx={20} />
      <path
        d={`M46 99 Q48 64 ${48 + lean} 40 L ${56 + lean} 40 Q54 66 56 99 Z`}
        fill="#e8e4d6"
        {...stroke(2.2)}
      />
      <g stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.65}>
        {Array.from({ length: 5 }, (_, i) => {
          const y = 48 + i * 10 + rng() * 4;
          return <path key={i} d={`M ${46 + rng() * 2} ${y} l ${4 + rng() * 4} 0`} />;
        })}
      </g>
      {[
        { cx: 32 + lean, cy: 30, rx: 20, ry: 15, fill: "#74bd57" },
        { cx: 68 + lean, cy: 26, rx: 21, ry: 16, fill: "#4e9a3f" },
        { cx: 50 + lean, cy: 16, rx: 19, ry: 14, fill: "#8ed16a" },
      ].map((m, i) => (
        <path key={i} d={lobed(m.cx, m.cy, m.rx, m.ry, 8, rng, 0.26)} fill={m.fill} {...stroke(2.1)} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ shrubs */

/** Leafy shrub: lobed mass, leaves over the crown, a few stems showing. */
export const Bush: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const lobes = 9 + Math.floor(rng() * 4);
  return (
    <g>
      <Base rx={40} cy={98} />
      <path d={lobed(50, 62, 44, 33, lobes, rng, 0.2)} fill="#3f8233" {...stroke(2.4)} />
      <path d={lobed(42, 54, 26, 18, 8, rng, 0.24)} fill="#4e9a3f" {...stroke(2)} />
      <path d={lobed(66, 62, 22, 16, 8, rng, 0.24)} fill="#61ae4e" {...stroke(2)} />
      <g fill="#8ed16a" stroke={INK} strokeWidth={1.4}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI + rng() * Math.PI;
          const x = 50 + Math.cos(a) * 40;
          const y = 62 + Math.sin(a) * 30;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={6}
              ry={3.4}
              transform={`rotate(${(rng() * 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}
            />
          );
        })}
      </g>
      <g {...stroke(1.6, "#2a5b26")} fill="none" opacity={0.6}>
        <path d="M44 94 Q46 80 42 70 M58 95 Q56 82 62 72" />
      </g>
    </g>
  );
};

/** Berry bramble: darker mass with fruit scattered over it. */
export const Bramble: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base rx={38} />
      <path d={lobed(50, 64, 42, 32, 11, rng, 0.24)} fill="#2f6b2b" {...stroke(2.4)} />
      <path d={lobed(58, 56, 24, 17, 8, rng, 0.26)} fill="#45903a" {...stroke(2)} />
      <g stroke={INK} strokeWidth={1.3}>
        {Array.from({ length: 10 }, (_, i) => (
          <circle
            key={i}
            cx={16 + rng() * 68}
            cy={44 + rng() * 42}
            r={3 + rng() * 1.6}
            fill={rng() > 0.4 ? "#d1365a" : "#7b2c4e"}
          />
        ))}
      </g>
    </g>
  );
};

/** Boulder: faceted, with lichen and a moss cap. */
export const Boulder: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const n = 7;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    return [
      50 + Math.cos(a) * (44 + (rng() - 0.5) * 10),
      76 + Math.sin(a) * (40 + (rng() - 0.5) * 10),
    ];
  });
  const d = `M 6 96 ${pts.map((p) => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")} L 94 96 Z`;
  return (
    <g>
      <Base rx={42} />
      <path d={d} fill="#8d8a86" {...stroke(2.4)} />
      <path d={d} fill="#ffffff" opacity={0.16} transform="translate(-4 -5) scale(0.92) translate(4 5)" />
      <path
        d={lobed(44, 44, 28, 10, 8, rng, 0.3)}
        fill="#4e9a3f"
        {...stroke(1.8)}
        opacity={0.95}
      />
      <g stroke="#5f5c58" strokeWidth={1.4} fill="none" opacity={0.6} strokeLinecap="round">
        <path d={`M ${34 + rng() * 10} 62 L ${44 + rng() * 10} 92`} />
        <path d={`M ${62 + rng() * 8} 58 L ${68 + rng() * 8} 90`} />
      </g>
    </g>
  );
};

/** Fallen log: end grain, bark lines, fungus shelf. */
export const Log: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base rx={44} />
      <path d="M8 62 L88 58 Q98 58 98 74 Q98 90 88 90 L8 94 Q0 94 0 78 Q0 62 8 62 Z" fill="#7a5433" {...stroke(2.4)} />
      <ellipse cx={9} cy={78} rx={9} ry={16} fill="#a9784b" {...stroke(2.2)} />
      <ellipse cx={9} cy={78} rx={5} ry={9} fill="none" stroke="#6b4527" strokeWidth={1.4} />
      <g stroke="#5f3f24" strokeWidth={1.5} fill="none" opacity={0.6} strokeLinecap="round">
        <path d="M24 66 L84 63 M22 86 L86 83 M30 76 L80 74" />
      </g>
      <g {...stroke(1.6)} fill="#e8c06a">
        {Array.from({ length: 3 }, (_, i) => (
          <ellipse key={i} cx={34 + i * 18 + rng() * 6} cy={60 - rng() * 3} rx={7} ry={3.4} />
        ))}
      </g>
      <path d={lobed(66, 58, 18, 7, 7, rng, 0.3)} fill="#4e9a3f" {...stroke(1.8)} />
    </g>
  );
};

/* ------------------------------------------------------------------ detail */

/** Fern: arching fronds with pinnae down each spine. */
export const Fern: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const fronds = 5 + Math.floor(rng() * 3);
  return (
    <g>
      <Base rx={26} />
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
          <g key={i} stroke={i % 2 ? "#3f8233" : "#4e9a3f"} strokeWidth={2.4} fill="none" strokeLinecap="round">
            <path d={`M 50 96 Q ${(50 + dir * spread * 10).toFixed(1)} 52 ${tipX.toFixed(1)} ${tipY.toFixed(1)}`} />
            {parts}
          </g>
        );
      })}
    </g>
  );
};

/** Grass tuft: curved blades of varying height. */
export const Grass: RichProp = ({ seed }) => {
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
            stroke={i % 3 === 0 ? "#74bd57" : i % 3 === 1 ? "#4e9a3f" : "#3f8233"}
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** Flower: curved stem, two leaves, petalled bloom with a seeded centre. */
export const Flower: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const palette = ["#f2638f", "#f7b32b", "#e8503a", "#a86ad6", "#ffffff", "#ffd166"];
  const color = palette[Math.floor(rng() * palette.length)];
  const petals = 5 + Math.floor(rng() * 3);
  const cx = 50 + (rng() - 0.5) * 16;
  const cy = 24 + rng() * 10;
  const r = 15 + rng() * 5;
  return (
    <g>
      <path
        d={`M 50 98 Q ${(50 + (cx - 50) * 0.3).toFixed(1)} 62 ${cx.toFixed(1)} ${(cy + r * 0.7).toFixed(1)}`}
        fill="none"
        stroke="#3f8233"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path d={lobed(36, 70, 12, 6, 6, rng, 0.2)} fill="#4e9a3f" {...stroke(1.6)} />
      <path d={lobed(64, 80, 11, 5.5, 6, rng, 0.2)} fill="#4e9a3f" {...stroke(1.6)} />
      <g {...stroke(1.8)} fill={color}>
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
      <circle cx={cx} cy={cy} r={r * 0.33} fill="#f7d02c" {...stroke(1.8)} />
    </g>
  );
};

/** Toadstool cluster: domed caps on short stems, spotted and gilled. */
export const Mushroom: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  const caps = [
    { x: 50, s: 1, c: "#d9472f" },
    { x: 24 + rng() * 6, s: 0.64, c: "#e07a3c" },
    { x: 74 + rng() * 6, s: 0.52, c: "#d9472f" },
  ];
  return (
    <g>
      <Base rx={30} />
      {caps.map((cap, i) => {
        /*
         * Proportions matter more than detail at this size: the first pass
         * gave the stem more height than the cap, so a toadstool read as a
         * pale post. Cap is wide and takes the top half; stem is short.
         */
        const capW = 44 * cap.s;
        const capH = 26 * cap.s;
        const stemW = 11 * cap.s;
        const stemTop = 98 - 40 * cap.s;
        const capBase = stemTop + capH * 0.25;
        return (
          <g key={i}>
            <path
              d={`M ${(cap.x - stemW / 2).toFixed(1)} 97 Q ${(cap.x - stemW * 0.34).toFixed(1)} ${(capBase + 4).toFixed(1)} ${(cap.x - stemW * 0.42).toFixed(1)} ${capBase.toFixed(1)} L ${(cap.x + stemW * 0.42).toFixed(1)} ${capBase.toFixed(1)} Q ${(cap.x + stemW * 0.34).toFixed(1)} ${(capBase + 4).toFixed(1)} ${(cap.x + stemW / 2).toFixed(1)} 97 Z`}
              fill="#f2e3c6"
              {...stroke(2)}
            />
            <path
              d={`M ${(cap.x - capW / 2).toFixed(1)} ${capBase.toFixed(1)} Q ${cap.x.toFixed(1)} ${(capBase - capH * 1.9).toFixed(1)} ${(cap.x + capW / 2).toFixed(1)} ${capBase.toFixed(1)} Z`}
              fill={cap.c}
              {...stroke(2.4)}
            />
            <g fill="#f9f1e2" opacity={0.95} stroke={INK} strokeWidth={0.8}>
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

/** Low clover / ground cover patch. */
export const Clover: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 18 + (i / 5) * 64 + rng() * 8;
        const y = 70 + rng() * 22;
        const r = 7 + rng() * 4;
        return (
          <g key={i}>
            <path d={`M ${x.toFixed(1)} 98 L ${x.toFixed(1)} ${(y + r).toFixed(1)}`} stroke="#3f8233" strokeWidth={2} strokeLinecap="round" />
            {[0, 120, 240].map((a) => (
              <ellipse
                key={a}
                cx={x}
                cy={y - r * 0.5}
                rx={r * 0.45}
                ry={r * 0.6}
                fill={i % 2 ? "#61ae4e" : "#74bd57"}
                {...stroke(1.4)}
                transform={`rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})`}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Hollow stump: a landmark-scale anchor with somewhere to hide inside. */
export const HollowStump: RichProp = ({ seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base rx={44} />
      <path d="M14 98 Q10 52 24 30 Q34 14 50 14 Q68 14 78 32 Q92 56 88 98 Z" fill="#7a5433" {...stroke(2.6)} />
      <path d="M24 30 Q34 14 50 14 Q68 14 78 32 Q62 26 48 28 Q34 30 24 30 Z" fill="#a9784b" opacity={0.7} />
      <path d="M38 98 Q34 66 44 54 Q52 46 60 54 Q70 66 66 98 Z" fill="#2f2117" {...stroke(2.2)} />
      <g stroke="#5f3f24" strokeWidth={1.5} fill="none" opacity={0.55} strokeLinecap="round">
        <path d="M22 86 Q26 60 32 44 M78 84 Q76 58 70 42" />
      </g>
      <path d={lobed(34, 26, 22, 11, 8, rng, 0.28)} fill="#4e9a3f" {...stroke(2)} />
      <path d={lobed(70, 30, 18, 9, 7, rng, 0.28)} fill="#61ae4e" {...stroke(2)} />
      <g {...stroke(1.4)} fill="#e8c06a">
        <ellipse cx={18} cy={74} rx={5} ry={2.4} />
        <ellipse cx={21} cy={81} rx={4} ry={2} />
      </g>
    </g>
  );
};

export const RICH_PROPS: Record<string, RichProp> = {
  oak: Oak,
  pine: Pine,
  birch: Birch,
  bush: Bush,
  bramble: Bramble,
  boulder: Boulder,
  log: Log,
  fern: Fern,
  grass: Grass,
  flower: Flower,
  mushroom: Mushroom,
  clover: Clover,
  "hollow-stump": HollowStump,
};

/** Catalogue for the composer, in the same shape as the OpenMoji manifest. */
export const RICH_CATALOG = [
  { name: "hollow-stump", role: "landmark" as const, ratio: 1.0 },
  { name: "oak", role: "canopy" as const, ratio: 1.05 },
  { name: "pine", role: "canopy" as const, ratio: 1.45 },
  { name: "birch", role: "canopy" as const, ratio: 1.3 },
  { name: "bush", role: "shrub" as const, ratio: 0.78 },
  { name: "bramble", role: "shrub" as const, ratio: 0.8 },
  { name: "boulder", role: "shrub" as const, ratio: 0.72 },
  { name: "log", role: "shrub" as const, ratio: 0.55 },
  { name: "fern", role: "detail" as const, ratio: 0.95, cluster: "greens" },
  { name: "grass", role: "detail" as const, ratio: 0.8, cluster: "greens" },
  { name: "clover", role: "detail" as const, ratio: 0.7, cluster: "greens" },
  { name: "flower", role: "detail" as const, ratio: 1.1, cluster: "blooms" },
  { name: "mushroom", role: "detail" as const, ratio: 0.95, cluster: "fungi" },
];
