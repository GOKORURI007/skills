import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { assert, pass } from '../lib/assert.mjs';
import { moduleScript } from '../../scripts/lib/planners-modules.mjs';

const localEditor = process.env.PLANNERS_NOTE_HOME;
if (localEditor) {
  const modulesHome = mkdtempSync(join(tmpdir(), 'proposal-md-modules-'));
  symlinkSync(resolve(localEditor), join(modulesHome, 'planners-note'), 'dir');
  process.env.PLANNERS_MODULES_HOME = modulesHome;
}

const root = resolve(import.meta.dirname, '../..');
const validator = resolve(root, 'scripts/validate-storyline-doc.mjs');
const template = resolve(root, 'templates/storyline.md');
const sample = resolve(root, 'evals/fixtures/labbrand-storyline.md');

function run(script, args, status) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: process.env });
  assert(result.status === status,
    `${script.split('/').pop()} 退出码应为 ${status}，实际 ${result.status}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}
const validate = (file, status = 0) => JSON.parse(run(validator, [file], status));

function mapPageBody(text, title, change) {
  const start = text.indexOf(`## ${title}`);
  assert(start >= 0, `样例里找不到页「${title}」`);
  const next = text.indexOf('\n## ', start + 3);
  const end = next === -1 ? text.length : next;
  const body = text.slice(start, end);
  const cut = body.search(/^#{3,6} /m);
  const head = cut === -1 ? body : body.slice(0, cut);
  const tail = cut === -1 ? '' : body.slice(cut);
  return text.slice(0, start) + change(head) + tail + text.slice(end);
}

// 1. 单进程校验：不依赖子进程、不引用 planners-note 或 planners-doc-workbench，--help 可读且退出 0
const validatorSource = readFileSync(validator, 'utf8');
assert(!validatorSource.includes('spawnSync'), 'validate-storyline-doc.mjs 不得派生子进程');
assert(!validatorSource.includes('planners-doc-workbench') && !validatorSource.includes('planners-note'),
  'validate-storyline-doc.mjs 不得耦合编辑器底座');
const helpOut = run(validator, ['--help'], 0);
assert(helpOut.includes('--text') && helpOut.includes('--help'), '--help 必须说明用法参数');

// 2. 模板：每页一句主张、两三条支撑，页末可选出处
const templateReceipt = validate(template);
assert(templateReceipt.contract === 'planners-doc/2' && templateReceipt.valid === true,
  '模板必须通过提案校验', JSON.stringify(templateReceipt.errors));
assert(templateReceipt.checked.doc === 'storyline' && templateReceipt.checked.project,
  '模板文档头要有 doc 与 project');
assert(templateReceipt.checked.pages === 3, '模板展示 2 章 3 页', JSON.stringify(templateReceipt.checked));
assert(templateReceipt.checked.claims === templateReceipt.checked.pages, '模板每页都要有主张');
assert(templateReceipt.checked.supports >= templateReceipt.checked.pages * 2, '模板每页至少两条支撑');

// 3. 真实样例：LabbrandCaseStudy 的 10 页主线
const sampleReceipt = validate(sample);
assert(sampleReceipt.valid === true, '真实样例必须通过提案校验', JSON.stringify(sampleReceipt.errors));
assert(sampleReceipt.checked.chapters === 5, '样例是 5 章', JSON.stringify(sampleReceipt.checked));
assert(sampleReceipt.checked.pages === 10, '样例是 10 页', JSON.stringify(sampleReceipt.checked));
assert(sampleReceipt.checked.claims === 10, '每页恰好一句主张', JSON.stringify(sampleReceipt.checked));
assert(sampleReceipt.checked.supports === 30, '每页三条支撑', JSON.stringify(sampleReceipt.checked));
const sampleText = readFileSync(sample, 'utf8');
for (const phrase of ['植物节律液（Botanical Circadian Elixir）', '微季候 / MIKORA', '> 笔试任务书：']) {
  assert(sampleText.includes(phrase), `样例要保留真实项目的判断与页末出处：「${phrase}」`);
}
assert(!/^#### /m.test(sampleText), '页是 ##，页内标题块是 ### 起，样例不再有 #### 结构');

// 4. 提案规则反例：缺支撑、缺主张、同时缺主张与支撑、一页两句主张
const dir = mkdtempSync(join(tmpdir(), 'proposal-storyline-doc-'));
try {
  const pageTitle = '用工程链把「有效」做成可交付';

  const noSupportPath = join(dir, 'storyline-no-support.md');
  writeFileSync(noSupportPath, mapPageBody(sampleText, pageTitle,
    (head) => head.replace(/^- .*$/gm, '').replace(/\n{3,}/g, '\n\n')));
  const noSupport = validate(noSupportPath, 1);
  const supportError = noSupport.errors.find((error) => error.code === 'page_support_missing');
  assert(supportError, '删掉整页支撑必须报 page_support_missing', JSON.stringify(noSupport.errors));
  assert(supportError.page.includes(pageTitle), '错误必须点名是哪一页', supportError.page);

  const noClaimPath = join(dir, 'storyline-no-claim.md');
  writeFileSync(noClaimPath, mapPageBody(sampleText, pageTitle, (head) => head.replace(/^主张：.*$/m, '')));
  const noClaim = validate(noClaimPath, 1);
  assert(noClaim.errors.some((error) => error.code === 'page_claim_missing'),
    '删掉整页主张必须报 page_claim_missing', JSON.stringify(noClaim.errors));

  const missingBothPath = join(dir, 'storyline-missing-both.md');
  writeFileSync(missingBothPath, mapPageBody(sampleText, pageTitle,
    (head) => `${head.replace(/^主张：.*$/m, '').replace(/^- .*$/gm, '').trimEnd()}\n\n普通说明段。\n`));
  const missingBoth = validate(missingBothPath, 1);
  assert(missingBoth.errors.some((error) => error.code === 'page_claim_missing')
    && missingBoth.errors.some((error) => error.code === 'page_support_missing'),
  `同时缺主张与支撑必须并报 page_claim_missing 与 page_support_missing：${JSON.stringify(missingBoth.errors)}`);

  const doubleClaimPath = join(dir, 'storyline-double-claim.md');
  writeFileSync(doubleClaimPath, mapPageBody(sampleText, pageTitle,
    (head) => `${head.trimEnd()}\n\n主张：再补一句不该出现的主张。\n`));
  const doubleClaim = validate(doubleClaimPath, 1);
  assert(doubleClaim.errors.some((error) => error.code === 'page_claim_multiple'),
    '一页两句主张必须被拒', JSON.stringify(doubleClaim.errors));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// 5. Planners-note：真实打开纯净样例，读取 10 页主张，推送 replace 建议并在采纳后保持磁盘无锚点且通过校验
const { startServer } = await import(pathToFileURL(moduleScript('planners-note', 'scripts/lib/server.mjs')));
const { pushSuggestions } = await import(pathToFileURL(moduleScript('planners-note', 'scripts/lib/review-queue.mjs')));
const projectDir = mkdtempSync(join(tmpdir(), 'proposal-storyline-md-'));
try {
  const docPath = join(projectDir, '.planners', 'storyline.md');
  mkdirSync(join(projectDir, '.planners'), { recursive: true });
  writeFileSync(docPath, sampleText);
  const srv = await startServer({ docPath, port: 0, idleExitGraceMs: 0 });
  try {
    const home = await fetch(srv.baseUrl);
    assert(home.ok && (await home.text()).includes('Planners-note'), 'Planners-note 页面必须能打开');
    const response = await fetch(`${srv.baseUrl}/api/doc`);
    assert(response.ok, 'GET /api/doc 必须返回 200');
    const snapshot = await response.json();
    assert(snapshot.frontmatter?.contract === 'planners-doc/2'
      && snapshot.frontmatter?.doc === 'storyline'
      && snapshot.frontmatter?.project,
    'Planners-note 要读出文档头三元组');
    const pagesOutline = snapshot.outline.filter((h) => h.level === 2);
    assert(pagesOutline.length === 10, 'Planners-note 大纲要读出 10 页', JSON.stringify(pagesOutline.length));
    assert(snapshot.blocks.length >= 40, 'Planners-note 要解析出全部正文块', JSON.stringify(snapshot.blocks.length));
    assert(!snapshot.content.includes('<!-- b:'), '打开纯净文档不得写入磁盘注释锚点');

    const oldClaim = '主张：微季候 / MIKORA 是三选一的首选推荐，以「把节气变成每天可感受的状态」锚定 15 元溢价。';
    assert(snapshot.content.includes(oldClaim) || snapshot.content.includes('微季候 / MIKORA'), '样例应包含目标主张');
    const targetBlock = snapshot.blocks.find((b) => b.type === 'paragraph' && b.raw.startsWith('主张：') && b.headingPath.some((t) => t.includes('微季候 / MIKORA')));
    assert(targetBlock, '应定位到微季候 / MIKORA 的主张段落');
    const edited = `${targetBlock.raw.trimEnd()}（工作台已改）`;
    const pushed = await pushSuggestions(docPath, [{
      kind: 'replace',
      source: 'agent',
      anchor: { headingPath: targetBlock.headingPath, exact: targetBlock.raw },
      replacement: edited,
      reason: '补充工作台修改测试',
    }]);
    assert(pushed.added.length === 1, '建议必须推入旁路队列');
    assert(readFileSync(docPath, 'utf8') === sampleText, '未采纳前磁盘 .md 必须保持原样');

    const decided = await fetch(`${srv.baseUrl}/api/suggest/decide`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: srv.baseUrl },
      body: JSON.stringify({ id: pushed.added[0].id, decision: 'accept' }),
    });
    assert(decided.ok, '采纳建议必须成功', await decided.clone().text());
    const afterEdit = readFileSync(docPath, 'utf8');
    assert(afterEdit.includes('（工作台已改）'), '采纳后的修改必须落盘');
    assert(!afterEdit.includes('<!-- b:'), '落盘后的 .md 不得含私有锚点');
    validate(docPath);
  } finally {
    await srv.close();
  }
} finally {
  rmSync(projectDir, { recursive: true, force: true });
}

// 6. SKILL.md 结构、中途重入与退役清扫检查
const skill = readFileSync(resolve(root, 'SKILL.md'), 'utf8');
for (const needle of [
  '.planners/storyline.md',
  'templates/storyline.md',
  'validate-storyline-doc.mjs',
  'planners-note.mjs',
  'planners-note',
  'surface',
  'wait',
  'tasks',
  'suggest',
  '阿祖不看 TVC · [demyth.info](https://demyth.info)',
  'Lawyif@163.com',
  '中途重入',
]) assert(skill.includes(needle), `SKILL 必须包含：${needle}`);

for (const legacy of [
  'content_blocks',
  'suggested_form',
  'contract_version',
  'page_number',
  'title_intent',
  'page-architecture.json',
  'references/workbench.md',
  'planners-modules-install',
  'planners-doc-workbench',
  'doc-workbench.mjs',
  'export --clean',
  '不造新解析器',
]) {
  assert(!skill.includes(legacy), `SKILL 不得残留退役/历史内容：${legacy}`);
}

pass('Storyline 文档：单进程校验（含双缺失与 --help）、模板/样例、工作台闭环与 SKILL 退役清扫全过');
