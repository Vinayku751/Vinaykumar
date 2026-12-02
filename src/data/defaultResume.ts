import type {
  FormattingSettings,
  ResumeDocument,
  ResumeFontFamily,
  SectionKey,
} from '../types/resume';

export const DASHBOARD_PROFILE_META = {
  name: 'Vinay Kumar',
  position: 'Mechanical Designer',
  experienceSummary:
    'Approximately 1 year 10 months as of December 2026, including internship.',
  location: 'Bengaluru, India',
};

export const THEME_COLORS = [
  { name: 'Executive Navy', hex: '#102A43' },
  { name: 'Engineering Blue', hex: '#1E3A8A' },
  { name: 'Precision Cobalt', hex: '#1D4ED8' },
  { name: 'Industrial Slate', hex: '#1E293B' },
  { name: 'Steel Teal', hex: '#0F4C5C' },
  { name: 'Graphite Charcoal', hex: '#27272A' },
] as const;

export const FONT_FAMILIES: { value: ResumeFontFamily; label: string; category: string }[] = [
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', category: 'Modern Geometric Sans' },
  { value: 'Public Sans', label: 'Public Sans', category: 'Neutral Technical Sans' },
  { value: 'Source Serif 4', label: 'Source Serif 4', category: 'Editorial Serif' },
  { value: 'Georgia', label: 'Georgia', category: 'Classic Print Serif' },
  { value: 'Arial', label: 'Arial', category: 'Standard ATS Sans' },
];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  skills: 'Technical Skills',
  education: 'Education',
  projects: 'Academic Projects',
  certifications: 'Certifications',
  custom: 'Custom Sections',
  references: 'References',
  declaration: 'Declaration',
};

export function createDefaultFormatting(): FormattingSettings {
  return {
    fontFamily: 'Public Sans',
    fontSizePt: 10,
    lineHeight: 1.45,
    sectionSpacingPx: 14,
    pageMarginMm: 14,
    accentColor: '#102A43',
    showPhoto: true,
    sectionOrder: [
      'summary',
      'experience',
      'skills',
      'education',
      'projects',
      'certifications',
      'custom',
      'references',
      'declaration',
    ],
    visibleSections: {
      summary: true,
      experience: true,
      skills: true,
      education: true,
      projects: true,
      certifications: true,
      custom: true,
      references: false, // Rule 14: Do not include references unless provided
      declaration: false, // Rule 13: Do not include declaration unless enabled
    },
  };
}

