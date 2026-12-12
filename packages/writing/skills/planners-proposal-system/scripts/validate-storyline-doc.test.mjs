import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(import.meta.url), '..');
const VALIDATOR = join(HERE, 'validate-storyline-doc.mjs');

function runValidator(args, env = process.env) {
  return spawnSync(process.execPath, [VALIDATOR, ...args], { encoding: 'utf8', env });
}

test('validate-storyline-doc.mjs --help is informative and exits 0', () => {
  const res = runValidator(['--help']);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /--text/);
  assert.match(res.stdout, /--help/);
  assert.match(res.stdout, /page_claim_missing/);
  assert.match(res.stdout, /page_support_missing/);
  assert.match(res.stdout, /纯净文档/);
  assert.equal(res.stdout.includes('工作' + '稿'), false, '--help must not use retired working-draft term');
});

test('planners-proposal active docs, evals, and CLI scripts contain zero forbidden glossary terms', () => {
  const skillRoot = resolve(HERE, '..');
  const targets = [
    'SKILL.md',
    'README.md',
    'CONTRIBUTING.md',
    'contracts/storyline.md',
    'references/architecture.md',
    'templates/storyline.md',
    'docs/adr/0001-pure-markdown-storyline-protocol-and-deferred-full-audit.md',
    'evals/runbook.md',
    'evals/evals.json',
    'scripts/validate-storyline-doc.mjs',
    'agents/openai.yaml',
  ];
  const forbidden = [
    '工作' + '稿',
    '来源' + '索引',
    '源' + '索引',
    '审计' + '底账',
    '来源' + '底账',
    '审阅' + '页',
    '修订' + '页',
    'Storyline ' + '工作台',
    '核查' + '工作台',
    '护' + '栏',
    '防' + '线',
    '项目' + '身份证',
    '账' + '本',
  ];
  for (const rel of targets) {
    const abs = join(skillRoot, rel);
    const content = readFileSync(abs, 'utf8');
    for (const term of forbidden) {
      assert.equal(content.includes(term), false, `${rel} contains forbidden term "${term}"`);
    }
  }
});

test('validate-storyline-doc.mjs has zero spawnSync or planners-note dependency', () => {
  const source = readFileSync(VALIDATOR, 'utf8');
  assert.equal(source.includes('spawnSync'), false);
  assert.equal(source.includes('planners-doc-workbench'), false);
  assert.equal(source.includes('planners-note'), false);

  const dir = mkdtempSync(join(tmpdir(), 'storyline-isolated-'));
  try {
    const file = join(dir, 'storyline.md');
    writeFileSync(file, [
      '\uFEFF---',
      'contract: planners-doc/2',
      'doc: storyline',
      'project: "Quoted \\"Project\\""',
      '---',
      '',
      '# 一、章',
      '',
      '## 页一',
      '',
      '主张：单进程单次解析通过。',
      '',
      '- 支撑一',
      '- 支撑二',
      '',
      '> 来源一',
    ].join('\n'));

    const res = runValidator([file], { ...process.env, PLANNERS_MODULES_HOME: dir });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const json = JSON.parse(res.stdout);
    assert.equal(json.valid, true);
    assert.equal(json.checked.project, 'Quoted "Project"');
    assert.equal(json.checked.claims, 1);
    assert.equal(json.checked.supports, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('reports BOTH page_claim_missing AND page_support_missing when both are absent on a page', () => {
  const dir = mkdtempSync(join(tmpdir(), 'storyline-both-missing-'));
  try {
    const file = join(dir, 'storyline.md');
    writeFileSync(file, [
      '---',
      'contract: planners-doc/2',
      'doc: storyline',
      'project: 双缺失测试',
      '---',
      '',
      '# 一、章',
      '',
      '## 既无主张又无支撑',
      '',
      '这里只有一段普通正文，既没有主张前缀，也没有列表支撑。',
      '',
      '> 来源一',
    ].join('\n'));

    const res = runValidator([file]);
    assert.equal(res.status, 1);
    const json = JSON.parse(res.stdout);
    const codes = json.errors.map((e) => e.code);
    assert.equal(codes.includes('page_claim_missing'), true, `expected page_claim_missing in ${JSON.stringify(codes)}`);
    assert.equal(codes.includes('page_support_missing'), true, `expected page_support_missing in ${JSON.stringify(codes)}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
