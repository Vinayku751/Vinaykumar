import type { ResumeDocument } from '../types/resume';
import { normalizeTextForComparison } from './arrayHelpers';

export type AtsCheckSeverity = 'pass' | 'warning' | 'action';

export interface AtsChecklistItem {
  id: string;
  category:
    | 'Contact Information'
    | 'Professional Summary'
    | 'Work Experience'
    | 'Technical Skills'
    | 'Education'
    | 'Projects & Certifications'
    | 'Writing Clarity'
    | 'Formatting';
  title: string;
  detail: string;
  severity: AtsCheckSeverity;
}

export interface KeywordCheckResult {
  keyword: string;
  present: boolean;
}

export interface WeakVerbFinding {
  section: string;
  phrase: string;
  text: string;
  suggestion: string;
}

export interface DuplicateFinding {
  text: string;
  occurrences: number;
}

export interface AtsAnalysisReport {
  checklist: AtsChecklistItem[];
  keywords: KeywordCheckResult[];
  matchedKeywordCount: number;
  weakVerbs: WeakVerbFinding[];
  duplicates: DuplicateFinding[];
  missingSections: string[];
}

export const MECHANICAL_DESIGN_KEYWORDS: readonly string[] = [
  'Mechanical Design',
  'SPM Design',
  'Special Purpose Machines',
  'SolidWorks',
  'Autodesk Inventor',
  'AutoCAD',
  'CATIA V5',
  '3D Modelling',
  '2D Drafting',
  'Manufacturing Drawings',
  'GD&T',
  'DFM',
  'BOM',
  'Conveyor Design',
  'Hopper Design',
  'Mechanical Assembly',
  'Automation Systems',
];

const KEYWORD_SYNONYMS: Record<string, string[]> = {
  'SPM Design': ['spm design', 'spm machine design', 'special purpose machine (spm) design'],
  'Special Purpose Machines': ['special purpose machine', 'special purpose machines', 'spm'],
  '3D Modelling': ['3d modelling', '3d modeling', '3d part modelling', '3d models', '3d parametric models'],
  '2D Drafting': ['2d drafting', '2d technical drawings', '2d manufacturing drawings'],
  'Manufacturing Drawings': ['manufacturing drawings', 'manufacturing-ready drawings', 'technical drawings'],
  'Mechanical Assembly': ['mechanical assembly', 'mechanical assemblies', 'assembly design'],
  'Automation Systems': ['automation systems', 'automated machine', 'automation'],
  'Conveyor Design': ['conveyor design', 'belt conveyor', 'conveyors'],
  'Hopper Design': ['hopper design', 'hoppers'],
};

const WEAK_PHRASE_PATTERNS: { pattern: RegExp; label: string; suggestion: string }[] = [
  {
    pattern: /^worked on\b/i,
    label: 'Worked on',
    suggestion: 'Consider a specific engineering verb such as "Engineered", "Developed", or "Designed".',
  },
  {
    pattern: /^helped with\b/i,
    label: 'Helped with',
    suggestion: 'Consider replacing with "Contributed to", "Supported", or "Assisted in executing".',
  },
  {
    pattern: /^responsible for\b/i,
    label: 'Responsible for',
    suggestion: 'Lead with the direct action verb (e.g., "Managed", "Prepared", or "Executed").',
  },
  {
    pattern: /^used\b/i,
    label: 'Used',
    suggestion: 'Consider "Applied" or "Implemented" to emphasize engineering precision.',
  },
  {
    pattern: /^did\b/i,
    label: 'Did',
    suggestion: 'Replace with a concrete mechanical engineering action verb.',
  },
];

