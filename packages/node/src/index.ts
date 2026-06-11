import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { ExportOptions, ImageInput } from '@universal-pdf/shared';
import type { PdfDocument } from '@universal-pdf/core';
import { inferImageFormatFromPath } from '@universal-pdf/utils';

export {
  createPdf,
  addPage,
  addImage,
  addText,
  addMetadata,
  save,
  toBuffer,
  type PdfDocument,
} from '@universal-pdf/core';

export { createPdfFromImages } from '@universal-pdf/image';
export { createPdfFromTemplate, validateTemplate } from '@universal-pdf/template';

export async function readImageFile(path: string): Promise<ImageInput> {
  const absolutePath = resolve(path);
  const bytes = await readFile(absolutePath);
  const format = inferImageFormatFromPath(absolutePath);
  const imageInput: ImageInput = {
    data: new Uint8Array(bytes),
  };

  if (format !== null) {
    return { ...imageInput, format };
  }

  return imageInput;
}

export async function savePdfToFile(
  document: PdfDocument,
  path: string,
  options?: ExportOptions,
): Promise<void> {
  const bytes = await document.save(options);
  await writeFile(resolve(path), bytes);
}

export async function readPdfFile(path: string): Promise<Uint8Array> {
  const bytes = await readFile(resolve(path));
  return new Uint8Array(bytes);
}
