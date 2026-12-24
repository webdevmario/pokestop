import type { NextApiRequest, NextApiResponse } from "next";
import { describe, expect, it } from "vitest";

import { composeScene, placeMons } from "@/components/scenes/composition";
import { THEMES } from "@/components/scenes/themes";
import data from "@/data/pokemon.json";
import { IDS_WITHOUT_SPRITE, toEntity, type Pokemon } from "@/lib/pokemon";
import handler from "@/pages/api/pokemon";
import { decimetersToFeetAndInches, hectogramsToPounds } from "@/services/unit-conversion.service";

const rows = data.pokemon as Pokemon[];

function call(query: NextApiRequest["query"]) {
  const answer = { status: 200, body: undefined as unknown };
  const res = {
    status(code: number) {
      answer.status = code;
      return res;
    },
    json(body: unknown) {
      answer.body = body;
      return res;
    },
    setHeader: () => res,
  };
  void handler({ method: "GET", query } as NextApiRequest, res as unknown as NextApiResponse);
  return { status: answer.status, body: answer.body as { pokemon: Pokemon[]; total: number } };
}

describe("unit conversion", () => {
  it("never shows 12 inches", () => {
    expect(decimetersToFeetAndInches(3)).toBe("1 ft. 0 in");
    for (const { height } of rows) expect(decimetersToFeetAndInches(height)).not.toContain(" 12 in");
  });

  it("rounds up", () => {
    expect(decimetersToFeetAndInches(7)).toBe("2 ft. 4 in");
    expect(hectogramsToPounds(69)).toBe(16);
  });
});

describe("the Pokémon API", () => {
  it("pages through the list", () => {
    const { status, body } = call({ limit: "20", offset: "40" });
    expect(status).toBe(200);
    expect(body.total).toBe(rows.length);
    expect(body.pokemon.map((p) => p.id)).toEqual(rows.slice(40, 60).map((p) => p.id));
  });

  it("combines filters", () => {
    const { body } = call({ type: "fire", generation: "generation-i" });
    const expected = rows.filter((p) => p.types.includes("fire") && p.generation === "generation-i");
    expect(body.pokemon.map((p) => p.id)).toEqual(expected.map((p) => p.id));
  });

  it("never samples a Pokémon without a sprite", () => {
    const { body } = call({ random: "500", spritesOnly: "1" });
    expect(new Set(body.pokemon.map((p) => p.id)).size).toBe(500);
    expect(body.pokemon.some((p) => IDS_WITHOUT_SPRITE.has(p.id))).toBe(false);
  });

  it("sends only the stored fields", () => {
    const [first] = call({ limit: "1" }).body.pokemon;
    expect(first).toEqual(rows[0]);
  });

  it("refuses a sample of a page", () => {
    expect(call({ random: "5", offset: "10" }).status).toBe(400);
  });
});

describe("toEntity", () => {
  it("gives every filter a value", () => {
    for (const row of rows) {
      const { facets } = toEntity(row);
      for (const key of ["type", "generation", "region", "color"])
        expect(facets[key], row.name).toBeDefined();
    }
  });
});

describe("a Hide & Seek scene", () => {
  const plate = { width: 1600, height: 1100, seed: 4242 };
  const targets = rows.slice(0, 8);
  const decoys = rows.slice(8, 160);

  it.each(THEMES)("$id places every Pokémon once, on the ground", (theme) => {
    const composition = composeScene({ theme, ...plate });
    const mons = placeMons({
      targets,
      decoys,
      composition,
      sceneW: plate.width,
      sceneH: plate.height,
      theme,
      seed: plate.seed,
      baseSize: 38,
    });

    const ids = (list: Pokemon[]) => list.map((p) => p.id).sort((a, b) => a - b);
    expect(ids(mons.map((m) => m.pokemon))).toEqual(ids([...targets, ...decoys]));
    expect(ids(mons.filter((m) => m.isTarget).map((m) => m.pokemon))).toEqual(ids(targets));
    for (const mon of mons) {
      expect(mon.x).toBeGreaterThan(0);
      expect(mon.x).toBeLessThan(plate.width);
      expect(mon.y).toBeGreaterThan(plate.height * theme.horizon);
      expect(mon.y).toBeLessThanOrEqual(plate.height);
    }
  });

  it("is the same every time for the same seed", () => {
    const [theme] = THEMES;
    expect(JSON.stringify(composeScene({ theme, ...plate }).props)).toBe(
      JSON.stringify(composeScene({ theme, ...plate }).props),
    );
  });
});
