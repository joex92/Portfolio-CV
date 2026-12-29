import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import type { ExportMode, PortfolioData } from '../types/portfolio';

/** Parses inline Markdown (`**bold**`, `*italic*`, `` `code` ``, `[label](url)`) into styled DOCX runs and hyperlinks. */
function parseInlineMarkdown(
  text: string,
  baseSize: number,
  color = '262626'
): (TextRun | ExternalHyperlink)[] {
  const runs: (TextRun | ExternalHyperlink)[] = [];
  const tokenRegex =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(
        new TextRun({
          text: text.slice(lastIndex, match.index),
          size: baseSize,
          color,
        })
      );
    }

    if (match[2] && match[3]) {
      runs.push(
        new ExternalHyperlink({
          link: match[3],
          children: [
            new TextRun({
              text: match[2],
              size: baseSize,
              color: '1D4ED8',
              underline: {},
            }),
          ],
        })
      );
    } else if (match[4]) {
      runs.push(
        new TextRun({
          text: match[4],
          size: baseSize,
          bold: true,
          color: '111111',
        })
      );
    } else if (match[5]) {
      runs.push(
        new TextRun({
          text: match[5],
          size: baseSize,
          italics: true,
          color,
        })
      );
    } else if (match[6]) {
      runs.push(
        new TextRun({
          text: match[6],
          size: Math.max(16, baseSize - 2),
          font: 'Consolas',
          color: '111111',
        })
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    runs.push(
      new TextRun({
        text: text.slice(lastIndex),
        size: baseSize,
        color,
      })
    );
  }

  return runs.length > 0 ? runs : [new TextRun({ text, size: baseSize, color })];
}

/** Converts multi-line Markdown headings, bullet lists, and paragraphs into structured DOCX paragraphs. */
function markdownToDocxParagraphs(markdown: string, baseSize = 20): Paragraph[] {
  if (!markdown.trim()) return [];
  const paragraphs: Paragraph[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      paragraphs.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({
              text: headingMatch[1].toUpperCase(),
              bold: true,
              size: 18,
              font: 'Consolas',
              color: '333333',
            }),
          ],
        })
      );
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      paragraphs.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { before: 20, after: 40 },
          children: parseInlineMarkdown(bulletMatch[1], baseSize),
        })
      );
      continue;
    }

    paragraphs.push(
      new Paragraph({
        spacing: { before: 40, after: 70 },
        children: parseInlineMarkdown(line, baseSize),
      })
    );
  }

  return paragraphs;
}

/** Creates a bold uppercase DOCX section heading with a clean bottom hairline divider. */
function createSectionHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: {
        color: '111111',
        space: 4,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 21,
        font: 'Consolas',
        color: '111111',
      }),
    ],
  });
}

/** Normalizes accented Unicode names into clean ASCII filename slugs for downloaded `.docx` files. */
function sanitizeFilenameSlug(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'portfolio'
  );
}

