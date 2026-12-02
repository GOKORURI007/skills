import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseMarkdownOutline } from './markdown-outline.mjs';

test('strips BOM and parses quoted/escaped YAML frontmatter', () => {
  const md = [
    '\uFEFF---',
    'contract: planners-doc/2',
    'doc: "storyline"',
    'project: "Brand \\"Alpha\\" \\\\ Case: 1"',
    'extra: \'Single \'\'Quoted\'\'\'',
    '---',
    '',
    '# 一、判断',
    '',
    '## 第一页',
    '',
    '主张：测试通过。',
    '',
    '- 支撑一',
    '',
    '> 来源一',
  ].join('\n');

  const parsed = parseMarkdownOutline(md, { checkImages: false });
  assert.equal(parsed.front.contract, 'planners-doc/2');
  assert.equal(parsed.front.doc, 'storyline');
  assert.equal(parsed.front.project, 'Brand "Alpha" \\ Case: 1');
  assert.equal(parsed.front.extra, "Single 'Quoted'");
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.warnings.some((w) => w.code === 'front_matter_unknown'), true);
  assert.equal(parsed.chapters.length, 1);
  assert.equal(parsed.pages.length, 1);
  assert.equal(parsed.pages[0].sources.length, 1);
});

test('ignores headings, lists, and quotes inside fenced code blocks and detects unclosed fences', () => {
  const closed = [
    '---',
    'contract: planners-doc/2',
    'doc: storyline',
    'project: 围栏测试',
    '---',
    '',
    '# 一、章节',
    '',
    '## 代码样例页',
    '',
    '主张：代码围栏里的井号与引用不触发结构切分。',
    '',
    '- 支撑一',
    '',
    '```markdown',
    '# 假章节',
    '## 假页面',
    '- 假支撑',
    '> 假出处',
    '```',
    '',
    '> 真出处',
  ].join('\n');

  const ok = parseMarkdownOutline(closed, { checkImages: false });
  assert.equal(ok.errors.length, 0);
  assert.equal(ok.chapters.length, 1);
  assert.equal(ok.pages.length, 1);
  assert.equal(ok.pages[0].sources.length, 1);
  assert.match(ok.pages[0].sources[0].raw, /^> 真出处/);
  assert.equal(ok.pages[0].blocks.some((b) => b.type === 'code' && b.closed === true), true);

  const unclosed = [
    '---',
    'contract: planners-doc/2',
    'doc: storyline',
    'project: 未闭合围栏',
    '---',
    '',
    '# 一、章节',
    '',
    '## 页',
    '',
    '~~~js',
    'const x = 1;',
  ].join('\n');

  const bad = parseMarkdownOutline(unclosed, { checkImages: false });
  assert.equal(bad.errors.some((e) => e.code === 'code_unclosed'), true);
});

test('splits # chapter, ## page, ### subheadings, list items, and trailing > sources only', () => {
  const md = [
    '---',
    'contract: planners-doc/2',
    'doc: storyline',
    'project: 结构测试',
    '---',
    '',
    '# 一、章',
    '',
    '## 页标题',
    '',
    '主张：主线判断。',
    '',
    '- 支撑 1',
    '- 支撑 2',
    '',
    '> 页中引用不算出处',
    '',
    '### 依据与边界',
    '- 边界条',
    '',
    '> 末尾出处 A',
    '',
    '> 末尾出处 B',
  ].join('\n');

  const parsed = parseMarkdownOutline(md, { checkImages: false });
  assert.equal(parsed.errors.length, 0);
  const page = parsed.pages[0];
  assert.equal(page.blocks.filter((b) => b.type === 'heading' && b.level === 3).length, 1);
  assert.equal(page.sources.length, 2);
  assert.equal(page.sources[0].raw, '> 末尾出处 A');
  assert.equal(page.sources[1].raw, '> 末尾出处 B');
  const midQuote = page.blocks.find((b) => b.type === 'quote' && b.raw.includes('页中引用'));
  assert.equal(midQuote.inSources, undefined);
});

test('detects empty pages, block-outside-page, page_without_chapter, and duplicate headings', () => {
  const md = [
    '---',
    'contract: planners-doc/2',
    'doc: storyline',
    'project: 异常结构',
    '---',
    '',
    '## 无章之页',
    '',
    '# 一、章',
    '',
    '直接写在章下的游离段落',
    '',
    '## 空页',
    '',
    '## 重复页',
    '',
    '### 小节',
    '- 列表',
    '',
    '### 小节',
    '- 列表 2',
    '',
    '## 重复页',
    '',
    '段落',
  ].join('\n');

  const parsed = parseMarkdownOutline(md, { checkImages: false });
  const errorCodes = parsed.errors.map((e) => e.code);
  const warningCodes = parsed.warnings.map((w) => w.code);
  assert.equal(errorCodes.includes('page_without_chapter'), true);
  assert.equal(errorCodes.includes('block_outside_page'), true);
  assert.equal(errorCodes.includes('page_empty'), true);
  assert.equal(warningCodes.includes('heading_duplicate'), true);
});

test('checks relative image paths when docDir and checkImages are enabled', () => {
  const dir = mkdtempSync(join(tmpdir(), 'outline-img-'));
  try {
    mkdirSync(join(dir, 'assets'), { recursive: true });
    writeFileSync(join(dir, 'assets', 'ok.png'), 'png');
    const md = [
      '---',
      'contract: planners-doc/2',
      'doc: storyline',
      'project: 图检测试',
      '---',
      '',
      '# 一、章',
      '',
      '## 页',
      '',
      '![存在](assets/ok.png)',
      '![缺失](assets/missing.png)',
      '![绝对](/tmp/abs.png)',
    ].join('\n');

    const parsed = parseMarkdownOutline(md, { docDir: dir, checkImages: true });
    assert.equal(parsed.errors.some((e) => e.code === 'image_missing'), true);
    assert.equal(parsed.errors.some((e) => e.code === 'image_not_relative'), true);
    assert.equal(parsed.errors.filter((e) => e.line && e.message.includes('ok.png')).length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
