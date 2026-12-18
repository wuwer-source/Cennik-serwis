import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  VerticalAlign,
  WidthType,
} from 'docx';
import { renderLogoToPngBytes } from '../components/WuwerLogo';
import { PriceListDocument, ServiceSection } from '../types/priceList';

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const THIN_BLACK_BORDER = { style: BorderStyle.SINGLE, size: 6, color: '222222' };

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function buildServiceGroupTable(
  sections: ServiceSection[],
  currency: string
): Table {
  const rows: TableRow[] = [];

  sections.forEach((sec) => {
    // Gray section title row
    const titleRuns: TextRun[] = [
      new TextRun({
        text: sec.title,
        bold: true,
        size: 18,
        font: 'Arial',
        color: '111111',
      }),
    ];
    if (sec.subtitle.trim()) {
      titleRuns.push(
        new TextRun({
          text: `\n${sec.subtitle}`,
          break: 1,
          bold: true,
          size: 17,
          font: 'Arial',
          color: '222222',
        })
      );
    }

    rows.push(
      new TableRow({
        children: [
          new TableCell({
            columnSpan: 4,
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'E2E2E2' },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 45, bottom: 45, left: 80, right: 80 },
            borders: {
              top: THIN_BLACK_BORDER,
              bottom: THIN_BLACK_BORDER,
              left: THIN_BLACK_BORDER,
              right: THIN_BLACK_BORDER,
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0 },
                children: titleRuns,
              }),
            ],
          }),
        ],
      })
    );

    // Column header row
    const headers = [
      { text: sec.colHeaders.hours, width: 2400 },
      { text: sec.colHeaders.weekday, width: 2400 },
      { text: sec.colHeaders.saturday, width: 1700 },
      { text: sec.colHeaders.sunday, width: 2200 },
    ];

    rows.push(
      new TableRow({
        children: headers.map(
          (h) =>
            new TableCell({
              width: { size: h.width, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 35, bottom: 35, left: 60, right: 60 },
              borders: {
                top: THIN_BLACK_BORDER,
                bottom: THIN_BLACK_BORDER,
                left: THIN_BLACK_BORDER,
                right: THIN_BLACK_BORDER,
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0 },
                  children: [
                    new TextRun({
                      text: h.text,
                      bold: true,
                      size: 17,
                      font: 'Arial',
                      color: '111111',
                    }),
                  ],
                }),
              ],
            })
        ),
      })
    );

    // Rate rows
    sec.rows.forEach((rateRow, rowIndex) => {
      const cells: TableCell[] = [
        new TableCell({
          width: { size: 2400, type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 35, bottom: 35, left: 60, right: 60 },
          borders: {
            top: THIN_BLACK_BORDER,
            bottom: THIN_BLACK_BORDER,
            left: THIN_BLACK_BORDER,
            right: THIN_BLACK_BORDER,
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({
                  text: rateRow.hours,
                  bold: true,
                  size: 17,
                  font: 'Arial',
                  color: '111111',
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 2400, type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 35, bottom: 35, left: 60, right: 60 },
          borders: {
            top: THIN_BLACK_BORDER,
            bottom: THIN_BLACK_BORDER,
            left: THIN_BLACK_BORDER,
            right: THIN_BLACK_BORDER,
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({
                  text: `${rateRow.weekdayRate} ${currency}`,
                  bold: true,
                  size: 17,
                  font: 'Arial',
                  color: '111111',
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 1700, type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 35, bottom: 35, left: 60, right: 60 },
          borders: {
            top: THIN_BLACK_BORDER,
            bottom: THIN_BLACK_BORDER,
            left: THIN_BLACK_BORDER,
            right: THIN_BLACK_BORDER,
          },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({
                  text: `${rateRow.saturdayRate} ${currency}`,
                  bold: true,
                  size: 17,
                  font: 'Arial',
                  color: '111111',
                }),
              ],
            }),
          ],
        }),
      ];

      if (!sec.mergeSundayCell || rowIndex === 0) {
        cells.push(
          new TableCell({
            width: { size: 2200, type: WidthType.DXA },
            rowSpan: sec.mergeSundayCell && sec.rows.length > 1 ? sec.rows.length : 1,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 35, bottom: 35, left: 60, right: 60 },
            borders: {
              top: THIN_BLACK_BORDER,
              bottom: THIN_BLACK_BORDER,
              left: THIN_BLACK_BORDER,
              right: THIN_BLACK_BORDER,
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: `${rateRow.sundayRate} ${currency}`,
                    bold: true,
                    size: 17,
                    font: 'Arial',
                    color: '111111',
                  }),
                ],
              }),
            ],
          })
        );
      }

      rows.push(new TableRow({ children: cells }));
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows,
  });
}