function collectFullResumeText(resume: ResumeDocument): string {
  const parts: string[] = [
    resume.personal.fullName,
    resume.personal.title,
    resume.personal.location,
    resume.summary,
  ];
  for (const exp of resume.experience) {
    parts.push(exp.jobTitle, exp.company, exp.duration, exp.industry || '', ...exp.responsibilities);
  }
  for (const cat of resume.skillCategories) {
    parts.push(cat.name, ...cat.skills.map((s) => s.name));
  }
  for (const edu of resume.education) {
    parts.push(edu.degree, edu.institution, edu.location || '', edu.duration);
  }
  for (const proj of resume.projects) {
    parts.push(proj.title, proj.subtitle || '', ...proj.bullets);
  }
  for (const cert of resume.certifications) {
    parts.push(cert.name, cert.issuer || '');
  }
  for (const sec of resume.customSections) {
    parts.push(sec.title, ...sec.items);
  }
  return parts.join(' ').toLowerCase();
}

export function analyzeResumeForAts(resume: ResumeDocument): AtsAnalysisReport {
  const checklist: AtsChecklistItem[] = [];
  const missingSections: string[] = [];

  // 1. Contact Information
  const missingContactFields: string[] = [];
  if (!resume.personal.fullName.trim()) missingContactFields.push('Full Name');
  if (!resume.personal.email.trim()) missingContactFields.push('Email');
  if (!resume.personal.phone.trim()) missingContactFields.push('Phone');
  if (!resume.personal.location.trim()) missingContactFields.push('Location');
  if (!resume.personal.linkedin.trim()) missingContactFields.push('LinkedIn URL');

  if (missingContactFields.length === 0) {
    checklist.push({
      id: 'contact-complete',
      category: 'Contact Information',
      title: 'Complete contact header',
      detail: 'Name, phone, email, LinkedIn, and location are all populated and machine-readable.',
      severity: 'pass',
    });
  } else {
    checklist.push({
      id: 'contact-missing',
      category: 'Contact Information',
      title: 'Missing contact details',
      detail: `Add missing fields: ${missingContactFields.join(', ')}.`,
      severity: 'action',
    });
  }

  // 2. Professional Summary
  const summaryWords = resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0;
  if (!resume.formatting.visibleSections.summary || summaryWords === 0) {
    missingSections.push('Professional Summary');
    checklist.push({
      id: 'summary-missing',
      category: 'Professional Summary',
      title: 'Professional summary is missing or hidden',
      detail: 'Enable and write a concise 40–95 word summary highlighting SPM design and CAD tools.',
      severity: 'action',
    });
  } else if (summaryWords < 30 || summaryWords > 120) {
    checklist.push({
      id: 'summary-length',
      category: 'Professional Summary',
      title: `Summary length (${summaryWords} words)`,
      detail: 'Aim for 40–100 words so recruiters and ATS parsers scan your core engineering focus quickly.',
      severity: 'warning',
    });
  } else {
    checklist.push({
      id: 'summary-pass',
      category: 'Professional Summary',
      title: `Focused professional summary (${summaryWords} words)`,
      detail: 'Summary length is balanced for rapid technical screening.',
      severity: 'pass',
    });
  }

  // 3. Work Experience & Employment Dates
  if (!resume.formatting.visibleSections.experience || resume.experience.length === 0) {
    missingSections.push('Work Experience');
    checklist.push({
      id: 'exp-missing',
      category: 'Work Experience',
      title: 'No work experience entries visible',
      detail: 'Add your mechanical engineering roles in reverse chronological order with start and end dates.',
      severity: 'action',
    });
  } else {
    const missingDates = resume.experience.filter((e) => !e.duration.trim());
    const emptyBullets = resume.experience.filter((e) => e.responsibilities.filter((r) => r.trim()).length === 0);

    if (missingDates.length > 0) {
      checklist.push({
        id: 'exp-dates-missing',
        category: 'Work Experience',
        title: 'Employment dates incomplete',
        detail: `${missingDates.length} role(s) are missing duration dates. Include Month Year – Month Year.`,
        severity: 'action',
      });
    } else {
      checklist.push({
        id: 'exp-dates-pass',
        category: 'Work Experience',
        title: `Employment timeline present (${resume.experience.length} roles)`,
        detail: 'All roles include clear employment dates in reverse chronological order.',
        severity: 'pass',
      });
    }

    if (emptyBullets.length > 0) {
      checklist.push({
        id: 'exp-bullets-missing',
        category: 'Work Experience',
        title: 'Role missing responsibilities',
        detail: 'Add factual bullet points detailing CAD work, assemblies, or manufacturing drawings.',
        severity: 'action',
      });
    }
  }

  // 4. Technical Skills
  const totalSkills = resume.skillCategories.reduce(
    (sum, cat) => sum + cat.skills.filter((s) => s.name.trim()).length,
    0
  );
  if (!resume.formatting.visibleSections.skills || totalSkills === 0) {
    missingSections.push('Technical Skills');
    checklist.push({
      id: 'skills-missing',
      category: 'Technical Skills',
      title: 'Technical skills section missing',
      detail: 'List CAD software, mechanical design standards, and CAE/office tools in clean categories.',
      severity: 'action',
    });
  } else {
    checklist.push({
      id: 'skills-pass',
      category: 'Technical Skills',
      title: `Categorized technical skills (${totalSkills} skills across ${resume.skillCategories.length} groups)`,
      detail: 'Clear plain-text skill categories without graphical rating bars improve ATS parsing.',
      severity: 'pass',
    });
  }

  // 5. Education
  if (!resume.formatting.visibleSections.education || resume.education.length === 0) {
    missingSections.push('Education');
    checklist.push({
      id: 'edu-missing',
      category: 'Education',
      title: 'Education section missing',
      detail: 'Include your B.E. in Mechanical Engineering with institution, graduation years, and CGPA.',
      severity: 'action',
    });
  } else {
    checklist.push({
      id: 'edu-pass',
      category: 'Education',
      title: `Education credentials listed (${resume.education.length} entries)`,
      detail: 'Degree, institution, duration, and academic scores are cleanly structured.',
      severity: 'pass',
    });
  }

  // 6. Projects & Certifications
  if (!resume.formatting.visibleSections.projects || resume.projects.length === 0) {
    missingSections.push('Academic Projects');
    checklist.push({
      id: 'proj-missing',
      category: 'Projects & Certifications',
      title: 'Academic projects missing or hidden',
      detail: 'Showing hands-on mechanical engineering projects strengthens early-career resumes.',
      severity: 'warning',
    });
  }
  if (!resume.formatting.visibleSections.certifications || resume.certifications.length === 0) {
    missingSections.push('Certifications');
    checklist.push({
      id: 'cert-missing',
      category: 'Projects & Certifications',
      title: 'Certifications missing or hidden',
      detail: 'Include relevant CAD/CAE certifications such as SolidWorks, AutoCAD, and ANSYS.',
      severity: 'warning',
    });
  } else if (resume.formatting.visibleSections.projects && resume.projects.length > 0) {
    checklist.push({
      id: 'proj-cert-pass',
      category: 'Projects & Certifications',
      title: `${resume.projects.length} project(s) & ${resume.certifications.length} certification(s) included`,
      detail: 'Practical engineering builds and CAD certifications reinforce hands-on technical capability.',
      severity: 'pass',
    });
  }

  // 7. Weak Action Verbs & Duplicate Sentences
  const weakVerbs: WeakVerbFinding[] = [];
  const seenMap = new Map<string, { original: string; count: number }>();

  const inspectBullet = (section: string, bullet: string) => {
    const trimmed = bullet.trim();
    if (!trimmed) return;
    const norm = normalizeTextForComparison(trimmed);
    if (norm.length > 12) {
      const existing = seenMap.get(norm);
      if (existing) {
        existing.count += 1;
      } else {
        seenMap.set(norm, { original: trimmed, count: 1 });
      }
    }
    for (const rule of WEAK_PHRASE_PATTERNS) {
      if (rule.pattern.test(trimmed)) {
        weakVerbs.push({
          section,
          phrase: rule.label,
          text: trimmed,
          suggestion: rule.suggestion,
        });
        break;
      }
    }
  };

  for (const exp of resume.experience) {
    const label = `${exp.jobTitle || 'Role'} (${exp.company || 'Company'})`;
    for (const r of exp.responsibilities) {
      inspectBullet(label, r);
    }
  }
  for (const proj of resume.projects) {
    for (const b of proj.bullets) {
      inspectBullet(`Project: ${proj.title}`, b);
    }
  }

  const duplicates: DuplicateFinding[] = [];
  for (const [, entry] of seenMap) {
    if (entry.count > 1) {
      duplicates.push({ text: entry.original, occurrences: entry.count });
    }
  }

  if (duplicates.length > 0) {
    checklist.push({
      id: 'duplicates-found',
      category: 'Writing Clarity',
      title: `${duplicates.length} repeated bullet sentence(s) detected`,
      detail: 'Remove or consolidate duplicate responsibility statements so every line adds unique value.',
      severity: 'action',
    });
  } else {
    checklist.push({
      id: 'no-duplicates',
      category: 'Writing Clarity',
      title: 'Zero duplicated responsibility statements',
      detail: 'All experience and project bullet points are unique.',
      severity: 'pass',
    });
  }

  if (weakVerbs.length > 0) {
    checklist.push({
      id: 'weak-verbs-found',
      category: 'Writing Clarity',
      title: `${weakVerbs.length} bullet(s) start with softer phrasing`,
      detail: 'Review bullets starting with "Worked on" or "Used" and replace with direct action verbs without altering factual scope.',
      severity: 'warning',
    });
  } else {
    checklist.push({
      id: 'strong-verbs',
      category: 'Writing Clarity',
      title: 'Direct engineering action verbs throughout',
      detail: 'Experience and project points open cleanly without passive lead-ins.',
      severity: 'pass',
    });
  }

  // 8. Formatting Checks
  if (resume.template === 'modern') {
    checklist.push({
      id: 'fmt-template',
      category: 'Formatting',
      title: 'Using two-column Modern Professional template',
      detail: 'Great for direct recruiter review and email sharing. Switch to ATS-Friendly Professional when applying through strict online ATS portals.',
      severity: 'warning',
    });
  } else {
    checklist.push({
      id: 'fmt-template-ats',
      category: 'Formatting',
      title: 'Using single-column ATS-Friendly template',
      detail: 'Single-column text flow, standard headings, and zero decorative graphics maximize parser reliability.',
      severity: 'pass',
    });
  }

  if (resume.formatting.fontSizePt < 9.5 || resume.formatting.fontSizePt > 11.5) {
    checklist.push({
      id: 'fmt-fontsize',
      category: 'Formatting',
      title: `Font size is ${resume.formatting.fontSizePt}pt`,
      detail: 'Recommended body font size for A4 engineering resumes is 9.5pt to 11pt.',
      severity: 'warning',
    });
  } else {
    checklist.push({
      id: 'fmt-fontsize-ok',
      category: 'Formatting',
      title: `Readable A4 typography (${resume.formatting.fontSizePt}pt, ${resume.formatting.pageMarginMm}mm margins)`,
      detail: 'Margins, line height, and selectable-text PDF output meet print and ATS legibility standards.',
      severity: 'pass',
    });
  }

  // 9. Keyword Coverage
  const fullText = collectFullResumeText(resume);
  const keywords: KeywordCheckResult[] = MECHANICAL_DESIGN_KEYWORDS.map((kw) => {
    const lower = kw.toLowerCase();
    const candidates = [lower, ...(KEYWORD_SYNONYMS[kw] ?? [])];
    const present = candidates.some((term) => fullText.includes(term));
    return { keyword: kw, present };
  });

  const matchedKeywordCount = keywords.filter((k) => k.present).length;

  return {
    checklist,
    keywords,
    matchedKeywordCount,
    weakVerbs,
    duplicates,
    missingSections,
  };
}
