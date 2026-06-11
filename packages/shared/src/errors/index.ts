export enum ErrorCode {
  INVALID_INPUT = 'INVALID_INPUT',
  UNSUPPORTED_FORMAT = 'UNSUPPORTED_FORMAT',
  IMAGE_DECODE_FAILED = 'IMAGE_DECODE_FAILED',
  TEMPLATE_VALIDATION_FAILED = 'TEMPLATE_VALIDATION_FAILED',
  TEMPLATE_RENDER_FAILED = 'TEMPLATE_RENDER_FAILED',
  FONT_LOAD_FAILED = 'FONT_LOAD_FAILED',
  EXPORT_FAILED = 'EXPORT_FAILED',
  PLUGIN_ERROR = 'PLUGIN_ERROR',
  ENGINE_ERROR = 'ENGINE_ERROR',
  NOT_FOUND = 'NOT_FOUND',
}

export class UniversalPdfError extends Error {
  readonly code: ErrorCode;
  readonly details: Record<string, unknown> | undefined;

  constructor(
    message: string,
    code: ErrorCode,
    details?: Record<string, unknown>,
    cause?: unknown,
  ) {
    super(message, { cause });
    this.name = 'UniversalPdfError';
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends UniversalPdfError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.TEMPLATE_VALIDATION_FAILED, details);
    this.name = 'ValidationError';
  }
}

export class ImageError extends UniversalPdfError {
  constructor(message: string, details?: Record<string, unknown>, cause?: unknown) {
    super(message, ErrorCode.IMAGE_DECODE_FAILED, details, cause);
    this.name = 'ImageError';
  }
}

export class ExportError extends UniversalPdfError {
  constructor(message: string, details?: Record<string, unknown>, cause?: unknown) {
    super(message, ErrorCode.EXPORT_FAILED, details, cause);
    this.name = 'ExportError';
  }
}
