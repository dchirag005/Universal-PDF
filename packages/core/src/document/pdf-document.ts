import type {
  CreatePdfOptions,
  ExportOptions,
  ImageInput,
  ImagePlacementOptions,
  PdfMetadata,
  TextOptions,
} from '@universal-pdf/shared';
import { rgb, type PDFFont } from 'pdf-lib';
import {
  calculateFitDimensions,
  detectImageFormat,
  normalizeOpacity,
  resolveBinaryInput,
  rgbToPdfLibColor,
} from '@universal-pdf/utils';
import type { IPdfDocument } from '../interfaces/index.js';
import {
  applyMetadata,
  createPdfLibDocument,
  PdfLibExportEngine,
  PdfLibFontEngine,
  PdfLibPageEngine,
  type EmbeddedImage,
} from '../engines/pdf-lib-engine.js';
import { globalPluginRegistry } from '../plugins/plugin-registry.js';
import { generateId } from '@universal-pdf/utils';
import { ImageError } from '@universal-pdf/shared';

export class PdfDocument implements IPdfDocument {
  readonly id: string;
  private readonly pageEngine: PdfLibPageEngine;
  private readonly exportEngine: PdfLibExportEngine;
  private readonly fontEngine: PdfLibFontEngine;
  private readonly document: Awaited<ReturnType<typeof createPdfLibDocument>>;
  private initialized = false;

  private constructor(
    id: string,
    document: Awaited<ReturnType<typeof createPdfLibDocument>>,
  ) {
    this.id = id;
    this.document = document;
    this.pageEngine = new PdfLibPageEngine(document);
    this.exportEngine = new PdfLibExportEngine(document);
    this.fontEngine = new PdfLibFontEngine(document);
  }

  static async create(options?: CreatePdfOptions): Promise<PdfDocument> {
    const document = await createPdfLibDocument();
    const instance = new PdfDocument(generateId('pdf'), document);
    await instance.initialize(options);
    return instance;
  }

  private async initialize(options?: CreatePdfOptions): Promise<void> {
    if (options?.metadata) {
      await applyMetadata(this.document, options.metadata);
    }

    const plugins = options?.plugins ?? globalPluginRegistry.getPlugins();
    for (const plugin of plugins) {
      await plugin.install({ documentId: this.id });
    }

    this.initialized = true;
  }

  private assertInitialized(): void {
    if (!this.initialized) {
      throw new Error('PdfDocument is not initialized');
    }
  }

  addPage(options?: import('@universal-pdf/shared').PageOptions): number {
    this.assertInitialized();
    return this.pageEngine.createPage(options);
  }

  async addImage(image: ImageInput, options?: ImagePlacementOptions): Promise<void> {
    this.assertInitialized();

    const normalized = await this.normalizeImageInput(image);
    const pageIndex = options?.pageIndex ?? this.ensurePage();
    const page = this.pageEngine.getPdfPage(pageIndex);
    const contentArea = this.pageEngine.getContentArea(pageIndex);
    const margins = this.pageEngine.getMargins(pageIndex);

    const fit = options?.fit ?? 'contain';
    const placement = calculateFitDimensions(
      normalized.width,
      normalized.height,
      options?.width ?? contentArea.width,
      options?.height ?? contentArea.height,
      fit,
    );

    const x = (options?.x ?? margins.left) + placement.x;
    const y =
      this.pageEngine.getPageSize(pageIndex).height -
      (options?.y ?? margins.top) -
      placement.y -
      placement.height;

    page.drawImage(normalized.embedded, {
      x,
      y,
      width: placement.width,
      height: placement.height,
      opacity: normalizeOpacity(options?.opacity),
    });
  }

  async addText(text: string, options?: TextOptions): Promise<void> {
    this.assertInitialized();

    const pageIndex = options?.pageIndex ?? this.ensurePage();
    const page = this.pageEngine.getPdfPage(pageIndex);
    const font = await this.fontEngine.getDefaultFont();
    const size = options?.size ?? 12;
    const margins = this.pageEngine.getMargins(pageIndex);
    const pageSize = this.pageEngine.getPageSize(pageIndex);
    const color = rgbToPdfLibColor(options?.color ?? { r: 0, g: 0, b: 0 });

    const drawOptions: {
      x: number;
      y: number;
      size: number;
      font: PDFFont;
      color: ReturnType<typeof rgb>;
      maxWidth?: number;
      lineHeight?: number;
    } = {
      x: options?.x ?? margins.left,
      y: pageSize.height - (options?.y ?? margins.top) - size,
      size,
      font,
      color: rgb(color.red, color.green, color.blue),
    };

    if (options?.maxWidth !== undefined) {
      drawOptions.maxWidth = options.maxWidth;
    }

    if (options?.lineHeight !== undefined) {
      drawOptions.lineHeight = options.lineHeight;
    }

    page.drawText(text, drawOptions);
  }

