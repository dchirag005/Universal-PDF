import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/presets/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['@universal-pdf/core', '@universal-pdf/shared', '@universal-pdf/utils'],
});