export function createDefaultVinayResume(): ResumeDocument {
  return {
    id: 'vinay-primary-resume',
    label: 'Vinay Kumar — Mechanical Design Engineer',
    updatedAt: '2026-12-02T05:45:00.000Z',
    template: 'modern',
    personal: {
      fullName: 'Vinay Kumar',
      title: 'Mechanical Designer / Junior Design Engineer',
      phone: '+91-8340768249',
      email: 'vinayku751926@gmail.com',
      linkedin: 'https://www.linkedin.com/in/VinayKu751',
      location: 'Mumbai, India',
      photoDataUrl: null, // Rule 12: Do not automatically add a photograph unless uploaded
    },
    summary:
      'Mechanical Designer with practical experience in Special Purpose Machine (SPM) design, mechanical engineering, 2D drafting, 3D modelling, manufacturing drawings, machine components, and automation systems. Experienced in Autodesk Inventor, SolidWorks, AutoCAD, CATIA V5, and mechanical design documentation. Currently working at Dynovo Global Solutions Pvt. Ltd., designing and developing SPM machines for the sanitaryware industry. Skilled in designing mechanical components, conveyors, hoppers, filling systems, and batching systems, with a focus on manufacturing feasibility, machine functionality, and efficient design solutions.',
    experience: [
      {
        id: 'exp-dynovo',
        jobTitle: 'Junior Design Engineer',
        company: 'Dynovo Global Solutions Pvt. Ltd.',
        duration: 'July 2026 – Present',
        industry: 'Special Purpose Machine Manufacturing for Sanitaryware Industries',
        isCurrent: true,
        responsibilities: [
          'Designed and developed mechanical components for Special Purpose Machines (SPM).',
          'Worked on batching system design and development.',
          'Designed sugar filling systems for industrial applications.',
          'Designed mechanical plungers and related components.',
          'Designed belt conveyor systems for material handling applications.',
          'Designed hoppers for material storage and feeding applications.',
          'Prepared 2D manufacturing drawings and 3D models.',
          'Worked on mechanical assemblies, component detailing, and design modifications.',
          'Supported manufacturing feasibility and engineering documentation.',
          'Coordinated with vendors and project teams for engineering execution.',
        ],
      },
      {
        id: 'exp-teal-fulltime',
        jobTitle: 'Mechanical Designer',
        company: 'Titan Engineering & Automation Limited (TEAL)',
        duration: 'July 2025 – July 2026',
        isCurrent: false,
        responsibilities: [
          'Developed high-precision 2D manufacturing drawings and 3D parametric models using Autodesk Inventor.',
          'Worked on automotive production line and automated machine components.',
          'Applied Design for Manufacturing (DFM) and GD&T standards.',
          'Managed Bill of Materials (BOM) and technical documentation.',
          'Coordinated with procurement for component sourcing.',
          'Identified mechanical bottlenecks and performed Root Cause Analysis (RCA).',
          'Redesigned and prototyped machine components to improve machine uptime.',
        ],
      },
      {
        id: 'exp-teal-intern',
        jobTitle: 'Mechanical Design Intern',
        company: 'Titan Engineering & Automation Limited',
        duration: 'February 2025 – July 2025',
        isCurrent: false,
        responsibilities: [
          'Developed 2D technical drawings using Autodesk Inventor.',
          'Worked on Hero battery pack and engine assembly line models.',
          'Converted complex 3D models into manufacturing-ready drawings.',
          'Applied DFM principles and machining considerations.',
          'Used GD&T for precision detailing and component fitment.',
        ],
      },
    ],
    skillCategories: [
      {
        id: 'cat-cad',
        name: 'CAD Software',
        skills: [
          { id: 'sk-sw', name: 'SolidWorks' },
          { id: 'sk-inv', name: 'Autodesk Inventor' },
          { id: 'sk-acad', name: 'AutoCAD 2D' },
          { id: 'sk-catia', name: 'CATIA V5' },
        ],
      },
      {
        id: 'cat-mech',
        name: 'Mechanical Design',
        skills: [
          { id: 'sk-3d', name: '3D Part Modelling' },
          { id: 'sk-2d', name: '2D Manufacturing Drawings' },
          { id: 'sk-asm', name: 'Assembly Design' },
          { id: 'sk-sm', name: 'Sheet Metal Design' },
          { id: 'sk-weld', name: 'Weldment' },
          { id: 'sk-surf', name: 'Surface Modelling' },
          { id: 'sk-mold', name: 'Mold Design' },
          { id: 'sk-gdt', name: 'GD&T' },
          { id: 'sk-dfm', name: 'DFM' },
          { id: 'sk-bom', name: 'BOM Preparation' },
          { id: 'sk-comp', name: 'Machine Component Design' },
          { id: 'sk-spm', name: 'SPM Machine Design' },
          { id: 'sk-conv', name: 'Conveyor Design' },
          { id: 'sk-hop', name: 'Hopper Design' },
        ],
      },
      {
        id: 'cat-other',
        name: 'Other Software',
        skills: [
          { id: 'sk-ansys', name: 'ANSYS Mechanical' },
          { id: 'sk-excel', name: 'Microsoft Excel' },
          { id: 'sk-word', name: 'Microsoft Word' },
          { id: 'sk-ppt', name: 'Microsoft PowerPoint' },
        ],
      },
    ],
    education: [
      {
        id: 'edu-be',
        degree: 'Bachelor of Engineering (B.E.) – Mechanical Engineering',
        institution: 'Sengunthar Engineering College',
        location: 'Tiruchengode, Tamil Nadu',
        duration: '2021–2025',
        scoreLabel: 'CGPA',
        scoreValue: '8.5/10',
      },
      {
        id: 'edu-12',
        degree: '12th Standard',
        institution: 'Raj Narayan College (Bihar Board)',
        location: 'Vaishali, Bihar',
        duration: '2019',
        scoreLabel: 'Percentage',
        scoreValue: '65%',
      },
      {
        id: 'edu-10',
        degree: '10th Standard',
        institution: 'Bihar Board',
        location: 'Bihar',
        duration: '2017',
        scoreLabel: 'Percentage',
        scoreValue: '72%',
      },
    ],
    projects: [
      {
        id: 'proj-brush',
        title: 'Brush Cutter Machine',
        subtitle: 'DC Motor, Battery, Cutting Blades, Sensors & Control Systems',
        bullets: [
          'Developed a brush cutter system using a DC motor, battery, and cutting blades.',
          'Designed the cutting mechanism with a focus on efficiency and safety.',
          'Implemented sensors and control systems.',
        ],
      },
      {
        id: 'proj-cleaner',
        title: 'Robotic Floor Cleaner',
        subtitle: 'Navigation Sensors, Brushes, Motor Drivers & Control Panel',
        bullets: [
          'Developed a robotic floor cleaning system.',
          'Integrated navigation sensors, brushes, motor drivers, and control panel.',
          'Worked on automation and practical mechanical integration.',
        ],
      },
    ],
    certifications: [
      {
        id: 'cert-sw',
        name: 'SolidWorks Certification',
        issuer: 'RVM CAD, Faridabad, Haryana',
      },
      {
        id: 'cert-acad',
        name: 'AutoCAD Certification',
        issuer: 'RVM CAD, Faridabad, Haryana',
      },
      {
        id: 'cert-ansys',
        name: 'ANSYS Certification',
        issuer: 'Extol Tech Solution',
      },
      {
        id: 'cert-adca',
        name: 'Advanced Diploma in Computer Applications (ADCA)',
        issuer: 'I-Mas Computer Education, Saran, Bihar',
      },
    ],
    customSections: [],
    references: [],
    declarationText:
      'I hereby declare that the above-mentioned information is true and accurate to the best of my knowledge and belief.',
    formatting: createDefaultFormatting(),
  };
}

export function createNewDraftResume(index: number): ResumeDocument {
  const base = createDefaultVinayResume();
  return {
    ...base,
    id: `resume-draft-${Date.now()}-${index}`,
    label: `Custom Resume Draft ${index}`,
    updatedAt: new Date().toISOString(),
    template: 'ats',
  };
}
