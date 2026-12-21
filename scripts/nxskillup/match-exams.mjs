#!/usr/bin/env node
/**
 * So khớp câu các đề NxSkillUp (data/source/nxskillup-exams.json) với 810 câu Bộ đề chính
 * (data/source/ccao-f-810.json) theo đề bài, rồi ghi:
 *   - data/source/nxskillup-exam-sets.json: mã đề → danh sách số câu gốc theo thứ tự trong đề
 *     (lưu tra cứu; trước 2026-12-21 là src/data/examSets.json, nay app dùng đề Udemy, xem scripts/udemy/build-ccao-f-exam-sets.mjs)
 *   - docs/nxskillup-match.md: báo cáo đề nào khớp câu số nào, câu nào không khớp
 *
 * Cách khớp: chuẩn hoá chữ (chữ thường, bỏ dấu câu, gộp khoảng trắng) rồi so đề bài;
 * nhiều câu 810 cùng đề bài thì chọn câu có đáp án khớp nhất. Không khớp nguyên văn thì
 * * tìm câu gần nhất theo từ: chấp nhận khi đề bài + đáp án giống ≥ 0,8, hoặc riêng đề bài
 * giống ≥ 0,6 (NxSkillUp đã sửa câu sau khi team lấy bộ 810).
 *
 * Chạy: node scripts/nxskillup/match-exams.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const EXAMS = [
  { code: "ccao-f-udemy-stephane-maarek-01", id: "maarek-1", name: "Maarek 1" },
  { code: "ccao-f-udemy-stephane-maarek-02", id: "maarek-2", name: "Maarek 2" },
  { code: "ccao-f-udemy-stephane-maarek-03", id: "maarek-3", name: "Maarek 3" },
  { code: "ccao-f-udemy-stephane-maarek-04", id: "maarek-4", name: "Maarek 4" },
  { code: "ccao-f-udemy-stephane-maarek-05", id: "maarek-5", name: "Maarek 5" },
  { code: "ccao-f-udemy-stephane-maarek-06", id: "maarek-6", name: "Maarek 6" },
  { code: "ccao-f-udemy-frank-kane-01", id: "kane-1", name: "Kane 1" },
  { code: "ccao-f-udemy-frank-kane-02", id: "kane-2", name: "Kane 2" },
  { code: "ccao-f-udemy-frank-kane-03", id: "kane-3", name: "Kane 3" },
  { code: "ccao-f-udemy-frank-kane-04", id: "kane-4", name: "Kane 4" },
  { code: "ccao-f-udemy-frank-kane-05", id: "kane-5", name: "Kane 5" },
  { code: "ccao-f-udemy-frank-kane-06", id: "kane-6", name: "Kane 6" },
  { code: "claude-ccao-f-practice-01", id: "purcell-1", name: "Purcell 1" },
];
const FUZZY_MIN = 0.8; // đề bài + đáp án
const STEM_MIN = 0.6; // riêng đề bài

const norm = (s) =>
  String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const words = (s) => new Set(norm(s).split(" ").filter(Boolean));
function jaccard(a, b) {
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

const exams = JSON.parse(readFileSync("data/source/nxskillup-exams.json", "utf8"));
const bank = JSON.parse(readFileSync("data/source/ccao-f-810.json", "utf8")).questions;
const bankRows = bank.map((q) => ({
  n: q.n,
  stem: norm(q.question),
  opts: q.options.map((o) => norm(o.text)).sort().join(" | "),
  bag: words(q.question + " " + q.options.map((o) => o.text).join(" ")),
  stemBag: words(q.question),
}));
const byStem = new Map();
for (const r of bankRows) byStem.set(r.stem, [...(byStem.get(r.stem) ?? []), r]);

const result = {};
const report = [];
const usedBy = new Map(); // n → [ "Maarek 1 #3", ... ]
let totalExact = 0, totalFuzzy = 0, totalMiss = 0;

for (const meta of EXAMS) {
  const exam = exams.find((e) => e.code === meta.code);
  if (!exam) throw new Error(`Thiếu đề ${meta.code} trong nxskillup-exams.json`);
  const nums = [];
  const misses = [];
  const fuzzy = [];
  exam.questions.forEach((text, i) => {
    const stem = norm(text);
    const opts = (exam.options?.[i] ?? []).map(norm).sort().join(" | ");
    let hit = null;
    const same = byStem.get(stem);
    if (same) hit = same.find((r) => r.opts === opts) ?? same[0];
    if (hit) totalExact++;
    else {
      // Gần đúng: so đề bài + đáp án (≥ FUZZY_MIN), hoặc riêng đề bài (≥ STEM_MIN, câu đã sửa đáp án).
      const bag = words(text + " " + (exam.options?.[i] ?? []).join(" "));
      const stemBag = words(text);
      let best = null, score = 0;
      for (const r of bankRows) {
        const full = jaccard(bag, r.bag);
        const stemOnly = jaccard(stemBag, r.stemBag);
        const s = full >= FUZZY_MIN ? full : stemOnly >= STEM_MIN ? stemOnly : Math.max(full, stemOnly) / 2;
        if (s > score) [best, score] = [r, s];
      }
      if (best && score >= STEM_MIN) {
        hit = best;
        totalFuzzy++;
        fuzzy.push({ i: i + 1, n: best.n, score });
      } else {
        totalMiss++;
        misses.push({ i: i + 1, text, near: best?.n, score });
      }
    }
    if (hit) {
      nums.push(hit.n);
      usedBy.set(hit.n, [...(usedBy.get(hit.n) ?? []), `${meta.name} #${i + 1}`]);
    }
  });
  result[meta.id] = { code: meta.code, name: meta.name, title: exam.title, total: exam.questions.length, questions: nums };
  report.push({ meta, exam, nums, misses, fuzzy });
}


// Báo cáo
const ranges = (ns) => {
  const s = [...new Set(ns)].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(i === j ? `${s[i]}` : `${s[i]}–${s[j]}`);
    i = j;
  }
  return out.join(", ");
};
const notInAny = bankRows.map((r) => r.n).filter((n) => !usedBy.has(n));
// Câu của Bộ đề chính không thuộc đề nào hiện có trên NxSkillUp: gom vào bộ đề con "Đề cũ".
result.old = { code: "", name: "Đề cũ", title: "Câu không thuộc đề nào hiện có trên NxSkillUp", total: notInAny.length, questions: notInAny };
writeFileSync("data/source/nxskillup-exam-sets.json", JSON.stringify(result, null, 2) + "\n");
const dup = [...usedBy].filter(([, v]) => v.length > 1).sort((a, b) => a[0] - b[0]);
const short = (t) => t.replace(/\s+/g, " ").slice(0, 110) + (t.length > 110 ? "…" : "");

let md = `# Đối chiếu Bộ đề chính với đề gốc trên NxSkillUp

Tạo bằng \`node scripts/nxskillup/match-exams.mjs\` từ \`data/source/nxskillup-exams.json\` (lấy bằng \`scripts/nxskillup/capture-console.js\`) và \`data/source/ccao-f-810.json\`. Kết quả lưu ở \`data/source/nxskillup-exam-sets.json\` (chỉ tra cứu: từ 2026-12-21 CCAO-F dùng bộ Udemy).

- Câu trên NxSkillUp: ${totalExact + totalFuzzy + totalMiss} (13 đề). Khớp nguyên văn đề bài: ${totalExact}. Khớp gần đúng (đề bài + đáp án giống ≥ ${FUZZY_MIN}, hoặc riêng đề bài ≥ ${STEM_MIN}: câu đã sửa trên NxSkillUp): ${totalFuzzy}. Không khớp: ${totalMiss}.
- Câu trong 810 câu có mặt ở ít nhất một đề: ${810 - notInAny.length}. Không thuộc đề nào: ${notInAny.length}${notInAny.length ? ` (${ranges(notInAny)})` : ""}.
- Câu xuất hiện ở hơn một đề: ${dup.length}.

## Từng đề

| Bộ đề con | Mã đề NxSkillUp | Số câu đề | Khớp | Câu số (Bộ đề chính) |
|---|---|---|---|---|
`;
for (const { meta, exam, nums } of report) {
  md += `| ${meta.name} | \`${meta.code}\` | ${exam.questions.length} | ${nums.length} | ${ranges(nums)} |\n`;
}
for (const { meta, misses, fuzzy } of report) {
  if (!misses.length && !fuzzy.length) continue;
  md += `\n### ${meta.name}\n\n`;
  for (const f of fuzzy) md += `- Câu ${f.i}: khớp gần đúng với câu ${f.n} (độ giống ${f.score.toFixed(2)}).\n`;
  for (const m of misses) md += `- Câu ${m.i}: **không khớp** (gần nhất: câu ${m.near}, độ giống ${m.score.toFixed(2)}). "${short(m.text)}"\n`;
}
if (dup.length) {
  md += `\n## Câu có ở nhiều đề\n\n`;
  for (const [n, v] of dup) md += `- Câu ${n}: ${v.join(", ")}\n`;
}
writeFileSync("docs/nxskillup-match.md", md);

console.log(`Khớp nguyên văn ${totalExact}, gần đúng ${totalFuzzy}, không khớp ${totalMiss}; 810 câu: ${810 - notInAny.length} có trong đề, ${notInAny.length} không; ${dup.length} câu ở nhiều đề.`);
for (const { meta, exam, nums } of report) console.log(`${meta.name}: ${nums.length}/${exam.questions.length} → ${ranges(nums)}`);
