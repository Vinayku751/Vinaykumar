import {
  User,
  AlignLeft,
  Briefcase,
  Wrench,
  GraduationCap,
  FolderKanban,
  Award,
  Layers,
  Sliders,
  ShieldCheck,
  Undo2,
  RotateCcw,
  Download,
  Upload,
} from 'lucide-react';
import type { EditorTabKey } from '../types/resume';

interface EditorSidebarProps {
  activeTab: EditorTabKey;
  onSelectTab: (tab: EditorTabKey) => void;
  canUndo: boolean;
  onUndo: () => void;
  onResetDefault: () => void;
  onExportJson: () => void;
  onTriggerImportJson: () => void;
  counts: {
    experience: number;
    skills: number;
    education: number;
    projects: number;
    certifications: number;
    custom: number;
  };
}

export function EditorSidebar({
  activeTab,
  onSelectTab,
  canUndo,
  onUndo,
  onResetDefault,
  onExportJson,
  onTriggerImportJson,
  counts,
}: EditorSidebarProps) {
  const sectionNav: {
    id: EditorTabKey;
    label: string;
    icon: typeof User;
    count?: number;
  }[] = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'summary', label: 'Professional Summary', icon: AlignLeft },
    { id: 'experience', label: 'Work Experience', icon: Briefcase, count: counts.experience },
    { id: 'skills', label: 'Technical Skills', icon: Wrench, count: counts.skills },
    { id: 'education', label: 'Education', icon: GraduationCap, count: counts.education },
    { id: 'projects', label: 'Academic Projects', icon: FolderKanban, count: counts.projects },
    { id: 'certifications', label: 'Certifications', icon: Award, count: counts.certifications },
    { id: 'custom', label: 'Custom & Optional', icon: Layers, count: counts.custom },
  ];

  const toolNav: { id: EditorTabKey; label: string; icon: typeof Sliders }[] = [
    { id: 'formatting', label: 'Formatting & Layout', icon: Sliders },
    { id: 'ats', label: 'ATS Checklist', icon: ShieldCheck },
  ];

  return (
    <aside className="bg-white border-r border-slate-200 flex flex-col h-full">
      <div className="p-4 border-b border-slate-200">
        <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Resume Sections
        </h2>
      </div>

      <nav aria-label="Resume editor sections" className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {sectionNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-[#102A43] text-white'
                  : 'text-[#1E293B] hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-300' : 'text-[#64748B]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`text-xs font-mono-tech shrink-0 ${
                    isActive ? 'text-blue-200' : 'text-[#64748B]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 pb-1 px-3">
          <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Design & Review
          </p>
        </div>

        {toolNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#1E293B] hover:bg-slate-100'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#64748B]'}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Data & History Utilities */}
      <div className="p-3 border-t border-slate-200 space-y-2 bg-[#F8FAFC]">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#1E293B] hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#1E293B] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#64748B] hover:text-[#102A43] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onTriggerImportJson}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#64748B] hover:text-[#102A43] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Import JSON
          </button>
        </div>
      </div>
    </aside>
  );
}
