import { useCallback, useEffect, useState } from "react";

import PageMeta from "@/components/layout/page-meta";
import LabPlate, { type Variant } from "@/components/art-lab/lab-plate";
import { Button, Card, PageHeader } from "@/components/ui";
import type { Pokemon } from "@/lib/pokemon";

/**
 * Throwaway comparison page.
 *
 * Renders the same seeded plate and the same Pokemon three ways, so the art
 * direction for Hide & Seek can be chosen by eye rather than by description.
 * Delete this route, components/art-lab/ and the losing variant once the
 * decision is made.
 */

const PLATE_W = 1180;
const PLATE_H = 560;
const SPRITES = 70;

const VARIANTS: { id: Variant; title: string; note: string }[] = [
  {
    id: "current",
    title: "A — What ships today",
    note: "Hand-coded props, one hue per theme, uniform random scatter. Shown at the same size as the others for comparison; in the game it's a 1.9x plate you pan around.",
  },
  {
    id: "openmoji",
    title: "B — Vendored SVG pack (OpenMoji) + composition",
    note: "26 real SVG files committed under public/art/openmoji (CC BY-SA 4.0), placed by the new composer: landmarks, single-species patches, a path and glades for negative space, foreground framing.",
  },
  {
    id: "rich",
    title: "C — Upgraded procedural props + composition",
    note: "Same composer, but props are generated per instance from a seed: lobed foliage outlines, needle fringe, pinnae on ferns, petalled blooms, their own colours.",
  },
];

export default function ArtLab() {
  const [pool, setPool] = useState<Pokemon[]>([]);
  const [seed, setSeed] = useState(1234);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/pokemon?random=${SPRITES}&spritesOnly=1`);
    const data = await res.json();
    setPool((data.pokemon ?? []) as Pokemon[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <PageMeta title="Art lab" description="Scene art direction comparison." />
      <main className="mx-auto min-h-screen max-w-[1240px] px-4 py-8">
        <PageHeader
          title="Art lab"
          subtitle="Same seed, same Pokémon, three art directions. Pick one."
        >
          <Button variant="primary" onClick={() => setSeed((s) => s + 1)}>
            New seed
          </Button>
          <Button variant="secondary" onClick={() => void load()}>
            New Pokémon
          </Button>
        </PageHeader>

        {loading && (
          <Card padding="lg" className="text-center text-text-muted">
            Loading sprites…
          </Card>
        )}

        {!loading &&
          VARIANTS.map((v) => (
            <section key={v.id} className="mb-10">
              <h2 className="mb-1 text-xl font-bold text-text">{v.title}</h2>
              <p className="mb-3 max-w-3xl text-sm text-text-muted">{v.note}</p>
              <div className="overflow-hidden rounded-card ring-1 ring-black/10">
                <LabPlate
                  variant={v.id}
                  width={PLATE_W}
                  height={PLATE_H}
                  seed={seed}
                  pool={pool}
                />
              </div>
            </section>
          ))}
      </main>
    </>
  );
}
