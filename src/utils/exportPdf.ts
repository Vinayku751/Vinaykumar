import { jsPDF } from 'jspdf';
import type { ResumeDocument, ResumeFontFamily, SectionKey } from '../types/resume';
import { slugifyFilename } from './arrayHelpers';

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return { r: 16, g: 42, b: 67 };
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function mapFontToPdf(fontFamily: ResumeFontFamily): 'helvetica' | 'times' {
  if (fontFamily === 'Source Serif 4' || fontFamily === 'Georgia') {
    return 'times';
  }
  return 'helvetica';
}

function sanitizePdfText(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2022/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '');
}

function ptToMm(pt: number): number {
  return pt * 0.352778;
}

function detectImageFormat(dataUrl: string): 'JPEG' | 'PNG' {
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  return 'JPEG';
}

function renderAtsPdf(doc: jsPDF, resume: ResumeDocument): void {
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = Math.max(10, Math.min(22, resume.formatting.pageMarginMm));
  const contentWidth = pageWidth - margin * 2;
  const font = mapFontToPdf(resume.formatting.fontFamily);
  const basePt = resume.formatting.fontSizePt;
  const lineH = ptToMm(basePt) * resume.formatting.lineHeight;
  const sectionGap = Math.max(3.5, resume.formatting.sectionSpacingPx * 0.34);

  let y = margin;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(11);
    y += sectionGap * 0.55;
    doc.setFont(font, 'bold');
    doc.setFontSize(basePt + 0.8);
    doc.setTextColor(17, 24, 39);
    doc.text(sanitizePdfText(title.toUpperCase()), margin, y);
    y += 1.6;
    doc.setDrawColor(55, 65, 81);
    doc.setLineWidth(0.35);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4.2;
  };

  const drawWrappedParagraph = (
    text: string,
    opts?: { indentMm?: number; bold?: boolean; italic?: boolean; sizePt?: number; color?: [number, number, number] }
  ) => {
    const indent = opts?.indentMm ?? 0;
    const size = opts?.sizePt ?? basePt;
    const style = opts?.bold ? 'bold' : opts?.italic ? 'italic' : 'normal';
    const [r, g, b] = opts?.color ?? [30, 41, 59];
    const stepH = ptToMm(size) * resume.formatting.lineHeight;

    doc.setFont(font, style);
    doc.setFontSize(size);
    doc.setTextColor(r, g, b);

    const lines = doc.splitTextToSize(sanitizePdfText(text), contentWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(stepH + 0.8);
      doc.text(line, margin + indent, y);
      y += stepH;
    }
  };

  const drawBullet = (text: string) => {
    const bulletIndent = 4.2;
    doc.setFont(font, 'normal');
    doc.setFontSize(basePt);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(sanitizePdfText(text), contentWidth - bulletIndent) as string[];
    lines.forEach((line, idx) => {
      ensureSpace(lineH + 0.6);
      if (idx === 0) {
        doc.text('-', margin + 1.2, y);
      }
      doc.text(line, margin + bulletIndent, y);
      y += lineH;
    });
    y += 0.6;
  };

  doc.setFont(font, 'bold');
  doc.setFontSize(basePt + 8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(sanitizePdfText(resume.personal.fullName || 'Resume'), margin, y + 2);
  y += 7.2;

  if (resume.personal.title.trim()) {
    doc.setFont(font, 'normal');
    doc.setFontSize(basePt + 1.4);
    doc.setTextColor(55, 65, 81);
    doc.text(sanitizePdfText(resume.personal.title), margin, y);
    y += 5.2;
  }

  const contactBits = [
    resume.personal.location,
    resume.personal.phone,
    resume.personal.email,
    resume.personal.linkedin,
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  if (contactBits.length > 0) {
    drawWrappedParagraph(contactBits.join('  |  '), {
      sizePt: Math.max(8.5, basePt - 0.8),
      color: [71, 85, 105],
    });
    y += 1.2;
  }

  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 2.5;

  const renderSection = (key: SectionKey) => {
    if (!resume.formatting.visibleSections[key]) return;

    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) return;
        drawSectionHeading('Professional Summary');
        drawWrappedParagraph(resume.summary);
        y += 1.2;
        break;

      case 'experience':
        if (resume.experience.length === 0) return;
        drawSectionHeading('Work Experience');
        resume.experience.forEach((exp, idx) => {
          ensureSpace(14);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt + 0.4);
          doc.setTextColor(15, 23, 42);
          const titleLine = sanitizePdfText(
            `${exp.jobTitle}${exp.company ? ` - ${exp.company}` : ''}`
          );
          const durationText = sanitizePdfText(exp.duration);
          const durationW = doc.getTextWidth(durationText);
          const maxTitleW = Math.max(60, contentWidth - durationW - 6);
          const titleLines = doc.splitTextToSize(titleLine, maxTitleW) as string[];
          titleLines.forEach((tl, tIdx) => {
            doc.text(tl, margin, y);
            if (tIdx === 0 && durationText) {
              doc.setFont(font, 'normal');
              doc.setFontSize(Math.max(8.5, basePt - 0.5));
              doc.setTextColor(71, 85, 105);
              doc.text(durationText, pageWidth - margin, y, { align: 'right' });
              doc.setFont(font, 'bold');
              doc.setFontSize(basePt + 0.4);
              doc.setTextColor(15, 23, 42);
            }
            y += lineH;
          });

          if (exp.industry?.trim()) {
            drawWrappedParagraph(`Industry: ${exp.industry}`, {
              italic: true,
              sizePt: Math.max(8.5, basePt - 0.6),
              color: [71, 85, 105],
            });
          }

          y += 0.6;
          exp.responsibilities.filter((r) => r.trim()).forEach((r) => drawBullet(r));
          if (idx < resume.experience.length - 1) {
            y += 2.2;
          }
        });
        break;

      case 'skills':
        if (resume.skillCategories.length === 0) return;
        drawSectionHeading('Technical Skills');
        resume.skillCategories.forEach((cat) => {
          const names = cat.skills
            .filter((s) => s.name.trim())
            .map((s) => (s.proficiency?.trim() ? `${s.name} (${s.proficiency})` : s.name));
          if (names.length === 0) return;
          ensureSpace(lineH * 1.5);
          const prefix = sanitizePdfText(`${cat.name}: `);
          const fullLine = sanitizePdfText(`${cat.name}: ${names.join(', ')}`);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt);
          const prefixW = doc.getTextWidth(prefix);
          const allLines = doc.splitTextToSize(fullLine, contentWidth) as string[];
          allLines.forEach((line, lIdx) => {
            ensureSpace(lineH + 0.6);
            if (lIdx === 0 && line.startsWith(prefix)) {
              doc.setFont(font, 'bold');
              doc.setTextColor(15, 23, 42);
              doc.text(prefix, margin, y);
              doc.setFont(font, 'normal');
              doc.setTextColor(30, 41, 59);
              doc.text(line.slice(prefix.length), margin + prefixW, y);
            } else {
              doc.setFont(font, 'normal');
              doc.setTextColor(30, 41, 59);
              doc.text(line, margin, y);
            }
            y += lineH;
          });
          y += 0.9;
        });
        break;

      case 'education':
        if (resume.education.length === 0) return;
        drawSectionHeading('Education');
        resume.education.forEach((edu) => {
          ensureSpace(11);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt + 0.2);
          doc.setTextColor(15, 23, 42);
          doc.text(sanitizePdfText(edu.degree), margin, y);
          if (edu.duration.trim()) {
            doc.setFont(font, 'normal');
            doc.setFontSize(Math.max(8.5, basePt - 0.5));
            doc.setTextColor(71, 85, 105);
            doc.text(sanitizePdfText(edu.duration), pageWidth - margin, y, { align: 'right' });
          }
          y += lineH;
          const subBits = [
            edu.institution,
            edu.location,
            edu.scoreValue ? `${edu.scoreLabel}: ${edu.scoreValue}` : '',
          ]
            .map((s) => s?.trim())
            .filter(Boolean);
          if (subBits.length > 0) {
            drawWrappedParagraph(subBits.join('  |  '), {
              sizePt: Math.max(8.5, basePt - 0.4),
              color: [55, 65, 81],
            });
          }
          y += 1.5;
        });
        break;

      case 'projects':
        if (resume.projects.length === 0) return;
        drawSectionHeading('Academic Projects');
        resume.projects.forEach((proj, idx) => {
          ensureSpace(11);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt + 0.2);
          doc.setTextColor(15, 23, 42);
          doc.text(sanitizePdfText(proj.title), margin, y);
          y += lineH;
          if (proj.subtitle?.trim()) {
            drawWrappedParagraph(proj.subtitle, {
              italic: true,
              sizePt: Math.max(8.5, basePt - 0.6),
              color: [71, 85, 105],
            });
          }
          proj.bullets.filter((b) => b.trim()).forEach((b) => drawBullet(b));
          if (idx < resume.projects.length - 1) {
            y += 1.5;
          }
        });
        break;

      case 'certifications':
        if (resume.certifications.length === 0) return;
        drawSectionHeading('Certifications');
        resume.certifications.forEach((cert) => {
          const line = [cert.name, cert.issuer, cert.year].filter((s) => s?.trim()).join(' - ');
          if (line) drawBullet(line);
        });
        break;

      case 'custom':
        resume.customSections.forEach((sec) => {
          if (!sec.title.trim() && sec.items.length === 0) return;
          drawSectionHeading(sec.title || 'Additional Information');
          sec.items.filter((i) => i.trim()).forEach((i) => drawBullet(i));
        });
        break;

      case 'references':
        if (resume.references.length === 0) return;
        drawSectionHeading('References');
        resume.references.forEach((ref) => {
          const line = [ref.name, ref.role, ref.organization, ref.contact]
            .filter((s) => s.trim())
            .join(' | ');
          if (line) drawBullet(line);
        });
        break;

      case 'declaration':
        if (!resume.declarationText.trim()) return;
        drawSectionHeading('Declaration');
        drawWrappedParagraph(resume.declarationText);
        y += 5;
        doc.setFont(font, 'bold');
        doc.setFontSize(basePt);
        doc.setTextColor(15, 23, 42);
        doc.text(sanitizePdfText(resume.personal.fullName), pageWidth - margin, y, {
          align: 'right',
        });
        break;
    }
  };

  for (const key of resume.formatting.sectionOrder) {
    renderSection(key);
  }
}

