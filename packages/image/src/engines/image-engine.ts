import {
  ImageError,
  type CreatePdfOptions,
  type ImageFormat,
  type ImageInput,
  type ImageToPdfOptions,
  type PageOptions,
} from '@universal-pdf/shared';
import {
  clamp,
  detectImageFormat,
  inferImageFormatFromPath,
  resolveBinaryInput,
} from '@universal-pdf/utils';
import { createPdf, type PdfDocument } from '@universal-pdf/core';
import type { DecodedImage, ImageDecoderAdapter, ImageEngine, ImageSourceResolver } from '../interfaces/index.js';
import { PngJpegDecoderAdapter, WebpDecoderAdapter } from '../adapters/image-decoder-adapter.js';

export class DefaultImageSourceResolver implements ImageSourceResolver {
  async resolve(input: ImageInput): Promise<{
    bytes: Uint8Array;
    format: ImageFormat | null;
    width?: number;
    height?: number;
  }> {
    if (typeof input === 'object' && 'data' in input) {
      const bytes = await resolveBinaryInput(input.data);
      const format =
        input.format ??
        (typeof input.data === 'string'
          ? inferImageFormatFromPath(input.data)
          : detectImageFormat(bytes));

      const resolved: {
        bytes: Uint8Array;
        format: ImageFormat | null;
        width?: number;
        height?: number;
      } = {
        bytes,
        format,
      };

      if (input.width !== undefined) {
        resolved.width = input.width;
      }

      if (input.height !== undefined) {
        resolved.height = input.height;
      }

      return resolved;
    }

    if (typeof input === 'string' && !input.startsWith('data:')) {
      throw new ImageError('File path resolution requires the Node adapter', { input });
    }

    const bytes = await resolveBinaryInput(input);
    return {
      bytes,
      format: detectImageFormat(bytes),
    };
  }
}

export class UniversalImageEngine implements ImageEngine {
  private readonly decoders: ImageDecoderAdapter[];

  constructor(
    private readonly sourceResolver: ImageSourceResolver = new DefaultImageSourceResolver(),
    decoders: ImageDecoderAdapter[] = [new PngJpegDecoderAdapter(), new WebpDecoderAdapter()],
  ) {
    this.decoders = decoders;
  }

  registerDecoder(decoder: ImageDecoderAdapter): void {
    this.decoders.push(decoder);
  }

  async normalize(input: ImageInput): Promise<DecodedImage> {
    const resolved = await this.sourceResolver.resolve(input);
    if (!resolved.format) {
      throw new ImageError('Unable to detect image format');
    }

    const decoder = this.decoders.find((item) => item.canDecode(resolved.format as ImageFormat));
    if (!decoder) {
      throw new ImageError('No decoder registered for image format', {
        format: resolved.format,
      });
    }

    const decoded = await decoder.decode(resolved.bytes, resolved.format);
    return {
      ...decoded,
      width: resolved.width ?? decoded.width,
      height: resolved.height ?? decoded.height,
    };
  }

  async applyCompression(
    image: DecodedImage,
    options?: { quality?: number; maxWidth?: number; maxHeight?: number },
  ): Promise<DecodedImage> {
    if (!options?.maxWidth && !options?.maxHeight && options?.quality === undefined) {
      return image;
    }

    const quality = clamp(options?.quality ?? 1, 0.1, 1);
    const scale = calculateScale(image.width, image.height, options?.maxWidth, options?.maxHeight);

    if (scale >= 1 && quality >= 1) {
      return image;
    }

    return {
      ...image,
      width: Math.round(image.width * scale),
      height: Math.round(image.height * scale),
    };
  }
}

function calculateScale(
  width: number,
  height: number,
  maxWidth?: number,
  maxHeight?: number,
): number {
  const scales: number[] = [1];

  if (maxWidth && width > maxWidth) {
    scales.push(maxWidth / width);
  }

  if (maxHeight && height > maxHeight) {
    scales.push(maxHeight / height);
  }

  return Math.min(...scales);
}

export async function createPdfFromImages(
  options: ImageToPdfOptions,
): Promise<PdfDocument | PdfDocument[]> {
  const engine = new UniversalImageEngine();

  if (options.separateDocuments) {
    const documents: PdfDocument[] = [];
    for (const imageInput of options.images) {
      documents.push(await createSingleImagePdf(engine, imageInput, options));
    }
    return documents;
  }

  const document = await createPdf(buildCreatePdfOptions(options));
  for (const imageInput of options.images) {
    const decoded = await engine.normalize(imageInput);
    const compressed = await engine.applyCompression(decoded, options.compression);
    document.addPage(buildPageOptions(options));
    await document.addImage(
      {
        data: compressed.bytes,
        format: compressed.format === 'jpeg' ? 'jpeg' : 'png',
        width: compressed.width,
        height: compressed.height,
      },
      { fit: options.fit ?? 'contain' },
    );
  }

  return document;
}

async function createSingleImagePdf(
  engine: UniversalImageEngine,
  imageInput: ImageInput,
  options: ImageToPdfOptions,
): Promise<PdfDocument> {
  const document = await createPdf(buildCreatePdfOptions(options));
  const decoded = await engine.normalize(imageInput);
  const compressed = await engine.applyCompression(decoded, options.compression);

  document.addPage(buildPageOptions(options));

  await document.addImage(
    {
      data: compressed.bytes,
      format: decoded.format === 'jpeg' ? 'jpeg' : 'png',
      width: compressed.width,
      height: compressed.height,
    },
    { fit: options.fit ?? 'contain' },
  );

  return document;
}

export const defaultImageEngine = new UniversalImageEngine();

function buildCreatePdfOptions(options: ImageToPdfOptions): CreatePdfOptions {
  return options.metadata !== undefined ? { metadata: options.metadata } : {};
}

function buildPageOptions(options: ImageToPdfOptions): PageOptions {
  return {
    ...(options.size !== undefined ? { size: options.size } : {}),
    ...(options.orientation !== undefined ? { orientation: options.orientation } : {}),
    ...(options.margins !== undefined ? { margins: options.margins } : {}),
    ...(options.backgroundColor !== undefined ? { backgroundColor: options.backgroundColor } : {}),
  };
}
