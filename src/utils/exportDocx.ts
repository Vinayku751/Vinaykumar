import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import type { ResumeDocument, ResumeFontFamily, SectionKey } from '../types/resume';
import { slugifyFilename } from './arrayHelpers';

function mapDocxFont(fontFamily: ResumeFontFamily): string {
  switch (fontFamily) {
    case 'Georgia':
    case 'Source Serif 4':
      return 'Georgia';
    case 'Arial':
      return 'Arial';
    case 'Plus Jakarta Sans':
    case 'Public Sans':
    default:
      return 'Calibri';
  }
}

function stripHash(hex: string): string {
  return hex.replace('#', '').toUpperCase();
}

function mmToTwip(mm: number): number {
  return Math.round((mm / 25.4) * 1440);
}

function decodeBase64DataUrl(dataUrl: string): { bytes: Uint8Array; type: 'jpg' | 'png' } | null {
  try {
    const match = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(dataUrl);
    if (!match) return null;
    const type = match[1].toLowerCase() === 'png' ? 'png' : 'jpg';
    const b64 = match[2];
    if (typeof Buffer !== 'undefined') {
      return { bytes: new Uint8Array(Buffer.from(b64, 'base64')), type };
    }
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, type };
  } catch {
    return null;
  }
}

export function buildResumeDocxDocument(resume: ResumeDocument): Document {
  const isAts = resume.template === 'ats';
  const font = mapDocxFont(resume.formatting.fontFamily);
  const accentHex = isAts ? '111827' : stripHash(resume.formatting.accentColor);
  const secondaryHex = isAts ? '374151' : '2563EB';
  const bodySizeHalfPt = Math.round(resume.formatting.fontSizePt * 2);
  const smallSizeHalfPt = Math.max(17, bodySizeHalfPt - 2);
  const marginTwip = mmToTwip(Math.max(10, Math.min(22, resume.formatting.pageMarginMm)));
  const lineSpacingTwip = Math.round(resume.formatting.lineHeight * 240);
  const sectionBeforeTwip = Math.round(resume.formatting.sectionSpacingPx * 14);

  const children: Paragraph[] = [];

  if (!isAts && resume.formatting.showPhoto && resume.personal.photoDataUrl) {
    const decoded = decodeBase64DataUrl(resume.personal.photoDataUrl);
    if (decoded) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { after: 80 },
          children: [
            new ImageRun({
              data: decoded.bytes,
              transformation: { width: 78, height: 78 },
              type: decoded.type,
            }),
          ],
        })
      );
    }
  }

  children.push(
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: resume.personal.fullName || 'Resume',
          bold: true,
          font,
          size: bodySizeHalfPt + 16,
          color: accentHex,
        }),
      ],
    })
  );

  if (resume.personal.title.trim()) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: resume.personal.title,
            bold: !isAts,
            font,
            size: bodySizeHalfPt + 3,
            color: secondaryHex,
          }),
        ],
      })
    );
  }

  const contactParts = [
    resume.personal.location,
    resume.personal.phone,
    resume.personal.email,
    resume.personal.linkedin,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        border: {
          bottom: {
            color: accentHex,
            space: 6,
            style: BorderStyle.SINGLE,
            size: isAts ? 6 : 12,
          },
        },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            font,
            size: smallSizeHalfPt,
            color: '475569',
          }),
        ],
      })
    );
  }

  const pushSectionHeading = (title: string) => {
    children.push(
      new Paragraph({
        keepNext: true,
        spacing: { before: sectionBeforeTwip, after: 90 },
        border: {
          bottom: {
            color: isAts ? '374151' : 'CBD5E1',
            space: 4,
            style: BorderStyle.SINGLE,
            size: 6,
          },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            font,
            size: bodySizeHalfPt + 2,
            color: accentHex,
          }),
        ],
      })
    );
  };

  const pushBullet = (text: string) => {
    children.push(
      new Paragraph({
        bullet: { level: 0 },
        spacing: { after: 55, line: lineSpacingTwip },
        children: [
          new TextRun({
            text,
            font,
            size: bodySizeHalfPt,
            color: '1E293B',
          }),
        ],
      })
    );
  };

  const renderSection = (key: SectionKey) => {
    if (!resume.formatting.visibleSections[key]) return;

    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) return;
        pushSectionHeading('Professional Summary');
        children.push(
          new Paragraph({
            spacing: { after: 80, line: lineSpacingTwip },
            children: [
              new TextRun({
                text: resume.summary,
                font,
                size: bodySizeHalfPt,
                color: '1E293B',
              }),
            ],
          })
        );
        break;

      case 'experience':
        if (resume.experience.length === 0) return;
        pushSectionHeading('Work Experience');
        resume.experience.forEach((exp) => {
          const titleLabel = exp.isCurrent
            ? `${exp.jobTitle} (Current)`
            : exp.jobTitle;

          children.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 110, after: 30 },
              tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
              children: [
                new TextRun({
                  text: titleLabel,
                  bold: true,
                  font,
                  size: bodySizeHalfPt + 1,
                  color: '0F172A',
                }),
                new TextRun({
                  text: exp.company ? ` — ${exp.company}` : '',
                  bold: true,
                  font,
                  size: bodySizeHalfPt + 1,
                  color: secondaryHex,
                }),
                new TextRun({
                  text: `\t${exp.duration}`,
                  font,
                  size: smallSizeHalfPt,
                  color: '475569',
                }),
              ],
            })
          );

          if (exp.industry?.trim()) {
            children.push(
              new Paragraph({
                keepNext: true,
                spacing: { after: 50 },
                children: [
                  new TextRun({
                    text: `Industry: ${exp.industry}`,
                    italics: true,
                    font,
                    size: smallSizeHalfPt,
                    color: '64748B',
                  }),
                ],
              })
            );
          }

          exp.responsibilities.filter((r) => r.trim()).forEach((r) => pushBullet(r));
        });
        break;

      case 'skills':
        if (resume.skillCategories.length === 0) return;
        pushSectionHeading('Technical Skills');
        resume.skillCategories.forEach((cat) => {
          const skills = cat.skills
            .filter((s) => s.name.trim())
            .map((s) => (s.proficiency?.trim() ? `${s.name} (${s.proficiency})` : s.name));
          if (skills.length === 0) return;
          children.push(
            new Paragraph({
              spacing: { after: 65, line: lineSpacingTwip },
              children: [
                new TextRun({
                  text: `${cat.name}: `,
                  bold: true,
                  font,
                  size: bodySizeHalfPt,
                  color: '0F172A',
                }),
                new TextRun({
                  text: skills.join(', '),
                  font,
                  size: bodySizeHalfPt,
                  color: '1E293B',
                }),
              ],
            })
          );
        });
        break;

      case 'education':
        if (resume.education.length === 0) return;
        pushSectionHeading('Education');
        resume.education.forEach((edu) => {
          children.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 70, after: 25 },
              tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
              children: [
                new TextRun({
                  text: edu.degree,
                  bold: true,
                  font,
                  size: bodySizeHalfPt,
                  color: '0F172A',
                }),
                new TextRun({
                  text: `\t${edu.duration}`,
                  font,
                  size: smallSizeHalfPt,
                  color: '475569',
                }),
              ],
            })
          );
          const subLine = [
            edu.institution,
            edu.location,
            edu.scoreValue ? `${edu.scoreLabel}: ${edu.scoreValue}` : '',
          ]
            .filter((s) => s?.trim())
            .join('  |  ');
          if (subLine) {
            children.push(
              new Paragraph({
                spacing: { after: 70 },
                children: [
                  new TextRun({
                    text: subLine,
                    font,
                    size: smallSizeHalfPt,
                    color: '475569',
                  }),
                ],
              })
            );
          }
        });
        break;

      case 'projects':
        if (resume.projects.length === 0) return;
        pushSectionHeading('Academic Projects');
        resume.projects.forEach((proj) => {
          children.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 80, after: 25 },
              children: [
                new TextRun({
                  text: proj.title,
                  bold: true,
                  font,
                  size: bodySizeHalfPt,
                  color: '0F172A',
                }),
              ],
            })
          );
          if (proj.subtitle?.trim()) {
            children.push(
              new Paragraph({
                keepNext: true,
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: proj.subtitle,
                    italics: true,
                    font,
                    size: smallSizeHalfPt,
                    color: '64748B',
                  }),
                ],
              })
            );
          }
          proj.bullets.filter((b) => b.trim()).forEach((b) => pushBullet(b));
        });
        break;

      case 'certifications':
        if (resume.certifications.length === 0) return;
        pushSectionHeading('Certifications');
        resume.certifications.forEach((cert) => {
          const line = [cert.name, cert.issuer, cert.year].filter((s) => s?.trim()).join(' — ');
          if (line) pushBullet(line);
        });
        break;

      case 'custom':
        resume.customSections.forEach((sec) => {
          if (!sec.title.trim() && sec.items.length === 0) return;
          pushSectionHeading(sec.title || 'Additional Information');
          sec.items.filter((i) => i.trim()).forEach((i) => pushBullet(i));
        });
        break;

      case 'references':
        if (resume.references.length === 0) return;
        pushSectionHeading('References');
        resume.references.forEach((ref) => {
          const line = [ref.name, ref.role, ref.organization, ref.contact]
            .filter((s) => s.trim())
            .join(' | ');
          if (line) pushBullet(line);
        });
        break;

      case 'declaration':
        if (!resume.declarationText.trim()) return;
        pushSectionHeading('Declaration');
        children.push(
          new Paragraph({
            spacing: { after: 140, line: lineSpacingTwip },
            children: [
              new TextRun({
                text: resume.declarationText,
                font,
                size: bodySizeHalfPt,
                color: '1E293B',
              }),
            ],
          })
        );
        children.push(
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: resume.personal.fullName,
                bold: true,
                font,
                size: bodySizeHalfPt,
                color: '0F172A',
              }),
            ],
          })
        );
        break;
    }
  };

  for (const key of resume.formatting.sectionOrder) {
    renderSection(key);
  }

  return new Document({
    creator: 'VK Resume Builder',
    title: `${resume.personal.fullName || 'Resume'} — Mechanical Design Engineer`,
    description: 'Editable Word Resume generated by VK Resume Builder',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: mmToTwip(210),
              height: mmToTwip(297),
            },
            margin: {
              top: marginTwip,
              right: marginTwip,
              bottom: marginTwip,
              left: marginTwip,
            },
          },
        },
        children,
      },
    ],
  });
}

export async function buildResumeDocxUint8Array(resume: ResumeDocument): Promise<Uint8Array> {
  const doc = buildResumeDocxDocument(resume);
  const buffer = await Packer.toBuffer(doc);
  return new Uint8Array(buffer);
}

export async function downloadResumeDocx(resume: ResumeDocument): Promise<string> {
  const doc = buildResumeDocxDocument(resume);
  const blob = await Packer.toBlob(doc);
  const templateSuffix = resume.template === 'ats' ? 'ATS' : 'Modern';
  const fileName = `${slugifyFilename(resume.personal.fullName)}_${templateSuffix}_Resume.docx`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
}