function renderModernPdf(doc: jsPDF, resume: ResumeDocument): void {
  const pageWidth = 210;
  const pageHeight = 297;
  const sidebarWidth = 64;
  const margin = Math.max(10, Math.min(18, resume.formatting.pageMarginMm));
  const mainX = sidebarWidth + 9;
  const mainWidth = pageWidth - mainX - margin;
  const accent = hexToRgb(resume.formatting.accentColor);
  const font = mapFontToPdf(resume.formatting.fontFamily);
  const basePt = Math.min(11, resume.formatting.fontSizePt);
  const lineH = ptToMm(basePt) * resume.formatting.lineHeight;
  const sectionGap = Math.max(3.5, resume.formatting.sectionSpacingPx * 0.34);

  const paintSidebarBackdrop = () => {
    doc.setFillColor(accent.r, accent.g, accent.b);
    doc.rect(0, 0, sidebarWidth, pageHeight, 'F');
  };

  paintSidebarBackdrop();

  let sideY = margin + 2;
  const sidePad = 7;
  const sideInnerW = sidebarWidth - sidePad * 2;

  if (resume.formatting.showPhoto && resume.personal.photoDataUrl) {
    try {
      const imgSize = 30;
      const imgX = (sidebarWidth - imgSize) / 2;
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(imgX - 1.2, sideY - 1.2, imgSize + 2.4, imgSize + 2.4, 3, 3, 'F');
      doc.addImage(
        resume.personal.photoDataUrl,
        detectImageFormat(resume.personal.photoDataUrl),
        imgX,
        sideY,
        imgSize,
        imgSize
      );
      sideY += imgSize + 8;
    } catch {
      // Ignore photo render error if invalid data URL
    }
  }

  const drawSideHeading = (title: string) => {
    doc.setFont(font, 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(191, 219, 254);
    doc.text(sanitizePdfText(title.toUpperCase()), sidePad, sideY);
    sideY += 1.6;
    doc.setDrawColor(147, 197, 253);
    doc.setLineWidth(0.25);
    doc.line(sidePad, sideY, sidebarWidth - sidePad, sideY);
    sideY += 4.2;
  };

  const drawSideText = (text: string, opts?: { bold?: boolean; size?: number; muted?: boolean }) => {
    const size = opts?.size ?? 8.5;
    doc.setFont(font, opts?.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    if (opts?.muted) {
      doc.setTextColor(203, 213, 225);
    } else {
      doc.setTextColor(255, 255, 255);
    }
    const lines = doc.splitTextToSize(sanitizePdfText(text), sideInnerW) as string[];
    const step = ptToMm(size) * 1.42;
    for (const line of lines) {
      if (sideY + step > pageHeight - 10) return;
      doc.text(line, sidePad, sideY);
      sideY += step;
    }
  };

  drawSideHeading('Contact');
  const contactItems = [
    { label: 'Phone', value: resume.personal.phone },
    { label: 'Email', value: resume.personal.email },
    { label: 'Location', value: resume.personal.location },
    { label: 'LinkedIn', value: resume.personal.linkedin.replace(/^https?:\/\/(www\.)?/i, '') },
  ];
  for (const item of contactItems) {
    if (!item.value.trim()) continue;
    drawSideText(item.label, { bold: true, size: 7.5, muted: true });
    drawSideText(item.value, { size: 8.3 });
    sideY += 1.8;
  }

  if (resume.formatting.visibleSections.skills && resume.skillCategories.length > 0) {
    sideY += 3;
    drawSideHeading('Technical Skills');
    for (const cat of resume.skillCategories) {
      const activeSkills = cat.skills.filter((s) => s.name.trim());
      if (activeSkills.length === 0) continue;
      drawSideText(cat.name, { bold: true, size: 8.3, muted: true });
      sideY += 0.5;
      for (const sk of activeSkills) {
        const label = sk.proficiency?.trim() ? `${sk.name} (${sk.proficiency})` : sk.name;
        drawSideText(`- ${label}`, { size: 8.2 });
      }
      sideY += 2.6;
    }
  }

  let mainY = margin + 2;

  const ensureMainSpace = (neededMm: number) => {
    if (mainY + neededMm > pageHeight - margin) {
      doc.addPage();
      paintSidebarBackdrop();
      doc.setFont(font, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.text(sanitizePdfText(resume.personal.fullName), sidePad, margin + 2);
      doc.setFont(font, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(191, 219, 254);
      doc.text(sanitizePdfText(resume.personal.title), sidePad, margin + 6.5);
      mainY = margin + 2;
    }
  };

  doc.setFont(font, 'bold');
  doc.setFontSize(basePt + 9);
  doc.setTextColor(accent.r, accent.g, accent.b);
  doc.text(sanitizePdfText(resume.personal.fullName || 'Resume'), mainX, mainY + 2);
  mainY += 7.5;

  if (resume.personal.title.trim()) {
    doc.setFont(font, 'normal');
    doc.setFontSize(basePt + 1.4);
    doc.setTextColor(37, 99, 235);
    doc.text(sanitizePdfText(resume.personal.title), mainX, mainY);
    mainY += 4.5;
  }

  doc.setDrawColor(accent.r, accent.g, accent.b);
  doc.setLineWidth(0.6);
  doc.line(mainX, mainY, pageWidth - margin, mainY);
  mainY += 4;

  const drawMainHeading = (title: string) => {
    ensureMainSpace(12);
    mainY += sectionGap * 0.45;
    doc.setFont(font, 'bold');
    doc.setFontSize(basePt + 0.6);
    doc.setTextColor(accent.r, accent.g, accent.b);
    doc.text(sanitizePdfText(title.toUpperCase()), mainX, mainY);
    mainY += 1.6;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(mainX, mainY, pageWidth - margin, mainY);
    mainY += 4;
  };

  const drawMainParagraph = (
    text: string,
    opts?: { bold?: boolean; italic?: boolean; sizePt?: number; color?: [number, number, number] }
  ) => {
    const size = opts?.sizePt ?? basePt;
    const style = opts?.bold ? 'bold' : opts?.italic ? 'italic' : 'normal';
    const [r, g, b] = opts?.color ?? [30, 41, 59];
    const step = ptToMm(size) * resume.formatting.lineHeight;
    doc.setFont(font, style);
    doc.setFontSize(size);
    doc.setTextColor(r, g, b);
    const lines = doc.splitTextToSize(sanitizePdfText(text), mainWidth) as string[];
    for (const line of lines) {
      ensureMainSpace(step + 0.8);
      doc.text(line, mainX, mainY);
      mainY += step;
    }
  };

  const drawMainBullet = (text: string) => {
    const indent = 3.8;
    doc.setFont(font, 'normal');
    doc.setFontSize(basePt - 0.2);
    doc.setTextColor(30, 41, 59);
    const step = ptToMm(basePt - 0.2) * resume.formatting.lineHeight;
    const lines = doc.splitTextToSize(sanitizePdfText(text), mainWidth - indent) as string[];
    lines.forEach((line, idx) => {
      ensureMainSpace(step + 0.6);
      if (idx === 0) {
        doc.setTextColor(37, 99, 235);
        doc.text('-', mainX + 0.8, mainY);
        doc.setTextColor(30, 41, 59);
      }
      doc.text(line, mainX + indent, mainY);
      mainY += step;
    });
    mainY += 0.5;
  };

  const mainOrder = resume.formatting.sectionOrder.filter((k) => k !== 'skills');

  for (const key of mainOrder) {
    if (!resume.formatting.visibleSections[key]) continue;

    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) break;
        drawMainHeading('Professional Summary');
        drawMainParagraph(resume.summary, { sizePt: basePt - 0.2 });
        mainY += 1.2;
        break;

      case 'experience':
        if (resume.experience.length === 0) break;
        drawMainHeading('Work Experience');
        resume.experience.forEach((exp, idx) => {
          ensureMainSpace(14);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt + 0.3);
          doc.setTextColor(15, 23, 42);
          const roleTitle = sanitizePdfText(
            exp.isCurrent ? `${exp.jobTitle} (Current)` : exp.jobTitle
          );
          doc.text(roleTitle, mainX, mainY);

          if (exp.duration.trim()) {
            doc.setFont(font, 'normal');
            doc.setFontSize(Math.max(8, basePt - 0.9));
            doc.setTextColor(100, 116, 139);
            doc.text(sanitizePdfText(exp.duration), pageWidth - margin, mainY, { align: 'right' });
          }
          mainY += lineH * 0.95;

          if (exp.company.trim()) {
            drawMainParagraph(exp.company, {
              bold: true,
              sizePt: basePt - 0.3,
              color: [37, 99, 235],
            });
          }
          if (exp.industry?.trim()) {
            drawMainParagraph(exp.industry, {
              italic: true,
              sizePt: Math.max(8, basePt - 0.9),
              color: [100, 116, 139],
            });
          }
          mainY += 0.8;
          exp.responsibilities.filter((r) => r.trim()).forEach((r) => drawMainBullet(r));
          if (idx < resume.experience.length - 1) {
            mainY += 2.4;
          }
        });
        break;

      case 'education':
        if (resume.education.length === 0) break;
        drawMainHeading('Education');
        resume.education.forEach((edu) => {
          ensureMainSpace(11);
          doc.setFont(font, 'bold');
          doc.setFontSize(basePt);
          doc.setTextColor(15, 23, 42);
          doc.text(sanitizePdfText(edu.degree), mainX, mainY);
          if (edu.duration.trim()) {
            doc.setFont(font, 'normal');
            doc.setFontSize(Math.max(8, basePt - 0.8));
            doc.setTextColor(100, 116, 139);
            doc.text(sanitizePdfText(edu.duration), pageWidth - margin, mainY, { align: 'right' });
          }
          mainY += lineH * 0.92;
          const details = [
            edu.institution,
            edu.location,
            edu.scoreValue ? `${edu.scoreLabel}: ${edu.scoreValue}` : '',
          ]
            .filter((s) => s?.trim())
            .join(' | ');
          if (details) {
            drawMainParagraph(details, {
              sizePt: Math.max(8.2, basePt - 0.7),
              color: [71, 85, 105],
            });
          }
          mainY += 1.4;
        });
        break;

      case 'projects':
        if (resume.projects.length === 0) break;
        drawMainHeading('Academic Projects');
        resume.projects.forEach((proj, idx) => {
          ensureMainSpace(12);
          drawMainParagraph(proj.title, {
            bold: true,
            sizePt: basePt,
            color: [15, 23, 42],
          });
          if (proj.subtitle?.trim()) {
            drawMainParagraph(proj.subtitle, {
              italic: true,
              sizePt: Math.max(8, basePt - 0.9),
              color: [100, 116, 139],
            });
          }
          proj.bullets.filter((b) => b.trim()).forEach((b) => drawMainBullet(b));
          if (idx < resume.projects.length - 1) mainY += 1.6;
        });
        break;

      case 'certifications':
        if (resume.certifications.length === 0) break;
        drawMainHeading('Certifications');
        resume.certifications.forEach((cert) => {
          const line = [cert.name, cert.issuer, cert.year].filter((s) => s?.trim()).join(' - ');
          if (line) drawMainBullet(line);
        });
        break;

      case 'custom':
        resume.customSections.forEach((sec) => {
          if (!sec.title.trim() && sec.items.length === 0) return;
          drawMainHeading(sec.title || 'Additional Information');
          sec.items.filter((i) => i.trim()).forEach((i) => drawMainBullet(i));
        });
        break;

      case 'references':
        if (resume.references.length === 0) break;
        drawMainHeading('References');
        resume.references.forEach((ref) => {
          const line = [ref.name, ref.role, ref.organization, ref.contact]
            .filter((s) => s.trim())
            .join(' | ');
          if (line) drawMainBullet(line);
        });
        break;

      case 'declaration':
        if (!resume.declarationText.trim()) break;
        drawMainHeading('Declaration');
        drawMainParagraph(resume.declarationText, { sizePt: basePt - 0.3 });
        mainY += 4;
        doc.setFont(font, 'bold');
        doc.setFontSize(basePt - 0.2);
        doc.setTextColor(15, 23, 42);
        doc.text(sanitizePdfText(resume.personal.fullName), pageWidth - margin, mainY, {
          align: 'right',
        });
        break;
    }
  }
}

export function buildResumePdf(resume: ResumeDocument): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: false,
  });

  doc.setProperties({
    title: `${resume.personal.fullName || 'Resume'} - ${resume.personal.title || 'Mechanical Design Engineer'}`,
    subject: 'Professional Resume',
    author: resume.personal.fullName || 'Vinay Kumar',
    creator: 'VK Resume Builder',
  });

  if (resume.template === 'ats') {
    renderAtsPdf(doc, resume);
  } else {
    renderModernPdf(doc, resume);
  }

  return doc;
}

export function downloadResumePdf(resume: ResumeDocument): string {
  const doc = buildResumePdf(resume);
  const templateSuffix = resume.template === 'ats' ? 'ATS' : 'Modern';
  const fileName = `${slugifyFilename(resume.personal.fullName)}_${templateSuffix}_Resume.pdf`;
  doc.save(fileName);
  return fileName;
}
