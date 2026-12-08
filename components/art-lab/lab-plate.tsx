import { useMemo } from "react";

import { generateProps, placeMons } from "@/components/scenes/layout";
import SceneStage from "@/components/scenes/scene-stage";
import { themeById } from "@/components/scenes/themes";
import type { SceneItem } from "@/components/scenes/types";
import { getSpriteUrl, type Pokemon } from "@/lib/pokemon";

import { compose, placeSprites, type CatalogEntry } from "./composition";
import { RICH_CATALOG, RICH_PROPS } from "./rich-props";
import openmoji from "@/public/art/openmoji/manifest.json";

export type Variant = "current" | "openmoji" | "rich";

interface Props {
  variant: Variant;
  width: number;
  height: number;
  seed: number;
  pool: Pokemon[];
}

const HORIZON = 0.26;

/** Sky, ground, the path cut through it, and the glades. */
function LabBackdrop({
  width,
  height,
  pathX,
  pathHalfWidth,
  clearings,
}: {
  width: number;
  height: number;
  pathX: (d: number) => number;
  pathHalfWidth: (d: number) => number;
  clearings: { x: number; y: number; r: number }[];
}) {
  const horizonY = height * HORIZON;
  const groundH = height - horizonY;

  const steps = 24;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const d = i / steps;
    const y = horizonY + groundH * d;
    left.push(`${(pathX(d) - pathHalfWidth(d)).toFixed(1)},${y.toFixed(1)}`);
    right.push(`${(pathX(d) + pathHalfWidth(d)).toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <svg
      className="absolute inset-0"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
    >
      <defs>
        <linearGradient id="lab-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe6ff" />
          <stop offset="100%" stopColor="#e8f6e2" />
        </linearGradient>
        <linearGradient id="lab-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9ccb7c" />
          <stop offset="100%" stopColor="#5f9f4a" />
        </linearGradient>
      </defs>

      <rect width={width} height={horizonY + 2} fill="url(#lab-sky)" />
      <rect y={horizonY} width={width} height={groundH} fill="url(#lab-ground)" />

      {/* Rolling tonal bands, so the ground isn't one flat fill. */}
      <path
        d={`M0 ${horizonY} Q ${width * 0.25} ${horizonY - 14} ${width * 0.5} ${horizonY + 4} T ${width} ${horizonY - 6} L ${width} ${horizonY + 70} L 0 ${horizonY + 70} Z`}
        fill="#8bbd6d"
        opacity={0.75}
      />
      <path
        d={`M0 ${horizonY + groundH * 0.45} Q ${width * 0.3} ${horizonY + groundH * 0.36} ${width * 0.62} ${horizonY + groundH * 0.48} T ${width} ${horizonY + groundH * 0.42} L ${width} ${height} L 0 ${height} Z`}
        fill="#55963f"
        opacity={0.35}
      />

      {clearings.map((c, i) => (
        <ellipse
          key={i}
          cx={c.x}
          cy={c.y}
          rx={c.r}
          ry={c.r * 0.62}
          fill="#a8d487"
          opacity={0.55}
        />
      ))}

      <polygon
        points={[...left, ...right.reverse()].join(" ")}
        fill="#d8c08a"
        opacity={0.85}
      />
      <polygon
        points={[...left, ...right.reverse()].join(" ")}
        fill="none"
        stroke="#b99d6a"
        strokeWidth={2}
        opacity={0.5}
      />
    </svg>
  );
}

function ComposedPlate({
  variant,
  width,
  height,
  seed,
  pool,
}: {
  variant: "openmoji" | "rich";
  width: number;
  height: number;
  seed: number;
  pool: Pokemon[];
}) {
  const catalog: CatalogEntry[] =
    variant === "rich"
      ? RICH_CATALOG
      : (openmoji.props as CatalogEntry[]);

  const srcByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of openmoji.props) map.set(p.name, p.src);
    return map;
  }, []);

  const composition = useMemo(
    () => compose({ width, height, horizon: HORIZON, seed, catalog, baseUnit: 92 }),
    [width, height, seed, catalog]
  );

  const sprites = useMemo(
    () =>
      placeSprites({
        entries: pool,
        composition,
        width,
        height,
        horizon: HORIZON,
        seed,
        size: 46,
      }),
    [pool, composition, width, height, seed]
  );

  /*
   * OpenMoji art is already multicoloured, so the full per-patch hue shift
   * turns sunflowers blue. The procedural props are authored in one key per
   * species and take the whole shift.
   */
  const hueScale = variant === "rich" ? 1 : 0.45;

  type Node =
    | { kind: "prop"; z: number; el: JSX.Element }
    | { kind: "sprite"; z: number; el: JSX.Element };

  const nodes: Node[] = [];

  for (const p of composition.props) {
    const filter = `hue-rotate(${(p.hue * hueScale).toFixed(0)}deg) saturate(${p.saturate.toFixed(2)}) brightness(${p.brightness.toFixed(2)})`;
    const style: React.CSSProperties = {
      position: "absolute",
      left: p.x - p.w / 2,
      top: p.y - p.h,
      width: p.w,
      height: p.h,
      zIndex: p.z,
      filter,
      transform: p.flipX ? "scaleX(-1)" : undefined,
      pointerEvents: "none",
    };

    if (variant === "openmoji") {
      const src = srcByName.get(p.name);
      if (!src) continue;
      nodes.push({
        kind: "prop",
        z: p.z,
        el: (
          // eslint-disable-next-line @next/next/no-img-element -- vendored
          // static SVGs, already the right size; next/image adds nothing.
          <img key={p.id} src={src} alt="" style={style} draggable={false} />
        ),
      });
    } else {
      const Component = RICH_PROPS[p.name];
      if (!Component) continue;
      nodes.push({
        kind: "prop",
        z: p.z,
        el: (
          <svg
            key={p.id}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={style}
          >
            <Component seed={Number(p.id.slice(1)) + seed} />
          </svg>
        ),
      });
    }
  }

  for (const s of sprites) {
    nodes.push({
      kind: "sprite",
      z: s.z,
      el: (
        // eslint-disable-next-line @next/next/no-img-element -- dozens of
        // ~1KB game sprites per plate, already at their native size.
        <img
          key={`s-${s.entry.id}-${s.x.toFixed(0)}-${s.y.toFixed(0)}`}
          src={getSpriteUrl(s.entry.id)}
          alt=""
          draggable={false}
          style={{
            position: "absolute",
            left: s.x - s.size / 2,
            top: s.y - s.size,
            width: s.size,
            height: s.size,
            zIndex: s.z,
            imageRendering: "pixelated",
            filter: "drop-shadow(0 2px 2px rgb(0 0 0 / 0.35))",
            transform: s.flipX ? "scaleX(-1)" : undefined,
            pointerEvents: "none",
          }}
        />
      ),
    });
  }

  nodes.sort((a, b) => a.z - b.z);

  return (
    <div
      className="relative overflow-hidden rounded-card"
      style={{ width, height }}
    >
      <LabBackdrop
        width={width}
        height={height}
        pathX={composition.pathX}
        pathHalfWidth={composition.pathHalfWidth}
        clearings={composition.clearings}
      />
      {nodes.map((n) => n.el)}
    </div>
  );
}

/** Today's plate, generated exactly as /hideandseek does it. */
function CurrentPlate({
  width,
  height,
  seed,
  pool,
}: {
  width: number;
  height: number;
  seed: number;
  pool: Pokemon[];
}) {
  const theme = themeById("forest");

  const items = useMemo<SceneItem[]>(() => {
    const props = generateProps(theme, width, height, seed, 1);
    const mons = placeMons({
      targets: [],
      decoys: pool,
      sceneW: width,
      sceneH: height,
      theme,
      seed,
      baseSize: 38,
    });
    return [...props, ...mons].sort((a, b) => a.z - b.z);
  }, [theme, width, height, seed, pool]);

  return (
    <div className="overflow-hidden rounded-card" style={{ width, height }}>
      <SceneStage
        theme={theme}
        width={width}
        height={height}
        items={items}
        foundIds={new Set()}
        onMonClick={() => {}}
        onMissClick={() => {}}
        animate={false}
        seed={seed}
      />
    </div>
  );
}

export default function LabPlate({ variant, width, height, seed, pool }: Props) {
  if (variant === "current") {
    return <CurrentPlate width={width} height={height} seed={seed} pool={pool} />;
  }
  return (
    <ComposedPlate
      variant={variant}
      width={width}
      height={height}
      seed={seed}
      pool={pool}
    />
  );
}
