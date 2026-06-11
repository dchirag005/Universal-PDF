import { PDFDocument, rgb, type PDFImage, type PDFPage, type PDFFont, StandardFonts } from 'pdf-lib';
import {
  ErrorCode,
  UniversalPdfError,
  type Dimensions,
  type ExportOptions,
  type Margins,
  type PageOptions,
  type PdfMetadata,
} from '@universal-pdf/shared';
import {
  generateId,
  getContentArea,
  resolveMargins,
  resolvePageDimensions,
  rgbToPdfLibColor,
} from '@universal-pdf/utils';
import { AbstractPageEngine } from '../abstract/index.js';

interface PageState {
  readonly page: PDFPage;
  readonly size: Dimensions;
  readonly margins: Margins;
}

export class PdfLibPageEngine extends AbstractPageEngine {
  private readonly pages: PageState[] = [];

  constructor(private readonly document: PDFDocument) {
    super();
  }

  createPage(options?: PageOptions): number {
    const size = resolvePageDimensions(options?.size, options?.orientation ?? 'portrait');
    const margins = resolveMargins(options?.margins);
    const page = this.document.addPage([size.width, size.height]);

    if (options?.backgroundColor) {
      const color = rgbToPdfLibColor(options.backgroundColor);
      page.drawRectangle({
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
        color: rgb(color.red, color.green, color.blue),
      });
    }

    this.pages.push({ page, size, margins });
    return this.pages.length - 1;
  }

  getPageCount(): number {
    return this.pages.length;
  }

  getPageSize(pageIndex: number): Dimensions {
    this.validatePageIndex(pageIndex, this.pages.length);
    const pageState = this.pages[pageIndex];
    if (!pageState) {
      throw new RangeError(`Page index ${String(pageIndex)} not found`);
    }
    return pageState.size;
  }

  getMargins(pageIndex: number): Margins {
    this.validatePageIndex(pageIndex, this.pages.length);
    const pageState = this.pages[pageIndex];
    if (!pageState) {
      throw new RangeError(`Page index ${String(pageIndex)} not found`);
    }
    return pageState.margins;
  }

  setBackgroundColor(pageIndex: number, color: { r: number; g: number; b: number }): void {
    this.validatePageIndex(pageIndex, this.pages.length);
    const pageState = this.pages[pageIndex];
    if (!pageState) {
      throw new RangeError(`Page index ${String(pageIndex)} not found`);
    }

    const pdfColor = rgbToPdfLibColor(color);
    pageState.page.drawRectangle({
      x: 0,
      y: 0,
      width: pageState.size.width,
      height: pageState.size.height,
      color: rgb(pdfColor.red, pdfColor.green, pdfColor.blue),
    });
  }

  getPdfPage(pageIndex: number): PDFPage {
    this.validatePageIndex(pageIndex, this.pages.length);
    const pageState = this.pages[pageIndex];
    if (!pageState) {
      throw new RangeError(`Page index ${String(pageIndex)} not found`);
    }
    return pageState.page;
  }

  getContentArea(pageIndex: number): Dimensions {
    const size = this.getPageSize(pageIndex);
    const margins = this.getMargins(pageIndex);
    return getContentArea(size, margins);
  }
}

export class PdfLibExportEngine {
  constructor(private readonly document: PDFDocument) {}

  async save(options?: ExportOptions): Promise<Uint8Array> {
    try {
      return await this.document.save({
        useObjectStreams: options?.useObjectStreams ?? true,
      });
    } catch (error) {
      throw new UniversalPdfError(
        'Failed to export PDF document',
        ErrorCode.EXPORT_FAILED,
        undefined,
        error,
      );
    }
  }

  async toBuffer(options?: ExportOptions): Promise<Uint8Array> {
    return this.save(options);
  }

  async toBlob(options?: ExportOptions): Promise<Blob> {
    const bytes = await this.save(options);
    return new Blob([copyToArrayBuffer(bytes)], { type: 'application/pdf' });
  }

  async download(filename: string, options?: ExportOptions): Promise<void> {
    const bytes = await this.save(options);
    const blob = new Blob([copyToArrayBuffer(bytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);

    if (typeof document !== 'undefined') {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }

    throw new UniversalPdfError(
      'Download is only supported in browser environments',
      ErrorCode.EXPORT_FAILED,
    );
  }
}

export async function createPdfLibDocument(): Promise<PDFDocument> {
  return PDFDocument.create();
}

export async function applyMetadata(document: PDFDocument, metadata: PdfMetadata): Promise<void> {
  if (metadata.title) {
    document.setTitle(metadata.title);
  }
  if (metadata.author) {
    document.setAuthor(metadata.author);
  }
  if (metadata.subject) {
    document.setSubject(metadata.subject);
  }
  if (metadata.keywords) {
    document.setKeywords([...metadata.keywords]);
  }
  if (metadata.creator) {
    document.setCreator(metadata.creator);
  }
  if (metadata.producer) {
    document.setProducer(metadata.producer);
  }
  if (metadata.creationDate) {
    document.setCreationDate(metadata.creationDate);
  }
  if (metadata.modificationDate) {
    document.setModificationDate(metadata.modificationDate);
  }
}

export class PdfLibFontEngine {
  private defaultFont: PDFFont | null = null;

  constructor(private readonly document: PDFDocument) {}

  async getDefaultFont(): Promise<PDFFont> {
    if (!this.defaultFont) {
      this.defaultFont = await this.document.embedFont(StandardFonts.Helvetica);
    }
    return this.defaultFont;
  }

  async loadFont(source: Uint8Array, name?: string): Promise<{ fontRef: unknown; fontName: string }> {
    const font = await this.document.embedFont(source);
    return {
      fontRef: font,
      fontName: name ?? generateId('font'),
    };
  }

  getDocument(): PDFDocument {
    return this.document;
  }
}

export type EmbeddedImage = PDFImage;

function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}
