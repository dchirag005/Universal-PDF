import {
  ValidationError,
  type TemplateBlock,
  type TemplateCondition,
  type TemplateData,
  type TemplateDefinition,
  type TemplateRenderOptions,
  type TemplateValidationResult,
} from '@universal-pdf/shared';
import { createPdf, type PdfDocument } from '@universal-pdf/core';
import { interpolateTemplate, flattenTemplateData } from '@universal-pdf/utils';

export interface TemplateEngine {
  validate(template: TemplateDefinition): TemplateValidationResult;
  render(options: TemplateRenderOptions): Promise<PdfDocument>;
}

export class UniversalTemplateEngine implements TemplateEngine {
  validate(template: TemplateDefinition): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!template.id) {
      errors.push('Template id is required');
    }
    if (!template.name) {
      errors.push('Template name is required');
    }
    if (!template.pages.length) {
      errors.push('Template must contain at least one page');
    }

    template.pages.forEach((page, pageIndex) => {
      if (!page.blocks.length) {
        warnings.push(`Page ${String(pageIndex)} has no blocks`);
      }
      this.validateBlocks(page.blocks, errors, `pages[${String(pageIndex)}].blocks`);
    });

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  async render(options: TemplateRenderOptions): Promise<PdfDocument> {
    const template =
      typeof options.template === 'string'
        ? (JSON.parse(options.template) as TemplateDefinition)
        : options.template;

    if (options.validate ?? true) {
      const validation = this.validate(template);
      if (!validation.valid) {
        throw new ValidationError('Template validation failed', {
          errors: validation.errors,
        });
      }
    }

    const metadata = options.metadata ?? template.metadata;
    const document = await createPdf(metadata !== undefined ? { metadata } : {});

    for (const page of template.pages) {
      const pageIndex = document.addPage(page.options);
      await this.renderBlocks(document, page.blocks, options.data, pageIndex);
    }

    return document;
  }

  private validateBlocks(
    blocks: readonly TemplateBlock[],
    errors: string[],
    path: string,
  ): void {
    blocks.forEach((block, index) => {
      const blockPath = `${path}[${String(index)}]`;

      switch (block.type) {
        case 'text':
          if (!block.content) {
            errors.push(`${blockPath}.content is required for text blocks`);
          }
          break;
        case 'image':
          if (!block.source) {
            errors.push(`${blockPath}.source is required for image blocks`);
          }
          break;
        case 'conditional':
          if (!block.then.length) {
            errors.push(`${blockPath}.then must contain at least one block`);
          }
          this.validateBlocks(block.then, errors, `${blockPath}.then`);
          if (block.else) {
            this.validateBlocks(block.else, errors, `${blockPath}.else`);
          }
          break;
        case 'repeater':
          if (!block.collection) {
            errors.push(`${blockPath}.collection is required for repeater blocks`);
          }
          if (!block.blocks.length) {
            errors.push(`${blockPath}.blocks must contain at least one block`);
          }
          this.validateBlocks(block.blocks, errors, `${blockPath}.blocks`);
          break;
        default:
          errors.push(`${blockPath} has unsupported block type`);
      }
    });
  }

  private async renderBlocks(
    document: PdfDocument,
    blocks: readonly TemplateBlock[],
    data: TemplateData,
    pageIndex: number,
    scope: TemplateData = data,
  ): Promise<void> {
    for (const block of blocks) {
      switch (block.type) {
        case 'text':
          await document.addText(interpolateTemplateString(block.content, scope), {
            ...block.style,
            pageIndex,
          });
          break;
        case 'image':
          await document.addImage(block.source, {
            ...block.placement,
            pageIndex,
          });
          break;
        case 'conditional':
          if (evaluateCondition(block.condition, scope)) {
            await this.renderBlocks(document, block.then, data, pageIndex, scope);
          } else if (block.else) {
            await this.renderBlocks(document, block.else, data, pageIndex, scope);
          }
          break;
        case 'repeater': {
          const collection = scope[block.collection];
          if (!Array.isArray(collection)) {
            break;
          }

          for (const item of collection) {
            const itemScope: TemplateData = {
              ...scope,
              [block.itemAlias ?? 'item']: item,
            };
            await this.renderBlocks(document, block.blocks, data, pageIndex, itemScope);
          }
          break;
        }
      }
    }
  }
}

export async function createPdfFromTemplate(
  options: TemplateRenderOptions,
): Promise<PdfDocument> {
  return defaultTemplateEngine.render(options);
}

export function validateTemplate(template: TemplateDefinition): TemplateValidationResult {
  return defaultTemplateEngine.validate(template);
}

function interpolateTemplateString(content: string, data: TemplateData): string {
  const flatData = flattenTemplateData(data as Record<string, unknown>);
  return interpolateTemplate(content, flatData);
}

function evaluateCondition(condition: TemplateCondition, data: TemplateData): boolean {
  const value = data[condition.field];

  switch (condition.operator) {
    case 'exists':
      return value !== undefined && value !== null;
    case 'eq':
      return value === condition.value;
    case 'neq':
      return value !== condition.value;
    case 'gt':
      return Number(value) > Number(condition.value);
    case 'gte':
      return Number(value) >= Number(condition.value);
    case 'lt':
      return Number(value) < Number(condition.value);
    case 'lte':
      return Number(value) <= Number(condition.value);
    default:
      return false;
  }
}

export const defaultTemplateEngine = new UniversalTemplateEngine();
