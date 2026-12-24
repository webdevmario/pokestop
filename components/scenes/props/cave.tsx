import { Base, Sheen, ink, lobed, mark, rngFor, type PropComponent } from "./shared";

/** Shapes that only read underground. Everything else comes from generic.tsx. */

/**
 * Crystal cluster: a fan of faceted prisms sharing a base.
 *
 * Each prism gets a bright lit facet and a dark one, which is the whole trick:
 * a single-fill crystal reads as a paper cut-out.
 */
export const CrystalCluster: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const count = 3 + Math.floor(rng() * 3);
  return (
    <g>
      <Base p={p} rx={34} />
      {Array.from({ length: count }, (_, i) => {
        const x = 50 + (i - (count - 1) / 2) * (16 + rng() * 8);
        const h = 40 + rng() * 44;
        const half = 7 + rng() * 5;
        const tipX = x + (rng() - 0.5) * 10;
        const shoulder = 97 - h * 0.78;
        const color = p.accents[i % p.accents.length];
        return (
          <g key={i}>
            <path
              d={`M ${(x - half).toFixed(1)} 97 L ${(x - half * 0.9).toFixed(1)} ${shoulder.toFixed(1)} L ${tipX.toFixed(1)} ${(97 - h).toFixed(1)} L ${(x + half * 0.9).toFixed(1)} ${shoulder.toFixed(1)} L ${(x + half).toFixed(1)} 97 Z`}
              fill={color}
              {...ink(p, 2.1)}
            />
            {/* Lit facet down the right, shaded sliver down the left. */}
            <path
              d={`M ${tipX.toFixed(1)} ${(97 - h).toFixed(1)} L ${(x + half * 0.9).toFixed(1)} ${shoulder.toFixed(1)} L ${(x + half).toFixed(1)} 97 L ${(x + half * 0.2).toFixed(1)} 97 Z`}
              fill="#ffffff"
              opacity={0.3}
            />
            <path
              d={`M ${tipX.toFixed(1)} ${(97 - h).toFixed(1)} L ${(x - half * 0.9).toFixed(1)} ${shoulder.toFixed(1)} L ${(x - half * 0.45).toFixed(1)} 97 L ${(x - half * 0.1).toFixed(1)} 97 Z`}
              fill={p.ink}
              opacity={0.22}
            />
          </g>
        );
      })}
    </g>
  );
};

/** Cave column: a stalagmite and stalactite grown together, floor to ceiling. */
export const CaveColumn: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const waist = 40 + rng() * 14;
  /*
   * A gentle taper, not an hourglass. The first pass pinched the waist to a
   * third of the base and the column read as a giant egg timer rather than as
   * stone that had grown from both ends and met.
   */
  const halfTop = 14 + rng() * 5;
  const halfWaist = 11 + rng() * 4;
  const halfBase = 18 + rng() * 6;
  return (
    <g>
      <Base p={p} rx={34} />
      <path
        d={`M ${(50 - halfTop).toFixed(1)} 0 Q ${(50 - halfWaist - 4).toFixed(1)} ${(waist * 0.6).toFixed(1)} ${(50 - halfWaist).toFixed(1)} ${waist.toFixed(1)} Q ${(50 - halfBase + 4).toFixed(1)} ${(waist + (97 - waist) * 0.5).toFixed(1)} ${(50 - halfBase).toFixed(1)} 97 L ${(50 + halfBase).toFixed(1)} 97 Q ${(50 + halfBase - 4).toFixed(1)} ${(waist + (97 - waist) * 0.5).toFixed(1)} ${(50 + halfWaist).toFixed(1)} ${waist.toFixed(1)} Q ${(50 + halfWaist + 4).toFixed(1)} ${(waist * 0.6).toFixed(1)} ${(50 + halfTop).toFixed(1)} 0 Z`}
        fill={p.stone[1]}
        {...ink(p, 2.4)}
      />
      {/* Flowstone ribs down one side. */}
      <g {...mark(p.stone[0], 1.6, 0.5)}>
        <path
          d={`M ${(50 - halfTop * 0.5).toFixed(1)} 8 Q ${(50 - halfWaist * 0.6).toFixed(1)} ${waist.toFixed(1)} ${(50 - halfBase * 0.6).toFixed(1)} 92`}
        />
        <path
          d={`M ${(50 + halfTop * 0.4).toFixed(1)} 12 Q ${(50 + halfWaist * 0.5).toFixed(1)} ${waist.toFixed(1)} ${(50 + halfBase * 0.5).toFixed(1)} 90`}
        />
      </g>
      <Sheen
        d={`M ${(50 + halfTop * 0.7).toFixed(1)} 6 Q ${(50 + halfWaist * 0.9).toFixed(1)} ${waist.toFixed(1)} ${(50 + halfBase * 0.8).toFixed(1)} 94`}
        width={3}
        opacity={0.18}
      />
    </g>
  );
};

/** Still pool, lit from below by whatever is in the water. */
export const CavePool: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <path d={lobed(50, 82, 47, 15, 10, rng, 0.18)} fill={p.stone[0]} {...ink(p, 2.3)} />
      <path d={lobed(50, 82, 37, 10, 9, rng, 0.16)} fill={p.accents[1]} opacity={0.55} stroke="none" />
      <path d={lobed(50, 82, 24, 6, 8, rng, 0.2)} fill={p.accents[2]} opacity={0.45} stroke="none" />
      <g {...mark("#ffffff", 1.5, 0.4)}>
        <path d="M32 80 q 10 -2.5 20 0 M48 87 q 9 -2.5 18 0" />
      </g>
    </g>
  );
};

/** Glowing fungus shelf, stepped up a rock face. */
export const GlowFungus: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={28} />
      {Array.from({ length: 4 }, (_, i) => {
        const x = 26 + i * 16 + rng() * 6;
        const y = 92 - i * 13 - rng() * 5;
        const r = 15 - i * 1.6;
        const color = p.accents[(i + 1) % p.accents.length];
        return (
          <g key={i}>
            <path
              d={`M ${(x - r).toFixed(1)} ${y.toFixed(1)} Q ${x.toFixed(1)} ${(y - r * 1.25).toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)} Z`}
              fill={color}
              {...ink(p, 1.8)}
            />
            {/* Gills, which is also where the glow reads from. */}
            <g {...mark("#ffffff", 1, 0.5)}>
              {[-0.55, -0.2, 0.2, 0.55].map((f, j) => (
                <path
                  key={j}
                  d={`M ${(x + r * f).toFixed(1)} ${y.toFixed(1)} L ${(x + r * f * 0.6).toFixed(1)} ${(y - r * 0.5).toFixed(1)}`}
                />
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
};
