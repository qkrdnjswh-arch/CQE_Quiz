// 자가 점검: node check.js
// 문제은행 형식·ID 중복·분야별 개수
const fs = require("fs"), path = require("path"), assert = require("assert");

global.window = {};
eval(fs.readFileSync(path.join(__dirname, "banks/manifest.js"), "utf8"));
for (const f of window.CQE_BANK_FILES) eval(fs.readFileSync(path.join(__dirname, "banks", f), "utf8"));
const bank = window.CQE_BANK || [], ids = new Set(), byD = {}, aDist = [0, 0, 0, 0], bad = [];
for (const q of bank) {
  if (ids.has(q.id)) bad.push(`ID 중복 ${q.id}`); ids.add(q.id);
  if (!q.id.startsWith(q.d + "-")) bad.push(`ID/분야 불일치 ${q.id}`);
  if (!q.q || !Array.isArray(q.c) || q.c.length !== 4 || new Set(q.c).size !== 4) bad.push(`보기 형식 ${q.id}`);
  if (!(q.a >= 0 && q.a <= 3)) bad.push(`정답 번호 ${q.id}`); else aDist[q.a]++;
  if (!q.x) bad.push(`해설 없음 ${q.id}`);
  if (q.c && q.c.some(s => /all of the above|none of the above|both [a-d] and/i.test(s))) bad.push(`'위 모두' 류 보기 ${q.id}`);
  byD[q.d] = (byD[q.d] || 0) + 1;
}
console.log(`문제은행 ${bank.length}문항`, byD, "정답 위치 분포", aDist);
// 정답이 유독 긴 보기면 길이로 짐작할 수 있음: 우연이면 25% 안팎
const longest = bank.filter(q => Array.isArray(q.c) && q.c.every((c, i) => i === q.a || c.length < q.c[q.a].length)).length;
console.log(`정답이 가장 긴 보기인 문항 ${longest}/${bank.length}`);
console.log("분야별 마지막 ID", Object.fromEntries(Object.keys(byD).map(d => [d, bank.filter(q => q.d === d).map(q => q.id).sort().pop()])));
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log("문제은행 OK");
