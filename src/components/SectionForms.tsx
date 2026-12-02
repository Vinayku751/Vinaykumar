import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Crop,
  Plus,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import type {
  CertificationItem,
  CustomSection,
  EditorTabKey,
  EducationItem,
  ProjectItem,
  ReferenceItem,
  ResumeDocument,
  SkillCategory,
  WorkExperience,
} from '../types/resume';
import { generateId, reorderArray } from '../utils/arrayHelpers';

interface SectionFormsProps {
  activeTab: EditorTabKey;
  resume: ResumeDocument;
  onChangeResume: (updater: (prev: ResumeDocument) => ResumeDocument) => void;
  onOpenCropModal: (rawImageDataUrl: string) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none transition-colors';

const LABEL_CLASS = 'block text-xs font-semibold text-[#102A43] mb-1.5';

export function SectionForms({
  activeTab,
  resume,
  onChangeResume,
  onOpenCropModal,
}: SectionFormsProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [newSkillDrafts, setNewSkillDrafts] = useState<Record<string, string>>({});
  const [newCategoryName, setNewCategoryName] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setPhotoError('Image file must be smaller than 6 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onOpenCropModal(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (activeTab === 'personal') {
    const p = resume.personal;
    const updatePersonal = (patch: Partial<typeof p>) => {
      onChangeResume((prev) => ({
        ...prev,
        personal: { ...prev.personal, ...patch },
      }));
    };

    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-[#102A43]">
            Personal Information
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            Core contact header details displayed across both Modern and ATS-Friendly templates.
          </p>
        </div>

        {/* Profile Photograph Management */}
        <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-20 h-20 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
              {p.photoDataUrl ? (
                <img
                  src={p.photoDataUrl}
                  alt="Uploaded profile portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserIcon className="w-8 h-8 text-slate-400" aria-hidden="true" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-[#102A43]">Profile Photograph (Optional)</h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                No photograph is added by default. Upload a professional portrait to display in the
                Modern Professional template.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileChange}
                  className="hidden"
                  aria-label="Upload profile photograph file"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  {p.photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                </button>

                {p.photoDataUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenCropModal(p.photoDataUrl!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#1E293B] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Crop className="w-3.5 h-3.5" aria-hidden="true" />
                      Crop Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePersonal({ photoDataUrl: null })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </>
                )}
              </div>

              {photoError && (
                <p role="alert" className="mt-2 text-xs text-red-600 font-medium">
                  {photoError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Resume Document Label */}
        <div>
          <label htmlFor="resume-doc-label" className={LABEL_CLASS}>
            Resume Version Name (Internal Dashboard Label)
          </label>
          <input
            id="resume-doc-label"
            type="text"
            value={resume.label}
            onChange={(e) =>
              onChangeResume((prev) => ({ ...prev, label: e.target.value }))
            }
            placeholder="e.g., Vinay Kumar — SPM Mechanical Designer"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="personal-full-name" className={LABEL_CLASS}>
              Full Name
            </label>
            <input
              id="personal-full-name"
              type="text"
              value={p.fullName}
              onChange={(e) => updatePersonal({ fullName: e.target.value })}
              placeholder="Vinay Kumar"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="personal-title" className={LABEL_CLASS}>
              Professional Title
            </label>
            <input
              id="personal-title"
              type="text"
              value={p.title}
              onChange={(e) => updatePersonal({ title: e.target.value })}
              placeholder="Mechanical Designer / Junior Design Engineer"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="personal-phone" className={LABEL_CLASS}>
              Phone Number
            </label>
            <input
              id="personal-phone"
              type="tel"
              value={p.phone}
              onChange={(e) => updatePersonal({ phone: e.target.value })}
              placeholder="+91-8340768249"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="personal-email" className={LABEL_CLASS}>
              Email Address
            </label>
            <input
              id="personal-email"
              type="email"
              value={p.email}
              onChange={(e) => updatePersonal({ email: e.target.value })}
              placeholder="kumarvinay751926@gmail.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="personal-location" className={LABEL_CLASS}>
              Location
            </label>
            <input
              id="personal-location"
              type="text"
              value={p.location}
              onChange={(e) => updatePersonal({ location: e.target.value })}
              placeholder="Bengaluru, India"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="personal-linkedin" className={LABEL_CLASS}>
              LinkedIn URL
            </label>
            <input
              id="personal-linkedin"
              type="url"
              value={p.linkedin}
              onChange={(e) => updatePersonal({ linkedin: e.target.value })}
              placeholder="https://www.linkedin.com/in/VinayKu751"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'summary') {
    const wordCount = resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0;
    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#102A43]">
              Professional Summary
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Summarize your SPM design, CAD software expertise, and manufacturing documentation background.
            </p>
          </div>
          <span className="text-xs font-mono-tech text-[#64748B] shrink-0 pt-1">
            {wordCount} words
          </span>
        </div>

        <div>
          <label htmlFor="professional-summary-textarea" className={LABEL_CLASS}>
            Summary Statement
          </label>
          <textarea
            id="professional-summary-textarea"
            rows={9}
            value={resume.summary}
            onChange={(e) =>
              onChangeResume((prev) => ({ ...prev, summary: e.target.value }))
            }
            placeholder="Write a concise summary of your mechanical design experience..."
            className={`${INPUT_CLASS} leading-relaxed resize-y`}
          />
          <p className="mt-2 text-xs text-[#64748B]">
            Recommended range: 50–100 words covering CAD platforms, Special Purpose Machine design,
            and current engineering focus.
          </p>
        </div>
      </div>
    );
  }

  if (activeTab === 'experience') {
    const addExperience = () => {
      const entry: WorkExperience = {
        id: generateId('exp'),
        jobTitle: '',
        company: '',
        duration: '',
        industry: '',
        isCurrent: false,
        responsibilities: [''],
      };
      onChangeResume((prev) => ({
        ...prev,
        experience: [entry, ...prev.experience],
      }));
    };

    const updateExp = (id: string, patch: Partial<WorkExperience>) => {
      onChangeResume((prev) => ({
        ...prev,
        experience: prev.experience.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    };

    const deleteExp = (id: string) => {
      onChangeResume((prev) => ({
        ...prev,
        experience: prev.experience.filter((item) => item.id !== id),
      }));
    };

    const moveExp = (idx: number, dir: -1 | 1) => {
      onChangeResume((prev) => ({
        ...prev,
        experience: reorderArray(prev.experience, idx, idx + dir),
      }));
    };

    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#102A43]">Work Experience</h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              Listed in reverse chronological order. Keep internship separate from full-time roles.
            </p>
          </div>
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Experience
          </button>
        </div>

        {resume.experience.length === 0 ? (
          <div className="p-8 text-center rounded-lg border border-dashed border-slate-300 bg-white">
            <p className="text-sm text-[#64748B]">No work experience entries added yet.</p>
            <button
              type="button"
              onClick={addExperience}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add First Role
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {resume.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-lg border border-slate-200 bg-white p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="text-xs font-semibold text-[#102A43]">
                    Role {idx + 1}
                    {exp.isCurrent ? ' · Current Employer' : ''}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveExp(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move experience ${exp.jobTitle || idx + 1} up`}
                      className="p-1.5 rounded-md text-[#64748B] hover:bg-slate-100 hover:text-[#102A43] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveExp(idx, 1)}
                      disabled={idx === resume.experience.length - 1}
                      aria-label={`Move experience ${exp.jobTitle || idx + 1} down`}
                      className="p-1.5 rounded-md text-[#64748B] hover:bg-slate-100 hover:text-[#102A43] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExp(exp.id)}
                      aria-label={`Delete experience ${exp.jobTitle || idx + 1}`}
                      className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor={`exp-title-${exp.id}`} className={LABEL_CLASS}>
                      Job Title
                    </label>
                    <input
                      id={`exp-title-${exp.id}`}
                      type="text"
                      value={exp.jobTitle}
                      onChange={(e) => updateExp(exp.id, { jobTitle: e.target.value })}
                      placeholder="Junior Design Engineer"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-company-${exp.id}`} className={LABEL_CLASS}>
                      Company
                    </label>
                    <input
                      id={`exp-company-${exp.id}`}
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExp(exp.id, { company: e.target.value })}
                      placeholder="Dynovo Global Solutions Pvt. Ltd."
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-duration-${exp.id}`} className={LABEL_CLASS}>
                      Duration
                    </label>
                    <input
                      id={`exp-duration-${exp.id}`}
                      type="text"
                      value={exp.duration}
                      onChange={(e) => updateExp(exp.id, { duration: e.target.value })}
                      placeholder="July 2026 – Present"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor={`exp-industry-${exp.id}`} className={LABEL_CLASS}>
                      Industry / Domain (Optional)
                    </label>
                    <input
                      id={`exp-industry-${exp.id}`}
                      type="text"
                      value={exp.industry ?? ''}
                      onChange={(e) => updateExp(exp.id, { industry: e.target.value })}
                      placeholder="Special Purpose Machine Manufacturing"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1E293B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exp.isCurrent}
                    onChange={(e) => updateExp(exp.id, { isCurrent: e.target.checked })}
                    className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  Highlight as current employment
                </label>

                {/* Responsibilities */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#102A43]">
                      Responsibilities ({exp.responsibilities.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateExp(exp.id, {
                          responsibilities: [...exp.responsibilities, ''],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add Bullet
                    </button>
                  </div>

                  <div className="space-y-2">
                    {exp.responsibilities.map((bullet, bIdx) => (
                      <div key={`${exp.id}-b-${bIdx}`} className="flex items-start gap-2">
                        <span className="text-xs font-mono-tech text-[#64748B] pt-2.5 w-5 text-right shrink-0">
                          {bIdx + 1}.
                        </span>
                        <input
                          type="text"
                          aria-label={`Responsibility ${bIdx + 1} for ${exp.jobTitle || 'role'}`}
                          value={bullet}
                          onChange={(e) => {
                            const next = [...exp.responsibilities];
                            next[bIdx] = e.target.value;
                            updateExp(exp.id, { responsibilities: next });
                          }}
                          placeholder="Describe engineering design task or outcome..."
                          className={INPUT_CLASS}
                        />
                        <div className="flex items-center shrink-0 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateExp(exp.id, {
                                responsibilities: reorderArray(exp.responsibilities, bIdx, bIdx - 1),
                              })
                            }
                            disabled={bIdx === 0}
                            aria-label={`Move bullet ${bIdx + 1} up`}
                            className="p-1.5 text-slate-400 hover:text-[#102A43] disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateExp(exp.id, {
                                responsibilities: reorderArray(exp.responsibilities, bIdx, bIdx + 1),
                              })
                            }
                            disabled={bIdx === exp.responsibilities.length - 1}
                            aria-label={`Move bullet ${bIdx + 1} down`}
                            className="p-1.5 text-slate-400 hover:text-[#102A43] disabled:opacity-25 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = exp.responsibilities.filter((_, i) => i !== bIdx);
                              updateExp(exp.id, { responsibilities: next });
                            }}
                            aria-label={`Delete bullet ${bIdx + 1}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'skills') {
    const addCategory = () => {
      const trimmed = newCategoryName.trim();
      if (!trimmed) return;
      const cat: SkillCategory = {
        id: generateId('cat'),
        name: trimmed,
        skills: [],
      };
      onChangeResume((prev) => ({
        ...prev,
        skillCategories: [...prev.skillCategories, cat],
      }));
      setNewCategoryName('');
    };

    const addSkillToCategory = (catId: string) => {
      const draft = (newSkillDrafts[catId] ?? '').trim();
      if (!draft) return;
      onChangeResume((prev) => ({
        ...prev,
        skillCategories: prev.skillCategories.map((cat) =>
          cat.id === catId
            ? {
                ...cat,
                skills: [...cat.skills, { id: generateId('sk'), name: draft }],
              }
            : cat
        ),
      }));
      setNewSkillDrafts((prev) => ({ ...prev, [catId]: '' }));
    };

    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-[#102A43]">Technical Skills</h2>
          <p className="text-sm text-[#64748B] mt-1">
            Organize CAD tools, mechanical design competencies, and software into clean categories.
            Proficiency notes remain blank unless you add them manually.
          </p>
        </div>

        {/* Add New Category Bar */}
        <div className="flex items-center gap-2">
          <label htmlFor="new-skill-category" className="sr-only">
            New skill category name
          </label>
          <input
            id="new-skill-category"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCategory();
              }
            }}
            placeholder="Add new skill group (e.g., Manufacturing & Standards)..."
            className={INPUT_CLASS}
          />
          <button
            type="button"
            onClick={addCategory}
            disabled={!newCategoryName.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] disabled:opacity-45 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Group
          </button>
        </div>

        <div className="space-y-4">
          {resume.skillCategories.map((cat, catIdx) => (
            <div
              key={cat.id}
              className="rounded-lg border border-slate-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                <input
                  type="text"
                  aria-label={`Skill category ${catIdx + 1} name`}
                  value={cat.name}
                  onChange={(e) =>
                    onChangeResume((prev) => ({
                      ...prev,
                      skillCategories: prev.skillCategories.map((c) =>
                        c.id === cat.id ? { ...c, name: e.target.value } : c
                      ),
                    }))
                  }
                  className="font-display text-sm font-semibold text-[#102A43] bg-transparent border border-transparent hover:border-slate-200 focus:border-[#2563EB] focus:bg-white rounded px-2 py-1 focus:outline-none flex-1"
                />

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        skillCategories: reorderArray(prev.skillCategories, catIdx, catIdx - 1),
                      }))
                    }
                    disabled={catIdx === 0}
                    aria-label={`Move category ${cat.name} up`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        skillCategories: reorderArray(prev.skillCategories, catIdx, catIdx + 1),
                      }))
                    }
                    disabled={catIdx === resume.skillCategories.length - 1}
                    aria-label={`Move category ${cat.name} down`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        skillCategories: prev.skillCategories.filter((c) => c.id !== cat.id),
                      }))
                    }
                    aria-label={`Delete category ${cat.name}`}
                    className="p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {cat.skills.map((skill, sIdx) => (
                  <div key={skill.id} className="grid grid-cols-[1fr_110px_auto] gap-2 items-center">
                    <input
                      type="text"
                      aria-label={`Skill name ${skill.name || sIdx + 1}`}
                      value={skill.name}
                      onChange={(e) =>
                        onChangeResume((prev) => ({
                          ...prev,
                          skillCategories: prev.skillCategories.map((c) =>
                            c.id === cat.id
                              ? {
                                  ...c,
                                  skills: c.skills.map((s) =>
                                    s.id === skill.id ? { ...s, name: e.target.value } : s
                                  ),
                                }
                              : c
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <input
                      type="text"
                      aria-label={`Optional level for ${skill.name || sIdx + 1}`}
                      value={skill.proficiency ?? ''}
                      onChange={(e) =>
                        onChangeResume((prev) => ({
                          ...prev,
                          skillCategories: prev.skillCategories.map((c) =>
                            c.id === cat.id
                              ? {
                                  ...c,
                                  skills: c.skills.map((s) =>
                                    s.id === skill.id
                                      ? {
                                          ...s,
                                          proficiency: e.target.value || undefined,
                                        }
                                      : s
                                  ),
                                }
                              : c
                          ),
                        }))
                      }
                      placeholder="Level (opt.)"
                      className={`${INPUT_CLASS} text-xs`}
                    />
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeResume((prev) => ({
                            ...prev,
                            skillCategories: prev.skillCategories.map((c) =>
                              c.id === cat.id
                                ? { ...c, skills: reorderArray(c.skills, sIdx, sIdx - 1) }
                                : c
                            ),
                          }))
                        }
                        disabled={sIdx === 0}
                        aria-label={`Move skill ${skill.name} up`}
                        className="p-1.5 text-slate-400 hover:text-[#102A43] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeResume((prev) => ({
                            ...prev,
                            skillCategories: prev.skillCategories.map((c) =>
                              c.id === cat.id
                                ? { ...c, skills: reorderArray(c.skills, sIdx, sIdx + 1) }
                                : c
                            ),
                          }))
                        }
                        disabled={sIdx === cat.skills.length - 1}
                        aria-label={`Move skill ${skill.name} down`}
                        className="p-1.5 text-slate-400 hover:text-[#102A43] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeResume((prev) => ({
                            ...prev,
                            skillCategories: prev.skillCategories.map((c) =>
                              c.id === cat.id
                                ? { ...c, skills: c.skills.filter((s) => s.id !== skill.id) }
                                : c
                            ),
                          }))
                        }
                        aria-label={`Delete skill ${skill.name}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Add Skill Input */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  aria-label={`Add new skill to ${cat.name}`}
                  value={newSkillDrafts[cat.id] ?? ''}
                  onChange={(e) =>
                    setNewSkillDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillToCategory(cat.id);
                    }
                  }}
                  placeholder={`Add skill to ${cat.name}...`}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => addSkillToCategory(cat.id)}
                  disabled={!(newSkillDrafts[cat.id] ?? '').trim()}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'education') {
    const addEducation = () => {
      const entry: EducationItem = {
        id: generateId('edu'),
        degree: '',
        institution: '',
        location: '',
        duration: '',
        scoreLabel: 'CGPA',
        scoreValue: '',
      };
      onChangeResume((prev) => ({
        ...prev,
        education: [...prev.education, entry],
      }));
    };

    const updateEdu = (id: string, patch: Partial<EducationItem>) => {
      onChangeResume((prev) => ({
        ...prev,
        education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    };

    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#102A43]">Education</h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              Academic qualifications, institutions, graduation years, and grades.
            </p>
          </div>
          <button
            type="button"
            onClick={addEducation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Education
          </button>
        </div>

        <div className="space-y-4">
          {resume.education.map((edu, idx) => (
            <div key={edu.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-[#102A43]">
                  Qualification {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        education: reorderArray(prev.education, idx, idx - 1),
                      }))
                    }
                    disabled={idx === 0}
                    aria-label={`Move education ${edu.degree || idx + 1} up`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        education: reorderArray(prev.education, idx, idx + 1),
                      }))
                    }
                    disabled={idx === resume.education.length - 1}
                    aria-label={`Move education ${edu.degree || idx + 1} down`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        education: prev.education.filter((e) => e.id !== edu.id),
                      }))
                    }
                    aria-label={`Delete education ${edu.degree || idx + 1}`}
                    className="p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label htmlFor={`edu-degree-${edu.id}`} className={LABEL_CLASS}>
                    Degree / Qualification
                  </label>
                  <input
                    id={`edu-degree-${edu.id}`}
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEdu(edu.id, { degree: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`edu-inst-${edu.id}`} className={LABEL_CLASS}>
                    Institution / Board
                  </label>
                  <input
                    id={`edu-inst-${edu.id}`}
                    type="text"
                    value={edu.institution}
                    onChange={(e) => updateEdu(edu.id, { institution: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`edu-loc-${edu.id}`} className={LABEL_CLASS}>
                    Location
                  </label>
                  <input
                    id={`edu-loc-${edu.id}`}
                    type="text"
                    value={edu.location ?? ''}
                    onChange={(e) => updateEdu(edu.id, { location: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`edu-dur-${edu.id}`} className={LABEL_CLASS}>
                    Duration / Year
                  </label>
                  <input
                    id={`edu-dur-${edu.id}`}
                    type="text"
                    value={edu.duration}
                    onChange={(e) => updateEdu(edu.id, { duration: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`edu-slabel-${edu.id}`} className={LABEL_CLASS}>
                      Metric Label
                    </label>
                    <input
                      id={`edu-slabel-${edu.id}`}
                      type="text"
                      value={edu.scoreLabel}
                      onChange={(e) => updateEdu(edu.id, { scoreLabel: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor={`edu-sval-${edu.id}`} className={LABEL_CLASS}>
                      Score / Grade
                    </label>
                    <input
                      id={`edu-sval-${edu.id}`}
                      type="text"
                      value={edu.scoreValue}
                      onChange={(e) => updateEdu(edu.id, { scoreValue: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'projects') {
    const addProject = () => {
      const entry: ProjectItem = {
        id: generateId('proj'),
        title: '',
        subtitle: '',
        bullets: [''],
      };
      onChangeResume((prev) => ({
        ...prev,
        projects: [...prev.projects, entry],
      }));
    };

    const updateProj = (id: string, patch: Partial<ProjectItem>) => {
      onChangeResume((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    };

    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#102A43]">Academic Projects</h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              Practical mechanical builds, mechanisms, and automation prototypes.
            </p>
          </div>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Project
          </button>
        </div>

        <div className="space-y-4">
          {resume.projects.map((proj, idx) => (
            <div key={proj.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-[#102A43]">Project {idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        projects: reorderArray(prev.projects, idx, idx - 1),
                      }))
                    }
                    disabled={idx === 0}
                    aria-label={`Move project ${proj.title || idx + 1} up`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        projects: reorderArray(prev.projects, idx, idx + 1),
                      }))
                    }
                    disabled={idx === resume.projects.length - 1}
                    aria-label={`Move project ${proj.title || idx + 1} down`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        projects: prev.projects.filter((p) => p.id !== proj.id),
                      }))
                    }
                    aria-label={`Delete project ${proj.title || idx + 1}`}
                    className="p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label htmlFor={`proj-title-${proj.id}`} className={LABEL_CLASS}>
                    Project Title
                  </label>
                  <input
                    id={`proj-title-${proj.id}`}
                    type="text"
                    value={proj.title}
                    onChange={(e) => updateProj(proj.id, { title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`proj-sub-${proj.id}`} className={LABEL_CLASS}>
                    Components / Key Tech (Optional)
                  </label>
                  <input
                    id={`proj-sub-${proj.id}`}
                    type="text"
                    value={proj.subtitle ?? ''}
                    onChange={(e) => updateProj(proj.id, { subtitle: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#102A43]">Project Highlights</span>
                  <button
                    type="button"
                    onClick={() => updateProj(proj.id, { bullets: [...proj.bullets, ''] })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Point
                  </button>
                </div>

                {proj.bullets.map((b, bIdx) => (
                  <div key={`${proj.id}-pt-${bIdx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Project highlight ${bIdx + 1}`}
                      value={b}
                      onChange={(e) => {
                        const next = [...proj.bullets];
                        next[bIdx] = e.target.value;
                        updateProj(proj.id, { bullets: next });
                      }}
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateProj(proj.id, {
                          bullets: proj.bullets.filter((_, i) => i !== bIdx),
                        })
                      }
                      aria-label={`Delete project highlight ${bIdx + 1}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'certifications') {
    const addCertification = () => {
      const item: CertificationItem = {
        id: generateId('cert'),
        name: '',
        issuer: '',
        year: '',
      };
      onChangeResume((prev) => ({
        ...prev,
        certifications: [...prev.certifications, item],
      }));
    };

    const updateCert = (id: string, patch: Partial<CertificationItem>) => {
      onChangeResume((prev) => ({
        ...prev,
        certifications: prev.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    };

    return (
      <div className="space-y-5">
        <div className="pb-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#102A43]">Certifications</h2>
            <p className="text-sm text-[#64748B] mt-0.5">
              CAD, CAE, and technical computer certifications.
            </p>
          </div>
          <button
            type="button"
            onClick={addCertification}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Certification
          </button>
        </div>

        <div className="space-y-3">
          {resume.certifications.map((cert, idx) => (
            <div key={cert.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#102A43]">Certification {idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        certifications: reorderArray(prev.certifications, idx, idx - 1),
                      }))
                    }
                    disabled={idx === 0}
                    aria-label={`Move certification ${cert.name || idx + 1} up`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        certifications: reorderArray(prev.certifications, idx, idx + 1),
                      }))
                    }
                    disabled={idx === resume.certifications.length - 1}
                    aria-label={`Move certification ${cert.name || idx + 1} down`}
                    className="p-1.5 text-slate-500 hover:bg-slate-100 rounded disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        certifications: prev.certifications.filter((c) => c.id !== cert.id),
                      }))
                    }
                    aria-label={`Delete certification ${cert.name || idx + 1}`}
                    className="p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor={`cert-name-${cert.id}`} className={LABEL_CLASS}>
                    Certification Title
                  </label>
                  <input
                    id={`cert-name-${cert.id}`}
                    type="text"
                    value={cert.name}
                    onChange={(e) => updateCert(cert.id, { name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`cert-issuer-${cert.id}`} className={LABEL_CLASS}>
                    Issuing Institute (Optional)
                  </label>
                  <input
                    id={`cert-issuer-${cert.id}`}
                    type="text"
                    value={cert.issuer ?? ''}
                    onChange={(e) => updateCert(cert.id, { issuer: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor={`cert-year-${cert.id}`} className={LABEL_CLASS}>
                    Year (Optional)
                  </label>
                  <input
                    id={`cert-year-${cert.id}`}
                    type="text"
                    value={cert.year ?? ''}
                    onChange={(e) => updateCert(cert.id, { year: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Custom Sections + Optional Declaration & References
  const addCustomSection = () => {
    const sec: CustomSection = {
      id: generateId('custom'),
      title: 'Languages & Additional Details',
      items: ['English, Hindi'],
    };
    onChangeResume((prev) => ({
      ...prev,
      customSections: [...prev.customSections, sec],
      formatting: {
        ...prev.formatting,
        visibleSections: { ...prev.formatting.visibleSections, custom: true },
      },
    }));
  };

  const addReference = () => {
    const ref: ReferenceItem = {
      id: generateId('ref'),
      name: '',
      role: '',
      organization: '',
      contact: '',
    };
    onChangeResume((prev) => ({
      ...prev,
      references: [...prev.references, ref],
      formatting: {
        ...prev.formatting,
        visibleSections: { ...prev.formatting.visibleSections, references: true },
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#102A43]">
            Custom & Optional Sections
          </h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            Add custom sections (e.g., Languages, Achievements) or optionally enable Declaration and
            References.
          </p>
        </div>
        <button
          type="button"
          onClick={addCustomSection}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Section
        </button>
      </div>

      {/* Custom Sections CRUD */}
      <div className="space-y-4">
        {resume.customSections.length === 0 ? (
          <div className="p-5 rounded-lg border border-dashed border-slate-300 bg-white text-center text-xs text-[#64748B]">
            No custom sections added. Click "Add Section" above if you want to add Languages,
            Workshops, or Extracurricular Activities.
          </div>
        ) : (
          resume.customSections.map((sec, idx) => (
            <div key={sec.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Custom section ${idx + 1} title`}
                  value={sec.title}
                  onChange={(e) =>
                    onChangeResume((prev) => ({
                      ...prev,
                      customSections: prev.customSections.map((s) =>
                        s.id === sec.id ? { ...s, title: e.target.value } : s
                      ),
                    }))
                  }
                  className={INPUT_CLASS}
                  placeholder="Section Heading"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeResume((prev) => ({
                      ...prev,
                      customSections: prev.customSections.filter((s) => s.id !== sec.id),
                    }))
                  }
                  aria-label={`Delete custom section ${sec.title || idx + 1}`}
                  className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2">
                {sec.items.map((item, iIdx) => (
                  <div key={`${sec.id}-i-${iIdx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Item ${iIdx + 1} in ${sec.title}`}
                      value={item}
                      onChange={(e) =>
                        onChangeResume((prev) => ({
                          ...prev,
                          customSections: prev.customSections.map((s) =>
                            s.id === sec.id
                              ? {
                                  ...s,
                                  items: s.items.map((it, k) => (k === iIdx ? e.target.value : it)),
                                }
                              : s
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeResume((prev) => ({
                          ...prev,
                          customSections: prev.customSections.map((s) =>
                            s.id === sec.id
                              ? { ...s, items: s.items.filter((_, k) => k !== iIdx) }
                              : s
                          ),
                        }))
                      }
                      aria-label={`Delete item ${iIdx + 1}`}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onChangeResume((prev) => ({
                      ...prev,
                      customSections: prev.customSections.map((s) =>
                        s.id === sec.id ? { ...s, items: [...s.items, ''] } : s
                      ),
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Item
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Optional Declaration Toggle (Off by default per Rule 13) */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#102A43]">Declaration Section (Optional)</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Hidden by default. Enable only when applying to employers that require a signed
              declaration statement.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={resume.formatting.visibleSections.declaration}
            aria-label="Enable Declaration section"
            onClick={() =>
              onChangeResume((prev) => ({
                ...prev,
                formatting: {
                  ...prev.formatting,
                  visibleSections: {
                    ...prev.formatting.visibleSections,
                    declaration: !prev.formatting.visibleSections.declaration,
                  },
                },
              }))
            }
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
              resume.formatting.visibleSections.declaration ? 'bg-[#2563EB]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                resume.formatting.visibleSections.declaration ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {resume.formatting.visibleSections.declaration && (
          <div>
            <label htmlFor="declaration-textarea" className={LABEL_CLASS}>
              Declaration Statement
            </label>
            <textarea
              id="declaration-textarea"
              rows={3}
              value={resume.declarationText}
              onChange={(e) =>
                onChangeResume((prev) => ({ ...prev, declarationText: e.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        )}
      </div>

      {/* Optional References Section (Off by default per Rule 14) */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#102A43]">References (Optional)</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Excluded by default unless you explicitly provide reference contacts.
            </p>
          </div>
          <button
            type="button"
            onClick={addReference}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-[#102A43] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Reference
          </button>
        </div>

        {resume.references.length > 0 && (
          <div className="space-y-3 pt-2">
            {resume.references.map((ref, idx) => (
              <div key={ref.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-lg bg-[#F8FAFC] border border-slate-200">
                <input
                  type="text"
                  aria-label={`Reference ${idx + 1} name`}
                  value={ref.name}
                  onChange={(e) =>
                    onChangeResume((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, name: e.target.value } : r
                      ),
                    }))
                  }
                  placeholder="Reference Full Name"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  aria-label={`Reference ${idx + 1} role`}
                  value={ref.role}
                  onChange={(e) =>
                    onChangeResume((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, role: e.target.value } : r
                      ),
                    }))
                  }
                  placeholder="Designation / Role"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  aria-label={`Reference ${idx + 1} organization`}
                  value={ref.organization}
                  onChange={(e) =>
                    onChangeResume((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, organization: e.target.value } : r
                      ),
                    }))
                  }
                  placeholder="Company / Institution"
                  className={INPUT_CLASS}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Reference ${idx + 1} contact`}
                    value={ref.contact}
                    onChange={(e) =>
                      onChangeResume((prev) => ({
                        ...prev,
                        references: prev.references.map((r) =>
                          r.id === ref.id ? { ...r, contact: e.target.value } : r
                        ),
                      }))
                    }
                    placeholder="Email or Phone"
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeResume((prev) => ({
                        ...prev,
                        references: prev.references.filter((r) => r.id !== ref.id),
                      }))
                    }
                    aria-label={`Delete reference ${idx + 1}`}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
