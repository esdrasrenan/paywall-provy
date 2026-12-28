import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Caminhos relativos: a mesma build abre no GitHub Pages e em qualquer outra pasta.
  base: "./",
  plugins: [react()],
});
