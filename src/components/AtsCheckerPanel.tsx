import { AlertCircle, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import type { EditorTabKey, ResumeDocument, TemplateId } from '../types/resume';
import { analyzeResumeForAts } from '../utils/atsAnalyzer';

interface AtsCheckerPanelProps {
  resume: ResumeDocument;
  onSwitchTemplate: (template: TemplateId) => void;
  onJumpToTab?: (tab: EditorTabKey) => void;
}

export function AtsCheckerPanel({
  resume,
  onSwitchTemplate,
  onJumpToTab,
}: AtsCheckerPanelProps) {
  const report = useMemo(() => analyzeResumeForAts(resume), [resume]);

  const passCount = report.checklist.filter((c) => c.severity === 'pass').length;
  const warningCount = report.checklist.filter((c) => c.severity === 'warning').length;
  const actionCount = report.checklist.filter((c) => c.severity === 'action').length;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#102A43]">
            ATS Optimization Checklist
          </h2>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
            Automated structural and keyword review for Mechanical Design roles. Suggestions improve
            clarity and parsing without inventing experience or guaranteeing an external ATS outcome.
          </p>
        </div>

        {resume.template !== 'ats' && (
          <button
            type="button"
            onClick={() => onSwitchTemplate('ats')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Switch to ATS Template
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Summary Metrics Strip (clean hairline grid, tabular figures) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-3.5">
          <div className="text-xs text-[#64748B]">Checks Passed</div>
          <div className="mt-1 text-xl font-display font-bold text-[#16A34A] tabular-nums">
            {passCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="text-xs text-[#64748B]">Advisories</div>
          <div className="mt-1 text-xl font-display font-bold text-[#D97706] tabular-nums">
            {warningCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="text-xs text-[#64748B]">Items to Fix</div>
          <div className="mt-1 text-xl font-display font-bold text-[#DC2626] tabular-nums">
            {actionCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="text-xs text-[#64748B]">Keywords Matched</div>
          <div className="mt-1 text-xl font-display font-bold text-[#102A43] tabular-nums">
            {report.matchedKeywordCount} / {report.keywords.length}
          </div>
        </div>
      </div>

      {/* Actionable Checklist */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-[#102A43]">Structure & Content Checklist</h3>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white overflow-hidden">
          {report.checklist.map((item) => {
            const Icon =
              item.severity === 'pass'
                ? CheckCircle2
                : item.severity === 'action'
                ? AlertCircle
                : Info;
            const statusText =
              item.severity === 'pass'
                ? 'Passed'
                : item.severity === 'action'
                ? 'Action Needed'
                : 'Advisory';
            const statusColor =
              item.severity === 'pass'
                ? 'text-[#16A34A]'
                : item.severity === 'action'
                ? 'text-[#DC2626]'
                : 'text-[#D97706]';

            return (
              <div key={item.id} className="p-4 flex items-start gap-3">
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${statusColor}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1E293B]">{item.title}</span>
                    <span className={`text-xs font-medium ${statusColor}`}>
                      {item.category} · {statusText}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Duplicate Sentences Alert */}
      {report.duplicates.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[#DC2626]">Repeated Sentences Detected</h3>
          <div className="border border-red-200 bg-red-50/40 rounded-lg divide-y divide-red-100">
            {report.duplicates.map((dup, idx) => (
              <div key={`dup-${idx}`} className="p-3.5 text-xs text-[#1E293B] flex items-start justify-between gap-3">
                <span>"{dup.text}"</span>
                <span className="font-mono-tech text-[#DC2626] shrink-0">
                  {dup.occurrences}× repeated
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Weak Action Verbs Review */}
      {report.weakVerbs.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#102A43]">
              Action Verb Refinement Suggestions ({report.weakVerbs.length})
            </h3>
            {onJumpToTab && (
              <button
                type="button"
                onClick={() => onJumpToTab('experience')}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                Edit Experience
              </button>
            )}
          </div>
          <div className="border border-slate-200 rounded-lg bg-white divide-y divide-slate-200">
            {report.weakVerbs.map((item, idx) => (
              <div key={`wv-${idx}`} className="p-3.5 space-y-1">
                <div className="text-xs text-[#64748B]">
                  {item.section} · Opens with "{item.phrase}"
                </div>
                <p className="text-xs font-medium text-[#1E293B]">"{item.text}"</p>
                <p className="text-xs text-[#2563EB]">{item.suggestion}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mechanical Design Keyword Coverage Table */}
      <section className="space-y-2.5">
        <div>
          <h3 className="text-sm font-semibold text-[#102A43]">
            Mechanical Design & SPM Keyword Coverage
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Include only keywords that reflect your genuine engineering experience and tools.
          </p>
        </div>

        <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 divide-slate-100">
            {report.keywords.map((kw) => (
              <div
                key={kw.keyword}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100 text-xs"
              >
                <span className="font-medium text-[#1E293B] truncate">{kw.keyword}</span>
                <span
                  className={`inline-flex items-center gap-1 font-medium shrink-0 ${
                    kw.present ? 'text-[#16A34A]' : 'text-[#64748B]'
                  }`}
                >
                  {kw.present ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Present
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Not found
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
