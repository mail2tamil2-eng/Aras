import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// JSX is compiled by Vite's esbuild (tsconfig "jsx": "react-jsx"), so no React plugin is needed.
export default defineConfig({
  plugins: [tailwindcss()],
  base: './',
  build: {
    rollupOptions: {
      // Radix and ARAS mark files "use client" for React Server Components; harmless in a Vite SPA.
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
        warn(warning);
      },
    },
  },
});
