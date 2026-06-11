import { describe, expect, it } from 'vitest';
import { createPdf, PluginRegistry } from '../../src/index.js';
import { isPdfBuffer } from '@universal-pdf/utils';

describe('createPdf', () => {
  it('creates an empty PDF document', async () => {
    const doc = await createPdf();
    expect(doc.getPageCount()).toBe(0);
    const bytes = await doc.save();
    expect(isPdfBuffer(bytes)).toBe(true);
  });

  it('adds pages and text', async () => {
    const doc = await createPdf({ metadata: { title: 'Test' } });
    doc.addPage();
    await doc.addText('Hello Universal PDF');
    expect(doc.getPageCount()).toBe(1);
    const bytes = await doc.toBuffer();
    expect(bytes.length).toBeGreaterThan(0);
  });
});

describe('PluginRegistry', () => {
  it('registers and installs plugins', async () => {
    const registry = new PluginRegistry();
    let installed = false;
    registry.register({
      name: 'test-plugin',
      version: '1.0.0',
      install: () => {
        installed = true;
      },
    });
    await registry.installAll('doc_1');
    expect(installed).toBe(true);
  });
});
