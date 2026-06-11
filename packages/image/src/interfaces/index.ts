import type { ImageFormat, ImageInput } from '@universal-pdf/shared';

export interface DecodedImage {
  readonly bytes: Uint8Array;
  readonly format: 'png' | 'jpeg';
  readonly width: number;
  readonly height: number;
}

export interface ImageDecoderAdapter {
  readonly name: string;
  canDecode(format: ImageFormat): boolean;
  decode(input: Uint8Array, format: ImageFormat): Promise<DecodedImage>;
}

export interface ImageSourceResolver {
  resolve(input: ImageInput): Promise<{
    bytes: Uint8Array;
    format: ImageFormat | null;
    width?: number;
    height?: number;
  }>;
}

export interface ImageEngine {
  normalize(input: ImageInput): Promise<DecodedImage>;
  applyCompression(
    image: DecodedImage,
    options?: {
      quality?: number;
      maxWidth?: number;
      maxHeight?: number;
    },
  ): Promise<DecodedImage>;
}
