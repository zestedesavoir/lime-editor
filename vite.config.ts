import { defineConfig } from "vite"

export default defineConfig({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "lime-editor.bundle.js",
    },
    outDir: "dist/bundle",
    sourcemap: true,
    rolldownOptions: { output: { minify: true } },
  },
})