/** Builds and downloads a formatted `.docx` Full Portfolio or Compact CV directly in the browser from live JSON. */
export async function exportPortfolioToDocx(
  data: PortfolioData,
  mode: ExportMode = 'full',
  categoryLabels?: Record<string, string>
): Promise<void> {
  const { profile } = data;
  const children: Paragraph[] = [];

  // Header: Name
  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: profile.name,
          bold: true,
          size: mode === 'compact' ? 36 : 42,
          color: '111111',
        }),
      ],
    })
  );

  // Tagline / Roles
  const subtitle = profile.tagline || profile.roles.join(' · ');
  if (subtitle) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: subtitle,
            size: 22,
            color: '444444',
          }),
        ],
      })
    );
  }

  // Contact metadata line with clickable links
  const contactRuns: (TextRun | ExternalHyperlink)[] = [];
  const appendSep = () => {
    if (contactRuns.length > 0) {
      contactRuns.push(new TextRun({ text: '  |  ', size: 18, color: '888888' }));
    }
  };

  if (profile.location) {
    contactRuns.push(new TextRun({ text: profile.location, size: 18, color: '444444' }));
  }

  if (profile.email) {
    appendSep();
    contactRuns.push(
      new ExternalHyperlink({
        link: `mailto:${profile.email}`,
        children: [
          new TextRun({
            text: profile.email,
            size: 18,
            color: '1D4ED8',
            underline: {},
          }),
        ],
      })
    );
  }

  if (profile.website) {
    appendSep();
    contactRuns.push(
      new ExternalHyperlink({
        link: profile.website,
        children: [
          new TextRun({
            text: profile.website.replace(/^https?:\/\//, ''),
            size: 18,
            color: '1D4ED8',
            underline: {},
          }),
        ],
      })
    );
  }

  for (const link of profile.links) {
    appendSep();
    contactRuns.push(
      new ExternalHyperlink({
        link: link.url,
        children: [
          new TextRun({
            text: link.label,
            size: 18,
            color: '1D4ED8',
            underline: {},
          }),
        ],
      })
    );
  }

  if (contactRuns.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        children: contactRuns,
      })
    );
  }

  // Bio
  if (profile.bioMarkdown.trim()) {
    const bioParagraphs = markdownToDocxParagraphs(
      profile.bioMarkdown,
      mode === 'compact' ? 19 : 20
    );
    children.push(...(mode === 'compact' ? bioParagraphs.slice(0, 2) : bioParagraphs));
  }

  // Projects (only visible + includeInExport)
  const exportProjects = data.projects.filter((p) => !p.hidden && p.includeInExport);
  if (exportProjects.length > 0) {
    children.push(
      createSectionHeading(mode === 'compact' ? 'Selected Works' : 'Selected Projects')
    );

    for (const project of exportProjects) {
      children.push(
        new Paragraph({
          spacing: { before: 110, after: 30 },
          keepNext: true,
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: project.title,
              bold: true,
              size: 22,
              color: '111111',
            }),
            ...(project.category
              ? [
                  new TextRun({
                    text: `  —  ${categoryLabels?.[project.category] || project.category}`,
                    size: 19,
                    color: '555555',
                  }),
                ]
              : []),
            ...(project.year
              ? [
                  new TextRun({
                    text: `\t${project.year}`,
                    font: 'Consolas',
                    size: 18,
                    color: '444444',
                  }),
                ]
              : []),
          ],
        })
      );

      if (project.role || project.tags.length > 0) {
        const metaParts: string[] = [];
        if (project.role) metaParts.push(project.role);
        if (project.tags.length > 0) metaParts.push(project.tags.join(' · '));
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: metaParts.join('  |  '),
                font: 'Consolas',
                size: 17,
                color: '555555',
              }),
            ],
          })
        );
      }

      if (mode === 'compact') {
        if (project.summary) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: parseInlineMarkdown(project.summary, 19),
            })
          );
        }
      } else {
        if (project.summary) {
          children.push(
            new Paragraph({
              spacing: { after: 50 },
              children: [
                new TextRun({
                  text: project.summary,
                  italics: true,
                  size: 20,
                  color: '333333',
                }),
              ],
            })
          );
        }
        if (project.descriptionMarkdown.trim()) {
          children.push(...markdownToDocxParagraphs(project.descriptionMarkdown, 19));
        }
      }

      if (project.links.length > 0) {
        const linkRuns: (TextRun | ExternalHyperlink)[] = [];
        project.links.forEach((lnk, idx) => {
          if (idx > 0) {
            linkRuns.push(new TextRun({ text: '  ·  ', size: 17, color: '888888' }));
          }
          linkRuns.push(
            new ExternalHyperlink({
              link: lnk.url,
              children: [
                new TextRun({
                  text: `${lnk.label} (${lnk.url.replace(/^https?:\/\//, '')})`,
                  size: 17,
                  color: '1D4ED8',
                  underline: {},
                }),
              ],
            })
          );
        });
        children.push(
          new Paragraph({
            spacing: { before: 20, after: 80 },
            children: linkRuns,
          })
        );
      }
    }
  }

  // CV Sections where includeInExport is true
  const exportSections = data.cvSections.filter((s) => s.includeInExport);
  for (const section of exportSections) {
    if (section.type === 'skills') {
      const nonEmptyGroups = section.skillGroups.filter((group) => group.skills.length > 0);
      if (nonEmptyGroups.length === 0) continue;
      children.push(createSectionHeading(section.title));
      for (const group of nonEmptyGroups) {
        children.push(
          new Paragraph({
            spacing: { before: 50, after: 50 },
            children: [
              new TextRun({
                text: `${group.label}: `,
                bold: true,
                size: 19,
                color: '111111',
              }),
              new TextRun({
                text: group.skills.join(', '),
                size: 19,
                color: '333333',
              }),
            ],
          })
        );
      }
      continue;
    }

    const visibleItems = section.items.filter((item) => !item.hidden);
    if (visibleItems.length === 0) continue;

    children.push(createSectionHeading(section.title));

    for (const item of visibleItems) {
      children.push(
        new Paragraph({
          spacing: { before: 95, after: 20 },
          keepNext: true,
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: TabStopPosition.MAX,
            },
          ],
          children: [
            new TextRun({
              text: item.title,
              bold: true,
              size: 21,
              color: '111111',
            }),
            ...(item.period
              ? [
                  new TextRun({
                    text: `\t${item.period}`,
                    font: 'Consolas',
                    size: 18,
                    color: '444444',
                  }),
                ]
              : []),
          ],
        })
      );

      const subParts = [item.organization, item.location].filter(Boolean);
      if (subParts.length > 0 || item.url) {
        const subChildren: (TextRun | ExternalHyperlink)[] = [];
        if (subParts.length > 0) {
          subChildren.push(
            new TextRun({
              text: subParts.join(' · '),
              italics: true,
              size: 19,
              color: '444444',
            })
          );
        }
        if (item.url) {
          if (subChildren.length > 0) {
            subChildren.push(new TextRun({ text: '  |  ', size: 17, color: '888888' }));
          }
          subChildren.push(
            new ExternalHyperlink({
              link: item.url,
              children: [
                new TextRun({
                  text: item.url.replace(/^https?:\/\//, ''),
                  size: 17,
                  color: '1D4ED8',
                  underline: {},
                }),
              ],
            })
          );
        }
        children.push(
          new Paragraph({
            spacing: { after: 35 },
            children: subChildren,
          })
        );
      }

      if (item.descriptionMarkdown.trim()) {
        children.push(...markdownToDocxParagraphs(item.descriptionMarkdown, 19));
      }
    }
  }

  const doc = new Document({
    creator: profile.name,
    title: `${profile.name} — ${mode === 'compact' ? 'CV' : 'Portfolio'}`,
    description: profile.tagline,
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 20,
            color: '222222',
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              right: 840,
              bottom: 720,
              left: 840,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const slug = sanitizeFilenameSlug(profile.name);
  const suffix = mode === 'compact' ? 'cv' : 'portfolio';
  const filename = `${slug}-${suffix}.docx`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
