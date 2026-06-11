import { describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createPdf, savePdfToFile } from '../../src/index.js';
import { isPdfBuffer } from '@universal-pdf/utils';

describe('node e2e', () => {
  it('writes PDF bytes to disk', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'universal-pdf-'));
    const outputPath = join(dir, 'output.pdf');

    try {
      const doc = await createPdf({ metadata: { title: 'Node E2E' } });
      doc.addPage();
      await doc.addText('Node.js export test');
      await savePdfToFile(doc, outputPath);

      const written = new Uint8Array(await readFile(outputPath));
      expect(isPdfBuffer(written)).toBe(true);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
