import { PNG } from 'pngjs';
import type { ImageDecoderAdapter, DecodedImage } from '../interfaces/index.js';
import type { ImageFormat } from '@universal-pdf/shared';

export class PngJpegDecoderAdapter implements ImageDecoderAdapter {
  readonly name = 'png-jpeg-native';

  canDecode(format: ImageFormat): boolean {
    return format === 'png' || format === 'jpeg' || format === 'jpg';
  }

  async decode(input: Uint8Array, format: ImageFormat): Promise<DecodedImage> {
    if (format === 'png') {
      const png = PNG.sync.read(Buffer.from(input));
      return {
        bytes: input,
        format: 'png',
        width: png.width,
        height: png.height,
      };
    }

    return {
      bytes: input,
      format: 'jpeg',
      width: 0,
      height: 0,
    };
  }
}

export class WebpDecoderAdapter implements ImageDecoderAdapter {
  readonly name = 'webp-stub';

  canDecode(format: ImageFormat): boolean {
    return format === 'webp';
  }

  async decode(input: Uint8Array, _format: ImageFormat): Promise<DecodedImage> {
    const converted = await convertWebpToPng(input);
    const png = PNG.sync.read(Buffer.from(converted));
    return {
      bytes: converted,
      format: 'png',
      width: png.width,
      height: png.height,
    };
  }
}

async function convertWebpToPng(webpBytes: Uint8Array): Promise<Uint8Array> {
  if (typeof createImageBitmap === 'function' && typeof OffscreenCanvas !== 'undefined') {
    const blob = new Blob([Uint8Array.from(webpBytes)], { type: 'image/webp' });
    const bitmap = await createImageBitmap(blob);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Unable to create 2D rendering context for WEBP conversion');
    }
    context.drawImage(bitmap, 0, 0);
    const pngBlob = await canvas.convertToBlob({ type: 'image/png' });
    return new Uint8Array(await pngBlob.arrayBuffer());
  }

  throw new Error(
    'WEBP conversion requires a browser environment or a registered WEBP decoder plugin',
  );
}
