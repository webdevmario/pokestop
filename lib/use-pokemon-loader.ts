import { useCallback, useEffect, useRef, useState } from "react";

import type { Pokemon } from "@/lib/pokemon";

export interface PokemonResult {
  pokemon: Pokemon[];
  /** How many rows match in all, not just on this page. */
  total: number;
}

async function fetchPokemon(params: Record<string, string>, signal: AbortSignal): Promise<PokemonResult> {
  const res = await fetch(`/api/pokemon?${new URLSearchParams(params)}`, { signal });
  if (!res.ok) throw new Error(`/api/pokemon answered ${res.status}`);
  return (await res.json()) as PokemonResult;
}

/**
 * Loads rows for a screen and says whether it's loading or failed.
 *
 * A newer request, `cancel`, or leaving the page drops the one before it, so a
 * slow answer can never replace a newer one.
 */
export function usePokemonLoader(initial: "idle" | "loading" = "idle") {
  const [status, setStatus] = useState<"idle" | "loading" | "failed">(initial);
  const request = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    request.current?.abort();
    setStatus("idle");
  }, []);

  /** Never rejects: an error from the request or from `onLoaded` ends in `failed`. */
  const load = useCallback(
    async (params: Record<string, string>, onLoaded: (data: PokemonResult) => void) => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      setStatus("loading");

      try {
        const data = await fetchPokemon(params, controller.signal);
        if (controller.signal.aborted) return;
        onLoaded(data);
        setStatus("idle");
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Couldn't load Pokémon", err);
        setStatus("failed");
      }
    },
    [],
  );

  useEffect(() => () => request.current?.abort(), []);

  return { loading: status === "loading", failed: status === "failed", load, cancel };
}
