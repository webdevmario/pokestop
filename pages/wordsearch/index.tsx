import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import LoadError from "@/components/layout/load-error";
import PageMeta from "@/components/layout/page-meta";
import {
  buildWordSearch,
  isStraightLine,
  matchSelection,
  wordSearchCandidates,
  type PlacedWord,
} from "@webdevmario/pack-play";
import { Button, Card, PageHeader, Skeleton, WinBanner } from "@webdevmario/pack-play/ui";
import { useReducedMotion } from "@webdevmario/pack-play/hooks";

import { toEntities } from "@/lib/pokemon";
import { usePokemonLoader } from "@/lib/use-pokemon-loader";

const GRID_SIZE = 14;
const WORD_COUNT = 8;

/**
 * Rows to sample per puzzle. More than WORD_COUNT on purpose: the candidate
 * filter rejects form names and anything that isn't letters-only, and a word
 * that won't fit the grid is dropped too.
 */
const SAMPLE_SIZE = 20;

/**
 * Soft hues for the found-word overlays, assigned by word index so a word keeps
 * its colour for the life of the puzzle. Chosen to read on the dark grid at low
 * opacity — this is annotation, so none of them compete with the letters.
 */
const OVERLAY_COLORS = [
  "#f0a3a3", // rose
  "#f0cf8f", // amber
  "#9fd8a4", // green
  "#8fd4d0", // teal
  "#a3bdf0", // blue
  "#c4a8ee", // violet
];

/**
 * Vibration patterns. Android honours these; iOS Safari has no Vibration API at
 * all, so `vibrate` is simply absent and both calls no-op.
 */
const BUZZ_FOUND = [20, 30, 40];
const BUZZ_WIN = [20, 40, 20, 40, 100];

function buzz(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Blocked by permissions policy (e.g. a cross-origin frame). Non-essential.
  }
}

