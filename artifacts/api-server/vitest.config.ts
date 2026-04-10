import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@web": path.resolve(__dirname, "../web/src"),
    },
  },
  test: {
    include: ["src/__tests__/**/*.test.ts"],
  },
});
