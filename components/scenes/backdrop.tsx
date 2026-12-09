import type { Composition } from "./composition";
import type { Theme } from "./types";

interface Props {
  theme: Theme;
  width: number;
  height: number;
  /** The composer's path and glades, so the ground shows where they are. */
  composition: Composition;
}

/**
 * Background layer: sky, distant ridges, the ground plane, the trail and the
 * glades, plus the atmospheric depth that sells the recession.
 *
 * The trail and glades are the point. The composer already keeps props out of
 * them, but an empty corridor over flat paint just reads as a gap; painting the
 * ground differently there is what turns the negative space into a path through
 * somewhere.
 *
 * Ids here are safe to use — exactly one backdrop renders per scene, unlike the
 * props, which render in the hundreds and so avoid ids entirely.
 */
function Backdrop({ theme, width, height, composition }: Props) {
  const { palette: p, horizon } = theme;
  const horizonY = height * horizon;
  const groundH = height - horizonY;
  const uid = theme.id;

  /** A rolling ridge so the horizon is never a ruler-straight line. */
  const ridge = (amplitude: number, lift: number, phase: number) => {
    const pts: string[] = [`0 ${horizonY}`];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const x = (width / steps) * i;
      const y =
        horizonY - lift - Math.sin((i / steps) * Math.PI * 2.4 + phase) * amplitude;
      pts.push(`${x} ${y}`);
    }
    pts.push(`${width} ${horizonY}`);
    return `M${pts.join(" L")} Z`;
  };

  /**
   * The trail, as a closed polygon walked down one verge and back up the other.
   * Twenty-four steps is plenty: the spline is smooth and the edge gets a
   * deliberate wobble anyway.
   */
  const trail = () => {
    const steps = 24;
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const d = i / steps;
      const y = horizonY + groundH * d;
      const cx = composition.pathX(d);
      const hw = composition.pathHalfWidth(d);
      // A touch of wobble per step, so the verge isn't drafted with a compass.
      const wob = Math.sin(d * 11) * hw * 0.12;
      left.push(`${(cx - hw + wob).toFixed(1)} ${y.toFixed(1)}`);
      right.push(`${(cx + hw - wob).toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
  };

  const rays = theme.id === "forest" || theme.id === "cave";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0"
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky[0]} />
          <stop offset="100%" stopColor={p.sky[1]} />
        </linearGradient>
        <linearGradient id={`ground-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.ground[0]} />
          <stop offset="100%" stopColor={p.ground[1]} />
        </linearGradient>
        {/*
          Atmospheric perspective: distance washes toward the sky's colour and
          loses contrast. Strongest at the horizon, gone by the foreground.
        */}
        <linearGradient id={`haze-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.atmosphere} stopOpacity={0.85} />
          <stop offset="35%" stopColor={p.atmosphere} stopOpacity={0.4} />
          <stop offset="100%" stopColor={p.atmosphere} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="0" r="0.8">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={width} height={horizonY} fill={`url(#sky-${uid})`} />
      <rect x={0} y={0} width={width} height={horizonY} fill={`url(#glow-${uid})`} />

      {/* Two ridge bands: the far one hazier, which reads as depth. */}
      <path d={ridge(26, 30, uid.length)} fill={p.distant} opacity={0.5} />
      <path d={ridge(16, 10, uid.length + 2)} fill={p.distant} />

      <rect
        x={0}
        y={horizonY}
        width={width}
        height={groundH}
        fill={`url(#ground-${uid})`}
      />

      {/* Glades: worn, lighter ground where the composer left a hole. */}
      {composition.clearings.map((c, i) => (
        <ellipse
          key={i}
          cx={c.x}
          cy={c.y}
          rx={c.r * 1.15}
          ry={c.r * 0.62}
          fill={p.path}
          opacity={0.2}
        />
      ))}

      {/* The trail: a soft edge under a brighter core. */}
      <path d={trail()} fill={p.path} opacity={0.28} />
      <path d={trail()} fill={p.path} opacity={0.3} transform="scale(0.985)" />

      {/* Ground texture: long strokes that compress toward the horizon. */}
      {Array.from({ length: 9 }).map((_, i) => {
        const t = (i + 1) / 10;
        const y = horizonY + groundH * t * t;
        return (
          <path
            key={i}
            d={`M0 ${y} Q${width / 2} ${y - 14 * t} ${width} ${y}`}
            fill="none"
            stroke={p.ink}
            strokeWidth={1}
            opacity={0.06}
          />
        );
      })}

      {rays && (
        <g opacity={0.14}>
          {[0.12, 0.34, 0.58, 0.8].map((at, i) => {
            const x = width * at;
            const spread = width * 0.06;
            return (
              <path
                key={i}
                d={`M${x} 0 L${x + spread} 0 L${x + spread * 2.4} ${horizonY * 1.9} L${x - spread * 0.6} ${horizonY * 1.9} Z`}
                fill="#ffffff"
              />
            );
          })}
        </g>
      )}

      {/* Haze sits over the ground near the horizon, under every prop. */}
      <rect
        x={0}
        y={horizonY - 8}
        width={width}
        height={groundH * 0.55}
        fill={`url(#haze-${uid})`}
      />
    </svg>
  );
}

export default Backdrop;
