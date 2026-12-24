// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ErrorScreen from "@/components/layout/error-screen";
import data from "@/data/pokemon.json";
import HideAndSeek from "@/pages/hideandseek";
import Matching from "@/pages/matching";
import Pokedex from "@/pages/pokedex";
import TrainerGuess from "@/pages/trainer-guess";
import WordSearch from "@/pages/wordsearch";

const answer = (count: number, from = 0) =>
  Response.json({ pokemon: data.pokemon.slice(from, from + count), total: data.pokemon.length });
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const failed = () => screen.findByText(/didn't load/);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = () => undefined;
      unobserve = () => undefined;
      disconnect = () => undefined;
    },
  );
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  fetchMock.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("when the Pokémon don't load", () => {
  it.each([
    ["Pokédex", Pokedex, null],
    ["Who's That?", TrainerGuess, null],
    ["Word Search", WordSearch, null],
    ["Matching", Matching, /start/i],
    ["Hide & Seek", HideAndSeek, /start/i],
  ])("%s says so, and Try again works", async (_name, Page, start) => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ pokemon: data.pokemon.slice(0, 300), total: 300 }, { status: 500 }),
    );
    render(<Page />);
    const [button] = start ? screen.getAllByRole("button", { name: start }) : [];
    if (button) fireEvent.click(button);
    await failed();

    fetchMock.mockImplementation(() => Promise.resolve(answer(300)));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.queryByText(/didn't load/)).toBeNull());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("says so when there's no connection", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<Pokedex />);
    await failed();
  });

  it("says so when there are too few Pokémon for a round", async () => {
    fetchMock.mockImplementation(() => Promise.resolve(answer(1)));
    render(<TrainerGuess />);
    await failed();
  });
});

it("keeps the newest Pokédex answer when an older one arrives late", async () => {
  const waiting: ((res: Response) => void)[] = [];
  fetchMock.mockImplementation(() => new Promise((resolve) => waiting.push(resolve)));
  render(<Pokedex />);
  const [filter] = screen.getAllByRole("combobox");
  if (!filter) throw new Error("no filter");
  fireEvent.change(filter, { target: { value: "fire" } });
  await waitFor(() => expect(waiting).toHaveLength(2));

  waiting[1]?.(answer(1, 3));
  await screen.findAllByText(/charmander/i);
  waiting[0]?.(answer(1, 0));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.queryByText(/bulbasaur/i)).toBeNull();
});

it("shows a message instead of a blank page when a screen breaks", () => {
  // React reports the error to the window too; the test expects it.
  const expected = (e: Event) => e.preventDefault();
  window.addEventListener("error", expected);
  const Broken = () => {
    throw new Error("broken");
  };
  render(
    <ErrorScreen>
      <Broken />
    </ErrorScreen>,
  );
  window.removeEventListener("error", expected);
  expect(screen.getByRole("button", { name: "Open it again" })).toBeTruthy();
});
