import { ErrorCode, UniversalPdfError } from '@universal-pdf/shared';
import { resolveBinaryInput } from '@universal-pdf/utils';
import type { PdfDocument } from '@universal-pdf/core';
import { PdfLibFontEngine } from '@universal-pdf/core';

export interface FontLoadOptions {
  readonly name?: string;
}

export interface LoadedFont {
  readonly name: string;
  readonly ref: unknown;
}

export class FontManager {
  private readonly fonts = new Map<string, LoadedFont>();
  private readonly engine: PdfLibFontEngine;

  constructor(document: PdfDocument) {
    this.engine = new PdfLibFontEngine(document.getNativeDocument());
  }

  async load(source: Uint8Array | string, options?: FontLoadOptions): Promise<LoadedFont> {
    try {
      const bytes = await resolveBinaryInput(source);
      const embedded = await this.engine.loadFont(bytes, options?.name);
      const loaded: LoadedFont = {
        name: embedded.fontName,
        ref: embedded.fontRef,
      };
      this.fonts.set(loaded.name, loaded);
      return loaded;
    } catch (error) {
      throw new UniversalPdfError(
        'Failed to load custom font',
        ErrorCode.FONT_LOAD_FAILED,
        undefined,
        error,
      );
    }
  }

  get(name: string): LoadedFont | undefined {
    return this.fonts.get(name);
  }

  list(): readonly LoadedFont[] {
    return [...this.fonts.values()];
  }
}

export function createFontManager(document: PdfDocument): FontManager {
  return new FontManager(document);
}