function WordsearchScreen() {
  const [grid, setGrid] = useState<string[][]>([]);
  const [placedWords, setPlacedWords] = useState<PlacedWord[]>([]);
  const [selectedCells, setSelectedCells] = useState<string[]>([]); // "row-col"
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const { loading, failed, load } = usePokemonLoader();
  const reduced = useReducedMotion();

  const gridRef = useRef<HTMLDivElement>(null);
  // Cell size comes from a clamp(), so it is measured rather than recomputed:
  // `stride` is cell + gap, and the offsets absorb the grid's padding.
  const [metrics, setMetrics] = useState<{
    cell: number;
    stride: number;
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    function measure() {
      const grid = gridRef.current;
      if (!grid || grid.children.length < 2) return;

      const first = grid.children[0] as HTMLElement;
      const second = grid.children[1] as HTMLElement;
      const cell = first.offsetWidth;
      const stride = second.offsetLeft - first.offsetLeft || cell;

      setMetrics({
        cell,
        stride,
        left: first.offsetLeft,
        top: first.offsetTop,
        width: grid.offsetWidth,
        height: grid.offsetHeight,
      });
    }

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [grid]);

  const generatePuzzle = useCallback(() => {
    setSelectedCells([]);
    setFoundCells(new Set());
    setGameComplete(false);

    void load({ random: String(SAMPLE_SIZE) }, ({ pokemon }) => {
      const puzzle = buildWordSearch(wordSearchCandidates(toEntities(pokemon)), {
        gridSize: GRID_SIZE,
        wordCount: WORD_COUNT,
      });
      setGrid(puzzle.grid);
      setPlacedWords(puzzle.words);
    });
  }, [load]);

  const handleCellMouseDown = (row: number, col: number) => {
    const key = `${row}-${col}`;
    setIsSelecting(true);
    setSelectedCells([key]);
  };

  const handleCellMouseEnter = (row: number, col: number) => {
    if (!isSelecting) return;
    const key = `${row}-${col}`;
    if (selectedCells.includes(key)) return;

    const newSelection = [...selectedCells, key];
    if (isStraightLine(newSelection)) {
      setSelectedCells(newSelection);
    }
  };

  const handleMouseUp = () => {
    if (!isSelecting) return;
    setIsSelecting(false);

    // Check if selection matches a word
    const matched = matchSelection(placedWords, selectedCells);
    if (matched) {
      matched.found = true;
      const newFound = new Set(foundCells);
      selectedCells.forEach((c) => newFound.add(c));
      setFoundCells(newFound);
      setPlacedWords([...placedWords]);

      // Check if all found
      const allFound = placedWords.every((pw) => pw.found);
      if (allFound) {
        setGameComplete(true);
        buzz(BUZZ_WIN);
      } else {
        buzz(BUZZ_FOUND);
      }
    }

    setSelectedCells([]);
  };

  useEffect(generatePuzzle, [generatePuzzle]);

  // Touch support
  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!isSelecting || !touch) return;
    const el = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
    if (el && el.dataset?.row && el.dataset?.col) {
      handleCellMouseEnter(parseInt(el.dataset.row), parseInt(el.dataset.col));
    }
  };

  return (
    <>
      <PageMeta
        title="Word Search"
        description="Procedurally generated word search puzzles with Pokémon names hidden in the grid."
      />

      <main className="mx-auto min-h-screen max-w-4xl px-4 py-8">
        <PageHeader title="Word Search" subtitle="Find the hidden Pokémon names!">
          <Button
            variant="primary"
            onClick={generatePuzzle}
            icon={<RefreshCw aria-hidden className="h-4 w-4" />}
          >
            New Puzzle
          </Button>
        </PageHeader>

        {gameComplete && <WinBanner title="All words found!" />}

        {loading ? (
          <div className="flex flex-col items-start justify-center gap-8 lg:flex-row">
            <Skeleton className="h-[500px] w-[500px] max-w-full rounded-card" />
            <Skeleton className="h-[320px] w-[200px] rounded-card" />
          </div>
        ) : failed ? (
          <LoadError onRetry={generatePuzzle} />
        ) : (
          <div className="flex flex-col items-start justify-center gap-8 lg:flex-row">
            {/* Grid */}
            {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- words are traced by dragging */}
            <div
              className="touch-none select-none"
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchEnd={handleMouseUp}
              onTouchMove={handleTouchMove}
            >
              <div className="relative inline-block">
                <div
                  ref={gridRef}
                  className="inline-grid gap-0.5 rounded-card border border-border/10 bg-surface-raised p-3"
                  style={
                    {
                      // Fits the grid to narrow viewports; capped so desktop is
                      // unchanged. Accounts for page padding and the grid's own.
                      "--ws-cell": `clamp(17px, calc((100vw - 5rem) / ${GRID_SIZE}), 32px)`,
                      gridTemplateColumns: `repeat(${GRID_SIZE}, var(--ws-cell))`,
                    } as React.CSSProperties
                  }
                >
                  {grid.map((row, ri) =>
                    row.map((cell, ci) => {
                      const key = `${ri}-${ci}`;
                      const isFound = foundCells.has(key);
                      const isSelected = selectedCells.includes(key);

                      return (
                        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- words are traced by dragging
                        <div
                          key={key}
                          data-row={ri}
                          data-col={ci}
                          onMouseDown={() => handleCellMouseDown(ri, ci)}
                          onMouseEnter={() => handleCellMouseEnter(ri, ci)}
                          onTouchStart={() => {
                            handleCellMouseDown(ri, ci);
                          }}
                          className={`ws-cell ${isFound ? "found" : ""} ${isSelected ? "selected" : ""}`}
                        >
                          {cell}
                        </div>
                      );
                    }),
                  )}
                </div>

                {/*
              Found-word annotations. One rounded outline per word, rotated to
              the word's direction, so horizontals, verticals and diagonals all
              use the same shape. Sits above the grid and takes no pointer
              events, so dragging still selects normally.
            */}
                {metrics && (
                  <svg
                    aria-hidden
                    className="pointer-events-none absolute top-0 left-0"
                    width={metrics.width}
                    height={metrics.height}
                  >
                    {placedWords.map((pw, i) => {
                      if (!pw.found) return null;

                      const color = OVERLAY_COLORS[i % OVERLAY_COLORS.length];
                      const steps = pw.word.length - 1;
                      const centre = (row: number, col: number) => ({
                        x: metrics.left + col * metrics.stride + metrics.cell / 2,
                        y: metrics.top + row * metrics.stride + metrics.cell / 2,
                      });

                      const a = centre(pw.startRow, pw.startCol);
                      const b = centre(
                        pw.startRow + pw.direction[0] * steps,
                        pw.startCol + pw.direction[1] * steps,
                      );

                      const dx = b.x - a.x;
                      const dy = b.y - a.y;
                      const length = Math.hypot(dx, dy);
                      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
                      const thickness = metrics.cell * 0.86;

                      return (
                        <g
                          key={pw.word}
                          transform={`translate(${a.x} ${a.y}) rotate(${angle})`}
                          style={reduced ? undefined : { animation: "ws-found-in 220ms ease-out both" }}
                        >
                          <rect
                            x={-thickness / 2}
                            y={-thickness / 2}
                            width={length + thickness}
                            height={thickness}
                            rx={thickness / 2}
                            fill={color}
                            fillOpacity={0.1}
                            stroke={color}
                            strokeOpacity={0.55}
                            strokeWidth={1.5}
                          />
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
            </div>

            {/* Word bank */}
            <Card variant="raised" padding="lg" className="min-w-[200px]">
              <h3 className="mb-3 text-sm font-semibold tracking-wide text-text-muted uppercase">
                Word Bank
              </h3>
              <ul className="space-y-2">
                {placedWords.map((pw) => (
                  <li
                    key={pw.word}
                    className={`font-mono text-sm font-medium transition-colors ${
                      pw.found ? "text-success line-through opacity-60" : "text-text"
                    }`}
                  >
                    {pw.word}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-text-muted">
                {placedWords.filter((w) => w.found).length} / {placedWords.length} found
              </p>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}

export default WordsearchScreen;