export async function exportPriceListToWord(docData: PriceListDocument): Promise<void> {
  const accentHex = docData.company.accentColor.replace('#', '') || 'D92B2B';
  const currency = docData.header.currency;

  const logoBytes = await renderLogoToPngBytes(
    docData.company.accentColor,
    docData.company.logoBadgeSubtitle,
    docData.company.customLogoDataUrl
  );

  const signatureBytes = docData.signature.signatureImageDataUrl
    ? dataUrlToUint8Array(docData.signature.signatureImageDataUrl)
    : null;

  // Left sidebar cell contents
  const leftChildren: Paragraph[] = [];
  if (logoBytes) {
    leftChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 120 },
        children: [
          new ImageRun({
            data: logoBytes,
            transformation: { width: 82, height: 104 },
            type: 'png',
          }),
        ],
      })
    );
  } else {
    leftChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 40, after: 120 },
        children: [
          new TextRun({
            text: docData.company.name,
            bold: true,
            size: 22,
            color: accentHex,
            font: 'Arial',
          }),
        ],
      })
    );
  }

  leftChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 30 },
      children: [
        new TextRun({
          text: docData.company.hotlineTitle,
          bold: true,
          size: 18,
          color: accentHex,
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 15 },
      children: [
        new TextRun({
          text: docData.company.hotlinePhone1,
          bold: true,
          size: 16,
          color: '111111',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 15 },
      children: [
        new TextRun({
          text: docData.company.hotlineSeparator,
          bold: true,
          size: 15,
          color: '111111',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: docData.company.hotlinePhone2,
          bold: true,
          size: 16,
          color: '111111',
          font: 'Arial',
        }),
      ],
    })
  );

  // Right main column contents
  const rightChildren: (Paragraph | Table)[] = [];

  // Company Header + City/Date inside a 2-cell borderless header table with red bottom border
  rightChildren.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 62, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.BOTTOM,
              borders: {
                top: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
                bottom: { style: BorderStyle.SINGLE, size: 12, color: accentHex },
              },
              margins: { bottom: 40 },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0 },
                  children: [
                    new TextRun({
                      text: docData.company.name,
                      bold: true,
                      size: 36,
                      color: accentHex,
                      font: 'Arial',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 38, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.BOTTOM,
              borders: {
                top: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
                bottom: { style: BorderStyle.SINGLE, size: 12, color: accentHex },
              },
              margins: { bottom: 40 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { before: 0, after: 0 },
                  children: [
                    new TextRun({
                      text: docData.company.cityAndDate,
                      size: 19,
                      color: '111111',
                      font: 'Arial',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  // Address + optional company tagline/description
  rightChildren.push(
    new Paragraph({
      spacing: { before: 50, after: docData.company.showDescriptionOnSheet ? 25 : 100 },
      children: [
        new TextRun({
          text: docData.company.address,
          size: 20,
          color: accentHex,
          font: 'Arial',
        }),
      ],
    })
  );

  if (docData.company.showDescriptionOnSheet && docData.company.description.trim()) {
    rightChildren.push(
      new Paragraph({
        spacing: { before: 0, after: 100 },
        children: [
          new TextRun({
            text: `${docData.company.tagline} — ${docData.company.description}`,
            size: 15,
            color: '444444',
            font: 'Arial',
          }),
        ],
      })
    );
  }

  // Document Title, Replaces text, Unit subtitle
  rightChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 60, after: 20 },
      children: [
        new TextRun({
          text: docData.header.title,
          bold: true,
          size: 24,
          color: '111111',
          font: 'Arial',
          underline: { type: UnderlineType.SINGLE, color: '111111' },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 30 },
      children: [
        new TextRun({
          text: docData.header.replacesText,
          size: 17,
          color: '222222',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 90 },
      children: [
        new TextRun({
          text: `${docData.header.unitTextPrefix} ${currency} ${docData.header.unitTextSuffix}`,
          size: 22,
          color: '222222',
          font: 'Arial',
        }),
      ],
    })
  );

  // Group 1 & Group 2 tables
  const group1Sections = docData.sections.filter((s) => s.group === 1);
  const group2Sections = docData.sections.filter((s) => s.group === 2);

  if (group1Sections.length > 0) {
    rightChildren.push(buildServiceGroupTable(group1Sections, currency));
    rightChildren.push(new Paragraph({ spacing: { before: 80, after: 40 }, children: [] }));
  }

  if (group2Sections.length > 0) {
    rightChildren.push(buildServiceGroupTable(group2Sections, currency));
    rightChildren.push(new Paragraph({ spacing: { before: 100, after: 40 }, children: [] }));
  }

  // Conditions (Hotline, Travel, Hotel)
  docData.conditions.forEach((cond) => {
    if (cond.inlineFirstLine && cond.lines.length > 0) {
      const first = cond.lines[0];
      const runs: TextRun[] = [
        new TextRun({
          text: `${cond.heading} `,
          bold: true,
          size: 17,
          color: accentHex,
          font: 'Arial',
        }),
        new TextRun({
          text: first.hasRate
            ? `${first.prefix}${first.rate} ${currency} ${first.text}`
            : first.text,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ];
      rightChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 50 },
          children: runs,
        })
      );
      cond.lines.slice(1).forEach((extra) => {
        rightChildren.push(
          new Paragraph({
            spacing: { before: 0, after: 20 },
            children: [
              new TextRun({
                text: extra.hasRate
                  ? `${extra.prefix}${extra.rate} ${currency} ${extra.text}`
                  : extra.text,
                bold: true,
                size: 17,
                color: '111111',
                font: 'Arial',
              }),
            ],
          })
        );
      });
    } else {
      rightChildren.push(
        new Paragraph({
          spacing: { before: 70, after: 25 },
          children: [
            new TextRun({
              text: cond.heading,
              bold: true,
              size: 17,
              color: accentHex,
              font: 'Arial',
            }),
          ],
        })
      );
      cond.lines.forEach((line) => {
        rightChildren.push(
          new Paragraph({
            spacing: { before: 0, after: 20 },
            children: [
              new TextRun({
                text: line.hasRate
                  ? `${line.prefix}${line.rate} ${currency} ${line.text}`
                  : line.text,
                bold: true,
                size: 17,
                color: '111111',
                font: 'Arial',
              }),
            ],
          })
        );
      });
    }
  });

  // Terms & Validity
  rightChildren.push(
    new Paragraph({
      spacing: { before: 90, after: 70 },
      children: [
        new TextRun({
          text: `${docData.header.termsText} ${docData.header.termsUrl}`,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 40, after: 90 },
      children: [
        new TextRun({
          text: docData.header.validUntilText,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ],
    })
  );

  // Signature block (right-aligned)
  if (signatureBytes) {
    rightChildren.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { before: 40, after: 20 },
        children: [
          new ImageRun({
            data: signatureBytes,
            transformation: { width: 110, height: 44 },
            type: 'png',
          }),
        ],
      })
    );
  }

  rightChildren.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 40, after: 15 },
      children: [
        new TextRun({
          text: docData.signature.role,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 0, after: 15 },
      children: [
        new TextRun({
          text: docData.signature.company,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 0, after: 110 },
      children: [
        new TextRun({
          text: docData.signature.personName,
          bold: true,
          size: 17,
          color: '111111',
          font: 'Arial',
        }),
      ],
    })
  );

  // Bottom red divider + legal footer
  rightChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 60, after: 20 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 10, color: accentHex, space: 6 },
      },
      children: [
        new TextRun({
          text: docData.company.legalFooterLine1,
          size: 14,
          color: '222222',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 15 },
      children: [
        new TextRun({
          text: docData.company.legalFooterLine2,
          size: 14,
          color: '222222',
          font: 'Arial',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: docData.company.legalFooterLine3,
          size: 14,
          color: '222222',
          font: 'Arial',
        }),
      ],
    })
  );

  // Outer 2-column frame table (Sidebar + Main)
  const layoutTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 19, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 40, bottom: 40, left: 40, right: 100 },
            borders: {
              top: NO_BORDER,
              bottom: NO_BORDER,
              left: NO_BORDER,
              right: { style: BorderStyle.SINGLE, size: 12, color: accentHex },
            },
            children: leftChildren,
          }),
          new TableCell({
            width: { size: 81, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.TOP,
            margins: { top: 40, bottom: 40, left: 160, right: 40 },
            borders: {
              top: NO_BORDER,
              bottom: NO_BORDER,
              left: NO_BORDER,
              right: NO_BORDER,
            },
            children: rightChildren,
          }),
        ],
      }),
    ],
  });

  const wordDoc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 540,
              bottom: 450,
              left: 520,
              right: 540,
            },
          },
        },
        children: [layoutTable],
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  const url = URL.createObjectURL(blob);
  const slug = docData.header.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `wuwer-${slug || 'cennik-serwisowy'}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
