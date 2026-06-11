import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: [
    '@universal-pdf/core',
    '@universal-pdf/image',
    '@universal-pdf/shared',
    '@universal-pdf/template',
    '@universal-pdf/utils',
    'node:fs/promises',
    'node:path',
  ],
});
