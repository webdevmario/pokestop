import { Base, Sheen, ink, lobed, mark, rngFor, type PropComponent } from "./shared";

/** Shapes that only read as a beach. Everything else comes from generic.tsx. */

/** Palm: ringed leaning trunk under a crown of split fronds. */
export const Palm: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 26;
  const crownX = 50 + lean;
  const crownY = 24 + rng() * 8;
  const fronds = 6 + Math.floor(rng() * 3);
  return (
    <g>
      <Base p={p} rx={26} />
      <path
        d={`M 44 99 Q ${(46 + lean * 0.3).toFixed(1)} 62 ${(crownX - 4).toFixed(1)} ${crownY.toFixed(1)} L ${(crownX + 4).toFixed(1)} ${crownY.toFixed(1)} Q ${(52 + lean * 0.3).toFixed(1)} 62 56 99 Z`}
        fill={p.wood[0]}
        {...ink(p, 2.3)}
      />
      {/* Trunk rings: the one detail that separates a palm from any other pole. */}
      <g {...mark(p.wood[1], 1.6, 0.6)}>
        {Array.from({ length: 7 }, (_, i) => {
          const t = (i + 1) / 8;
          const y = 99 - t * (99 - crownY);
          const x = 50 + lean * t;
          return <path key={i} d={`M ${(x - 5).toFixed(1)} ${y.toFixed(1)} q 5 2.5 10 0`} />;
        })}
      </g>
      {Array.from({ length: fronds }, (_, i) => {
        const a = Math.PI + (i / (fronds - 1)) * Math.PI;
        const len = 32 + rng() * 14;
        const tipX = crownX + Math.cos(a) * len;
        const tipY = crownY + Math.sin(a) * len * 0.55 + 6;
        const midX = (crownX + tipX) / 2;
        const midY = Math.min(crownY, tipY) - 12 - rng() * 6;
        // A leaf blade either side of the rib, with the tips split.
        return (
          <g key={i}>
            <path
              d={`M ${crownX.toFixed(1)} ${crownY.toFixed(1)} Q ${midX.toFixed(1)} ${(midY - 6).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${midX.toFixed(1)} ${(midY + 7).toFixed(1)} ${crownX.toFixed(1)} ${crownY.toFixed(1)} Z`}
              fill={i % 2 ? p.foliage[1] : p.foliage[2]}
              {...ink(p, 2)}
            />
            <path
              d={`M ${crownX.toFixed(1)} ${crownY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`}
              {...mark(p.ink, 1.3, 0.4)}
            />
          </g>
        );
      })}
      {/* Coconuts. */}
      <g fill={p.wood[1]} {...ink(p, 1.5)}>
        <circle cx={crownX - 6} cy={crownY + 8} r={4.4} />
        <circle cx={crownX + 5} cy={crownY + 10} r={4} />
      </g>
    </g>
  );
};

/** Beach umbrella: alternating panels, a pole and a little shade pool. */
export const Umbrella: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const panels = 6;
  const cx = 50;
  /*
   * Canopy low and wide, pole short. The first pass put the canopy at the very
   * top with a pole running most of the height, and at plate scale the whole
   * prop read as a pale post — the same failure the toadstools had. The shade
   * is the thing you recognise, so it takes the top half.
   */
  const cy = 46;
  const r = 46;
  return (
    <g>
      <Base p={p} rx={30} />
      <path d="M48 98 L48 48 L52 48 L52 98 Z" fill={p.wood[1]} {...ink(p, 2)} />
      <g {...ink(p, 2.2)}>
        {Array.from({ length: panels }, (_, i) => {
          const a0 = Math.PI + (i / panels) * Math.PI;
          const a1 = Math.PI + ((i + 1) / panels) * Math.PI;
          const x0 = cx + Math.cos(a0) * r;
          const y0 = cy + Math.sin(a0) * r * 0.62 + r * 0.3;
          const x1 = cx + Math.cos(a1) * r;
          const y1 = cy + Math.sin(a1) * r * 0.62 + r * 0.3;
          return (
            <path
              key={i}
              d={`M ${cx} ${cy - 10} L ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2 + 5).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} Z`}
              fill={i % 2 ? p.accents[0] : p.accents[2]}
            />
          );
        })}
      </g>
      <circle cx={cx} cy={cy - 11} r={3} fill={p.wood[0]} {...ink(p, 1.4)} />
      <Sheen d={`M ${cx - 18} ${cy + 2} Q ${cx} ${cy - 8} ${cx + 18} ${cy + 2}`} width={2.4} opacity={0.25} />
      {rng() > 0.5 && <ellipse cx={50} cy={96} rx={26} ry={5} fill={p.ink} opacity={0.12} />}
    </g>
  );
};

