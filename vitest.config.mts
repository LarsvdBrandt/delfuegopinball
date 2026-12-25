import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)), "server-only": fileURLToPath(new URL("./lib/leeg.ts", import.meta.url)) } },
  test: { testTimeout: 30_000, exclude: [...configDefaults.exclude, ".claude/**", "vpx/**"] },
});
