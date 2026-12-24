import { Base, Sheen, ink, lobed, mark, rngFor, type PropComponent } from "./shared";

/** Shapes that only read as a graveyard. Everything else is in generic.tsx. */

/** Headstone: rounded or shouldered, weathered, with worn inscription lines. */
export const Tomb: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const halfW = 26 + rng() * 8;
  const top = 26 + rng() * 10;
  const lean = (rng() - 0.5) * 7;
  const shouldered = rng() > 0.5;
  const head = shouldered
    ? `L ${(50 - halfW).toFixed(1)} ${(top + 10).toFixed(1)} Q ${(50 - halfW).toFixed(1)} ${top.toFixed(1)} ${(50 - halfW * 0.55).toFixed(1)} ${top.toFixed(1)} L ${(50 + halfW * 0.55).toFixed(1)} ${top.toFixed(1)} Q ${(50 + halfW).toFixed(1)} ${top.toFixed(1)} ${(50 + halfW).toFixed(1)} ${(top + 10).toFixed(1)}`
    : `L ${(50 - halfW).toFixed(1)} ${(top + 14).toFixed(1)} Q 50 ${(top - 8).toFixed(1)} ${(50 + halfW).toFixed(1)} ${(top + 14).toFixed(1)}`;
  return (
    <g transform={`rotate(${lean.toFixed(1)} 50 96)`}>
      <Base p={p} rx={halfW + 6} />
      <path
        d={`M ${(50 - halfW).toFixed(1)} 94 ${head} L ${(50 + halfW).toFixed(1)} 94 Z`}
        fill={p.stone[1]}
        {...ink(p, 2.4)}
      />
      {/* Lit left face, so a row of stones isn't a row of flat rectangles. */}
      <path
        d={`M ${(50 - halfW).toFixed(1)} 94 ${head} L ${(50 + halfW * 0.1).toFixed(1)} ${(top + 6).toFixed(1)} L ${(50 - halfW * 0.4).toFixed(1)} 94 Z`}
        fill="#ffffff"
        opacity={0.14}
      />
      <g {...mark(p.ink, 2, 0.3)}>
        {Array.from({ length: 3 }, (_, i) => (
          <path
            key={i}
            d={`M ${(50 - halfW * 0.55).toFixed(1)} ${(top + 26 + i * 9).toFixed(1)} L ${(50 + halfW * (0.3 + rng() * 0.25)).toFixed(1)} ${(top + 26 + i * 9).toFixed(1)}`}
          />
        ))}
      </g>
      {/* Moss creeping up from the base. */}
      <path
        d={lobed(50 - halfW * 0.5, 92, halfW * 0.5, 6, 7, rng, 0.3)}
        fill={p.foliage[1]}
        {...ink(p, 1.5)}
      />
    </g>
  );
};

/** Cross marker, weathered and tilting. */
export const TombCross: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const lean = (rng() - 0.5) * 12;
  const armY = 38 + rng() * 8;
  return (
    <g transform={`rotate(${lean.toFixed(1)} 50 96)`}>
      <Base p={p} rx={22} />
      <path d="M43 95 L43 22 L57 22 L57 95 Z" fill={p.stone[1]} {...ink(p, 2.3)} />
      <path
        d={`M 22 ${armY.toFixed(1)} L 78 ${armY.toFixed(1)} L 78 ${(armY + 14).toFixed(1)} L 22 ${(armY + 14).toFixed(1)} Z`}
        fill={p.stone[1]}
        {...ink(p, 2.3)}
      />
      <path d="M43 95 L43 22 L48 22 L48 95 Z" fill="#ffffff" opacity={0.14} />
      <g {...mark(p.stone[0], 1.4, 0.5)}>
        <path d={`M 46 ${(armY + 24).toFixed(1)} L 52 ${(armY + 40).toFixed(1)}`} />
      </g>
    </g>
  );
};

/** Mausoleum: a landmark. Pedimented doorway, columns, a mossy roof. */
export const Mausoleum: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  return (
    <g>
      <Base p={p} rx={46} />
      <path d="M12 96 L12 44 L88 44 L88 96 Z" fill={p.stone[1]} {...ink(p, 2.6)} />
      {/* Pediment. */}
      <path d="M6 46 L50 16 L94 46 Z" fill={p.stone[1]} {...ink(p, 2.6)} />
      <path d="M6 46 L50 16 L50 46 Z" fill="#ffffff" opacity={0.16} />
      {/* Columns. */}
      <g fill={p.stone[0]} {...ink(p, 1.8)}>
        {[20, 34, 66, 80].map((x) => (
          <rect key={x} x={x - 4} y={48} width={8} height={46} />
        ))}
      </g>
      {/* Doorway, dark enough to look like somewhere to hide. */}
      <path d="M42 96 L42 62 Q50 54 58 62 L58 96 Z" fill={p.ink} opacity={0.88} {...ink(p, 2)} />
      <g {...mark(p.stone[0], 1.5, 0.45)}>
        <path d="M14 70 L86 70 M14 84 L86 84" />
      </g>
      <path d={lobed(28, 44, 20, 7, 8, rng, 0.3)} fill={p.foliage[1]} {...ink(p, 1.8)} />
      <path d={lobed(72, 45, 16, 6, 7, rng, 0.3)} fill={p.foliage[2]} {...ink(p, 1.8)} />
    </g>
  );
};

