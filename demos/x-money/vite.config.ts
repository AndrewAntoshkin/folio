import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const here = fileURLToPath(new URL(".", import.meta.url))

// Build output lands next to the sources so Pages serves it at /demos/x-money/.
export default defineConfig({
  root: "app",
  base: "/demos/x-money/",
  publicDir: false,
  plugins: [react()],
  build: {
    outDir: here,
    emptyOutDir: false,
    assetsDir: "assets",
  },
})
