export {
  createPdf,
  addPage,
  addImage,
  addText,
  addMetadata,
  save,
  toBuffer,
  toBlob,
  download,
  type PdfDocument,
} from '@universal-pdf/core';

export { createPdfFromImages } from '@universal-pdf/image';
export { createPdfFromTemplate, validateTemplate } from '@universal-pdf/template';

export async function readFileAsBytes(file: File): Promise<Uint8Array> {
  const buffer = await file.arrayBuffer();
  return new Uint8Array(buffer);
}

export async function createObjectUrl(pdfBytes: Uint8Array): Promise<string> {
  const blob = new Blob([Uint8Array.from(pdfBytes)], { type: 'application/pdf' });
  return URL.createObjectURL(blob);
}

export function revokeObjectUrl(url: string): void {
  URL.revokeObjectURL(url);
}

export { createPdfJsViewer, PdfJsViewer } from './viewer/index.js';
export type { PdfJsViewerAdapter, PdfJsViewerOptions } from './viewer/index.js';
