import type { PageOptions } from '@universal-pdf/shared';
import type { IPageEngine } from '../interfaces/index.js';

export abstract class AbstractPageEngine implements IPageEngine {
  abstract createPage(options?: PageOptions): number;
  abstract getPageCount(): number;
  abstract getPageSize(pageIndex: number): import('@universal-pdf/shared').Dimensions;
  abstract getMargins(pageIndex: number): import('@universal-pdf/shared').Margins;
  abstract setBackgroundColor(
    pageIndex: number,
    color: { r: number; g: number; b: number },
  ): void;

  protected validatePageIndex(pageIndex: number, pageCount: number): void {
    if (pageIndex < 0 || pageIndex >= pageCount) {
      throw new RangeError(`Page index ${String(pageIndex)} is out of bounds (0-${String(pageCount - 1)})`);
    }
  }
}

export abstract class AbstractExportEngine {
  abstract save(options?: import('@universal-pdf/shared').ExportOptions): Promise<Uint8Array>;
  abstract toBuffer(options?: import('@universal-pdf/shared').ExportOptions): Promise<Uint8Array>;
  abstract toBlob(options?: import('@universal-pdf/shared').ExportOptions): Promise<Blob>;
  abstract download(
    filename: string,
    options?: import('@universal-pdf/shared').ExportOptions,
  ): Promise<void>;
}

export abstract class AbstractPlugin {
  abstract readonly name: string;
  abstract readonly version: string;
  abstract install(context: import('@universal-pdf/shared').PluginContext): void | Promise<void>;
}

export abstract class AbstractPdfEngineAdapter {
  abstract readonly name: string;
  abstract embedImage(
    imageBytes: Uint8Array,
    format: 'png' | 'jpeg' | 'webp',
  ): Promise<unknown>;
}
