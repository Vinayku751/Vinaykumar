import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  ZoomIn,
  ZoomOut,
  Mail,
  Phone,
  MapPin,
  Linkedin,
} from 'lucide-react';
import type { ResumeDocument, SectionKey, TemplateId } from '../types/resume';

interface ResumePreviewProps {
  resume: ResumeDocument;
  onChangeTemplate: (template: TemplateId) => void;
  onDownloadPdf: () => void;
  onDownloadDocx: () => void;
  onPrint: () => void;
  compactToolbar?: boolean;
}

const A4_WIDTH_PX = 794; // 210mm at 96dpi
const A4_HEIGHT_PX = 1123; // 297mm at 96dpi

function getFontStack(fontFamily: ResumeDocument['formatting']['fontFamily']): string {
  switch (fontFamily) {
    case 'Plus Jakarta Sans':
      return "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";
    case 'Source Serif 4':
      return "'Source Serif 4', Georgia, serif";
    case 'Georgia':
      return 'Georgia, serif';
    case 'Arial':
      return 'Arial, Helvetica, sans-serif';
    case 'Public Sans':
    default:
      return "'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  }
}

export function ResumeSheet({ resume }: { resume: ResumeDocument }) {
  const { formatting, personal } = resume;
  const fontStack = getFontStack(formatting.fontFamily);
  const baseFontPx = formatting.fontSizePt * 1.333;
  const marginPx = Math.round(formatting.pageMarginMm * 3.7795);

  if (resume.template === 'ats') {
    const renderAtsSection = (key: SectionKey) => {
      if (!formatting.visibleSections[key]) return null;

      switch (key) {
        case 'summary':
          if (!resume.summary.trim()) return null;
          return (
            <section
              key="summary"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Professional Summary
              </h2>
              <p className="text-slate-800 whitespace-pre-line">{resume.summary}</p>
            </section>
          );

        case 'experience':
          if (resume.experience.length === 0) return null;
          return (
            <section
              key="experience"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2.5"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Work Experience
              </h2>
              <div className="space-y-3.5">
                {resume.experience.map((exp) => (
                  <article key={exp.id} className="resume-entry-block">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-950" style={{ fontSize: `${baseFontPx + 0.6}px` }}>
                        {exp.jobTitle}
                        {exp.company ? ` — ${exp.company}` : ''}
                      </h3>
                      <span
                        className="text-slate-700 font-medium tabular-nums shrink-0"
                        style={{ fontSize: `${Math.max(11, baseFontPx - 0.8)}px` }}
                      >
                        {exp.duration}
                      </span>
                    </div>
                    {exp.industry?.trim() && (
                      <p
                        className="italic text-slate-600 mt-0.5"
                        style={{ fontSize: `${Math.max(11, baseFontPx - 0.8)}px` }}
                      >
                        Industry: {exp.industry}
                      </p>
                    )}
                    {exp.responsibilities.filter((r) => r.trim()).length > 0 && (
                      <ul className="list-disc pl-5 mt-1.5 space-y-1 text-slate-800">
                        {exp.responsibilities
                          .filter((r) => r.trim())
                          .map((item, idx) => (
                            <li key={`${exp.id}-resp-${idx}`}>{item}</li>
                          ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );

        case 'skills':
          if (resume.skillCategories.length === 0) return null;
          return (
            <section
              key="skills"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Technical Skills
              </h2>
              <div className="space-y-1.5">
                {resume.skillCategories.map((cat) => {
                  const list = cat.skills
                    .filter((s) => s.name.trim())
                    .map((s) => (s.proficiency?.trim() ? `${s.name} (${s.proficiency})` : s.name));
                  if (list.length === 0) return null;
                  return (
                    <p key={cat.id} className="text-slate-800">
                      <span className="font-bold text-slate-950">{cat.name}: </span>
                      <span>{list.join(', ')}</span>
                    </p>
                  );
                })}
              </div>
            </section>
          );

        case 'education':
          if (resume.education.length === 0) return null;
          return (
            <section
              key="education"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2.5"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Education
              </h2>
              <div className="space-y-2.5">
                {resume.education.map((edu) => (
                  <div key={edu.id} className="resume-entry-block">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-950">{edu.degree}</h3>
                      <span
                        className="text-slate-700 tabular-nums shrink-0"
                        style={{ fontSize: `${Math.max(11, baseFontPx - 0.8)}px` }}
                      >
                        {edu.duration}
                      </span>
                    </div>
                    <p className="text-slate-700 mt-0.5">
                      {[
                        edu.institution,
                        edu.location,
                        edu.scoreValue ? `${edu.scoreLabel}: ${edu.scoreValue}` : '',
                      ]
                        .filter((s) => s?.trim())
                        .join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );

        case 'projects':
          if (resume.projects.length === 0) return null;
          return (
            <section
              key="projects"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2.5"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Academic Projects
              </h2>
              <div className="space-y-3">
                {resume.projects.map((proj) => (
                  <div key={proj.id} className="resume-entry-block">
                    <h3 className="font-bold text-slate-950">{proj.title}</h3>
                    {proj.subtitle?.trim() && (
                      <p
                        className="italic text-slate-600"
                        style={{ fontSize: `${Math.max(11, baseFontPx - 0.8)}px` }}
                      >
                        {proj.subtitle}
                      </p>
                    )}
                    {proj.bullets.filter((b) => b.trim()).length > 0 && (
                      <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-800">
                        {proj.bullets
                          .filter((b) => b.trim())
                          .map((b, idx) => (
                            <li key={`${proj.id}-b-${idx}`}>{b}</li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );

        case 'certifications':
          if (resume.certifications.length === 0) return null;
          return (
            <section
              key="certifications"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Certifications
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-slate-800">
                {resume.certifications.map((cert) => (
                  <li key={cert.id}>
                    <span className="font-medium text-slate-950">{cert.name}</span>
                    {cert.issuer?.trim() ? ` — ${cert.issuer}` : ''}
                    {cert.year?.trim() ? ` (${cert.year})` : ''}
                  </li>
                ))}
              </ul>
            </section>
          );

        case 'custom':
          if (resume.customSections.length === 0) return null;
          return (
            <div key="custom">
              {resume.customSections.map((sec) => (
                <section
                  key={sec.id}
                  className="resume-section-block"
                  style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
                >
                  <h2
                    className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                    style={{ fontSize: `${baseFontPx + 0.8}px` }}
                  >
                    {sec.title || 'Additional Section'}
                  </h2>
                  <ul className="list-disc pl-5 space-y-1 text-slate-800">
                    {sec.items
                      .filter((i) => i.trim())
                      .map((item, idx) => (
                        <li key={`${sec.id}-i-${idx}`}>{item}</li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          );

        case 'references':
          if (resume.references.length === 0) return null;
          return (
            <section
              key="references"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                References
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-slate-800">
                {resume.references.map((ref) => (
                  <li key={ref.id}>
                    {[ref.name, ref.role, ref.organization, ref.contact]
                      .filter((s) => s.trim())
                      .join(' · ')}
                  </li>
                ))}
              </ul>
            </section>
          );

        case 'declaration':
          if (!resume.declarationText.trim()) return null;
          return (
            <section
              key="declaration"
              className="resume-section-block"
              style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
            >
              <h2
                className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-700 pb-1 mb-2"
                style={{ fontSize: `${baseFontPx + 0.8}px` }}
              >
                Declaration
              </h2>
              <p className="text-slate-800">{resume.declarationText}</p>
              <p className="mt-4 text-right font-bold text-slate-950">{personal.fullName}</p>
            </section>
          );
      }
    };

    const contactParts = [personal.location, personal.phone, personal.email, personal.linkedin]
      .map((s) => s.trim())
      .filter(Boolean);

    return (
      <div
        data-testid="resume-sheet-ats"
        className="bg-white text-slate-900 w-full min-h-[1123px]"
        style={{
          fontFamily: fontStack,
          fontSize: `${baseFontPx}px`,
          lineHeight: formatting.lineHeight,
          padding: `${marginPx}px`,
        }}
      >
        <header className="pb-3 border-b-2 border-slate-900">
          <h1
            className="font-bold text-slate-950 tracking-tight leading-tight"
            style={{ fontSize: `${baseFontPx * 1.95}px` }}
          >
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.title.trim() && (
            <p
              className="font-medium text-slate-700 mt-0.5"
              style={{ fontSize: `${baseFontPx * 1.15}px` }}
            >
              {personal.title}
            </p>
          )}
          {contactParts.length > 0 && (
            <p
              className="text-slate-700 mt-1.5 break-words"
              style={{ fontSize: `${Math.max(11, baseFontPx - 1)}px` }}
            >
              {contactParts.join('  |  ')}
            </p>
          )}
        </header>

        <div>{formatting.sectionOrder.map((key) => renderAtsSection(key))}</div>
      </div>
    );
  }

  // TEMPLATE 1: MODERN PROFESSIONAL (Two-column Navy & White Engineering Layout)
  const mainSectionsOrder = formatting.sectionOrder.filter((k) => k !== 'skills');

  const renderModernMainSection = (key: SectionKey) => {
    if (!formatting.visibleSections[key]) return null;

    switch (key) {
      case 'summary':
        if (!resume.summary.trim()) return null;
        return (
          <section
            key="summary"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Professional Summary
            </h2>
            <p className="text-slate-700 whitespace-pre-line">{resume.summary}</p>
          </section>
        );

      case 'experience':
        if (resume.experience.length === 0) return null;
        return (
          <section
            key="experience"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2.5 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Work Experience
            </h2>
            <div className="space-y-4">
              {resume.experience.map((exp) => (
                <article
                  key={exp.id}
                  className={`resume-entry-block ${
                    exp.isCurrent ? 'bg-[#F8FAFC] border border-slate-200/90 rounded-md p-3' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3
                      className="font-bold text-[#102A43]"
                      style={{ fontSize: `${baseFontPx + 0.6}px` }}
                    >
                      {exp.jobTitle}
                      {exp.isCurrent && (
                        <span className="ml-2 font-medium text-[#2563EB] text-[11px]">
                          Current Role
                        </span>
                      )}
                    </h3>
                    <span
                      className="text-slate-500 font-medium tabular-nums shrink-0"
                      style={{ fontSize: `${Math.max(10.5, baseFontPx - 1)}px` }}
                    >
                      {exp.duration}
                    </span>
                  </div>
                  {exp.company.trim() && (
                    <p
                      className="font-semibold text-[#2563EB] mt-0.5"
                      style={{ fontSize: `${baseFontPx}px` }}
                    >
                      {exp.company}
                    </p>
                  )}
                  {exp.industry?.trim() && (
                    <p
                      className="text-slate-500 italic mt-0.5"
                      style={{ fontSize: `${Math.max(10.5, baseFontPx - 1)}px` }}
                    >
                      {exp.industry}
                    </p>
                  )}
                  {exp.responsibilities.filter((r) => r.trim()).length > 0 && (
                    <ul className="list-disc pl-4 mt-1.5 space-y-1 text-slate-700 marker:text-[#2563EB]">
                      {exp.responsibilities
                        .filter((r) => r.trim())
                        .map((item, idx) => (
                          <li key={`${exp.id}-r-${idx}`}>{item}</li>
                        ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        );

      case 'education':
        if (resume.education.length === 0) return null;
        return (
          <section
            key="education"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2.5 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Education
            </h2>
            <div className="space-y-2.5">
              {resume.education.map((edu) => (
                <div key={edu.id} className="resume-entry-block">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-slate-900">{edu.degree}</h3>
                    <span
                      className="text-slate-500 tabular-nums shrink-0"
                      style={{ fontSize: `${Math.max(10.5, baseFontPx - 1)}px` }}
                    >
                      {edu.duration}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    {[
                      edu.institution,
                      edu.location,
                      edu.scoreValue ? `${edu.scoreLabel}: ${edu.scoreValue}` : '',
                    ]
                      .filter((s) => s?.trim())
                      .join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'projects':
        if (resume.projects.length === 0) return null;
        return (
          <section
            key="projects"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2.5 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Academic Projects
            </h2>
            <div className="space-y-3">
              {resume.projects.map((proj) => (
                <div key={proj.id} className="resume-entry-block">
                  <h3 className="font-bold text-slate-900">{proj.title}</h3>
                  {proj.subtitle?.trim() && (
                    <p
                      className="text-slate-500 italic"
                      style={{ fontSize: `${Math.max(10.5, baseFontPx - 1)}px` }}
                    >
                      {proj.subtitle}
                    </p>
                  )}
                  {proj.bullets.filter((b) => b.trim()).length > 0 && (
                    <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-700 marker:text-[#2563EB]">
                      {proj.bullets
                        .filter((b) => b.trim())
                        .map((b, idx) => (
                          <li key={`${proj.id}-m-${idx}`}>{b}</li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case 'certifications':
        if (resume.certifications.length === 0) return null;
        return (
          <section
            key="certifications"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Certifications
            </h2>
            <ul className="list-disc pl-4 space-y-1 text-slate-700 marker:text-[#2563EB]">
              {resume.certifications.map((cert) => (
                <li key={cert.id}>
                  <span className="font-semibold text-slate-900">{cert.name}</span>
                  {cert.issuer?.trim() ? ` — ${cert.issuer}` : ''}
                  {cert.year?.trim() ? ` (${cert.year})` : ''}
                </li>
              ))}
            </ul>
          </section>
        );

      case 'custom':
        if (resume.customSections.length === 0) return null;
        return (
          <div key="custom">
            {resume.customSections.map((sec) => (
              <section
                key={sec.id}
                className="resume-section-block"
                style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
              >
                <h2
                  className="font-bold uppercase tracking-wider pb-1 mb-2 border-b border-slate-200"
                  style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
                >
                  {sec.title || 'Additional Information'}
                </h2>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 marker:text-[#2563EB]">
                  {sec.items
                    .filter((i) => i.trim())
                    .map((item, idx) => (
                      <li key={`${sec.id}-m-${idx}`}>{item}</li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        );

      case 'references':
        if (resume.references.length === 0) return null;
        return (
          <section
            key="references"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              References
            </h2>
            <ul className="list-disc pl-4 space-y-1 text-slate-700 marker:text-[#2563EB]">
              {resume.references.map((ref) => (
                <li key={ref.id}>
                  {[ref.name, ref.role, ref.organization, ref.contact]
                    .filter((s) => s.trim())
                    .join(' · ')}
                </li>
              ))}
            </ul>
          </section>
        );

      case 'declaration':
        if (!resume.declarationText.trim()) return null;
        return (
          <section
            key="declaration"
            className="resume-section-block"
            style={{ marginTop: `${formatting.sectionSpacingPx}px` }}
          >
            <h2
              className="font-bold uppercase tracking-wider pb-1 mb-2 border-b border-slate-200"
              style={{ color: formatting.accentColor, fontSize: `${baseFontPx + 0.6}px` }}
            >
              Declaration
            </h2>
            <p className="text-slate-700">{resume.declarationText}</p>
            <p className="mt-4 text-right font-bold text-slate-900">{personal.fullName}</p>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div
      data-testid="resume-sheet-modern"
      className="bg-white text-slate-800 w-full min-h-[1123px] grid grid-cols-[242px_1fr]"
      style={{
        fontFamily: fontStack,
        fontSize: `${baseFontPx}px`,
        lineHeight: formatting.lineHeight,
      }}
    >
      {/* Left Navy Sidebar */}
      <aside
        className="text-white flex flex-col"
        style={{
          backgroundColor: formatting.accentColor,
          padding: `${Math.max(24, Math.round(marginPx * 0.72))}px 20px`,
        }}
      >
        {formatting.showPhoto && personal.photoDataUrl && (
          <div className="mb-6 flex justify-center">
            <img
              src={personal.photoDataUrl}
              alt={`${personal.fullName} profile`}
              referrerPolicy="no-referrer"
              className="w-28 h-28 rounded-lg object-cover border-2 border-white/90 shadow-md bg-white"
            />
          </div>
        )}

        {/* Contact Details */}
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-200 pb-1.5 mb-3 border-b border-white/20">
            Contact
          </h2>
          <div className="space-y-2.5 text-[11.5px] text-slate-100">
            {personal.phone.trim() && (
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-300 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums break-words">{personal.phone}</span>
              </div>
            )}
            {personal.email.trim() && (
              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-300 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="break-all">{personal.email}</span>
              </div>
            )}
            {personal.location.trim() && (
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-300 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="break-words">{personal.location}</span>
              </div>
            )}
            {personal.linkedin.trim() && (
              <div className="flex items-start gap-2">
                <Linkedin className="w-3.5 h-3.5 text-blue-300 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="break-all">
                  {personal.linkedin.replace(/^https?:\/\/(www\.)?/i, '')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Technical Skills Sidebar */}
        {formatting.visibleSections.skills && resume.skillCategories.length > 0 && (
          <div className="mt-7">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-200 pb-1.5 mb-3 border-b border-white/20">
              Technical Skills
            </h2>
            <div className="space-y-4">
              {resume.skillCategories.map((cat) => {
                const items = cat.skills.filter((s) => s.name.trim());
                if (items.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-blue-200/95 mb-1.5">
                      {cat.name}
                    </h3>
                    <ul className="space-y-1 text-[11.5px] text-slate-100">
                      {items.map((sk) => (
                        <li key={sk.id} className="leading-snug">
                          {sk.name}
                          {sk.proficiency?.trim() ? (
                            <span className="text-blue-200/90"> · {sk.proficiency}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </aside>

      {/* Right Main Content Column */}
      <main
        style={{
          padding: `${Math.max(24, Math.round(marginPx * 0.72))}px ${Math.max(24, Math.round(marginPx * 0.85))}px`,
        }}
      >
        <header className="pb-3 border-b-2" style={{ borderColor: formatting.accentColor }}>
          <h1
            className="font-bold tracking-tight leading-tight"
            style={{ color: formatting.accentColor, fontSize: `${baseFontPx * 1.95}px` }}
          >
            {personal.fullName || 'Your Name'}
          </h1>
          {personal.title.trim() && (
            <p
              className="font-semibold text-[#2563EB] mt-1"
              style={{ fontSize: `${baseFontPx * 1.1}px` }}
            >
              {personal.title}
            </p>
          )}
        </header>

        <div>{mainSectionsOrder.map((key) => renderModernMainSection(key))}</div>
      </main>
    </div>
  );
}

export function ResumePreview({
  resume,
  onChangeTemplate,
  onDownloadPdf,
  onDownloadDocx,
  onPrint,
  compactToolbar = false,
}: ResumePreviewProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [containerWidth, setContainerWidth] = useState(640);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      setContainerWidth(Math.max(280, el.clientWidth - 32));
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const measure = () => setSheetHeight(Math.max(A4_HEIGHT_PX, el.scrollHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [resume]);

  const fitScale = Math.min(1, Math.max(0.36, containerWidth / A4_WIDTH_PX));
  const scale = zoomMode === 'fit' ? fitScale : zoomMode;
  const pageCount = Math.max(1, Math.ceil((sheetHeight - 8) / A4_HEIGHT_PX));

  return (
    <div className="flex flex-col h-full">
      {/* Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 bg-white border-b border-slate-200">
        {/* Template Switcher Segmented Control */}
        <div
          role="group"
          aria-label="Resume template selection"
          className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/80"
        >
          <button
            type="button"
            onClick={() => onChangeTemplate('modern')}
            aria-pressed={resume.template === 'modern'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              resume.template === 'modern'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#102A43]'
            }`}
          >
            Modern Professional
          </button>
          <button
            type="button"
            onClick={() => onChangeTemplate('ats')}
            aria-pressed={resume.template === 'ats'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              resume.template === 'ats'
                ? 'bg-[#102A43] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#102A43]'
            }`}
          >
            ATS-Friendly
          </button>
        </div>

        {/* Zoom & Page Indicator + Exports */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-[#64748B] mr-1">
            <span className="font-mono-tech">A4</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech">
              {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
            </span>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setZoomMode(Math.max(0.45, Number((scale - 0.1).toFixed(2))))}
              aria-label="Zoom out preview"
              className="p-1.5 text-slate-600 hover:text-[#102A43] hover:bg-slate-50 rounded-l-lg cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              className="px-2 py-1 text-[11px] font-mono-tech text-[#1E293B] hover:bg-slate-50 border-x border-slate-200 cursor-pointer whitespace-nowrap"
            >
              {zoomMode === 'fit' ? `Fit (${Math.round(scale * 100)}%)` : `${Math.round(scale * 100)}%`}
            </button>
            <button
              type="button"
              onClick={() => setZoomMode(Math.min(1.15, Number((scale + 0.1).toFixed(2))))}
              aria-label="Zoom in preview"
              className="p-1.5 text-slate-600 hover:text-[#102A43] hover:bg-slate-50 rounded-r-lg cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {!compactToolbar && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onDownloadPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                PDF
              </button>
              <button
                type="button"
                onClick={onDownloadDocx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#102A43] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                DOCX
              </button>
              <button
                type="button"
                onClick={onPrint}
                aria-label="Print resume"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#102A43] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable A4 Sheet Canvas */}
      <div
        ref={viewportRef}
        className="preview-canvas-grid flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start"
      >
        <div
          style={{
            width: `${Math.round(A4_WIDTH_PX * scale)}px`,
            height: `${Math.round(sheetHeight * scale)}px`,
          }}
          className="relative shrink-0"
        >
          <div
            ref={sheetRef}
            className="origin-top-left shadow-[0_12px_36px_rgba(16,42,67,0.14)] border border-slate-300/80 bg-white relative"
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
            }}
          >
            <ResumeSheet resume={resume} />

            {/* Subtle visual A4 page-break guide lines in preview only */}
            {pageCount > 1 &&
              Array.from({ length: pageCount - 1 }).map((_, idx) => (
                <div
                  key={`page-break-${idx}`}
                  aria-hidden="true"
                  className="no-print pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#2563EB]/55 flex justify-end pr-2"
                  style={{ top: `${(idx + 1) * A4_HEIGHT_PX}px` }}
                >
                  <span className="bg-white/95 text-[10px] font-mono-tech text-[#2563EB] px-1.5 -mt-2.5 border border-[#2563EB]/30 rounded">
                    Page {idx + 2}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
