# Universal PDF Architecture

## Overview

Universal PDF is a modular TypeScript monorepo designed to evolve from Phase 1 image/template generation into a full PDF ecosystem comparable to pdf-lib, jsPDF, and cloud PDF services.

## Layered Engine Architecture

```mermaid
flowchart TB
  subgraph PublicAPI[Public API Layer]
    createPdf[createPdf]
    createPdfFromImages[createPdfFromImages]
    createPdfFromTemplate[createPdfFromTemplate]
  end

  subgraph Layer1[Layer 1 - Core Document Engine]
    PdfDocument[PdfDocument]
    Metadata[Metadata Service]
  end

  subgraph Layer2[Layer 2 - Page Engine]
    PageEngine[PdfLibPageEngine]
  end

  subgraph Layer3[Layer 3 - Image Engine]
    ImageEngine[UniversalImageEngine]
    Decoders[Decoder Adapters]
  end

  subgraph Layer4[Layer 4 - Template Engine]
    TemplateEngine[UniversalTemplateEngine]
    Presets[Preset Templates]
  end

  subgraph Layer5[Layer 5 - Font Engine]
    FontEngine[PdfLibFontEngine / FontManager]
  end

  subgraph Layer6[Layer 6 - Export Engine]
    ExportEngine[PdfLibExportEngine]
  end

  subgraph Layer7[Layer 7 - Plugin System]
    PluginRegistry[PluginRegistry]
    WatermarkPlugin[Watermark Plugin]
  end

  subgraph Adapters[Runtime Adapters]
    Browser[@universal-pdf/browser]
    Node[@universal-pdf/node]
    PdfJs[PDF.js Viewer Layer]
    Pdfium[PDFium Adapter - Future]
  end

  PublicAPI --> Layer1
  Layer1 --> Layer2
  Layer1 --> Layer5
  Layer1 --> Layer6
  Layer1 --> Layer7
  createPdfFromImages --> Layer3 --> Layer1
  createPdfFromTemplate --> Layer4 --> Layer1
  Browser --> PublicAPI
  Node --> PublicAPI
  PdfJs --> Browser
  Pdfium -. future .-> Layer1
```

## Monorepo Package Responsibilities

| Package | Responsibility |
|---|---|
| `@universal-pdf/shared` | Shared types, constants, error taxonomy |
| `@universal-pdf/utils` | Pure utility functions (dimensions, decoding helpers) |
| `@universal-pdf/core` | Document engine, page engine, export engine, plugin registry |
| `@universal-pdf/image` | Image normalization, compression hooks, image-to-PDF APIs |
| `@universal-pdf/template` | JSON template rendering, validation, preset templates |
| `@universal-pdf/fonts` | Custom font loading and registry |
| `@universal-pdf/watermark` | Text/image watermark application |
| `@universal-pdf/metadata` | Metadata builder utilities |
| `@universal-pdf/browser` | Browser exports, blob helpers, PDF.js viewer adapter |
| `@universal-pdf/node` | File I/O helpers, Node-first workflows |

## SOLID Mapping

- **Single Responsibility**: Each package owns one domain (image, template, fonts, etc.)
- **Open/Closed**: Decoder adapters and PDFium adapter boundary extend behavior without modifying core
- **Liskov Substitution**: `AbstractPageEngine`, `AbstractExportEngine`, `AbstractPdfEngineAdapter`
- **Interface Segregation**: `IPdfDocument`, `IPageEngine`, `IExportEngine`, `IPluginRegistry`
- **Dependency Inversion**: High-level modules depend on interfaces; pdf-lib is an implementation detail

## Phase 1 Scope

### Image Module

- PNG, JPG/JPEG, WEBP input (WEBP converted via browser decoder adapter)
- Single image PDF
- Multi-image PDF
- Separate PDF per image
- Fit modes, margins, orientation, page size, background color
- Compression hooks via max dimensions/quality options

### Template Module

- JSON template schema
- Variable interpolation (`{{field}}`, `{{item.field}}`)
- Conditional blocks
- Repeater sections
- Presets: invoice, certificate, resume, report
- Template validation

## Build & Distribution

- **Bundler**: tsup per package
- **Formats**: ESM + CJS dual exports
- **Tree shaking**: `"sideEffects": false` on all packages
- **Release**: Changesets with GitHub Actions publish workflow
- **Docs**: TypeDoc in `apps/docs`

## Testing Strategy

| Layer | Tool | Location |
|---|---|---|
| Unit | Vitest | `packages/*/src/**/*.test.ts` |
| Integration | Vitest | `packages/core/tests/integration` |
| E2E | Vitest | `packages/node/tests/e2e` |

## Roadmap

### Phase 2

- QR/Barcode/Chart/Signature/Table plugins
- Advanced layout engine
- Form field support

### Phase 3

- PDFium adapter implementation
- PDF manipulation (merge, split, rotate)
- Digital signatures

### Phase 4

- Cloud rendering service adapters
- Template designer compatibility layer
- WASM build target

## NPM Publishing Strategy

1. Independent package versioning via Changesets
2. `@universal-pdf/*` scoped packages published publicly
3. Recommended entry points:
   - Browser apps: `@universal-pdf/browser`
   - Node services: `@universal-pdf/node`
   - Low-level integrations: `@universal-pdf/core` + feature packages

## Release Strategy

1. Feature development on topic branches
2. Changeset added per user-facing change
3. CI runs lint, typecheck, build, unit/integration/e2e tests
4. Changesets action opens version PR or publishes to npm on merge to `main`
