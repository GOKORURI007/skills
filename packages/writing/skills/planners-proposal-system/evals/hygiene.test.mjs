import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, posix, relative, resolve, sep } from 'node:path';
import test from 'node:test';

const ROOT = resolve(import.meta.dirname, '..');
const toPosix = (p) => p.split(sep).join('/');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { fm: null, body: raw };
  const fm = Object.fromEntries(
    m[1].split(/\r?\n/).map((l) => l.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)).filter(Boolean)
      .map(([, k, v]) => [k, v.trim().replace(/^['"]|['"]$/g, '')]),
  );
  return { fm, body: m[2] };
}

function extractLocalLinks(md) {
  const out = [];
  let inFence = false;
  for (const [idx, line] of md.split(/\r?\n/).entries()) {
    if (/^\s*(?:```|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const noCode = line.replace(/`[^`]*`/g, '');
    for (const m of noCode.matchAll(/(?<!!)\[[^\]]+\]\(([^)]+)\)/g)) {
      const raw = m[1].trim();
      const target = raw.split(/\s+(?=["'])/, 1)[0].replace(/^<|>$/g, '').trim();
      if (!target || /^(https?:|mailto:|data:|#)/i.test(target)) continue;
      const clean = target.split('#', 1)[0].split('?', 1)[0].trim();
      if (clean) out.push({ line: idx + 1, raw, target: clean });
    }
  }
  return out;
}

function parseStoryline(rel) {
  assert.ok(existsSync(join(ROOT, rel)), `${rel} must exist`);
  const raw = read(rel);
  const { fm, body } = parseFrontmatter(raw);
  assert.ok(fm, `${rel} must start with YAML frontmatter`);
  assert.equal(fm.contract, 'planners-doc/2', `${rel} contract must be planners-doc/2`);
  assert.equal(fm.doc, 'storyline', `${rel} doc must be storyline`);
  assert.ok(fm.project?.length > 0, `${rel} must declare non-empty project`);
  assert.ok(!raw.includes('<!-- ' + 'b:'), `${rel} must contain zero private disk anchors`);
  assert.ok(!new RegExp('^\\s*主张[：:]', 'm').test(body), `${rel} must carry Page Claims directly in ## without legacy prefix`);

  const chapters = [];
  const pages = [];
  let chapter = null;
  let page = null;
  for (const line of body.split(/\r?\n/)) {
    if (/^# /.test(line)) { chapter = line.slice(2).trim(); chapters.push(chapter); page = null; continue; }
    if (/^## /.test(line)) { page = { chapter, title: line.slice(3).trim(), lines: [] }; pages.push(page); continue; }
    if (page) page.lines.push(line);
  }
  for (const p of pages) {
    assert.ok(p.chapter, `${rel} page "${p.title}" must sit under a # chapter`);
    assert.ok(p.title.length >= 6, `${rel} ## Page Claim must be a complete judgment: "${p.title}"`);
    assert.ok(p.lines.some((l) => l.trim().length > 0), `${rel} page "${p.title}" must have supporting content`);
  }
  return { raw, body, chapters, pages };
}

test('Storyline v2.0 contract, starter template, and 10-page fixture conform to Action-Title pure-Markdown protocol', () => {
  const contract = read('contracts/storyline.md');
  for (const token of ['planners-doc/2', 'doc: storyline', '##', '依据与边界', '>', 'Planners-note']) {
    assert.ok(contract.includes(token), `contracts/storyline.md missing "${token}"`);
  }
  for (const retired of ['validate-storyline-doc', 'markdown-outline', 'planners-note.mjs', 'page_claim_missing', '主张' + '：', '主张' + ':']) {
    assert.ok(!contract.includes(retired), `contracts/storyline.md must not reference retired "${retired}"`);
  }

  const tpl = parseStoryline('templates/storyline.md');
  assert.ok(tpl.chapters.length >= 2 && tpl.pages.length >= 3, 'templates/storyline.md should show >= 2 chapters and >= 3 pages');
  assert.ok(tpl.body.includes('### 依据与边界'), 'templates/storyline.md must showcase ### 依据与边界');
  assert.ok(/^- /m.test(tpl.body) && /^  - /m.test(tpl.body), 'templates/storyline.md must showcase flat and nested bullets');
  assert.ok(/^\|.+\|\s*$/m.test(tpl.body), 'templates/storyline.md must showcase comparison table supports');
  assert.ok(tpl.pages.some((p) => p.lines.some((l) => /^> /.test(l.trim()))), 'templates/storyline.md must show factual trailing > sources');
  assert.ok(tpl.pages.some((p) => !p.lines.some((l) => /^> /.test(l.trim()))), 'templates/storyline.md must show optional trailing sources on framing pages');

  const sample = parseStoryline('evals/fixtures/labbrand-storyline.md');
  assert.equal(sample.chapters.length, 5, 'labbrand-storyline.md must have 5 chapters');
  assert.equal(sample.pages.length, 10, 'labbrand-storyline.md must have 10 pages');
  for (const phrase of ['植物节律液（Botanical Circadian Elixir）', '微季候 / MIKORA', '### 依据与边界', '> 笔试任务书：']) {
    assert.ok(sample.body.includes(phrase), `labbrand-storyline.md missing substance "${phrase}"`);
  }
  assert.ok(!/^#### /m.test(sample.body), 'labbrand-storyline.md must avoid #### sub-headings');
  for (const p of sample.pages) {
    const last = p.lines.filter((l) => l.trim()).at(-1) || '';
    assert.ok(last.trim().startsWith('> '), `labbrand-storyline.md factual page "${p.title}" must end with trailing > source`);
  }
});

test('SKILL.md obeys writing-for-agents envelope, context-pointer decoupling, conditional Step 2, and canonical attribution', () => {
  const raw = read('SKILL.md');
  const { fm, body } = parseFrontmatter(raw);
  assert.equal(fm?.name, 'planners-proposal', 'SKILL.md frontmatter name must match planners-proposal');
  assert.ok(fm?.description?.length >= 30 && fm.description.length <= 140, 'SKILL.md description should stay 30–140 chars');
  assert.notEqual(fm?.['disable-model-invocation'], 'true', 'planners-proposal must stay Model-invoked');

  const lineCount = raw.trimEnd().split(/\r?\n/).length;
  assert.ok(lineCount >= 40 && lineCount <= 60, `SKILL.md must sit within 40–60 lines, got ${lineCount}`);

  for (const req of [
    '阿祖不看 TVC · [demyth.info](https://demyth.info)', '`Lawyif@163.com`', '中途重入', '完成判据',
    'contracts/storyline.md', 'templates/storyline.md', 'storyline.md', 'project-memory.md', 'source-index.json',
    'verified_analysis', 'concept_id', 'planners-fact-check', 'Planners-note', 'planners-methods',
    'Catalog-First', '强提醒', '3–5', '不设门禁', 'sparkling', 'storytelling', 'slide-copy', 'planners-bypage',
  ]) {
    assert.ok(body.includes(req), `SKILL.md missing required pointer/term: "${req}"`);
  }

  const playbook = body.slice(body.indexOf('## 执行路线'));
  const methodsIdx = playbook.indexOf('planners-methods');
  const step3 = playbook.match(/\n3\.\s+\*\*[^\n]*storyline\.md/);
  assert.ok(step3 && methodsIdx !== -1 && methodsIdx < step3.index, 'planners-methods reminder must precede Step 3 drafting');
  assert.ok(!body.includes('停顿等待用户明确确认'), 'Step 2 must pause conditionally, never unconditionally');

  for (const banned of [
    'validate-storyline-doc', 'fact-check.mjs', 'planners-note.mjs', 'methods.mjs', 'planners-modules.mjs',
    'source-index/3.0.0', 'source-index/4.0.0', 'source-index/2.1.0', '2.1.0', '--strict-files', '--applies-to',
    '--session', 'tasks --take', 'review_open', 'references/architecture.md', 'planners-doc-workbench',
    'planners-method-' + 'wiki', 'query-' + 'wiki.mjs', 'lens_' + 'id', '主张' + '：', '主张' + ':',
  ]) {
    assert.ok(!raw.includes(banned), `SKILL.md must not copy/retain "${banned}"`);
  }

  for (const relDoc of ['SKILL.md', 'contracts/storyline.md']) {
    const absDoc = join(ROOT, relDoc);
    for (const { line, raw: targetRaw, target } of extractLocalLinks(read(relDoc))) {
      const resolved = resolve(dirname(absDoc), target);
      const rel = toPosix(relative(ROOT, resolved));
      assert.ok(!rel.startsWith('..') && !posix.isAbsolute(rel), `${relDoc}:${line} escapes root: "${targetRaw}"`);
      assert.ok(existsSync(resolved), `${relDoc}:${line} broken link: "${targetRaw}"`);
    }
  }
});

test('All retired runtime scripts, package manifests, redundant architecture doc, and co-creation evals are removed', () => {
  for (const rel of ['scripts', 'package.json', 'package-lock.json', 'references/architecture.md', 'evals/co-creation', 'evals/lib', 'evals/run-all.mjs']) {
    assert.equal(existsSync(join(ROOT, rel)), false, `retired surface must be removed: ${rel}`);
  }
});

test('Behavioral evals preserve all 7 curated scenarios and align with v2.0 Action-Title zero-script protocol', () => {
  const raw = read('evals/evals.json');
  const data = JSON.parse(raw);
  assert.equal(data.skill_name, 'planners-proposal');
  assert.deepEqual(data.evals.map((e) => e.id), [
    'research-to-storyline', 'handoff-preserves-memory', 'clear-direction-no-ceremony',
    'decision-first-report', 'pending-review-not-approval', 'editable-supports', 'mid-stream-resumption',
  ]);

  for (const item of data.evals) {
    assert.ok(typeof item.prompt === 'string' && item.prompt.trim(), `${item.id} missing prompt`);
    assert.ok(typeof item.route_expected === 'string' && item.route_expected.trim(), `${item.id} missing route_expected`);
    assert.ok(typeof item.expected_behavior_change === 'string' && item.expected_behavior_change.trim(), `${item.id} missing expected_behavior_change`);
    assert.ok(Array.isArray(item.must_do) && item.must_do.length >= 2, `${item.id} must_do needs >= 2 items`);
    assert.ok(Array.isArray(item.must_not_do) && item.must_not_do.length >= 1, `${item.id} must_not_do needs >= 1 item`);
  }
  for (const retired of ['validate-storyline-doc', 'planners-modules', 'run-all.mjs', '主张' + '：', '主张' + ':']) {
    assert.ok(!raw.includes(retired), `evals/evals.json must not reference retired "${retired}"`);
  }
  const byId = Object.fromEntries(data.evals.map((e) => [e.id, JSON.stringify(e)]));
  assert.ok(byId['research-to-storyline'].includes('##'));
  assert.ok(byId['editable-supports'].includes('##') && byId['editable-supports'].includes('对比表格'));
  assert.ok(byId['clear-direction-no-ceremony'].includes('project-memory.md'));
  assert.ok(byId['mid-stream-resumption'].includes('project-memory.md') && byId['mid-stream-resumption'].includes('##'));
});

test('Active docs maintain public hygiene, zero private leaks, zero escaping links, and glossary compliance', () => {
  const commercial = read('COMMERCIAL.md');
  assert.ok(commercial.includes('Planners Methods') && !commercial.includes('Method ' + 'Wiki'));

  const leakPatterns = [
    ['personal host path', new RegExp('/Users/' + '[A-Za-z0-9._-]+', 'i')],
    ['linux home path', new RegExp('/home/' + '[A-Za-z0-9._-]+', 'i')],
    ['windows user path', /C:\\Users\\[A-Za-z0-9_-]+/i],
    ['private workspace ref', new RegExp('00-chief-of-' + 'staff')],
    ['private commercial project dir', new RegExp('04-' + '商业项目')],
    ['private library publish script', new RegExp('publish_' + 'skills\\.py')],
    ['private workspace name', new RegExp('Codex' + 'Project')],
    ['watermark typo', new RegExp('阿祖' + '不看红绿灯')],
    ['misspelled domain', new RegExp('\\bdem' + 'ith\\.info\\b', 'i')],
  ];
  const binaryExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.pdf', '.zip', '.woff', '.woff2']);
  const walk = (dir, acc = []) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isSymbolicLink() || (e.name.startsWith('.') && e.name !== '.gitignore') || e.name === 'node_modules') continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) walk(full, acc);
      else if (e.isFile() && !binaryExts.has(extname(e.name).toLowerCase())) acc.push({ abs: full, rel: toPosix(relative(ROOT, full)) });
    }
    return acc;
  };
  for (const { abs, rel } of walk(ROOT)) {
    if (rel === 'CHANGELOG.md' || rel === 'GOTCHAS.md') continue;
    const text = readFileSync(abs, 'utf8');
    for (const [label, re] of leakPatterns) assert.ok(!re.test(text), `${rel} contains forbidden ${label}`);
    if (rel.endsWith('.md')) {
      for (const { line, raw, target } of extractLocalLinks(text)) {
        const relTarget = toPosix(relative(ROOT, resolve(dirname(abs), target)));
        assert.ok(!relTarget.startsWith('..') && !posix.isAbsolute(relTarget), `${rel}:${line} escapes root: "${raw}"`);
      }
    }
  }

  const avoidTerms = new Set([
    '来源' + '索引', '审阅' + '页', '修订' + '页', 'Storyline ' + '工作台',
    '核查' + '工作台', '文字' + '工作台', '提案' + '编辑器', '工作' + '稿',
  ]);
  for (const line of read('GLOSSARY.md').split(/\r?\n/)) {
    const m = line.match(/^_Avoid_:\s*(.+)$/);
    if (m) for (const t of m[1].split(/[、,，]/)) if (t.trim()) avoidTerms.add(t.trim());
  }
  for (const relDoc of ['SKILL.md', 'contracts/storyline.md', 'templates/storyline.md', 'evals/fixtures/labbrand-storyline.md', 'evals/evals.json', 'evals/runbook.md', 'COMMERCIAL.md', 'GLOSSARY.md', 'README.md', 'agents/openai.yaml']) {
    for (const [idx, line] of read(relDoc).split(/\r?\n/).entries()) {
      if (relDoc === 'GLOSSARY.md' && line.trimStart().startsWith('_Avoid_:')) continue;
      for (const term of avoidTerms) assert.ok(!line.includes(term), `${relDoc}:${idx + 1} contains forbidden _Avoid_ term "${term}"`);
    }
  }
});

test('Public README and agent metadata reflect zero-script Action-Title protocol with zero retired references', () => {
  const readme = read('README.md');
  for (const req of [
    '阿祖不看 TVC', '[demyth.info](https://demyth.info)', 'Lawyif@163.com',
    '零脚本', '##', 'Action Title', '单页主张（Page Claim）',
    'contracts/storyline.md', 'templates/storyline.md', 'evals/hygiene.test.mjs', 'evals/runbook.md',
    'node --test evals/hygiene.test.mjs',
  ]) {
    assert.ok(readme.includes(req), `README.md missing expected v2.0 content: "${req}"`);
  }
  for (const banned of [
    'validate-storyline-doc', 'planners-modules', 'references/architecture.md', 'scripts/',
    'npm test', 'npm run test:unit', 'npm run test:storyline', 'npm ci',
    'source-index/3.0.0', 'source-index/4.0.0', 'source-index/2.1.0', '2.1.0',
    'fact-check.mjs', 'planners-note.mjs', 'methods.mjs', 'planners-review-core',
    '主张' + '：', '主张' + ':',
  ]) {
    assert.ok(!readme.includes(banned), `README.md must not reference retired "${banned}"`);
  }
  for (const { line, raw: targetRaw, target } of extractLocalLinks(readme)) {
    const resolved = resolve(ROOT, target);
    const rel = toPosix(relative(ROOT, resolved));
    assert.ok(!rel.startsWith('..') && !posix.isAbsolute(rel), `README.md:${line} escapes root: "${targetRaw}"`);
    assert.ok(existsSync(resolved), `README.md:${line} broken link: "${targetRaw}"`);
  }

  const openaiYaml = read('agents/openai.yaml');
  assert.match(openaiYaml, /^\s*display_name:\s*"Planners Proposal"\s*$/m);
  assert.match(openaiYaml, /^\s*short_description:\s*".+"\s*$/m);
  assert.match(openaiYaml, /^\s*default_prompt:\s*".+"\s*$/m);
  for (const req of ['$planners-proposal', '##', 'storyline.md', 'Planners-note', 'planners-bypage']) {
    assert.ok(openaiYaml.includes(req), `agents/openai.yaml missing expected v2.0 pointer/term: "${req}"`);
  }
  for (const banned of [
    'validate-storyline-doc', 'planners-modules', 'planners-review-core',
    'source-index/3.0.0', 'source-index/2.1.0', 'npm test', '主张' + '：', '主张' + ':',
  ]) {
    assert.ok(!openaiYaml.includes(banned), `agents/openai.yaml must not reference retired "${banned}"`);
  }

  for (const relDoc of ['CONTRIBUTING.md', '.github/PULL_REQUEST_TEMPLATE.md']) {
    const doc = read(relDoc);
    assert.ok(doc.includes('node --test evals/hygiene.test.mjs'), `${relDoc} must reference node --test evals/hygiene.test.mjs`);
    for (const banned of ['npm ci', 'npm test']) {
      assert.ok(!doc.includes(banned), `${relDoc} must not reference retired "${banned}"`);
    }
  }
});

test('Eval runbook documents all 7 behavioral scenarios and the single zero-dependency hygiene command', () => {
  const runbook = read('evals/runbook.md');
  const evalsData = JSON.parse(read('evals/evals.json'));

  for (const req of ['evals.json', 'node --test evals/hygiene.test.mjs', 'evals/hygiene.test.mjs']) {
    assert.ok(runbook.includes(req), `evals/runbook.md missing required reference: "${req}"`);
  }
  for (const item of evalsData.evals) {
    assert.ok(runbook.includes(item.id), `evals/runbook.md must document behavioral scenario "${item.id}"`);
  }
  for (const retired of [
    'run-all.mjs', 'co-creation', 'storyline-doc.mjs', 'source-index.mjs',
    'markdown-outline', 'planners-modules', 'validate-storyline-doc',
    'npm test', 'npm ci', '主张' + '：', '主张' + ':',
  ]) {
    assert.ok(!runbook.includes(retired), `evals/runbook.md must not reference retired "${retired}"`);
  }
  const absRunbook = join(ROOT, 'evals/runbook.md');
  for (const { line, raw: targetRaw, target } of extractLocalLinks(runbook)) {
    const resolved = resolve(dirname(absRunbook), target);
    const rel = toPosix(relative(ROOT, resolved));
    assert.ok(!rel.startsWith('..') && !posix.isAbsolute(rel), `evals/runbook.md:${line} escapes root: "${targetRaw}"`);
    assert.ok(existsSync(resolved), `evals/runbook.md:${line} broken link: "${targetRaw}"`);
  }
});

test('Standalone CI workflow runs zero-dependency hygiene suite directly under Node with zero sibling checkouts', () => {
  const workflowRel = '.github/workflows/validate.yml';
  assert.ok(existsSync(join(ROOT, workflowRel)), `${workflowRel} must exist`);
  const ci = read(workflowRel);

  const checkouts = ci.match(/uses:\s*actions\/checkout@/g) || [];
  assert.equal(checkouts.length, 1, `${workflowRel} must have exactly 1 self checkout, got ${checkouts.length}`);
  assert.match(ci, /uses:\s*actions\/setup-node@/, `${workflowRel} must set up Node`);
  assert.match(ci, /run:\s*node --test evals\/hygiene\.test\.mjs\b/, `${workflowRel} must run node --test evals/hygiene.test.mjs directly`);

  for (const banned of [
    'repository:', 'thePlannerIvan/', 'planners-note', 'planners-review-core',
    'planners-fact-check', 'planners-board', 'planners-methods', 'planners-bypage',
    'npm ci', 'npm test', 'cache: npm', 'cache-dependency-path', 'package-lock.json',
    'planners_note_ref', 'review_core_ref',
  ]) {
    assert.ok(!ci.includes(banned), `${workflowRel} must not contain "${banned}"`);
  }
});
