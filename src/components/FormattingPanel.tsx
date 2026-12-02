import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import {
  FONT_FAMILIES,
  SECTION_LABELS,
  THEME_COLORS,
} from '../data/defaultResume';
import type { FormattingSettings, SectionKey, TemplateId } from '../types/resume';
import { reorderArray } from '../utils/arrayHelpers';

interface FormattingPanelProps {
  template: TemplateId;
  formatting: FormattingSettings;
  hasPhoto: boolean;
  onChangeTemplate: (template: TemplateId) => void;
  onUpdateFormatting: (next: FormattingSettings) => void;
}

export function FormattingPanel({
  template,
  formatting,
  hasPhoto,
  onChangeTemplate,
  onUpdateFormatting,
}: FormattingPanelProps) {
  const updateField = <K extends keyof FormattingSettings>(
    key: K,
    value: FormattingSettings[K]
  ) => {
    onUpdateFormatting({ ...formatting, [key]: value });
  };

  const toggleSection = (key: SectionKey) => {
    onUpdateFormatting({
      ...formatting,
      visibleSections: {
        ...formatting.visibleSections,
        [key]: !formatting.visibleSections[key],
      },
    });
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= formatting.sectionOrder.length) return;
    onUpdateFormatting({
      ...formatting,
      sectionOrder: reorderArray(formatting.sectionOrder, index, target),
    });
  };

  return (
    <div className="space-y-7">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="font-display text-lg font-semibold text-[#102A43]">
          Formatting & Layout Controls
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          A4 Portrait (210 × 297 mm) · Adjust typography, spacing, theme accents, and section order.
        </p>
      </div>

      {/* Template Choice */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-[#102A43]">Resume Template</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTemplate('modern')}
            className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
              template === 'modern'
                ? 'border-[#2563EB] bg-blue-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="text-sm font-semibold text-[#102A43]">Modern Professional</div>
            <p className="text-xs text-[#64748B] mt-1">
              Two-column navy sidebar with skills, contact details, and optional portrait photo.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onChangeTemplate('ats')}
            className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
              template === 'ats'
                ? 'border-[#2563EB] bg-blue-50/50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="text-sm font-semibold text-[#102A43]">ATS-Friendly Professional</div>
            <p className="text-xs text-[#64748B] mt-1">
              Single-column white layout with standard headings and zero decorative graphics.
            </p>
          </button>
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <h3 className="text-sm font-semibold text-[#102A43]">Typography & Page Geometry</h3>

        <div>
          <label htmlFor="fmt-font-family" className="block text-xs font-medium text-[#1E293B] mb-1.5">
            Font Family
          </label>
          <select
            id="fmt-font-family"
            value={formatting.fontFamily}
            onChange={(e) =>
              updateField('fontFamily', e.target.value as FormattingSettings['fontFamily'])
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#2563EB] focus:outline-none"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label} — {f.category}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="fmt-font-size" className="font-medium text-[#1E293B]">
                Body Font Size
              </label>
              <span className="font-mono-tech text-[#64748B]">{formatting.fontSizePt} pt</span>
            </div>
            <input
              id="fmt-font-size"
              type="range"
              min={9}
              max={11.5}
              step={0.5}
              value={formatting.fontSizePt}
              onChange={(e) => updateField('fontSizePt', parseFloat(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="fmt-line-height" className="font-medium text-[#1E293B]">
                Line Spacing
              </label>
              <span className="font-mono-tech text-[#64748B]">{formatting.lineHeight.toFixed(2)}</span>
            </div>
            <input
              id="fmt-line-height"
              type="range"
              min={1.25}
              max={1.65}
              step={0.05}
              value={formatting.lineHeight}
              onChange={(e) => updateField('lineHeight', parseFloat(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="fmt-section-gap" className="font-medium text-[#1E293B]">
                Section Spacing
              </label>
              <span className="font-mono-tech text-[#64748B]">{formatting.sectionSpacingPx} px</span>
            </div>
            <input
              id="fmt-section-gap"
              type="range"
              min={10}
              max={24}
              step={2}
              value={formatting.sectionSpacingPx}
              onChange={(e) => updateField('sectionSpacingPx', parseInt(e.target.value, 10))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="fmt-margins" className="font-medium text-[#1E293B]">
                Page Margins (A4)
              </label>
              <span className="font-mono-tech text-[#64748B]">{formatting.pageMarginMm} mm</span>
            </div>
            <input
              id="fmt-margins"
              type="range"
              min={10}
              max={20}
              step={1}
              value={formatting.pageMarginMm}
              onChange={(e) => updateField('pageMarginMm', parseInt(e.target.value, 10))}
              className="w-full accent-[#2563EB]"
            />
          </div>
        </div>
      </section>

      {/* Theme Accent Color */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#102A43]">Theme Color (Modern Template)</h3>
          <span className="text-xs font-mono-tech text-[#64748B]">{formatting.accentColor}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {THEME_COLORS.map((color) => {
            const active = formatting.accentColor.toLowerCase() === color.hex.toLowerCase();
            return (
              <button
                key={color.hex}
                type="button"
                onClick={() => updateField('accentColor', color.hex)}
                aria-pressed={active}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#2563EB] bg-blue-50/50 text-[#102A43]'
                    : 'border-slate-200 bg-white text-[#1E293B] hover:border-slate-300'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-sm shrink-0 border border-black/15"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                <span className="truncate">{color.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile Photo Visibility */}
      <section className="pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#102A43]">Profile Photo Visibility</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {hasPhoto
                ? 'Show or hide your uploaded photograph in the Modern Professional template.'
                : 'No photograph uploaded yet. Upload one under Personal Info if desired.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={formatting.showPhoto}
            aria-label="Toggle profile photograph visibility"
            onClick={() => updateField('showPhoto', !formatting.showPhoto)}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
              formatting.showPhoto ? 'bg-[#2563EB]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                formatting.showPhoto ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Section Order & Visibility */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <div>
          <h3 className="text-sm font-semibold text-[#102A43]">Section Order & Visibility</h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Toggle sections on or off and reorder how they appear in your live preview and exports.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white overflow-hidden">
          {formatting.sectionOrder.map((key, idx) => {
            const visible = formatting.visibleSections[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleSection(key)}
                    aria-label={`${visible ? 'Hide' : 'Show'} ${SECTION_LABELS[key]} section`}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      visible
                        ? 'text-[#102A43] bg-slate-100 hover:bg-slate-200'
                        : 'text-slate-400 bg-slate-50 hover:text-slate-600'
                    }`}
                  >
                    {visible ? (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <span className={visible ? 'font-medium text-[#1E293B]' : 'text-slate-400 line-through'}>
                    {SECTION_LABELS[key]}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${SECTION_LABELS[key]} up`}
                    className="p-1.5 rounded-md text-[#64748B] hover:bg-slate-100 hover:text-[#102A43] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === formatting.sectionOrder.length - 1}
                    aria-label={`Move ${SECTION_LABELS[key]} down`}
                    className="p-1.5 rounded-md text-[#64748B] hover:bg-slate-100 hover:text-[#102A43] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