  addMetadata(metadata: PdfMetadata): void {
    this.assertInitialized();
    void applyMetadata(this.document, metadata);
  }

  getPageCount(): number {
    this.assertInitialized();
    return this.pageEngine.getPageCount();
  }

  getPageSize(pageIndex: number): import('@universal-pdf/shared').Dimensions {
    this.assertInitialized();
    return this.pageEngine.getPageSize(pageIndex);
  }

  getMargins(pageIndex: number): import('@universal-pdf/shared').Margins {
    this.assertInitialized();
    return this.pageEngine.getMargins(pageIndex);
  }

  save(options?: ExportOptions): Promise<Uint8Array> {
    this.assertInitialized();
    return this.exportEngine.save(options);
  }

  toBuffer(options?: ExportOptions): Promise<Uint8Array> {
    this.assertInitialized();
    return this.exportEngine.toBuffer(options);
  }

  toBlob(options?: ExportOptions): Promise<Blob> {
    this.assertInitialized();
    return this.exportEngine.toBlob(options);
  }

  download(filename = 'document.pdf', options?: ExportOptions): Promise<void> {
    this.assertInitialized();
    return this.exportEngine.download(filename, options);
  }

  getNativeDocument(): Awaited<ReturnType<typeof createPdfLibDocument>> {
    this.assertInitialized();
    return this.document;
  }

  private ensurePage(): number {
    if (this.pageEngine.getPageCount() === 0) {
      return this.pageEngine.createPage();
    }
    return this.pageEngine.getPageCount() - 1;
  }

  private async normalizeImageInput(image: ImageInput): Promise<{
    embedded: EmbeddedImage;
    width: number;
    height: number;
  }> {
    const input =
      typeof image === 'object' && 'data' in image
        ? {
            bytes: await resolveBinaryInput(image.data),
            format: image.format,
            width: image.width,
            height: image.height,
          }
        : {
            bytes: await resolveBinaryInput(image),
            format: undefined,
            width: undefined,
            height: undefined,
          };

    const format = detectImageFormat(input.bytes, input.format);
    if (!format) {
      throw new ImageError('Unsupported or unrecognized image format', {
        hint: input.format,
      });
    }

    try {
      const embedded =
        format === 'png'
          ? await this.document.embedPng(input.bytes)
          : format === 'webp'
            ? await this.document.embedPng(input.bytes)
            : await this.document.embedJpg(input.bytes);

      return {
        embedded,
        width: input.width ?? embedded.width,
        height: input.height ?? embedded.height,
      };
    } catch (error) {
      throw new ImageError('Failed to embed image into PDF', { format }, error);
    }
  }
}

export async function createPdf(options?: CreatePdfOptions): Promise<PdfDocument> {
  return PdfDocument.create(options);
}

export function addPage(
  document: PdfDocument,
  options?: import('@universal-pdf/shared').PageOptions,
): number {
  return document.addPage(options);
}

export async function addImage(
  document: PdfDocument,
  image: ImageInput,
  options?: ImagePlacementOptions,
): Promise<void> {
  await document.addImage(image, options);
}

export async function addText(
  document: PdfDocument,
  text: string,
  options?: TextOptions,
): Promise<void> {
  await document.addText(text, options);
}

export function addMetadata(document: PdfDocument, metadata: PdfMetadata): void {
  document.addMetadata(metadata);
}

export async function save(
  document: PdfDocument,
  options?: ExportOptions,
): Promise<Uint8Array> {
  return document.save(options);
}

export async function toBuffer(
  document: PdfDocument,
  options?: ExportOptions,
): Promise<Uint8Array> {
  return document.toBuffer(options);
}

export async function toBlob(
  document: PdfDocument,
  options?: ExportOptions,
): Promise<Blob> {
  return document.toBlob(options);
}

export async function download(
  document: PdfDocument,
  filename?: string,
  options?: ExportOptions,
): Promise<void> {
  await document.download(filename, options);
}
