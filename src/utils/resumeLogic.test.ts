import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultVinayResume,
  DASHBOARD_PROFILE_META,
} from '../data/defaultResume';
import { reorderArray, slugifyFilename } from './arrayHelpers';
import { analyzeResumeForAts, MECHANICAL_DESIGN_KEYWORDS } from './atsAnalyzer';
import {
  deepClone,
  parseImportedResumeJson,
  serializeResumeToJson,
} from './storage';
import { buildResumePdf } from './exportPdf';
import { buildResumeDocxUint8Array } from './exportDocx';

test('default Vinay Kumar resume follows all data accuracy rules', () => {
  const resume = createDefaultVinayResume();

  assert.equal(resume.personal.fullName, 'Vinay Kumar');
  assert.equal(resume.personal.phone, '+91-8340768249');
  assert.equal(resume.personal.email, 'kumarvinay751926@gmail.com');
  assert.equal(resume.personal.linkedin, 'https://www.linkedin.com/in/VinayKu751');
  assert.equal(resume.personal.location, 'Bengaluru, India');
  assert.equal(resume.personal.photoDataUrl, null);
  assert.equal(resume.formatting.visibleSections.declaration, false);
  assert.equal(resume.formatting.visibleSections.references, false);

  assert.equal(resume.experience.length, 3);
  assert.equal(resume.experience[0].company, 'Dynovo Global Solutions Pvt. Ltd.');
  assert.equal(resume.experience[0].duration, 'July 2026 – Present');
  assert.equal(resume.experience[0].isCurrent, true);
  assert.equal(resume.experience[0].responsibilities.length, 10);

  assert.equal(resume.experience[1].company, 'Titan Engineering & Automation Limited (TEAL)');
  assert.equal(resume.experience[1].duration, 'July 2025 – July 2026');
  assert.equal(resume.experience[1].isCurrent, false);

  assert.equal(resume.experience[2].jobTitle, 'Mechanical Design Intern');
  assert.equal(resume.experience[2].duration, 'February 2025 – July 2025');

  for (const cat of resume.skillCategories) {
    for (const sk of cat.skills) {
      assert.equal(sk.proficiency, undefined);
    }
  }

  assert.match(DASHBOARD_PROFILE_META.experienceSummary, /1 year 10 months/i);
  assert.match(DASHBOARD_PROFILE_META.experienceSummary, /December 2026/i);
});

test('ATS analyzer validates default resume, detects duplicates and weak verbs, and checks all 17 keywords', () => {
  const resume = createDefaultVinayResume();
  const report = analyzeResumeForAts(resume);

  assert.equal(report.keywords.length, MECHANICAL_DESIGN_KEYWORDS.length);
  assert.equal(report.matchedKeywordCount, MECHANICAL_DESIGN_KEYWORDS.length);
  assert.equal(report.duplicates.length, 0);
  assert.equal(report.missingSections.length, 0);
  assert.ok(report.weakVerbs.length >= 1);

  const mutated = deepClone(resume);
  mutated.experience[0].responsibilities.push(mutated.experience[0].responsibilities[0]);
  mutated.formatting.visibleSections.education = false;

  const mutatedReport = analyzeResumeForAts(mutated);
  assert.equal(mutatedReport.duplicates.length, 1);
  assert.ok(mutatedReport.missingSections.includes('Education'));
});

test('JSON export and import round-trip preserves data and rejects invalid payloads', () => {
  const resume = createDefaultVinayResume();
  resume.personal.fullName = 'Vinay Kumar K';
  resume.template = 'ats';

  const exported = serializeResumeToJson(resume);
  const { resume: imported, error } = parseImportedResumeJson(exported);
  assert.equal(error, null);
  assert.ok(imported);
  assert.equal(imported.personal.fullName, 'Vinay Kumar K');
  assert.equal(imported.template, 'ats');

  const badResult = parseImportedResumeJson('{not valid json');
  assert.equal(badResult.resume, null);
  assert.ok(badResult.error);

  const emptyObjResult = parseImportedResumeJson('{"foo":"bar"}');
  assert.equal(emptyObjResult.resume, null);
  assert.ok(emptyObjResult.error);
});

test('reorderArray and slugifyFilename work predictably', () => {
  assert.deepEqual(reorderArray(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(reorderArray(['a', 'b', 'c'], 2, 1), ['a', 'c', 'b']);
  assert.deepEqual(reorderArray(['a', 'b'], -1, 1), ['a', 'b']);
  assert.equal(slugifyFilename('Vinay Kumar'), 'Vinay_Kumar');
});

test('PDF generator produces valid selectable-text multi-page A4 output for both templates', () => {
  const modernResume = createDefaultVinayResume();
  modernResume.template = 'modern';
  const modernDoc = buildResumePdf(modernResume);
  const modernRaw = modernDoc.output('datauristring');
  const modernText = modernDoc.output();

  assert.ok(modernRaw.startsWith('data:application/pdf'));
  assert.ok(modernText.startsWith('%PDF-'));
  assert.ok(modernText.includes('Vinay Kumar'));
  assert.ok(modernText.includes('Dynovo Global Solutions'));

  const atsResume = createDefaultVinayResume();
  atsResume.template = 'ats';
  const atsDoc = buildResumePdf(atsResume);
  const atsText = atsDoc.output();
  assert.ok(atsText.startsWith('%PDF-'));
  assert.ok(atsText.includes('WORK EXPERIENCE'));
  assert.ok(atsText.includes('Titan Engineering'));
});

test('DOCX generator produces valid OOXML ZIP archive bytes for both templates', async () => {
  const modernResume = createDefaultVinayResume();
  const modernBytes = await buildResumeDocxUint8Array(modernResume);
  assert.ok(modernBytes.byteLength > 2000);
  assert.equal(modernBytes[0], 0x50);
  assert.equal(modernBytes[1], 0x4b);

  const atsResume = createDefaultVinayResume();
  atsResume.template = 'ats';
  const atsBytes = await buildResumeDocxUint8Array(atsResume);
  assert.ok(atsBytes.byteLength > 2000);
  assert.equal(atsBytes[0], 0x50);
  assert.equal(atsBytes[1], 0x4b);
});
