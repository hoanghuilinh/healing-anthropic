#!/usr/bin/env node
/**
 * Tạo bộ đề con theo đề gốc Udemy cho mọi chứng chỉ có khoá đã mua (CCAO-F, CCDV-F, CCAR-F, CCAR-P):
 *   - src/data/examSets.json: danh sách câu của từng đề, theo đúng thứ tự trong đề gốc.
 *   - data/source/udemy-updates.json: câu của CCDV-F, CCAR-F, CCAR-P mà bản Udemy mới khác bản NxSkillUp
 *     ("updated": thay nội dung, giữ số câu) hoặc chưa có trong ngân hàng ("new": số tiếp theo sau số cuối của NxSkillUp).
 *     Validator so các câu này với file đó thay cho <mã>-nxskillup.json.
 *
 * CCAO-F: mọi câu đều từ data/source/ccao-f-udemy.json nên chỉ xếp theo đề.
 * Chứng chỉ khác: ghép câu Udemy với data/source/<mã>-nxskillup.json theo đề bài, rồi theo tập đáp án.
 *
 *   npm run udemy:exam-sets
 */
import { readFileSync, writeFileSync } from "node:fs";

const rd = (p) => JSON.parse(readFileSync(p, "utf8"));
const NAME = { maarek: "Maarek", kane: "Kane" };
const COURSES = {
  "ccdv-f": {
    maarek: "udemy-practice-exams-claude-certified-developer-foundations-ccdv-f.json",
    kane: "udemy-claude-certified-developer-foundations-practice-exam-pack.json",
  },
  "ccar-f": { kane: "udemy-anthropic-claude-certified-architect-3-full-practice-exams.json" },
  "ccar-p": {
    maarek: "udemy-practice-exams-claude-certified-architect-professional-ccarp.json",
    kane: "udemy-claude-certified-architect-professional-practice-exam-pack.json",
  },
};
/** Từ ngưỡng này trở lên là cùng một câu (đề và đáp án); dưới SAME là đã sửa nội dung, dưới MATCH là câu mới. */
const MATCH = 0.6;
const SAME = 0.95;

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…", times: "×", rarr: "→", le: "≤", ge: "≥" };
const decode = (s) =>
  s.replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? ENT[e.toLowerCase()] ?? m),
  );
