import type { PdfDocument } from '@universal-pdf/core';
import type { WatermarkOptions } from '@universal-pdf/shared';
import { normalizeOpacity } from '@universal-pdf/utils';

export interface WatermarkApplyOptions extends WatermarkOptions {
  readonly pageIndexes?: readonly number[];
}

export async function applyWatermark(
  document: PdfDocument,
  options: WatermarkApplyOptions,
): Promise<void> {
  const pageCount = document.getPageCount();
  const targets =
    options.pageIndexes ??
    Array.from({ length: pageCount }, (_, index) => index);

  for (const pageIndex of targets) {
    const pageSize = document.getPageSize(pageIndex);
    const centerX = pageSize.width / 2;
    const centerY = pageSize.height / 2;

    if (options.text) {
      await document.addText(options.text, {
        pageIndex,
        x: centerX - 100,
        y: centerY,
        size: options.fontSize ?? 48,
        color: options.color ?? { r: 0.7, g: 0.7, b: 0.7 },
      });
    }

    if (options.image) {
      await document.addImage(options.image, {
        pageIndex,
        x: centerX - 75,
        y: centerY - 75,
        width: 150,
        height: 150,
        opacity: normalizeOpacity(options.opacity ?? 0.2),
        fit: 'contain',
      });
    }
  }
}

export const watermarkPlugin = {
  name: 'watermark',
  version: '1.0.0',
  install: () => undefined,
} as const;
