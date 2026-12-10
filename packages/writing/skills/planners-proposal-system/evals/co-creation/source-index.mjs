import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { assert, jsonOutput, pass } from '../lib/assert.mjs';
import { moduleScript } from '../../scripts/lib/planners-modules.mjs';

const root = resolve(import.meta.dirname, '../..');
const skillPath = join(root, 'SKILL.md');
const archPath = join(root, 'references/architecture.md');
const retiredWrapper = join(root, 'scripts/validate-source-index.mjs');
const modulesCheck = join(root, 'scripts/lib/planners-modules.mjs');
const factCheckCli = moduleScript('planners-fact-check', 'scripts/fact-check.mjs');
const sha = (buf) => createHash('sha256').update(buf).digest('hex');

// 1. SKILL.md & architecture.md migrate to fact-check.mjs ledger (+ verified_analysis import-analysis)
assert(!existsSync(retiredWrapper), '已退役的薄包装 scripts/validate-source-index.mjs 不应继续存在');
const skill = readFileSync(skillPath, 'utf8');
for (const forbidden of [
  '`primary`', '`secondary`', '`press`', '`summary`', '`derived`', '`unverified`',
  '四级来源等级', 'planners-source-index', 'planners-modules-install',
  'source-index.mjs', 'validate-source-index.mjs',
]) {
  assert(!skill.includes(forbidden), `SKILL.md 不应残留过期内容：${forbidden}`);
}
for (const required of [
  'source-index/3.0.0', '`source`', '`verified_derived`', '`unverified_summary`',
  'fact-check.mjs', 'ledger', 'import-analysis', 'verified_analysis', 'planners-fact-check',
]) {
  assert(skill.includes(required), `SKILL.md 必须包含：${required}`);
}

const arch = readFileSync(archPath, 'utf8');
for (const forbidden of ['source-index.mjs', 'validate-source-index.mjs']) {
  assert(!arch.includes(forbidden), `references/architecture.md 不应残留过期脚本名：${forbidden}`);
}
for (const required of ['fact-check.mjs', 'ledger', 'verified_analysis']) {
  assert(arch.includes(required), `references/architecture.md 必须包含：${required}`);
}

// 2. planners-modules.mjs --check must include planners-fact-check (not planners-source-index)
const checkRes = spawnSync(process.execPath, [modulesCheck, '--check'], { encoding: 'utf8' });
assert(checkRes.status === 0, `planners-modules.mjs --check 失败\n${checkRes.stdout}\n${checkRes.stderr}`);
assert(checkRes.stdout.includes('✓ planners-fact-check →') && !checkRes.stdout.includes('planners-source-index'),
  `--check 输出必须检查 planners-fact-check 且不再列 planners-source-index：\n${checkRes.stdout}`);

