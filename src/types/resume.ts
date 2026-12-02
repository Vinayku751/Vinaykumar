export type TemplateId = 'modern' | 'ats';

export type ResumeFontFamily =
  | 'Plus Jakarta Sans'
  | 'Public Sans'
  | 'Source Serif 4'
  | 'Georgia'
  | 'Arial';

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'skills'
  | 'education'
  | 'projects'
  | 'certifications'
  | 'custom'
  | 'references'
  | 'declaration';

export type EditorTabKey =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'skills'
  | 'education'
  | 'projects'
  | 'certifications'
  | 'custom'
  | 'formatting'
  | 'ats';

export type AppViewMode = 'dashboard' | 'editor' | 'ats';

export interface PersonalInfo {
  fullName: string;
  title: string;
  phone: string;
  email: string;
  linkedin: string;
  location: string;
  photoDataUrl: string | null;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  company: string;
  duration: string;
  industry?: string;
  isCurrent: boolean;
  responsibilities: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  proficiency?: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: SkillItem[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  duration: string;
  scoreLabel: string;
  scoreValue: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer?: string;
  year?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  items: string[];
}

export interface ReferenceItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  contact: string;
}

export interface FormattingSettings {
  fontFamily: ResumeFontFamily;
  fontSizePt: number; // 9.5 to 12
  lineHeight: number; // 1.25 to 1.65
  sectionSpacingPx: number; // 10 to 24
  pageMarginMm: number; // 10 to 22
  accentColor: string;
  showPhoto: boolean;
  sectionOrder: SectionKey[];
  visibleSections: Record<SectionKey, boolean>;
}

export interface ResumeDocument {
  id: string;
  label: string;
  updatedAt: string;
  template: TemplateId;
  personal: PersonalInfo;
  summary: string;
  experience: WorkExperience[];
  skillCategories: SkillCategory[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  customSections: CustomSection[];
  references: ReferenceItem[];
  declarationText: string;
  formatting: FormattingSettings;
}

export interface AppState {
  version: number;
  activeResumeId: string;
  resumes: ResumeDocument[];
}
