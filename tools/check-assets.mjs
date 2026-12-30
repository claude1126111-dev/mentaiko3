// 素材路徑檢查：node tools/check-assets.mjs
// 1. assets/manifest.json 裡的每個檔案都必須存在（大小寫也要一致）
// 2. assets/manifest.js 必須和 manifest.json 內容一致
// 3. index.html、js/、css/ 裡寫死的 "assets/..." 路徑也必須存在
// 有任何問題就以非 0 結束，並列出缺少的檔案
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => path.join(root, p);
const problems = [];

function existsExactCase(p) {
  const parts = p.split('/');
  let dir = root;
  for (const part of parts) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return false;
    if (!fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

const manifest = JSON.parse(fs.readFileSync(rel('assets/manifest.json'), 'utf8'));
const paths = new Set();
(function walk(o) {
  if (Array.isArray(o)) o.forEach(walk);
  else if (o && typeof o === 'object') Object.values(o).forEach(walk);
  else if (typeof o === 'string' && /^assets\/.+\.(webp|png|jpg|jpeg|mp3|ogg)$/i.test(o)) paths.add(o);
})(manifest);

for (const p of paths) if (!existsExactCase(p)) problems.push(`清單中的檔案不存在：${p}`);

// manifest.js 與 manifest.json 一致
try {
  const js = fs.readFileSync(rel('assets/manifest.js'), 'utf8');
  const body = js.slice(js.indexOf('=') + 1).trim().replace(/;\s*$/, '');
  if (JSON.stringify(JSON.parse(body)) !== JSON.stringify(manifest)) problems.push('assets/manifest.js 與 manifest.json 內容不一致');
} catch (e) { problems.push('無法讀取 assets/manifest.js：' + e.message); }

// 程式碼中寫死的路徑
const codeFiles = [];
for (const d of ['index.html', 'js', 'css']) {
  const full = rel(d);
  if (!fs.existsSync(full)) continue;
  if (fs.statSync(full).isFile()) codeFiles.push(full);
  else for (const f of fs.readdirSync(full, { recursive: true })) {
    const fp = path.join(full, f);
    if (fs.statSync(fp).isFile() && /\.(html|js|css)$/.test(fp)) codeFiles.push(fp);
  }
}
for (const f of codeFiles) {
  const text = fs.readFileSync(f, 'utf8');
  for (const m of text.matchAll(/["'`(]((?:\.\/)?assets\/[^"'`)\s]+\.(?:webp|png|jpg|jpeg|mp3|ogg))/gi)) {
    const p = m[1].replace(/^\.\//, '');
    if (p.includes('${')) continue;
    if (!existsExactCase(p)) problems.push(`${path.relative(root, f)} 引用了不存在的檔案：${p}`);
  }
}

console.log(`檢查了清單中的 ${paths.size} 個檔案、程式碼 ${codeFiles.length} 個檔案`);
if (problems.length) { console.error('發現問題：\n' + problems.map((p) => ' - ' + p).join('\n')); process.exit(1); }
console.log('全部素材路徑正確 ✓');
