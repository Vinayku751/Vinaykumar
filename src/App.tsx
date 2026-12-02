import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Save,
  Undo2,
} from 'lucide-react';
import { AtsCheckerPanel } from './components/AtsCheckerPanel';
import { ConfirmModal } from './components/ConfirmModal';
import { Dashboard } from './components/Dashboard';
import { EditorSidebar } from './components/EditorSidebar';
import { FormattingPanel } from './components/FormattingPanel';
import { PhotoCropModal } from './components/PhotoCropModal';
import { ResumePreview, ResumeSheet } from './components/ResumePreview';
import { SectionForms } from './components/SectionForms';
import { TopNav } from './components/TopNav';
import {
  createDefaultVinayResume,
  createNewDraftResume,
} from './data/defaultResume';
import type {
  AppState,
  AppViewMode,
  EditorTabKey,
  ResumeDocument,
  TemplateId,
} from './types/resume';
import { generateId, slugifyFilename } from './utils/arrayHelpers';
import { downloadResumeDocx } from './utils/exportDocx';
import { downloadResumePdf } from './utils/exportPdf';
import {
  createInitialAppState,
  deepClone,
  loadAppState,
  parseImportedResumeJson,
  saveAppState,
  serializeResumeToJson,
} from './utils/storage';

type MobilePane = 'sections' | 'editor' | 'preview';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [undoStack, setUndoStack] = useState<ResumeDocument[]>([]);
  const [activeView, setActiveView] = useState<AppViewMode>('dashboard');
  const [editorTab, setEditorTab] = useState<EditorTabKey>('personal');
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor');
  const [cropSourceImage, setCropSourceImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'error' } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    destructive: boolean;
    onConfirm: () => void;
  } | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'info' | 'error' = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  // Automatic LocalStorage persistence on every state update
  useEffect(() => {
    const result = saveAppState(appState);
    if (!result.ok && result.error) {
      showToast(`Storage warning: ${result.error}`, 'error');
    }
  }, [appState, showToast]);

  const activeResume = useMemo(() => {
    return (
      appState.resumes.find((r) => r.id === appState.activeResumeId) ??
      appState.resumes[0]
    );
  }, [appState]);

  const updateActiveResume = useCallback(
    (updater: (prev: ResumeDocument) => ResumeDocument, recordUndo = true) => {
      setAppState((prev) => {
        const current =
          prev.resumes.find((r) => r.id === prev.activeResumeId) ?? prev.resumes[0];
        if (!current) return prev;
        if (recordUndo) {
          setUndoStack((hist) => [...hist.slice(-29), deepClone(current)]);
        }
        const updated: ResumeDocument = {
          ...updater(deepClone(current)),
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          resumes: prev.resumes.map((r) => (r.id === current.id ? updated : r)),
        };
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setUndoStack((hist) => {
      if (hist.length === 0) return hist;
      const previous = hist[hist.length - 1];
      setAppState((prev) => ({
        ...prev,
        resumes: prev.resumes.map((r) => (r.id === previous.id ? previous : r)),
      }));
      showToast('Reverted last change.');
      return hist.slice(0, -1);
    });
  }, [showToast]);

  // Keyboard Ctrl/Cmd+Z support inside editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoStack.length, handleUndo]);

  const handleChangeTemplate = useCallback(
    (template: TemplateId) => {
      updateActiveResume((prev) => ({ ...prev, template }));
      showToast(
        template === 'ats'
          ? 'Switched to ATS-Friendly Professional template.'
          : 'Switched to Modern Professional template.'
      );
    },
    [updateActiveResume, showToast]
  );

  const handleDownloadPdf = useCallback(() => {
    try {
      const fileName = downloadResumePdf(activeResume);
      showToast(`Downloaded ${fileName}`);
    } catch (err) {
      showToast(
        err instanceof Error ? `PDF export failed: ${err.message}` : 'PDF export failed.',
        'error'
      );
    }
  }, [activeResume, showToast]);

  const handleDownloadDocx = useCallback(async () => {
    try {
      const fileName = await downloadResumeDocx(activeResume);
      showToast(`Downloaded ${fileName}`);
    } catch (err) {
      showToast(
        err instanceof Error ? `DOCX export failed: ${err.message}` : 'DOCX export failed.',
        'error'
      );
    }
  }, [activeResume, showToast]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportJson = useCallback(() => {
    const json = serializeResumeToJson(activeResume);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugifyFilename(activeResume.personal.fullName)}_Resume_Data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exported resume data as JSON.');
  }, [activeResume, showToast]);

  const handleImportJsonFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const { resume: imported, error } = parseImportedResumeJson(reader.result);
        if (error || !imported) {
          showToast(error || 'Unable to import JSON file.', 'error');
          return;
        }
        const importedWithId: ResumeDocument = {
          ...imported,
          id: generateId('imported'),
          updatedAt: new Date().toISOString(),
        };
        setAppState((prev) => ({
          ...prev,
          activeResumeId: importedWithId.id,
          resumes: [importedWithId, ...prev.resumes],
        }));
        setUndoStack([]);
        showToast(`Imported "${importedWithId.label}" successfully.`);
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [showToast]
  );

  const handleCreateNewResume = useCallback(() => {
    const draft = createNewDraftResume(appState.resumes.length + 1);
    setAppState((prev) => ({
      ...prev,
      activeResumeId: draft.id,
      resumes: [draft, ...prev.resumes],
    }));
    setUndoStack([]);
    setActiveView('editor');
    setEditorTab('personal');
    showToast(`Created "${draft.label}".`);
  }, [appState.resumes.length, showToast]);

  const handleDuplicateResume = useCallback(
    (id: string) => {
      const source = appState.resumes.find((r) => r.id === id);
      if (!source) return;
      const copy: ResumeDocument = {
        ...deepClone(source),
        id: generateId('copy'),
        label: `${source.label} (Copy)`,
        updatedAt: new Date().toISOString(),
      };
      setAppState((prev) => ({
        ...prev,
        activeResumeId: copy.id,
        resumes: [copy, ...prev.resumes],
      }));
      showToast(`Duplicated "${source.label}".`);
    },
    [appState.resumes, showToast]
  );

  const handleRequestDeleteResume = useCallback(
    (id: string) => {
      const target = appState.resumes.find((r) => r.id === id);
      if (!target || appState.resumes.length <= 1) return;
      setConfirmState({
        open: true,
        title: 'Delete Saved Resume?',
        message: `Are you sure you want to permanently remove "${target.label}" from local browser storage?`,
        confirmLabel: 'Delete Resume',
        destructive: true,
        onConfirm: () => {
          setAppState((prev) => {
            const remaining = prev.resumes.filter((r) => r.id !== id);
            return {
              ...prev,
              activeResumeId:
                prev.activeResumeId === id ? remaining[0].id : prev.activeResumeId,
              resumes: remaining,
            };
          });
          setConfirmState(null);
          showToast(`Deleted "${target.label}".`);
        },
      });
    },
    [appState.resumes, showToast]
  );

  const handleRequestResetCurrent = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Reset Resume to Default?',
      message:
        'This restores Vinay Kumar’s verified Mechanical Design Engineer profile, experience, skills, education, projects, and default A4 formatting.',
      confirmLabel: 'Reset to Default',
      destructive: true,
      onConfirm: () => {
        const fresh = createDefaultVinayResume();
        updateActiveResume(
          () => ({
            ...fresh,
            id: activeResume.id,
            updatedAt: new Date().toISOString(),
          }),
          true
        );
        setConfirmState(null);
        showToast('Restored resume to default Vinay Kumar profile.');
      },
    });
  }, [activeResume.id, updateActiveResume, showToast]);

  const handleRequestResetAll = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Reset All Saved Resume Data?',
      message:
        'This clears all custom resume drafts in browser LocalStorage and restores the original default Vinay Kumar resume.',
      confirmLabel: 'Reset All Data',
      destructive: true,
      onConfirm: () => {
        const initial = createInitialAppState();
        setAppState(initial);
        setUndoStack([]);
        setConfirmState(null);
        showToast('All browser storage data reset to default.');
      },
    });
  }, [showToast]);

  const handleSaveManualFeedback = useCallback(() => {
    const res = saveAppState(appState);
    if (res.ok) {
      showToast('All changes saved to browser storage.');
    } else {
      showToast(res.error || 'Could not save changes.', 'error');
    }
  }, [appState, showToast]);

  const sectionCounts = useMemo(
    () => ({
      experience: activeResume.experience.length,
      skills: activeResume.skillCategories.reduce((s, c) => s + c.skills.length, 0),
      education: activeResume.education.length,
      projects: activeResume.projects.length,
      certifications: activeResume.certifications.length,
      custom: activeResume.customSections.length,
    }),
    [activeResume]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#1E293B]">
      {/* Hidden JSON File Import Input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJsonFile}
        className="hidden"
        aria-label="Import resume JSON file"
      />

      {/* Top Navigation Bar */}
      <TopNav
        activeView={activeView}
        onChangeView={(view) => setActiveView(view)}
        onDownloadPdf={handleDownloadPdf}
      />

      {/* Active Application Screen */}
      {activeView === 'dashboard' && (
        <main className="flex-1">
          <Dashboard
            resumes={appState.resumes}
            activeResume={activeResume}
            onSelectResume={(id) => {
              setAppState((prev) => ({ ...prev, activeResumeId: id }));
              setUndoStack([]);
            }}
            onCreateNewResume={handleCreateNewResume}
            onDuplicateResume={handleDuplicateResume}
            onDeleteResume={handleRequestDeleteResume}
            onOpenEditor={() => setActiveView('editor')}
            onOpenAtsChecker={() => setActiveView('ats')}
            onChangeTemplate={handleChangeTemplate}
            onDownloadPdf={handleDownloadPdf}
            onDownloadDocx={handleDownloadDocx}
            onPrint={handlePrint}
            onExportJson={handleExportJson}
            onTriggerImportJson={() => importInputRef.current?.click()}
            onRequestReset={handleRequestResetAll}
          />
        </main>
      )}

      {activeView === 'editor' && (
        <main className="no-print flex-1 flex flex-col min-h-0">
          {/* Mobile Tab Switcher (compact, keeps total sticky header well within mobile height budget) */}
          <div className="lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Mobile editor workspace view"
              className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 w-full"
            >
              {(['sections', 'editor', 'preview'] as const).map((pane) => (
                <button
                  key={pane}
                  type="button"
                  role="tab"
                  aria-selected={mobilePane === pane}
                  onClick={() => setMobilePane(pane)}
                  className={`py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                    mobilePane === pane
                      ? 'bg-[#102A43] text-white'
                      : 'text-[#64748B] hover:text-[#102A43]'
                  }`}
                >
                  {pane === 'sections' ? 'Sections' : pane === 'editor' ? 'Edit Form' : 'Live Preview'}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Panel Desktop Workspace: Left Nav | Center Form Editor | Right Live Preview */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)_minmax(440px,46%)] h-[calc(100vh-56px)] overflow-hidden">
            {/* LEFT PANEL: Section Navigation */}
            <div
              className={`${
                mobilePane === 'sections' ? 'block' : 'hidden'
              } lg:block h-full overflow-hidden`}
            >
              <EditorSidebar
                activeTab={editorTab}
                onSelectTab={(tab) => {
                  setEditorTab(tab);
                  setMobilePane('editor');
                }}
                canUndo={undoStack.length > 0}
                onUndo={handleUndo}
                onResetDefault={handleRequestResetCurrent}
                onExportJson={handleExportJson}
                onTriggerImportJson={() => importInputRef.current?.click()}
                counts={sectionCounts}
              />
            </div>

            {/* CENTER PANEL: Editable Forms & Action Bar */}
            <section
              aria-label="Resume content editor"
              className={`${
                mobilePane === 'editor' ? 'flex' : 'hidden'
              } lg:flex flex-col h-full overflow-hidden bg-[#F4F7FB] border-r border-slate-200`}
            >
              {/* Editor Sub-toolbar */}
              <div className="px-5 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#102A43] truncate">
                    {activeResume.label}
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Changes sync instantly to preview & browser storage
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-[#1E293B] cursor-pointer whitespace-nowrap"
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveManualFeedback}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1E3A5F] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestResetCurrent}
                    aria-label="Reset current resume to default"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:text-red-600 text-xs font-medium text-[#64748B] cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Active Form Content */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {editorTab === 'formatting' ? (
                  <FormattingPanel
                    template={activeResume.template}
                    formatting={activeResume.formatting}
                    hasPhoto={Boolean(activeResume.personal.photoDataUrl)}
                    onChangeTemplate={handleChangeTemplate}
                    onUpdateFormatting={(nextFmt) =>
                      updateActiveResume((prev) => ({ ...prev, formatting: nextFmt }))
                    }
                  />
                ) : editorTab === 'ats' ? (
                  <AtsCheckerPanel
                    resume={activeResume}
                    onSwitchTemplate={handleChangeTemplate}
                    onJumpToTab={(tab) => setEditorTab(tab)}
                  />
                ) : (
                  <SectionForms
                    activeTab={editorTab}
                    resume={activeResume}
                    onChangeResume={(updater) => updateActiveResume(updater)}
                    onOpenCropModal={(rawUrl) => setCropSourceImage(rawUrl)}
                  />
                )}
              </div>
            </section>

            {/* RIGHT PANEL: Real-Time A4 Resume Preview */}
            <section
              aria-label="Real-time A4 resume preview"
              className={`${
                mobilePane === 'preview' ? 'flex' : 'hidden'
              } lg:flex flex-col h-full overflow-hidden bg-white`}
            >
              <ResumePreview
                resume={activeResume}
                onChangeTemplate={handleChangeTemplate}
                onDownloadPdf={handleDownloadPdf}
                onDownloadDocx={handleDownloadDocx}
                onPrint={handlePrint}
              />
            </section>
          </div>
        </main>
      )}

      {activeView === 'ats' && (
        <main className="no-print flex-1 max-w-[1520px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 xl:grid-cols-[1fr_540px] gap-6 items-start">
          <div className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6">
            <AtsCheckerPanel
              resume={activeResume}
              onSwitchTemplate={handleChangeTemplate}
              onJumpToTab={(tab) => {
                setEditorTab(tab);
                setActiveView('editor');
              }}
            />

            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveView('editor')}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-[#102A43] cursor-pointer"
              >
                Back to Live Editor
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadDocx}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102A43] text-xs font-medium cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  Download DOCX
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#102A43] text-xs font-medium cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Print
                </button>
              </div>
            </div>
          </div>

          <section
            aria-label="Resume preview alongside ATS checklist"
            className="rounded-xl bg-white border border-slate-200 overflow-hidden h-[760px] flex flex-col"
          >
            <ResumePreview
              resume={activeResume}
              onChangeTemplate={handleChangeTemplate}
              onDownloadPdf={handleDownloadPdf}
              onDownloadDocx={handleDownloadDocx}
              onPrint={handlePrint}
              compactToolbar
            />
          </section>
        </main>
      )}

      {/* Print-Only Dedicated A4 Resume Output (Hidden on screen, visible ONLY during window.print) */}
      <div id="printable-resume-root" className="hidden print-only-root">
        <ResumeSheet resume={activeResume} />
      </div>

      {/* Photo Crop Modal */}
      <PhotoCropModal
        sourceImageUrl={cropSourceImage}
        onApply={(croppedDataUrl) => {
          updateActiveResume((prev) => ({
            ...prev,
            personal: { ...prev.personal, photoDataUrl: croppedDataUrl },
            formatting: { ...prev.formatting, showPhoto: true },
          }));
          setCropSourceImage(null);
          showToast('Profile photograph saved.');
        }}
        onClose={() => setCropSourceImage(null)}
      />

      {/* Confirmation Dialog Modal */}
      <ConfirmModal
        isOpen={Boolean(confirmState?.open)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel ?? 'Confirm'}
        destructive={confirmState?.destructive}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />

      {/* Lightweight Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-xs sm:text-sm font-medium border ${
            toast.tone === 'error'
              ? 'bg-red-700 text-white border-red-800'
              : 'bg-[#102A43] text-white border-white/10'
          }`}
        >
          <Check className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
