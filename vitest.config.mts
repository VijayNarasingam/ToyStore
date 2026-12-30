import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));
const env = loadEnv("development", root, "");

for (const name of ["DATABASE_URL", "OWNER_EMAIL", "OWNER_PASSWORD"]) {
  if (!process.env[name] && env[name]) {
    process.env[name] = env[name];
  }
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 90000,
    hookTimeout: 90000,
  },
});