/** Lantern on a post: the one warm light source on the plate. */
export const Lantern: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const glow = p.accents[2];
  const lean = (rng() - 0.5) * 6;
  return (
    <g transform={`rotate(${lean.toFixed(1)} 50 96)`}>
      <Base p={p} rx={18} />
      <path d="M47 96 L47 40 L53 40 L53 96 Z" fill={p.wood[0]} {...ink(p, 2.2)} />
      {/* Halo first, so the housing paints over it. */}
      <circle cx={50} cy={28} r={22} fill={glow} opacity={0.18} />
      <circle cx={50} cy={28} r={14} fill={glow} opacity={0.26} />
      <path d="M38 40 L40 16 L60 16 L62 40 Z" fill={glow} {...ink(p, 2.2)} />
      <path d="M36 16 L64 16 L60 9 L40 9 Z" fill={p.wood[0]} {...ink(p, 2)} />
      <g {...mark(p.ink, 1.6, 0.55)}>
        <path d="M50 16 L50 40 M39 28 L61 28" />
      </g>
      <Sheen d="M43 34 L45 20" width={2} opacity={0.5} />
    </g>
  );
};

/** Iron railing, bent and gapped. Low, so it screens without blocking. */
export const IronFence: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const bars = 7;
  return (
    <g>
      {/*
        Drawn ink-first then re-struck in stone, because on a dark plate an
        ink-only railing disappears into the ground and the prop reads as a row
        of loose pickets rather than as a fence.
      */}
      <g stroke={p.ink} strokeWidth={3.4} strokeLinecap="round" fill="none">
        {Array.from({ length: bars }, (_, i) => {
          // A missing bar or two is what stops it reading as a graphic rule.
          if (rng() > 0.86) return null;
          const x = 8 + (i / (bars - 1)) * 84;
          const top = 44 + rng() * 14;
          const bend = (rng() - 0.5) * 9;
          return (
            <g key={i}>
              <path
                d={`M ${x.toFixed(1)} 96 Q ${(x + bend * 0.5).toFixed(1)} ${((96 + top) / 2).toFixed(1)} ${(x + bend).toFixed(1)} ${top.toFixed(1)}`}
              />
              <path
                d={`M ${(x + bend).toFixed(1)} ${top.toFixed(1)} l ${(bend * 0.4).toFixed(1)} -5`}
                strokeWidth={4.4}
              />
            </g>
          );
        })}
        <path d="M6 66 Q50 61 94 66" strokeWidth={3} />
      </g>
      <g stroke={p.stone[1]} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.6}>
        <path d="M7 65 Q50 60 93 65" />
      </g>
    </g>
  );
};

/** Candle cluster, guttering. Small, warm, and a reason to look twice. */
export const Candles: PropComponent = ({ p, seed }) => {
  const rng = rngFor(seed);
  const glow = p.accents[2];
  return (
    <g>
      <Base p={p} rx={26} />
      {Array.from({ length: 3 }, (_, i) => {
        const x = 28 + i * 22 + rng() * 6;
        const h = 26 + rng() * 22;
        const w = 8 + rng() * 3;
        return (
          <g key={i}>
            <circle cx={x} cy={96 - h - 6} r={11} fill={glow} opacity={0.16} />
            <path
              d={`M ${(x - w / 2).toFixed(1)} 96 L ${(x - w / 2 + 1).toFixed(1)} ${(96 - h).toFixed(1)} L ${(x + w / 2 - 1).toFixed(1)} ${(96 - h).toFixed(1)} L ${(x + w / 2).toFixed(1)} 96 Z`}
              fill={p.stone[1]}
              {...ink(p, 1.8)}
            />
            {/* Wax run down one side. */}
            <path
              d={`M ${(x - w / 2 + 1).toFixed(1)} ${(96 - h + 3).toFixed(1)} q -2 6 0 11`}
              {...mark(p.stone[0], 1.6, 0.6)}
            />
            <path
              d={`M ${x.toFixed(1)} ${(96 - h - 9).toFixed(1)} q 3.5 4.5 0 8 q -3.5 -3.5 0 -8 Z`}
              fill={glow}
              {...ink(p, 1.2)}
            />
          </g>
        );
      })}
    </g>
  );
};
