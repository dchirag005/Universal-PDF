export const PACKAGE_NAME = 'universal-pdf' as const;

export const DEFAULT_PAGE_SIZE = {
  width: 595.28,
  height: 841.89,
} as const;

export const PAGE_SIZES = {
  A4: { width: 595.28, height: 841.89 },
  LETTER: { width: 612, height: 792 },
  LEGAL: { width: 612, height: 1008 },
  A3: { width: 841.89, height: 1190.55 },
  A5: { width: 419.53, height: 595.28 },
} as const;

export const SUPPORTED_IMAGE_FORMATS = ['png', 'jpg', 'jpeg', 'webp'] as const;

export const DEFAULT_MARGINS = {
  top: 36,
  right: 36,
  bottom: 36,
  left: 36,
} as const;

export const PDF_MAGIC_BYTES = '%PDF' as const;