/** Shell cluster: fluted fans and a spiral, on damp sand. */
export const Shells: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      {Array.from({ length: 3 }, (_, i) => {
        const x = 22 + i * 26 + rng() * 8;
        const y = 82 + rng() * 12;
        const r = 11 + rng() * 6;
        const color = p.accents[(i + Math.floor(rng() * 2)) % p.accents.length];
        if (i === 1) {
          // A spiral: nested arcs rather than a true spiral path, which costs
          // less and reads the same at this size.
          return (
            <g key={i}>
              {[1, 0.68, 0.42].map((k, j) => (
                <path
                  key={j}
                  d={`M ${(x - r * k).toFixed(1)} ${y.toFixed(1)} a ${(r * k).toFixed(1)} ${(r * k * 0.9).toFixed(1)} 0 1 1 ${(r * k * 2).toFixed(1)} 0`}
                  fill={j % 2 ? color : "#ffffff"}
                  {...ink(p, 1.5)}
                />
              ))}
            </g>
          );
        }
        return (
          <g key={i}>
            <path
              d={`M ${(x - r).toFixed(1)} ${y.toFixed(1)} Q ${x.toFixed(1)} ${(y - r * 1.5).toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)} Z`}
              fill={color}
              {...ink(p, 1.6)}
            />
            <g {...mark(p.ink, 1, 0.4)}>
              {[-0.5, 0, 0.5].map((f, j) => (
                <path
                  key={j}
                  d={`M ${(x + r * f).toFixed(1)} ${y.toFixed(1)} L ${(x + r * f * 0.5).toFixed(1)} ${(y - r * 1.1).toFixed(1)}`}
                />
              ))}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Starfish, flat on the sand. */
export const Starfish: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const cx = 50;
  const cy = 76;
  const r = 30;
  const rot = rng() * 72;
  const color = p.accents[Math.floor(rng() * p.accents.length)];
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((i / 10) * 360 + rot) * (Math.PI / 180);
    const rad = i % 2 ? r * 0.4 : r;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad * 0.78).toFixed(1)}`);
  }
  return (
    <g>
      <ellipse cx={cx} cy={cy + r * 0.6} rx={r * 0.8} ry={r * 0.16} fill={p.ink} opacity={0.14} />
      <path d={`M${pts.join(" L")} Z`} fill={color} {...ink(p, 2)} />
      <g fill="#ffffff" opacity={0.45}>
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx={cx + (rng() - 0.5) * r} cy={cy + (rng() - 0.5) * r * 0.7} r={1.6} />
        ))}
      </g>
    </g>
  );
};

/** Coral fan: branching arms, bleached at the tips. */
export const Coral: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const arms: React.JSX.Element[] = [];
  const grow = (x: number, y: number, angle: number, len: number, w: number, depth: number) => {
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;
    arms.push(
      <path
        key={arms.length}
        d={`M ${x.toFixed(1)} ${y.toFixed(1)} Q ${((x + x2) / 2 + (rng() - 0.5) * 5).toFixed(1)} ${((y + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
        fill="none"
        stroke={depth === 0 ? "#ffffff" : p.accents[0]}
        strokeWidth={w}
        strokeLinecap="round"
        opacity={depth === 0 ? 0.85 : 1}
      />,
    );
    if (depth === 0) return;
    grow(x2, y2, angle - 0.5 - rng() * 0.3, len * 0.66, w * 0.7, depth - 1);
    grow(x2, y2, angle + 0.5 + rng() * 0.3, len * 0.66, w * 0.7, depth - 1);
  };
  grow(50, 96, -Math.PI / 2, 30, 8, 2);
  return (
    <g>
      <Base p={p} rx={24} />
      {arms}
    </g>
  );
};

/** Tide pool: wet rim, still water, a ripple or two. */
export const Tidepool: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <path d={lobed(50, 80, 46, 17, 9, rng, 0.16)} fill={p.stone[0]} {...ink(p, 2.3)} />
      <path d={lobed(50, 80, 36, 12, 8, rng, 0.14)} fill={p.sky[0]} stroke="none" />
      <path d={lobed(50, 80, 36, 12, 8, rng, 0.14)} fill={p.accents[2]} opacity={0.4} stroke="none" />
      <g {...mark("#ffffff", 1.6, 0.5)}>
        <path d="M30 78 q 10 -3 20 0 M46 85 q 9 -3 18 0" />
      </g>
    </g>
  );
};
