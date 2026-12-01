#!/usr/bin/env node
/**
 * 앱 레포에서 생성된 공개 문서를 이 저장소의 public/ 으로 가져온다.
 *
 *   node sync.mjs <앱 레포 경로>                # 확정본만 가져온다
 *   node sync.mjs <앱 레포 경로> --allow-draft  # 초안도 가져온다(미리보기 배포용)
 *
 * 원문과 생성기는 앱 레포에 있다(docs/legal, docs/support, scripts/build-legal-site.mjs).
 * 이 저장소에서는 문구를 고치지 않는다. 고칠 때는 앱 레포 원문을 고치고 거기서 다시 생성한 뒤 이 명령을 돌린다.
 *
 * public/ 에만 있는 파일(_headers, app-ads.txt)은 건드리지 않는다.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, unlinkSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEEP = new Set(['_headers', 'app-ads.txt']);
const TEXT = new Set(['.html', '.css', '.txt']);
/** 앱의 버튼이 여는 페이지. 하나라도 없으면 심사자가 404 를 본다. */
const REQUIRED = ['privacy.html', 'terms.html', 'support.html'];

const args = process.argv.slice(2);
const allowDraft = args.includes('--allow-draft');
const appRepo = args.find((arg) => !arg.startsWith('--'));
if (!appRepo) {
  console.error('사용법: node sync.mjs <앱 레포 경로> [--allow-draft]');
  process.exit(1);
}

const SRC = join(appRepo, 'public-site', 'site');
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'public');
if (!existsSync(SRC)) {
  console.error(`앱 레포의 생성물 폴더가 없다: ${SRC}`);
  process.exit(1);
}

function walk(dir, base = dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...walk(path, base));
    else files.push(relative(base, path).split(sep).join('/'));
  }
  return files;
}

const sources = walk(SRC);
const missing = REQUIRED.filter((path) => !sources.includes(path));
if (missing.length > 0) {
  console.error(`앱이 여는 페이지가 생성물에 없다: ${missing.join(', ')}`);
  process.exit(1);
}

/** 줄 끝을 LF 로 맞춘다. 윈도우에서 체크아웃한 앱 레포는 CRLF 다. */
const read = (path) => {
  const body = readFileSync(join(SRC, path));
  return TEXT.has(extname(path)) ? Buffer.from(body.toString('utf8').replace(/\r\n/g, '\n'), 'utf8') : body;
};

const drafts = sources.filter((path) => extname(path) === '.html' && /class="tbd"|noindex/.test(read(path).toString('utf8')));
if (drafts.length > 0 && !allowDraft) {
  console.error('초안 상태의 페이지가 있다(미확정 값 또는 noindex). 앱 레포에서 `node scripts/build-legal-site.mjs --require-final` 을 통과시킨 뒤 다시 돌린다:');
  for (const path of drafts) console.error(`  - ${path}`);
  console.error('미리보기로 올리려면 --allow-draft 를 붙인다.');
  process.exit(1);
}

for (const path of sources) {
  const target = join(OUT, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, read(path));
}
const stale = existsSync(OUT) ? walk(OUT).filter((path) => !sources.includes(path) && !KEEP.has(path)) : [];
for (const path of stale) unlinkSync(join(OUT, path));

console.error(`${sources.length}개 파일을 public/ 으로 가져왔다${drafts.length > 0 ? ' (초안 포함)' : ''}.`);
for (const path of stale) console.error(`지움: public/${path}`);
if (!existsSync(join(OUT, 'app-ads.txt'))) console.error('주의: public/app-ads.txt 가 아직 없다.');
