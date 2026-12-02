import { Download } from 'lucide-react';
import type { AppViewMode } from '../types/resume';

interface TopNavProps {
  activeView: AppViewMode;
  onChangeView: (view: AppViewMode) => void;
  onDownloadPdf: () => void;
}

export function TopNav({ activeView, onChangeView, onDownloadPdf }: TopNavProps) {
  const navItems: { id: AppViewMode; label: string }[] = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'editor', label: 'Live Editor' },
    { id: 'ats', label: 'ATS Checklist' },
  ];

  return (
    <header className="no-print sticky top-0 z-30 bg-[#102A43] text-white border-b border-white/10">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('dashboard')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white hover:text-blue-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
        >
          VK Resume Builder
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                  isActive
                    ? 'text-white after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-[15px] after:h-[2px] after:bg-[#3B82F6]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Download PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}
