export interface PdfJsViewerAdapter {
  readonly name: 'pdfjs';
  render(container: HTMLElement, pdfBytes: Uint8Array): Promise<void>;
  destroy(): void;
}

export interface PdfJsViewerOptions {
  readonly workerSrc?: string;
  readonly scale?: number;
}

export class PdfJsViewer implements PdfJsViewerAdapter {
  readonly name = 'pdfjs' as const;
  private cleanup: (() => void) | null = null;

  constructor(private readonly options: PdfJsViewerOptions = {}) {}

  async render(container: HTMLElement, pdfBytes: Uint8Array): Promise<void> {
    const pdfjs = await import('pdfjs-dist');
    if (this.options.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = this.options.workerSrc;
    }

    const loadingTask = pdfjs.getDocument({ data: pdfBytes });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: this.options.scale ?? 1.5 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Unable to acquire 2D canvas context');
    }

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    container.replaceChildren(canvas);

    await page.render({ canvasContext: context, viewport }).promise;

    this.cleanup = () => {
      container.replaceChildren();
    };
  }

  destroy(): void {
    this.cleanup?.();
    this.cleanup = null;
  }
}

export async function createPdfJsViewer(options?: PdfJsViewerOptions): Promise<PdfJsViewer> {
  return new PdfJsViewer(options);
}