// 3. Shared planners-fact-check fact-check.mjs ledger handles positive, negative, and verified_analysis import-analysis
const temp = mkdtempSync(join(tmpdir(), 'proposal-source-index-'));
try {
  const sourceDoc = Buffer.from('# 行业访谈与研究\n');
  writeFileSync(join(temp, 'interview.md'), sourceDoc);

  const runLedger = (args, expectedStatus = 0) => {
    const r = spawnSync(process.execPath, [factCheckCli, 'ledger', ...args], { encoding: 'utf8' });
    assert(r.status === expectedStatus,
      `fact-check.mjs ledger ${args[0]} 退出码应为 ${expectedStatus}，实际 ${r.status}\n${r.stdout}\n${r.stderr}`);
    return jsonOutput(r);
  };

  const runValidator = (doc, expectedStatus) => {
    const file = join(temp, 'source-index.json');
    writeFileSync(file, JSON.stringify(doc, null, 2));
    return runLedger(['validate', file], expectedStatus);
  };

  const makeIndex = (overrides = {}, sourceOverrides = {}) => ({
    contract_version: 'source-index/3.0.0',
    source_root: '.',
    index_sha256: null,
    sources: [{
      source_id: 'src-interview-01',
      origin: { path: 'interview.md', sha256: sha(sourceDoc), bytes: sourceDoc.length },
      kind: 'document',
      provenance: 'source',
      role: '核心原始访谈记录',
      audit_layer: {
        mode: 'source_file', path: null, sha256: null,
        derived_from_sha256: null, snapshot_sha256: null, method: null, anchor_marks: null,
      },
      coverage: { status: 'full', read_scope: null, reason: null, impact_if_incomplete: null, counts: null },
      anchors: [{ kind: 'section', value: '§1' }],
      conflicts: [],
      notes: '',
      ...sourceOverrides,
    }],
    blind_spots: [],
    ...overrides,
  });

  // Positive cases: canonical source_file provenance levels under 3.0.0
  for (const level of ['source', 'unverified_summary']) {
    const out = runValidator(makeIndex({}, { provenance: level }), 0);
    assert(out.valid === true, `合法 provenance=${level} 应通过校验`);
  }

  // Legacy 2.1.0 read-compat: maps primary/secondary/press -> source, summary -> unverified_summary with warning
  for (const legacyProv of ['primary', 'secondary', 'press', 'summary']) {
    const out = runValidator(makeIndex({ contract_version: 'source-index/2.1.0' }, { provenance: legacyProv }), 0);
    assert(out.valid === true, `旧版 2.1.0 provenance=${legacyProv} 只读校验应兼容通过`);
    assert(out.warnings.some((w) => w.code === 'deprecated_provenance_enum'),
      `旧版 2.1.0 provenance=${legacyProv} 必须发出 deprecated_provenance_enum 警告，实际：${JSON.stringify(out.warnings)}`);
  }

  // Negative cases: 2.1.0 legacy enums rejected on 3.0.0, retired enum values, verified_derived without verified_analysis, missing provenance, missing blind_spots
  for (const legacyOn30 of ['primary', 'secondary', 'press', 'summary']) {
    const out = runValidator(makeIndex({}, { provenance: legacyOn30 }), 1);
    assert(out.errors.some((e) => e.code === 'invalid_provenance_enum'),
      `3.0.0 下的旧枚举 provenance=${legacyOn30} 必须被 invalid_provenance_enum 拦截，实际：${JSON.stringify(out.errors)}`);
  }

  for (const badProv of ['derived', 'unverified']) {
    const out = runValidator(makeIndex({}, { provenance: badProv }), 1);
    assert(out.errors.some((e) => e.code === 'enum'),
      `过期 provenance=${badProv} 必须被 enum 拦截，实际：${JSON.stringify(out.errors)}`);
  }

  const badDerived = runValidator(makeIndex({}, { provenance: 'verified_derived' }), 1);
  assert(badDerived.errors.some((e) => e.code === 'verified_derived_requires_verified_analysis'),
    `非 verified_analysis 使用 verified_derived 必须拦截，实际：${JSON.stringify(badDerived.errors)}`);

  const missingProvDoc = makeIndex();
  delete missingProvDoc.sources[0].provenance;
  const missingProvOut = runValidator(missingProvDoc, 1);
  assert(missingProvOut.errors.some((e) => e.code === 'provenance_required'),
    `3.0.0 缺 provenance 必须报 provenance_required，实际：${JSON.stringify(missingProvOut.errors)}`);

  const partialMissingBlind = makeIndex({}, {
    coverage: { status: 'partial', read_scope: '仅前两节', reason: '节选', impact_if_incomplete: '后半部分未核', counts: null },
  });
  const blindOut = runValidator(partialMissingBlind, 1);
  assert(blindOut.errors.some((e) => e.code === 'blind_spot_missing'),
    `partial 缺 blind_spots 必须报 blind_spot_missing，实际：${JSON.stringify(blindOut.errors)}`);

  // 4. verified_analysis import-analysis: signs verified_derived and inherits blind_spots[]
  const analysisDir = join(temp, 'quanti-run');
  const rawDir = join(analysisDir, 'raw');
  mkdirSync(rawDir, { recursive: true });
  writeFileSync(join(rawDir, 'panel.csv'), 'brand,repurchase\nA,0.65\n');
  const upIdx = join(analysisDir, 'source-index.json');
  runLedger(['init', upIdx, '--source-root', 'raw'], 0);
  runLedger([
    'register', upIdx,
    '--id', 'src-panel',
    '--path', 'panel.csv',
    '--kind', 'workbook',
    '--role', '复购原始面板',
    '--provenance', 'source',
    '--coverage', 'sampled',
    '--read-scope', '华东 200 样本',
    '--gap-scope', '华南与华北样本未采集',
    '--reason', '区域预算限制',
    '--impact', '全国复购结论存在区域外推边界',
    '--stamp',
  ], 0);
  writeFileSync(join(analysisDir, 'report.md'), '# 定量分析报告\n复购中位数 65%。\n');
  writeFileSync(join(analysisDir, 'analysis-results.json'), JSON.stringify({ metrics: [{ id: 'm1', value: 0.65 }] }, null, 2));
  writeFileSync(join(analysisDir, 'verified-analysis.json'), JSON.stringify({
    source_id: 'va-quanti-repurchase',
    report_path: 'report.md',
    source_index: 'source-index.json',
    method: 'planners-quanti-box/v3',
    role: '定量复购分析结论',
    derived_from_sources: ['src-panel'],
    analysis_artifacts: [{ path: 'analysis-results.json', role: 'results' }],
  }, null, 2));

  const proposalIdx = join(temp, 'proposal-source-index.json');
  runLedger(['init', proposalIdx, '--source-root', '.'], 0);
  const imported = runLedger([
    'import-analysis', proposalIdx,
    '--from-analysis', analysisDir,
    '--stamp', '--strict-files',
  ], 0);
  assert(imported.ok === true && imported.provenance === 'verified_derived' && imported.inherited_blind_spots === 1,
    `import-analysis 应签发 verified_derived 与继承 1 条盲区，实际：${JSON.stringify(imported)}`);

  const validatedProposalIdx = runLedger(['validate', proposalIdx, '--strict-files'], 0);
  assert(validatedProposalIdx.valid === true, '导入 verified_analysis 后的提案台账必须通过 strict-files 校验');
  const proposalDoc = JSON.parse(readFileSync(proposalIdx, 'utf8'));
  assert(proposalDoc.contract_version === 'source-index/3.0.0', '提案台账必须写入 source-index/3.0.0');
  const vaEntry = proposalDoc.sources.find((s) => s.source_id === 'va-quanti-repurchase');
  assert(vaEntry?.audit_layer?.mode === 'verified_analysis', '导入条目必须为 verified_analysis 模式');
  assert(vaEntry?.provenance === 'verified_derived', '导入条目血统等级必须为 verified_derived');
  assert(proposalDoc.blind_spots.some((b) => b.gap_scope === '华南与华北样本未采集'),
    '上游盲区 gap_scope 必须完整继承至提案台账');

  pass('Proposal 来源索引：source-index/3.0.0（只读兼容 2.1.0）、fact-check.mjs ledger 与 verified_analysis 继承正反例全过');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
