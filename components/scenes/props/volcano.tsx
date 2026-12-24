import { Base, ink, lobed, mark, rngFor, type PropComponent } from "./shared";

/** Shapes that only read as a volcano. Everything else is in generic.tsx. */

/**
 * Basalt columns: a landmark. Hexagonal jointing, so the cliff reads as basalt
 * rather than as a grey block — each column gets its own height and shade.
 */
export const BasaltColumns: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const cols = 5 + Math.floor(rng() * 3);
  const w = 96 / cols;
  return (
    <g>
      <Base p={p} rx={46} />
      {Array.from({ length: cols }, (_, i) => {
        const x = 2 + i * w;
        const top = 18 + rng() * 40;
        const cap = 5 + rng() * 4;
        return (
          <g key={i}>
            <path
              d={`M ${x.toFixed(1)} 97 L ${x.toFixed(1)} ${(top + cap).toFixed(1)} L ${(x + w / 2).toFixed(1)} ${top.toFixed(1)} L ${(x + w).toFixed(1)} ${(top + cap).toFixed(1)} L ${(x + w).toFixed(1)} 97 Z`}
              fill={i % 2 ? p.stone[0] : p.stone[1]}
              {...ink(p, 2.2)}
            />
            {/* Top facet, catching the light from the vents. */}
            <path
              d={`M ${x.toFixed(1)} ${(top + cap).toFixed(1)} L ${(x + w / 2).toFixed(1)} ${top.toFixed(1)} L ${(x + w).toFixed(1)} ${(top + cap).toFixed(1)} Z`}
              fill={p.accents[0]}
              opacity={0.22}
            />
            {/* Horizontal joints. */}
            <g {...mark(p.ink, 1.3, 0.4)}>
              {Array.from({ length: 3 }, (_, k) => {
                const y = top + cap + ((97 - top - cap) * (k + 1)) / 4;
                return (
                  <path
                    key={k}
                    d={`M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + w).toFixed(1)} ${y.toFixed(1)}`}
                  />
                );
              })}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Fumarole: a cracked cone with smoke and a glowing throat. */
export const SmokeVent: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const glow = p.accents[0];
  return (
    <g>
      <Base p={p} rx={40} />
      <path
        d={`M 8 97 Q ${(22 + rng() * 6).toFixed(1)} ${(60 + rng() * 8).toFixed(1)} 36 48 L 64 48 Q ${(78 - rng() * 6).toFixed(1)} ${(60 + rng() * 8).toFixed(1)} 92 97 Z`}
        fill={p.stone[0]}
        {...ink(p, 2.4)}
      />
      <path d="M 8 97 Q 22 62 36 48 L 46 48 L 30 97 Z" fill="#ffffff" opacity={0.1} />
      {/* The throat. */}
      <ellipse cx={50} cy={48} rx={15} ry={5.5} fill={glow} {...ink(p, 2)} />
      <ellipse cx={50} cy={48} rx={8} ry={2.8} fill={p.accents[2]} />
      {/* Glowing cracks running down the cone. */}
      <g {...mark(glow, 2, 0.8)}>
        <path d={`M ${(40 + rng() * 6).toFixed(1)} 54 L ${(30 + rng() * 8).toFixed(1)} 86`} />
        <path d={`M ${(60 - rng() * 6).toFixed(1)} 56 L ${(70 - rng() * 8).toFixed(1)} 88`} />
      </g>
      {/* Smoke: stacked translucent lobes, no gradients. */}
      <g fill={p.stone[1]} stroke="none">
        {Array.from({ length: 4 }, (_, i) => {
          const t = i / 3;
          return (
            <path
              key={i}
              d={lobed(50 + (rng() - 0.5) * 22, 36 - t * 30, 12 + t * 12, 8 + t * 9, 8, rng, 0.3)}
              opacity={0.3 - t * 0.17}
            />
          );
        })}
      </g>
    </g>
  );
};

/** Lava flow: a crusted channel with molten cracks showing through. */
export const LavaFlow: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const glow = p.accents[0];
  return (
    <g>
      <path d={lobed(50, 84, 48, 14, 11, rng, 0.2)} fill={p.stone[0]} {...ink(p, 2.3)} />
      {/* The molten core, then the crust plates floating on it. */}
      <path d={lobed(50, 84, 38, 9, 10, rng, 0.18)} fill={glow} stroke="none" />
      <path d={lobed(50, 84, 30, 6, 9, rng, 0.2)} fill={p.accents[2]} opacity={0.75} stroke="none" />
      <g fill={p.stone[1]} {...ink(p, 1.4)} opacity={0.92}>
        {Array.from({ length: 5 }, (_, i) => (
          <path
            key={i}
            d={lobed(
              16 + i * 18 + rng() * 6,
              82 + (rng() - 0.5) * 8,
              7 + rng() * 5,
              4 + rng() * 3,
              6,
              rng,
              0.3,
            )}
          />
        ))}
      </g>
    </g>
  );
};

/** Ember cluster: cinders with heat still in them. */
export const EmberCluster: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      {Array.from({ length: 5 + Math.floor(rng() * 4) }, (_, i) => {
        const x = 14 + rng() * 72;
        const y = 74 + rng() * 22;
        const r = 4 + rng() * 5;
        const hot = rng() > 0.45;
        return (
          <g key={i}>
            {hot && <circle cx={x} cy={y} r={r * 2.4} fill={p.accents[0]} opacity={0.18} />}
            <path
              d={lobed(x, y, r, r * 0.78, 6, rng, 0.3)}
              fill={hot ? p.accents[0] : p.stone[0]}
              {...ink(p, 1.4)}
            />
            {hot && <circle cx={x} cy={y} r={r * 0.4} fill={p.accents[2]} />}
          </g>
        );
      })}
    </g>
  );
};

/** Charred tuft: what is left of ground cover near the vents. */
export const CinderTuft: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const blades = 6 + Math.floor(rng() * 4);
  return (
    <g>
      {Array.from({ length: blades }, (_, i) => {
        const x0 = 24 + (i / blades) * 52 + rng() * 5;
        const dir = x0 < 50 ? -1 : 1;
        const h = 22 + rng() * 30;
        return (
          <path
            key={i}
            d={`M ${x0.toFixed(1)} 98 Q ${(x0 + dir * 5).toFixed(1)} ${(98 - h * 0.6).toFixed(1)} ${(x0 + dir * (8 + rng() * 9)).toFixed(1)} ${(98 - h).toFixed(1)}`}
            fill="none"
            stroke={i === 0 ? p.accents[0] : p.foliage[i % 2 ? 0 : 1]}
            strokeWidth={2.8}
            strokeLinecap="round"
            opacity={i === 0 ? 0.8 : 1}
          />
        );
      })}
    </g>
  );
};
