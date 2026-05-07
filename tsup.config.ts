import { defineConfig } from "tsup";
import { resolve } from "path";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  outDir: "dist",
  clean: true,
  splitting: false,
  sourcemap: true,
  outExtension() {
    return { js: ".js" };
  },
  external: [
    "pg",
    "pg-native",
    "drizzle-orm",
    "drizzle-orm/pg-core",
    "drizzle-zod",
    "zod",
    "dotenv",
  ],
  esbuildOptions(options) {
    options.alias = {
      "@shared": resolve(__dirname, "../../shared"),
      "@zeplo/core": resolve(__dirname, "../zeplo-core/index.ts"),
    };
  },
});
