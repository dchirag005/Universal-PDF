import type { TemplateDefinition } from '@universal-pdf/shared';

export const invoiceTemplate: TemplateDefinition = {
  id: 'invoice-v1',
  name: 'Invoice Template',
  version: '1.0.0',
  description: 'Standard invoice layout with line items repeater',
  metadata: {
    creator: 'Universal PDF',
    producer: 'Universal PDF Template Engine',
  },
  variables: ['invoiceNumber', 'customerName', 'total', 'issuedAt'],
  pages: [
    {
      options: { size: 'A4', margins: { top: 48, right: 48, bottom: 48, left: 48 } },
      blocks: [
        {
          type: 'text',
          content: 'INVOICE #{{invoiceNumber}}',
          style: { size: 20, y: 48 },
        },
        {
          type: 'text',
          content: 'Bill To: {{customerName}}',
          style: { size: 12, y: 90 },
        },
        {
          type: 'text',
          content: 'Issued: {{issuedAt}}',
          style: { size: 10, y: 110 },
        },
        {
          type: 'repeater',
          collection: 'lineItems',
          itemAlias: 'lineItem',
          blocks: [
            {
              type: 'text',
              content: '- {{lineItem.description}} | Qty: {{lineItem.quantity}} | {{lineItem.amount}}',
              style: { size: 11, y: 150 },
            },
          ],
        },
        {
          type: 'conditional',
          condition: { field: 'total', operator: 'exists' },
          then: [
            {
              type: 'text',
              content: 'Total: {{total}}',
              style: { size: 14, y: 720 },
            },
          ],
        },
      ],
    },
  ],
};

export const certificateTemplate: TemplateDefinition = {
  id: 'certificate-v1',
  name: 'Certificate Template',
  version: '1.0.0',
  description: 'Certificate of completion layout',
  pages: [
    {
      options: {
        size: 'A4',
        orientation: 'landscape',
        backgroundColor: { r: 0.98, g: 0.98, b: 0.96 },
      },
      blocks: [
        {
          type: 'text',
          content: 'Certificate of Achievement',
          style: { size: 28, align: 'center', y: 120 },
        },
        {
          type: 'text',
          content: 'This certifies that',
          style: { size: 14, align: 'center', y: 200 },
        },
        {
          type: 'text',
          content: '{{recipientName}}',
          style: { size: 24, align: 'center', y: 240 },
        },
        {
          type: 'text',
          content: 'has successfully completed {{courseName}}',
          style: { size: 14, align: 'center', y: 300 },
        },
        {
          type: 'text',
          content: 'Issued on {{issuedDate}}',
          style: { size: 12, align: 'center', y: 360 },
        },
      ],
    },
  ],
};

export const resumeTemplate: TemplateDefinition = {
  id: 'resume-v1',
  name: 'Resume Template',
  version: '1.0.0',
  pages: [
    {
      blocks: [
        { type: 'text', content: '{{fullName}}', style: { size: 22, y: 48 } },
        { type: 'text', content: '{{title}}', style: { size: 12, y: 78 } },
        { type: 'text', content: '{{email}} | {{phone}}', style: { size: 10, y: 98 } },
        {
          type: 'repeater',
          collection: 'experience',
          itemAlias: 'job',
          blocks: [
            {
              type: 'text',
              content: '{{job.company}} - {{job.role}} ({{job.period}})',
              style: { size: 11, y: 140 },
            },
          ],
        },
      ],
    },
  ],
};

export const reportTemplate: TemplateDefinition = {
  id: 'report-v1',
  name: 'Report Template',
  version: '1.0.0',
  pages: [
    {
      blocks: [
        { type: 'text', content: '{{reportTitle}}', style: { size: 20, y: 48 } },
        { type: 'text', content: 'Prepared by {{author}}', style: { size: 11, y: 80 } },
        { type: 'text', content: '{{summary}}', style: { size: 11, y: 120, maxWidth: 500 } },
        {
          type: 'repeater',
          collection: 'sections',
          itemAlias: 'section',
          blocks: [
            {
              type: 'text',
              content: '{{section.heading}}',
              style: { size: 14, y: 180 },
            },
            {
              type: 'text',
              content: '{{section.body}}',
              style: { size: 11, y: 210, maxWidth: 500 },
            },
          ],
        },
      ],
    },
  ],
};

export const presetTemplates = {
  invoice: invoiceTemplate,
  certificate: certificateTemplate,
  resume: resumeTemplate,
  report: reportTemplate,
} as const;
