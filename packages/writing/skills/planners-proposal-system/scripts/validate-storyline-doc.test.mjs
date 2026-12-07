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