/** HTML của Udemy sang văn bản: <p> cách một dòng trống, <br> xuống dòng, <code> thành `backtick` (md: giữ in đậm, nghiêng, link). */
function toText(html, md = false) {
  let s = String(html ?? "").replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, x) => `<p>${x.replace(/<[^>]+>/g, "").replace(/\n/g, "<br>").replace(/ {2}/g, "&#160;&#160;")}</p>`);
  s = s.replace(/\s+/g, " ");
  if (md) {
    s = s.replace(/<a\b[^>]*?href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)");
    s = s.replace(/<(?:b|strong)\b[^>]*>(.*?)<\/(?:b|strong)>/gi, "**$1**").replace(/<(?:i|em)\b[^>]*>(.*?)<\/(?:i|em)>/gi, "*$1*");
  }
  s = s.replace(/<code\b[^>]*>(.*?)<\/code>/gi, "`$1`").replace(/<li\b[^>]*>/gi, "\n- ");
  s = s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(?:p|ul|ol|div|h\d)\b[^>]*>/gi, "\n\n").replace(/<[^>]+>/g, "");
  return decode(s).split("\n").map((l) => l.replace(/ +$/, "").replace(/^ (?! )/, "")).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const key = (s) => toText(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const grams = (s) => {
  const set = new Set();
  for (let i = 0; i < s.length - 2; i++) set.add(s.slice(i, i + 3));
  return set;
};
const jac = (a, b) => {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return a.size + b.size ? n / (a.size + b.size - n) : 1;
};

const sets = {};
const updates = {};

// CCAO-F: xếp câu theo đề, vị trí ghi sẵn trong ccao-f-udemy.json.
for (const q of rd("data/source/ccao-f-udemy.json").questions) {
  const id = `${q.udemy.course}-${q.udemy.test}`;
  (sets[id] ??= { cert: "CCAO-F", code: `ccao-f-udemy-${q.udemy.course}-${String(q.udemy.test).padStart(2, "0")}`, name: `${NAME[q.udemy.course]} ${q.udemy.test}`, items: [] }).items.push([q.udemy.pos, q.n]);
}
for (const s of Object.values(sets)) {
  s.questions = s.items.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  s.total = s.questions.length;
  delete s.items;
}

for (const [slug, courses] of Object.entries(COURSES)) {
  const bank = rd(`data/source/${slug}-nxskillup.json`).map((q) => ({ q, k: key(q.question), g: grams(key(q.question)), o: q.options.map((x) => grams(key(x.text))) }));
  const used = new Set();
  let next = Math.max(...bank.map((b) => b.q.n)) + 1;
  updates[slug] = [];
  for (const [course, file] of Object.entries(courses)) {
    rd(`data/source/udemy/${file}`).tests.forEach((t, ti) => {
      const test = ti + 1;
      const questions = t.questions.map((u, i) => {
        const p = u.prompt;
        const uk = key(p.question);
        const ug = grams(uk);
        const uo = p.answers.map((a) => grams(key(a)));
        let best = null;
        for (const b of bank) {
          if (used.has(b.q.n)) continue;
          const stem = b.k === uk ? 1 : jac(ug, b.g);
          if (stem < 0.3 && best && best.score > MATCH) continue;
          const opt = uo.reduce((m, x) => m + Math.max(...b.o.map((y) => jac(x, y))), 0) / uo.length;
          const score = (stem + opt) / 2;
          if (!best || score > best.score) best = { b, score, stem, opt };
        }
        const correct = u.correct_response.map((x) => x.toUpperCase()).sort();
        const text = (k) => key(p.answers[k.charCodeAt(0) - 65]);
        if (best.score >= MATCH) {
          const b = best.b.q;
          used.add(b.n);
          const right = b.correct.map((k) => key(b.options.find((x) => x.key === k).text)).sort();
          const sameKey = right.length === correct.length && correct.every((k) => right.some((r) => jac(grams(r), grams(text(k))) > 0.8));
          if (sameKey && best.stem >= SAME && best.opt >= SAME && b.options.length === p.answers.length) return b.n;
        }
        const n = best.score >= MATCH ? best.b.q.n : next++;
        updates[slug].push({
          n,
          status: best.score >= MATCH ? "updated" : "new",
          type: correct.length > 1 ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
          question: toText(p.question),
          options: p.answers.map((a, j) => ({ key: String.fromCharCode(65 + j), text: toText(a) })),
          correct,
          explanation: toText(p.explanation, true),
          section: u.section,
          udemy: { course, test, pos: i + 1, id: u.id },
        });
        return n;
      });
      sets[`${slug}-${course}-${test}`] = { cert: slug.toUpperCase(), code: `${slug}-udemy-${course}-${String(test).padStart(2, "0")}`, name: `${NAME[course]} ${test}`, total: questions.length, questions };
    });
  }
  updates[slug].sort((a, b) => a.n - b.n);
  const c = (s) => updates[slug].filter((x) => x.status === s).length;
  console.log(`${slug}: ${used.size} câu trong ngân hàng thuộc đề gốc; cập nhật ${c("updated")}, mới ${c("new")}`);
}

const order = Object.entries(sets).map(([id, s]) => [id, { cert: s.cert, code: s.code, name: s.name, total: s.total, questions: s.questions }]);
writeFileSync("src/data/examSets.json", JSON.stringify(Object.fromEntries(order), null, 2) + "\n");
writeFileSync("data/source/udemy-updates.json", JSON.stringify(updates, null, 1) + "\n");
console.log(order.map(([id, s]) => `${id}: ${s.total}`).join(", "));
