import { parsePackQuery, queryPack, type Pack } from "@webdevmario/pack-play";
import type { NextApiRequest, NextApiResponse } from "next";
import path from "path";
import fs from "fs";

import {
  createPokemonPack,
  type Pokemon,
  type PokemonEntity,
} from "@/lib/pokemon";

export type { Pokemon };

interface PokemonFile {
  _meta: {
    fetchedAt: string;
    rowCount: number;
    sourceSchemaVersion: string;
    source: string;
  };
  pokemon: Pokemon[];
}

let cachedPack: Pack<PokemonEntity> | null = null;

function loadPack(): Pack<PokemonEntity> {
  if (cachedPack) return cachedPack;
  const filePath = path.join(process.cwd(), "data", "pokemon.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  const file: PokemonFile = JSON.parse(raw);
  cachedPack = createPokemonPack(file.pokemon);
  return cachedPack;
}

/**
 * Strips the engine's derived fields back off before serializing. They are all
 * computed from `id`, so sending them would roughly double the payload of a
 * 500-row hide & seek draw to say nothing new.
 */
function toRow({
  imageUrl: _imageUrl,
  artUrl: _artUrl,
  facets: _facets,
  ...row
}: PokemonEntity): Pokemon {
  return row;
}

/**
 * Filtering, sampling and pagination all live in the engine's `queryPack`, so
 * this route is just the HTTP edge: parse, query, map the result onto a status.
 *
 * Every facet the pack declares is a filter param under its own key, which is
 * why `?type=` and `?generation=` work without being named here — and why
 * `?region=` and `?color=` now work too.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  const pack = loadPack();
  const result = queryPack(pack, parsePackQuery(pack, req.query));

  if (!result.ok) {
    return res.status(result.status).json({ error: result.error });
  }

  res
    .status(200)
    .json({ pokemon: result.entities.map(toRow), total: result.total });
}
