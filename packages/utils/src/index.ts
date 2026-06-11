import {
  DEFAULT_MARGINS,
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  SUPPORTED_IMAGE_FORMATS,
  type Dimensions,
  type ImageFormat,
  type Margins,
  type PageOrientation,
  type PageSizeName,
  type BinaryInput,
  type RuntimeEnvironment,
} from '@universal-pdf/shared';

export function generateId(prefix = 'doc'): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${random}`;
}

export function resolvePageDimensions(
  size: PageSizeName | Dimensions = 'A4',
  orientation: PageOrientation = 'portrait',
): Dimensions {
  const base =
    typeof size === 'string'
      ? size === 'CUSTOM'
        ? DEFAULT_PAGE_SIZE
        : PAGE_SIZES[size]
      : size;

  if (orientation === 'landscape') {
    return { width: base.height, height: base.width };
  }

  return { width: base.width, height: base.height };
}

export function resolveMargins(margins?: Partial<Margins>): Margins {
  return {
    top: margins?.top ?? DEFAULT_MARGINS.top,
    right: margins?.right ?? DEFAULT_MARGINS.right,
    bottom: margins?.bottom ?? DEFAULT_MARGINS.bottom,
    left: margins?.left ?? DEFAULT_MARGINS.left,
  };
}

export function getContentArea(pageSize: Dimensions, margins: Margins): Dimensions {
  return {
    width: pageSize.width - margins.left - margins.right,
    height: pageSize.height - margins.top - margins.bottom,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function toUint8Array(input: BinaryInput): Uint8Array {
  if (input instanceof Uint8Array) {
    return input;
  }
  return new Uint8Array(input);
}

export function isPdfBuffer(data: Uint8Array): boolean {
  if (data.length < 4) {
    return false;
  }
  return data[0] === 0x25 && data[1] === 0x50 && data[2] === 0x44 && data[3] === 0x46;
}

export function detectImageFormat(data: Uint8Array, hint?: ImageFormat): ImageFormat | null {
  if (hint && SUPPORTED_IMAGE_FORMATS.includes(hint)) {
    return hint;
  }

  if (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47
  ) {
    return 'png';
  }

  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return 'jpeg';
  }

  if (
    data.length >= 12 &&
    data[0] === 0x52 &&
    data[1] === 0x49 &&
    data[2] === 0x46 &&
    data[3] === 0x46 &&
    data[8] === 0x57 &&
    data[9] === 0x45 &&
    data[10] === 0x42 &&
    data[11] === 0x50
  ) {
    return 'webp';
  }

  return null;
}

export function inferImageFormatFromPath(path: string): ImageFormat | null {
  const extension = path.split('.').pop()?.toLowerCase();
  if (!extension) {
    return null;
  }

  if (extension === 'jpg' || extension === 'jpeg') {
    return 'jpeg';
  }

  if (extension === 'png' || extension === 'webp') {
    return extension;
  }

  return null;
}

export function calculateFitDimensions(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  fit: 'contain' | 'cover' | 'fill' | 'none',
): { width: number; height: number; x: number; y: number } {
  if (fit === 'fill') {
    return { width: targetWidth, height: targetHeight, x: 0, y: 0 };
  }

  if (fit === 'none') {
    return {
      width: sourceWidth,
      height: sourceHeight,
      x: (targetWidth - sourceWidth) / 2,
      y: (targetHeight - sourceHeight) / 2,
    };
  }

  const scaleX = targetWidth / sourceWidth;
  const scaleY = targetHeight / sourceHeight;
  const scale = fit === 'contain' ? Math.min(scaleX, scaleY) : Math.max(scaleX, scaleY);

  const width = sourceWidth * scale;
  const height = sourceHeight * scale;

  return {
    width,
    height,
    x: (targetWidth - width) / 2,
    y: (targetHeight - height) / 2,
  };
}

export function interpolateTemplate(
  template: string,
  data: Record<string, string | number | boolean | null | undefined>,
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (_, key: string) => {
    const value = resolvePath(data, key);
    return value === null || value === undefined ? '' : String(value);
  });
}

export function flattenTemplateData(
  data: Record<string, unknown>,
  prefix = '',
): Record<string, string | number | boolean | null> {
  const result: Record<string, string | number | boolean | null> = {};

  for (const [key, value] of Object.entries(data)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      result[path] = value;
      result[key] = value;
      continue;
    }

    if (Array.isArray(value)) {
      continue;
    }

    if (typeof value === 'object') {
      Object.assign(result, flattenTemplateData(value as Record<string, unknown>, path));
    }
  }

  return result;
}

function resolvePath(
  data: Record<string, string | number | boolean | null | undefined>,
  path: string,
): string | number | boolean | null | undefined {
  if (path in data) {
    return data[path];
  }

  const segments = path.split('.');
  let current: unknown = data;

  for (const segment of segments) {
    if (current === null || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }

  if (
    current === null ||
    typeof current === 'string' ||
    typeof current === 'number' ||
    typeof current === 'boolean'
  ) {
    return current;
  }

  return undefined;
}

export function detectRuntime(): RuntimeEnvironment {
  const isNode =
    typeof process !== 'undefined' &&
    process.versions !== undefined &&
    process.versions.node !== undefined;

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  if (isBrowser) {
    return {
      platform: 'browser',
      supportsBlob: typeof Blob !== 'undefined',
      supportsFileSystem: false,
    };
  }

  if (isNode) {
    return {
      platform: 'node',
      supportsBlob: typeof Blob !== 'undefined',
      supportsFileSystem: true,
    };
  }

  return {
    platform: 'unknown',
    supportsBlob: typeof Blob !== 'undefined',
    supportsFileSystem: false,
  };
}

export function rgbToPdfLibColor(color: { r: number; g: number; b: number }): {
  red: number;
  green: number;
  blue: number;
} {
  return {
    red: clamp(color.r, 0, 1),
    green: clamp(color.g, 0, 1),
    blue: clamp(color.b, 0, 1),
  };
}

export function normalizeOpacity(opacity?: number): number {
  if (opacity === undefined) {
    return 1;
  }
  return clamp(opacity, 0, 1);
}

export async function resolveBinaryInput(input: BinaryInput | string): Promise<Uint8Array> {
  if (typeof input !== 'string') {
    return toUint8Array(input);
  }

  if (input.startsWith('data:')) {
    const base64 = input.split(',')[1];
    if (!base64) {
      throw new Error('Invalid data URI');
    }
    return decodeBase64(base64);
  }

  throw new Error('String input must be a data URI. Use platform adapters for file paths.');
}

function decodeBase64(base64: string): Uint8Array {
  if (typeof atob === 'function') {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }

  throw new Error('No base64 decoder available in this environment');
}
