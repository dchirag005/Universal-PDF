import type { PdfEngineAdapter } from '../interfaces/index.js';
import { AbstractPdfEngineAdapter } from '../abstract/index.js';

/**
 * Future adapter hook for PDFium-backed rendering and manipulation.
 * Phase 1 uses pdf-lib; this adapter defines the migration boundary.
 */
export class PdfiumEngineAdapter extends AbstractPdfEngineAdapter implements PdfEngineAdapter {
  readonly name = 'pdfium';

  embedImage(): Promise<unknown> {
    return Promise.reject(
      new Error('PDFium adapter is not implemented in Phase 1. Use the pdf-lib engine adapter.'),
    );
  }
}

export function createPdfiumAdapter(): PdfiumEngineAdapter {
  return new PdfiumEngineAdapter();
}
