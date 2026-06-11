import { PACKAGE_NAME, type PdfMetadata } from '@universal-pdf/shared';
import { addMetadata, type PdfDocument } from '@universal-pdf/core';

export interface MetadataBuilderOptions extends PdfMetadata {
  readonly autoDates?: boolean;
}

export class MetadataBuilder {
  private metadata: PdfMetadata = {
    creator: PACKAGE_NAME,
    producer: `${PACKAGE_NAME} metadata module`,
  };

  title(value: string): this {
    this.metadata = { ...this.metadata, title: value };
    return this;
  }

  author(value: string): this {
    this.metadata = { ...this.metadata, author: value };
    return this;
  }

  subject(value: string): this {
    this.metadata = { ...this.metadata, subject: value };
    return this;
  }

  keywords(values: readonly string[]): this {
    this.metadata = { ...this.metadata, keywords: values };
    return this;
  }

  build(options?: { autoDates?: boolean }): PdfMetadata {
    const now = new Date();
    if (options?.autoDates) {
      return {
        ...this.metadata,
        creationDate: now,
        modificationDate: now,
      };
    }
    return { ...this.metadata };
  }
}

export function setDocumentMetadata(document: PdfDocument, metadata: PdfMetadata): void {
  addMetadata(document, metadata);
}

export function createMetadataBuilder(): MetadataBuilder {
  return new MetadataBuilder();
}
