import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Next keeps JSX for its own compiler, so the tests have to turn it into JavaScript themselves.
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    // The engine ships TypeScript, so it has to be compiled like the app's own code.
    server: { deps: { inline: ["@webdevmario/pack-play"] } },
  },
});
