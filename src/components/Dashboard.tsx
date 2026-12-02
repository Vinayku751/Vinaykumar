import {
  Copy,
  Download,
  Edit3,
  FilePlus2,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { DASHBOARD_PROFILE_META } from '../data/defaultResume';
import type { ResumeDocument, TemplateId } from '../types/resume';
import { ResumePreview } from './ResumePreview';

interface DashboardProps {
  resumes: ResumeDocument[];
  activeResume: ResumeDocument;
  onSelectResume: (id: string) => void;
  onCreateNewResume: () => void;
  onDuplicateResume: (id: string) => void;
  onDeleteResume: (id: string) => void;
  onOpenEditor: () => void;
  onOpenAtsChecker: () => void;
  onChangeTemplate: (template: TemplateId) => void;
  onDownloadPdf: () => void;
  onDownloadDocx: () => void;
  onPrint: () => void;
  onExportJson: () => void;
  onTriggerImportJson: () => void;
  onRequestReset: () => void;
}

export function Dashboard({
  resumes,
  activeResume,
  onSelectResume,
  onCreateNewResume,
  onDuplicateResume,
  onDeleteResume,
  onOpenEditor,
  onOpenAtsChecker,
  onChangeTemplate,
  onDownloadPdf,
  onDownloadDocx,
  onPrint,
  onExportJson,
  onTriggerImportJson,
  onRequestReset,
}: DashboardProps) {
  const totalSkills = activeResume.skillCategories.reduce(
    (sum, cat) => sum + cat.skills.filter((s) => s.name.trim()).length,
    0
  );

  return (
    <div className="no-print max-w-[1520px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Executive Welcome Header + Primary Actions */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#2563EB]">
              VK Resume Builder · Mechanical Design Portfolio Workspace
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#102A43] text-balance">
              Welcome, Vinay Kumar
            </h1>
            <p className="text-sm text-[#64748B] max-w-2xl">
              Manage your Mechanical Design Engineer resumes, switch between Modern and ATS-Friendly
              layouts, and export clean A4 selectable-text PDF or editable Word files.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              Edit Existing Resume
            </button>
            <button
              type="button"
              onClick={onCreateNewResume}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102A43] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" aria-hidden="true" />
              Create New Resume
            </button>
          </div>
        </div>

        {/* Professional Summary Metadata Strip (Experience kept cleanly separate from employment dates) */}
        <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="text-xs text-[#64748B]">Candidate Name</div>
            <div className="mt-1 text-sm font-semibold text-[#102A43]">
              {DASHBOARD_PROFILE_META.name}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Position</div>
            <div className="mt-1 text-sm font-semibold text-[#102A43]">
              {DASHBOARD_PROFILE_META.position}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Location</div>
            <div className="mt-1 text-sm font-semibold text-[#102A43]">
              {DASHBOARD_PROFILE_META.location}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Total Experience Summary</div>
            <div className="mt-1 text-sm font-medium text-[#1E293B] leading-snug">
              {DASHBOARD_PROFILE_META.experienceSummary}
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace: Left Controls & Templates | Right Live A4 Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-[440px_1fr] gap-6 items-start">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Quick Export & Utility Actions */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#102A43]">
                Export & Data Actions
              </h2>
              <span className="text-xs font-mono-tech text-[#64748B]">
                {activeResume.experience.length} roles · {totalSkills} skills
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onDownloadPdf}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={onDownloadDocx}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102A43] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                Download DOCX
              </button>
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#1E293B] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Print Resume
              </button>
              <button
                type="button"
                onClick={onOpenAtsChecker}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#1E293B] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                ATS Checklist
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExportJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#64748B] hover:text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={onTriggerImportJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#64748B] hover:text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  Import JSON
                </button>
              </div>
              <button
                type="button"
                onClick={onRequestReset}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset Resume
              </button>
            </div>
          </section>

          {/* Resume Template Selection */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#102A43]">
                Resume Template Selection
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Both templates render identical resume content with instant live preview switching.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
              {/* Template 1: Modern Professional */}
              <button
                type="button"
                onClick={() => onChangeTemplate('modern')}
                aria-pressed={activeResume.template === 'modern'}
                className={`p-4 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                  activeResume.template === 'modern'
                    ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]/25'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {/* Miniature architectural layout schematic */}
                <div
                  aria-hidden="true"
                  className="w-12 h-16 rounded border border-slate-300 bg-white overflow-hidden grid grid-cols-[16px_1fr] shrink-0"
                >
                  <div className="bg-[#102A43] p-1 space-y-1">
                    <div className="w-2.5 h-2.5 rounded-sm bg-white/80 mx-auto" />
                    <div className="h-0.5 bg-blue-300/70 w-full" />
                    <div className="h-0.5 bg-white/40 w-3/4" />
                    <div className="h-0.5 bg-white/40 w-full" />
                  </div>
                  <div className="p-1.5 space-y-1">
                    <div className="h-1.5 bg-[#102A43] w-3/4 rounded-xs" />
                    <div className="h-0.5 bg-[#2563EB] w-1/2" />
                    <div className="h-0.5 bg-slate-200 w-full mt-1" />
                    <div className="h-0.5 bg-slate-200 w-5/6" />
                    <div className="h-0.5 bg-slate-200 w-full" />
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#102A43]">
                      Modern Professional
                    </span>
                    {activeResume.template === 'modern' && (
                      <span className="text-xs font-medium text-[#2563EB]">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    Two-column navy blue & white engineering layout with skills sidebar, contact
                    block, and optional photo.
                  </p>
                </div>
              </button>

              {/* Template 2: ATS-Friendly Professional */}
              <button
                type="button"
                onClick={() => onChangeTemplate('ats')}
                aria-pressed={activeResume.template === 'ats'}
                className={`p-4 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                  activeResume.template === 'ats'
                    ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]/25'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="w-12 h-16 rounded border border-slate-300 bg-white overflow-hidden p-1.5 space-y-1 shrink-0"
                >
                  <div className="h-1.5 bg-slate-900 w-2/3 rounded-xs" />
                  <div className="h-0.5 bg-slate-400 w-full" />
                  <div className="h-px bg-slate-800 w-full my-1" />
                  <div className="h-0.5 bg-slate-300 w-full" />
                  <div className="h-0.5 bg-slate-300 w-5/6" />
                  <div className="h-px bg-slate-700 w-full mt-1.5" />
                  <div className="h-0.5 bg-slate-300 w-full" />
                  <div className="h-0.5 bg-slate-300 w-4/5" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#102A43]">
                      ATS-Friendly Professional
                    </span>
                    {activeResume.template === 'ats' && (
                      <span className="text-xs font-medium text-[#2563EB]">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    Single-column white page, black & dark grey typography, standard headings, and
                    zero decorative clutter.
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Saved Resume Versions */}
          <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#102A43]">
                Saved Resumes ({resumes.length})
              </h2>
              <span className="text-xs text-[#64748B]">Auto-saved locally</span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {resumes.map((doc) => {
                const isSelected = doc.id === activeResume.id;
                return (
                  <div
                    key={doc.id}
                    className={`p-3 flex items-center justify-between gap-2 ${
                      isSelected ? 'bg-[#F4F7FB]' : 'bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectResume(doc.id)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-[#102A43] truncate">
                        {doc.label}
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5">
                        {doc.template === 'ats' ? 'ATS-Friendly' : 'Modern Professional'} ·{' '}
                        {doc.personal.fullName}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onDuplicateResume(doc.id)}
                        aria-label={`Duplicate ${doc.label}`}
                        className="p-1.5 rounded-md text-[#64748B] hover:text-[#102A43] hover:bg-slate-200/60 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {resumes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteResume(doc.id)}
                          aria-label={`Delete ${doc.label}`}
                          className="p-1.5 rounded-md text-[#64748B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Live A4 Resume Preview */}
        <section
          aria-label="Live A4 Resume Preview"
          className="rounded-xl bg-white border border-slate-200 overflow-hidden h-[780px] flex flex-col"
        >
          <ResumePreview
            resume={activeResume}
            onChangeTemplate={onChangeTemplate}
            onDownloadPdf={onDownloadPdf}
            onDownloadDocx={onDownloadDocx}
            onPrint={onPrint}
          />
        </section>
      </div>
    </div>
  );
}
