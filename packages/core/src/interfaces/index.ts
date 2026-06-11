import type {
  CreatePdfOptions,
  Dimensions,
  ExportOptions,
  ImageInput,
  ImagePlacementOptions,
  Margins,
  PageOptions,
  PdfMetadata,
  PluginDefinition,
  TextOptions,
} from '@universal-pdf/shared';

export interface IPdfDocument {
  readonly id: string;
  addPage(options?: PageOptions): number;
  addImage(image: ImageInput, options?: ImagePlacementOptions): Promise<void>;
  addText(text: string, options?: TextOptions): Promise<void>;
  addMetadata(metadata: PdfMetadata): void;
  getPageCount(): number;
  getPageSize(pageIndex: number): Dimensions;
  getMargins(pageIndex: number): Margins;
  save(options?: ExportOptions): Promise<Uint8Array>;
  toBuffer(options?: ExportOptions): Promise<Uint8Array>;
  toBlob(options?: ExportOptions): Promise<Blob>;
  download(filename?: string, options?: ExportOptions): Promise<void>;
}

export interface IPageEngine {
  createPage(options?: PageOptions): number;
  getPageCount(): number;
  getPageSize(pageIndex: number): Dimensions;
  getMargins(pageIndex: number): Margins;
  setBackgroundColor(pageIndex: number, color: { r: number; g: number; b: number }): void;
}

export interface IExportEngine {
  save(options?: ExportOptions): Promise<Uint8Array>;
  toBuffer(options?: ExportOptions): Promise<Uint8Array>;
  toBlob(options?: ExportOptions): Promise<Blob>;
  download(filename: string, options?: ExportOptions): Promise<void>;
}

export interface IPluginRegistry {
  register(plugin: PluginDefinition): void;
  unregister(name: string): boolean;
  getPlugins(): readonly PluginDefinition[];
  installAll(documentId: string): Promise<void>;
}

export interface IDocumentFactory {
  create(options?: CreatePdfOptions): IPdfDocument;
}

export interface PdfEngineAdapter {
  readonly name: string;
  embedImage(
    imageBytes: Uint8Array,
    format: 'png' | 'jpeg' | 'webp',
  ): Promise<unknown>;
}

export interface FontEmbedResult {
  readonly fontRef: unknown;
  readonly fontName: string;
}

export interface IFontEngine {
  loadFont(source: Uint8Array | string, name?: string): Promise<FontEmbedResult>;
  getDefaultFont(): FontEmbedResult;
}
