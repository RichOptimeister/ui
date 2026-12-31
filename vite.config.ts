import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import autoprefixer from "autoprefixer"
import tailwindcss from "tailwindcss"
import { viteSingleFile } from "vite-plugin-singlefile"

export default defineConfig({
  root: "demo",
  base: "./",
  plugins: [react(), viteSingleFile()],
  css: { postcss: { plugins: [tailwindcss({ config: "./tailwind.config.cjs" }), autoprefixer()] } },
  build: { outDir: "../dist", emptyOutDir: true },
})
