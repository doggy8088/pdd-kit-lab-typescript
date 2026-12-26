#!/usr/bin/env node
// 逐一切換到每個 tag，執行該步驟的指令，確認結果與 README 相同。
// 用法：node tools/verify-steps.mjs [tag 開頭文字…]   例如 node tools/verify-steps.mjs 01 02-1
// 只在暫存資料夾的 clone 裡執行，不會動到你的檔案。需要 bash、git 與 PDD Kit。
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// 使用乾淨的環境變數，避免 LDFLAGS 或其他 cargo 外掛影響 trust gate。
export function baseEnv() {
  const kit = dirname(execFileSync('which', ['pdd-kit'], { encoding: 'utf8' }).trim());
  return { HOME: homedir(), LANG: 'en_US.UTF-8', TERM: 'dumb', CARGO_TERM_COLOR: 'never', NO_COLOR: '1', PATH: [kit, dirname(process.execPath), '/usr/bin', '/bin', '/usr/sbin', '/sbin'].join(':') };
}
// 指令裡的 /tmp/ 換成這次專用的暫存資料夾，重跑時才不會撞到舊檔案。
export function execute(command, cwd, scratch) {
  const script = `exec 2>&1\neval "$(pdd-kit tool env)"\n${command.replaceAll('/tmp/', `${scratch}/`)}`;
  const result = spawnSync('bash', ['-c', script], { cwd, env: baseEnv(), encoding: 'utf8', timeout: 900_000, maxBuffer: 1 << 28 });
  return { code: result.status, text: (result.stdout ?? '') + (result.stderr ?? '') };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
  const { setup, steps } = JSON.parse(readFileSync(join(repo, 'tools/steps.json'), 'utf8'));
  const wanted = process.argv.slice(2);
  const chosen = steps.filter(step => !wanted.length || wanted.some(start => step.tag.startsWith(start)));
  if (!chosen.length) { console.error(`沒有符合的步驟：${wanted.join(' ')}`); process.exit(2); }
  const work = realpathSync(mkdtempSync(join(tmpdir(), 'pdd-lab-')));
  const clone = join(work, 'repo');
  execFileSync('git', ['clone', '-q', repo, clone]);
  let failed = 0;
  let prepared = false;
  for (const step of chosen) {
    execFileSync('git', ['switch', '-q', '--discard-changes', '--detach', step.tag], { cwd: clone });
    if (setup && !prepared) { execute(setup, clone, work); prepared = true; }
    for (const run of step.run) {
      const { code, text } = execute(run.cmd, clone, work);
      const ok = text.includes(run.match) && (run.fails ? code !== 0 : code === 0);
      if (!ok) failed++;
      console.log(`${ok ? '符合' : '不符'}  ${step.tag.padEnd(26)} ${run.match}${run.fails ? '（預期失敗）' : ''}`);
      if (!ok) console.log(text.split('\n').slice(-15).map(line => `      ${line}`).join('\n'));
    }
  }
  rmSync(work, { recursive: true, force: true });
  console.log(failed ? `\n${failed} 個指令與預期不符` : `\n${chosen.length} 個步驟全部符合預期`);
  process.exit(failed ? 1 : 0);
}
