import {
  createDefaultFormatting,
  createDefaultVinayResume,
} from '../data/defaultResume';
import type { AppState, ResumeDocument, SectionKey } from '../types/resume';

export const STORAGE_KEY = 'vk_resume_builder_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

const ALL_SECTION_KEYS: SectionKey[] = [
  'summary',
  'experience',
  'skills',
  'education',
  'projects',
  'certifications',
  'custom',
  'references',
  'declaration',
];

export function createInitialAppState(): AppState {
  const primary = createDefaultVinayResume();
  return {
    version: CURRENT_SCHEMA_VERSION,
    activeResumeId: primary.id,
    resumes: [primary],
  };
}

export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function sanitizeResumeDocument(raw: unknown): ResumeDocument | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (!obj.personal || typeof obj.personal !== 'object') {
    return null;
  }

  const fallback = createDefaultVinayResume();
  const defaultFmt = createDefaultFormatting();
  const rawPersonal = obj.personal as Record<string, unknown>;
  const rawFmt = (obj.formatting && typeof obj.formatting === 'object'
    ? obj.formatting
    : {}) as Record<string, unknown>;

  const rawOrder = Array.isArray(rawFmt.sectionOrder)
    ? (rawFmt.sectionOrder.filter((k): k is SectionKey =>
        typeof k === 'string' && ALL_SECTION_KEYS.includes(k as SectionKey)
      ))
    : [];

  const mergedOrder: SectionKey[] = [
    ...rawOrder,
    ...ALL_SECTION_KEYS.filter((k) => !rawOrder.includes(k)),
  ];

  const rawVisible =
    rawFmt.visibleSections && typeof rawFmt.visibleSections === 'object'
      ? (rawFmt.visibleSections as Record<string, unknown>)
      : {};

  const visibleSections = { ...defaultFmt.visibleSections };
  for (const key of ALL_SECTION_KEYS) {
    if (typeof rawVisible[key] === 'boolean') {
      visibleSections[key] = rawVisible[key] as boolean;
    }
  }

  const template = obj.template === 'ats' ? 'ats' : 'modern';

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `imported-${Date.now()}`,
    label:
      typeof obj.label === 'string' && obj.label.trim()
        ? obj.label
        : fallback.label,
    updatedAt:
      typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    template,
    personal: {
      fullName: typeof rawPersonal.fullName === 'string' ? rawPersonal.fullName : '',
      title: typeof rawPersonal.title === 'string' ? rawPersonal.title : '',
      phone: typeof rawPersonal.phone === 'string' ? rawPersonal.phone : '',
      email: typeof rawPersonal.email === 'string' ? rawPersonal.email : '',
      linkedin: typeof rawPersonal.linkedin === 'string' ? rawPersonal.linkedin : '',
      location: typeof rawPersonal.location === 'string' ? rawPersonal.location : '',
      photoDataUrl:
        typeof rawPersonal.photoDataUrl === 'string' &&
        rawPersonal.photoDataUrl.startsWith('data:image/')
          ? rawPersonal.photoDataUrl
          : null,
    },
    summary: typeof obj.summary === 'string' ? obj.summary : '',
    experience: Array.isArray(obj.experience)
      ? obj.experience
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, idx) => ({
            id: typeof item.id === 'string' ? item.id : `exp-${idx}`,
            jobTitle: typeof item.jobTitle === 'string' ? item.jobTitle : '',
            company: typeof item.company === 'string' ? item.company : '',
            duration: typeof item.duration === 'string' ? item.duration : '',
            industry: typeof item.industry === 'string' ? item.industry : undefined,
            isCurrent: Boolean(item.isCurrent),
            responsibilities: Array.isArray(item.responsibilities)
              ? item.responsibilities.filter((r): r is string => typeof r === 'string')
              : [],
          }))
      : [],
    skillCategories: Array.isArray(obj.skillCategories)
      ? obj.skillCategories
          .filter((cat): cat is Record<string, unknown> => Boolean(cat && typeof cat === 'object'))
          .map((cat, cIdx) => ({
            id: typeof cat.id === 'string' ? cat.id : `cat-${cIdx}`,
            name: typeof cat.name === 'string' ? cat.name : 'Skills',
            skills: Array.isArray(cat.skills)
              ? cat.skills
                  .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
                  .map((s, sIdx) => ({
                    id: typeof s.id === 'string' ? s.id : `sk-${cIdx}-${sIdx}`,
                    name: typeof s.name === 'string' ? s.name : '',
                    proficiency:
                      typeof s.proficiency === 'string' && s.proficiency.trim()
                        ? s.proficiency
                        : undefined,
                  }))
              : [],
          }))
      : [],
    education: Array.isArray(obj.education)
      ? obj.education
          .filter((ed): ed is Record<string, unknown> => Boolean(ed && typeof ed === 'object'))
          .map((ed, idx) => ({
            id: typeof ed.id === 'string' ? ed.id : `edu-${idx}`,
            degree: typeof ed.degree === 'string' ? ed.degree : '',
            institution: typeof ed.institution === 'string' ? ed.institution : '',
            location: typeof ed.location === 'string' ? ed.location : undefined,
            duration: typeof ed.duration === 'string' ? ed.duration : '',
            scoreLabel: typeof ed.scoreLabel === 'string' ? ed.scoreLabel : 'Score',
            scoreValue: typeof ed.scoreValue === 'string' ? ed.scoreValue : '',
          }))
      : [],
    projects: Array.isArray(obj.projects)
      ? obj.projects
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
          .map((p, idx) => ({
            id: typeof p.id === 'string' ? p.id : `proj-${idx}`,
            title: typeof p.title === 'string' ? p.title : '',
            subtitle: typeof p.subtitle === 'string' ? p.subtitle : undefined,
            bullets: Array.isArray(p.bullets)
              ? p.bullets.filter((b): b is string => typeof b === 'string')
              : [],
          }))
      : [],
    certifications: Array.isArray(obj.certifications)
      ? obj.certifications
          .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
          .map((c, idx) => ({
            id: typeof c.id === 'string' ? c.id : `cert-${idx}`,
            name: typeof c.name === 'string' ? c.name : '',
            issuer: typeof c.issuer === 'string' ? c.issuer : undefined,
            year: typeof c.year === 'string' ? c.year : undefined,
          }))
      : [],
    customSections: Array.isArray(obj.customSections)
      ? obj.customSections
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
          .map((s, idx) => ({
            id: typeof s.id === 'string' ? s.id : `custom-${idx}`,
            title: typeof s.title === 'string' ? s.title : 'Additional Section',
            items: Array.isArray(s.items)
              ? s.items.filter((i): i is string => typeof i === 'string')
              : [],
          }))
      : [],
    references: Array.isArray(obj.references)
      ? obj.references
          .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
          .map((r, idx) => ({
            id: typeof r.id === 'string' ? r.id : `ref-${idx}`,
            name: typeof r.name === 'string' ? r.name : '',
            role: typeof r.role === 'string' ? r.role : '',
            organization: typeof r.organization === 'string' ? r.organization : '',
            contact: typeof r.contact === 'string' ? r.contact : '',
          }))
      : [],
    declarationText:
      typeof obj.declarationText === 'string'
        ? obj.declarationText
        : fallback.declarationText,
    formatting: {
      fontFamily:
        typeof rawFmt.fontFamily === 'string'
          ? (rawFmt.fontFamily as ResumeDocument['formatting']['fontFamily'])
          : defaultFmt.fontFamily,
      fontSizePt:
        typeof rawFmt.fontSizePt === 'number' &&
        rawFmt.fontSizePt >= 8.5 &&
        rawFmt.fontSizePt <= 13
          ? rawFmt.fontSizePt
          : defaultFmt.fontSizePt,
      lineHeight:
        typeof rawFmt.lineHeight === 'number' &&
        rawFmt.lineHeight >= 1.15 &&
        rawFmt.lineHeight <= 1.9
          ? rawFmt.lineHeight
          : defaultFmt.lineHeight,
      sectionSpacingPx:
        typeof rawFmt.sectionSpacingPx === 'number' &&
        rawFmt.sectionSpacingPx >= 8 &&
        rawFmt.sectionSpacingPx <= 30
          ? rawFmt.sectionSpacingPx
          : defaultFmt.sectionSpacingPx,
      pageMarginMm:
        typeof rawFmt.pageMarginMm === 'number' &&
        rawFmt.pageMarginMm >= 8 &&
        rawFmt.pageMarginMm <= 26
          ? rawFmt.pageMarginMm
          : defaultFmt.pageMarginMm,
      accentColor:
        typeof rawFmt.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawFmt.accentColor)
          ? rawFmt.accentColor
          : defaultFmt.accentColor,
      showPhoto:
        typeof rawFmt.showPhoto === 'boolean' ? rawFmt.showPhoto : defaultFmt.showPhoto,
      sectionOrder: mergedOrder,
      visibleSections,
    },
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialAppState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAppState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.resumes) || parsed.resumes.length === 0) {
      return createInitialAppState();
    }
    const sanitized = parsed.resumes
      .map((item) => sanitizeResumeDocument(item))
      .filter((item): item is ResumeDocument => item !== null);
    if (sanitized.length === 0) {
      return createInitialAppState();
    }
    const activeExists = sanitized.some((r) => r.id === parsed.activeResumeId);
    return {
      version: CURRENT_SCHEMA_VERSION,
      activeResumeId: activeExists && parsed.activeResumeId ? parsed.activeResumeId : sanitized[0].id,
      resumes: sanitized,
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): { ok: boolean; error?: string } {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ok: false, error: 'Browser LocalStorage is unavailable.' };
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to save to browser storage.';
    return { ok: false, error: message };
  }
}

export function serializeResumeToJson(resume: ResumeDocument): string {
  return JSON.stringify(
    {
      format: 'vk-resume-builder-json',
      version: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      resume,
    },
    null,
    2
  );
}

export function parseImportedResumeJson(
  jsonText: string
): { resume: ResumeDocument | null; error: string | null } {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const candidate =
      parsed && typeof parsed === 'object' && 'resume' in parsed
        ? parsed.resume
        : parsed;
    const sanitized = sanitizeResumeDocument(candidate);
    if (!sanitized) {
      return {
        resume: null,
        error: 'The selected JSON file does not match a valid VK Resume Builder format.',
      };
    }
    if (!sanitized.personal.fullName.trim() && sanitized.experience.length === 0) {
      return {
        resume: null,
        error: 'Imported JSON appears empty or missing required personal/experience fields.',
      };
    }
    return { resume: sanitized, error: null };
  } catch {
    return {
      resume: null,
      error: 'Invalid JSON syntax. Please select a valid exported .json file.',
    };
  }
}
