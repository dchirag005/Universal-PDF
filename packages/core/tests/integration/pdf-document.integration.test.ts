import { describe, expect, it } from 'vitest';
import { createPdf } from '../../src/index.js';
import { isPdfBuffer } from '@universal-pdf/utils';

describe('core integration', () => {
  it('exports a valid PDF with metadata', async () => {
    const doc = await createPdf({
      metadata: {
        title: 'Integration Test',
        author: 'Universal PDF',
        creator: 'Universal PDF Core',
      },
    });

    doc.addPage({ size: 'A4', orientation: 'portrait' });
    await doc.addText('Integration test content', { size: 14 });

    const buffer = await doc.toBuffer();
    expect(isPdfBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(500);
  });
});
