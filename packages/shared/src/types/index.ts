export type PageSizeName = 'A4' | 'LETTER' | 'LEGAL' | 'A3' | 'A5' | 'CUSTOM';

export type PageOrientation = 'portrait' | 'landscape';

export type ImageFormat = 'png' | 'jpg' | 'jpeg' | 'webp';

export type ImageFitMode = 'contain' | 'cover' | 'fill' | 'none';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export type VerticalAlign = 'top' | 'middle' | 'bottom';

export interface Dimensions {
  readonly width: number;
  readonly height: number;
}

export interface Margins {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Rectangle extends Point, Dimensions {}

export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface PdfMetadata {
  readonly title?: string;
  readonly author?: string;
  readonly subject?: string;
  readonly keywords?: readonly string[];
  readonly creator?: string;
  readonly producer?: string;
  readonly creationDate?: Date;
  readonly modificationDate?: Date;
}

export interface PageOptions {
  readonly size?: PageSizeName | Dimensions;
  readonly orientation?: PageOrientation;
  readonly margins?: Partial<Margins>;
  readonly backgroundColor?: RgbColor;
}

export type BinaryInput = Uint8Array | ArrayBuffer;

export type ImageInput =
  | BinaryInput
  | string
  | {
      readonly data: BinaryInput | string;
      readonly format?: ImageFormat;
      readonly width?: number;
      readonly height?: number;
    };

export interface ImagePlacementOptions {
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly fit?: ImageFitMode;
  readonly opacity?: number;
  readonly pageIndex?: number;
}

export interface TextOptions {
  readonly x?: number;
  readonly y?: number;
  readonly size?: number;
  readonly color?: RgbColor;
  readonly fontFamily?: string;
  readonly align?: TextAlign;
  readonly maxWidth?: number;
  readonly lineHeight?: number;
  readonly pageIndex?: number;
}

export interface WatermarkOptions {
  readonly text?: string;
  readonly image?: ImageInput;
  readonly opacity?: number;
  readonly rotation?: number;
  readonly color?: RgbColor;
  readonly fontSize?: number;
  readonly repeat?: boolean;
}

export interface ExportOptions {
  readonly useObjectStreams?: boolean;
  readonly addDefaultPage?: boolean;
}

export interface PluginContext {
  readonly documentId: string;
}

export interface PluginDefinition {
  readonly name: string;
  readonly version: string;
  readonly install: (context: PluginContext) => void | Promise<void>;
}

export type TemplateVariableValue = string | number | boolean | null;

export interface TemplateData {
  readonly [key: string]:
    | TemplateVariableValue
    | TemplateData
    | readonly TemplateVariableValue[]
    | readonly TemplateData[];
}

export type TemplateConditionOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'exists';

export interface TemplateCondition {
  readonly field: string;
  readonly operator: TemplateConditionOperator;
  readonly value?: TemplateVariableValue;
}

export interface TemplateBlockBase {
  readonly id?: string;
  readonly type: string;
}

export interface TemplateTextBlock extends TemplateBlockBase {
  readonly type: 'text';
  readonly content: string;
  readonly style?: Partial<TextOptions>;
}

export interface TemplateImageBlock extends TemplateBlockBase {
  readonly type: 'image';
  readonly source: string;
  readonly placement?: Partial<ImagePlacementOptions>;
}

export interface TemplateConditionalBlock extends TemplateBlockBase {
  readonly type: 'conditional';
  readonly condition: TemplateCondition;
  readonly then: readonly TemplateBlock[];
  readonly else?: readonly TemplateBlock[];
}

export interface TemplateRepeaterBlock extends TemplateBlockBase {
  readonly type: 'repeater';
  readonly collection: string;
  readonly itemAlias?: string;
  readonly blocks: readonly TemplateBlock[];
}

export type TemplateBlock =
  | TemplateTextBlock
  | TemplateImageBlock
  | TemplateConditionalBlock
  | TemplateRepeaterBlock;

export interface TemplatePage {
  readonly options?: PageOptions;
  readonly blocks: readonly TemplateBlock[];
}

export interface TemplateDefinition {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly description?: string;
  readonly metadata?: PdfMetadata;
  readonly pages: readonly TemplatePage[];
  readonly variables?: readonly string[];
}

export interface TemplateValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

export interface CreatePdfOptions extends PageOptions {
  readonly metadata?: PdfMetadata;
  readonly plugins?: readonly PluginDefinition[];
}

export interface ImageToPdfOptions extends PageOptions {
  readonly images: readonly ImageInput[];
  readonly fit?: ImageFitMode;
  readonly compression?: ImageCompressionOptions;
  readonly metadata?: PdfMetadata;
  readonly separateDocuments?: boolean;
}

export interface ImageCompressionOptions {
  readonly quality?: number;
  readonly maxWidth?: number;
  readonly maxHeight?: number;
}

export interface TemplateRenderOptions {
  readonly template: TemplateDefinition | string;
  readonly data: TemplateData;
  readonly metadata?: PdfMetadata;
  readonly validate?: boolean;
}

export interface RuntimeEnvironment {
  readonly platform: 'browser' | 'node' | 'unknown';
  readonly supportsBlob: boolean;
  readonly supportsFileSystem: boolean;
}
