import { describe, expect, it } from 'vitest';
import { createPdfFromTemplate, validateTemplate } from '../../src/engines/template-engine.js';
import { invoiceTemplate } from '../../src/presets/index.js';
import { isPdfBuffer } from '@universal-pdf/utils';

describe('validateTemplate', () => {
  it('validates preset invoice template', () => {
    const result = validateTemplate(invoiceTemplate);
    expect(result.valid).toBe(true);
  });
});

describe('createPdfFromTemplate', () => {
  it('renders invoice template with data binding', async () => {
    const doc = await createPdfFromTemplate({
      template: invoiceTemplate,
      data: {
        invoiceNumber: 'INV-1001',
        customerName: 'Acme Corp',
        issuedAt: '2026-06-07',
        total: '$1,250.00',
        lineItems: [],
      },
    });

    const bytes = await doc.save();
    expect(isPdfBuffer(bytes)).toBe(true);
  });
});
