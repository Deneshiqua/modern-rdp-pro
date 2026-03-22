import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom'],
  minify: process.env.NODE_ENV === 'production',
  injectStyle: false, // We will output a generic CSS file for consumers to import to avoid forcing styles silently
});
