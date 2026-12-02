#!/usr/bin/env node
/**
 * Proposal 的 Storyline 单进程校验器：使用内置无锚点解析器一次性校验结构与提案规则。
 *
 * 用法：node validate-storyline-doc.mjs <storyline.md> [--text] [--help]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseMarkdownOutline, TYPE_NAMES, VERSION } from './lib/markdown-outline.mjs';

const CLAIM_RE = /^主张[：:]/;

const HELP_TEXT = `用法：
  node validate-storyline-doc.mjs <storyline.md> [--text]
  node validate-storyline-doc.mjs --help

参数：
  <storyline.md>   待校验的 Storyline 工作稿（planners-doc/2，doc: storyline）
  --text           以可读文本逐条打印告警与错误（默认输出 JSON 回执）
  -h, --help       显示本帮助信息并退出

校验规则（进程内单次解析，零子进程）：
  1. 文档头与结构：contract=planners-doc/2、doc=storyline、project 非空、
     # 章节 / ## 页层级、代码围栏闭合、相对图片存在性、无空页与页外游离块。
  2. 每页正文（首个 ### 标题块之前）：
     · 一句「主张：」段落（page_claim_missing / page_claim_empty /
       page_claim_multiple / page_claim_after_support）
     · 至少一条列表项支撑（page_support_missing；1 条给 page_support_single 告警，
       >4 条给 page_supports_many 告警）
     · 同一页同时缺少主张与支撑时，两项错误一并上报。

退出码：
  0  合规（允许存在非阻断警告）
  1  不合规（至少存在 1 项错误）
  2  用法或文件错误
`;

const usage = () => {
  console.error('用法：node validate-storyline-doc.mjs <storyline.md> [--text] [--help]');
  process.exit(2);
};

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(HELP_TEXT);
  process.exit(0);
}
if (args.some((arg) => arg.startsWith('--') && arg !== '--text')) usage();
const positional = args.filter((arg) => !arg.startsWith('--'));
if (positional.length !== 1) usage();

const docPath = resolve(positional[0]);
if (!existsSync(docPath) || !statSync(docPath).isFile()) {
  console.error(`找不到文档：${docPath}`);
  process.exit(2);
}

const parsed = parseMarkdownOutline(readFileSync(docPath, 'utf8'), {
  docDir: dirname(docPath),
  checkImages: true,
  expectedDoc: 'storyline',
});

const errors = [...parsed.errors];
const warnings = [...parsed.warnings];
let claims = 0;
let supports = 0;

const isStoryline = !parsed.front.doc || parsed.front.doc === 'storyline';
const blockLabel = (block) => `第 ${block?.index ?? '?'} 块（${TYPE_NAMES?.[block?.type] ?? block?.type ?? '块'}）`;
const pageLabel = (page) => `章节「${page.chapter?.title ?? '未分章'}」第 ${page.index} 页「${page.title}」`;
const fail = (code, message, block, label) => errors.push({
  code,
  message,
  line: block?.startLine ?? null,
  page: label,
  block: blockLabel(block),
});

for (const page of (isStoryline ? parsed.pages : [])) {
  const label = pageLabel(page);
  const firstSection = page.blocks.findIndex((block) => block.type === 'heading');
  const body = firstSection === -1 ? page.blocks : page.blocks.slice(0, firstSection);
  const pageClaims = body.filter((block) => block.type === 'paragraph' && CLAIM_RE.test(block.raw.trimStart()));
  const pageSupports = body.filter((block) => block.type === 'list');
  const claim = pageClaims[0] ?? null;
  claims += pageClaims.length;
  supports += pageSupports.length;

  if (!claim) {
    errors.push({
      code: 'page_claim_missing',
      message: '每页要有一句主张：用一段以「主张：」开头的正文写，放在支撑之前、页内标题块之前',
      line: page.line,
      page: label,
      block: null,
    });
  } else {
    const text = claim.raw.trimStart().replace(CLAIM_RE, '').trim();
    if (!text) fail('page_claim_empty', '「主张：」后面没有内容', claim, label);
    if (pageClaims.length > 1) {
      fail('page_claim_multiple', `一页只能有一句主张，这一页出现了 ${pageClaims.length} 处「主张：」`, pageClaims[1], label);
    }
    if (pageSupports.some((block) => block.startLine < claim.startLine)) {
      fail('page_claim_after_support', '主张要写在支撑之前', claim, label);
    }
  }

  if (pageSupports.length === 0) {
    errors.push({
      code: 'page_support_missing',
      message: '每页至少一条支撑：用列表项说明主张为什么成立',
      line: page.line,
      page: label,
      block: claim ? blockLabel(claim) : null,
    });
  } else if (pageSupports.length === 1) {
    warnings.push({
      code: 'page_support_single',
      message: '只有一条支撑，通常写两三条更有说服力',
      line: pageSupports[0].startLine,
      page: label,
      block: blockLabel(pageSupports[0]),
    });
  } else if (pageSupports.length > 4) {
    warnings.push({
      code: 'page_supports_many',
      message: `一页有 ${pageSupports.length} 条支撑，考虑拆页或删减`,
      line: claim ? claim.startLine : pageSupports[0].startLine,
      page: label,
      block: claim ? blockLabel(claim) : blockLabel(pageSupports[0]),
    });
  }
}

errors.sort((a, b) => (a.line ?? 0) - (b.line ?? 0) || a.code.localeCompare(b.code));
warnings.sort((a, b) => (a.line ?? 0) - (b.line ?? 0) || a.code.localeCompare(b.code));

const checked = {
  path: docPath,
  profile: 'deck',
  contract: parsed.front.contract ?? null,
  doc: parsed.front.doc ?? null,
  project: parsed.front.project ?? null,
  chapters: parsed.chapters.length,
  pages: parsed.pages.length,
  blocks: parsed.blocks.length,
  sources: parsed.pages.reduce((total, page) => total + page.sources.length, 0),
  claims,
  supports,
};
const valid = errors.length === 0;

if (args.includes('--text')) {
  for (const warning of warnings) {
    const where = [warning.line ? `行 ${warning.line}` : null, warning.page, warning.block].filter(Boolean).join(' · ');
    console.log(`WARN  [${warning.code}] ${where ? `${where}：` : ''}${warning.message}`);
  }
  for (const error of errors) {
    const where = [error.line ? `行 ${error.line}` : null, error.page, error.block].filter(Boolean).join(' · ');
    console.log(`ERROR [${error.code}] ${where ? `${where}：` : ''}${error.message}`);
  }
  console.log(valid
    ? `\n合规：${checked.chapters} 章 ${checked.pages} 页、${claims} 句主张、${supports} 条支撑；${warnings.length} 个警告`
    : `\n不合规：${errors.length} 个错误、${warnings.length} 个警告`);
} else {
  console.log(JSON.stringify({ contract: VERSION, valid, errors, warnings, checked }, null, 2));
}
process.exit(valid ? 0 : 1);
