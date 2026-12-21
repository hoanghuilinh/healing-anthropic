#!/usr/bin/env node
/**
 * So khớp bộ đề CCAO-F mới lấy từ Udemy (data/source/udemy/*.json) với bộ cũ
 * (data/source/ccao-f-810.json) và với đề NxSkillUp (data/source/nxskillup-exams.json),
 * rồi ghi data/source/udemy/ccao-f-match.json. Chỉ đọc dữ liệu nguồn, không đổi dữ liệu app.
 *
 * Cách khớp:
 *   - Chuẩn hoá chữ: bỏ thẻ HTML, giải mã &gt; &amp;…, NFKC, viết thường, bỏ dấu câu,
 *     gộp khoảng trắng.
 *   - Độ giống đề bài: Jaccard trên tập 3-gram ký tự.
 *   - Độ giống đáp án: ghép cặp tham lam từng đáp án mới với đáp án cũ giống nhất
 *     (3-gram Jaccard), lấy trung bình trên số đáp án nhiều hơn. Không phụ thuộc thứ tự.
 *   - Điểm tổng = 0,5 × đề + 0,5 × đáp án. Câu cũ gần nhất là câu có điểm tổng cao nhất.
 *
 * Phân loại câu mới (ngưỡng chọn sau khi kiểm tay vùng ranh giới, xem docs/udemy-ccao-f-compare.md):
 *   - identical: đề và tập đáp án trùng nguyên văn sau chuẩn hoá, cùng đáp án đúng.
 *   - revised:   điểm tổng ≥ MATCH_MIN, hoặc đề ≥ STEM_MIN (cùng tình huống, đáp án viết lại).
 *                Ghi loại thay đổi: stem, options, answer (đáp án đúng khác), type (chọn 1/chọn 2).
 *   - new:       còn lại.
 * Câu cũ không là câu gần nhất (đạt ngưỡng) của câu mới nào: bị bỏ.
 *
 * Chạy: node scripts/udemy/match-ccao-f.mjs   (hoặc npm run udemy:match-ccao-f)
 */
import { readFileSync, writeFileSync } from "node:fs";

const COURSES = [
  { id: "practice-exams", file: "data/source/udemy/udemy-practice-exams-claude-certified-associate-foundations-ccao-f.json" },
  { id: "exam-pack", file: "data/source/udemy/udemy-claude-certified-associate-foundations-practice-exam-pack.json" },
];
const OUT = "data/source/udemy/ccao-f-match.json";
export const MATCH_MIN = 0.6; // điểm tổng (đề + đáp án)
export const STEM_MIN = 0.7; // riêng đề bài

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const stripHtml = (s) =>
  String(s ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) =>
      e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m,
    );
export const norm = (s) =>
  stripHtml(s)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export function grams(s) {
  const t = ` ${s} `;
  const g = new Set();
  for (let i = 0; i + 3 <= t.length; i++) g.add(t.slice(i, i + 3));
  return g;
}
export function jaccard(a, b) {
  let inter = 0;
  const [x, y] = a.size < b.size ? [a, b] : [b, a];
  for (const w of x) if (y.has(w)) inter++;
  return inter / (a.size + b.size - inter || 1);
}
/** Ghép cặp tham lam đáp án mới → đáp án cũ. Trả về điểm và map chỉ số mới → chỉ số cũ. */
export function matchOptions(A, B) {
  const pairs = [];
  A.forEach((a, i) => B.forEach((b, j) => pairs.push([jaccard(a.g, b.g), i, j])));
  pairs.sort((p, q) => q[0] - p[0]);
  const usedA = new Set(), usedB = new Set(), map = new Map();
  let sum = 0;
  for (const [s, i, j] of pairs) {
    if (usedA.has(i) || usedB.has(j)) continue;
    usedA.add(i);
    usedB.add(j);
    map.set(i, j);
    sum += s;
  }
  return { score: sum / Math.max(A.length, B.length), map };
}

function row({ stem, options, correct, multi }) {
  const opts = options.map((t) => ({ t: norm(t), g: grams(norm(t)) }));
  const s = norm(stem);
  return { stem: s, sg: grams(s), opts, optKey: opts.map((o) => o.t).sort().join(" | "), correct, multi };
}
export function compare(a, b) {
  const stem = jaccard(a.sg, b.sg);
  const o = matchOptions(a.opts, b.opts);
  return { stem, opts: o.score, score: 0.5 * stem + 0.5 * o.score, map: o.map };
}

// Bộ cũ
const bank = JSON.parse(readFileSync("data/source/ccao-f-810.json", "utf8")).questions;
const oldRows = bank.map((q) => {
  const keys = q.options.map((o) => o.key);
  return {
    n: q.n,
    ...row({
      stem: q.question,
      options: q.options.map((o) => o.text),
      correct: q.correct.map((k) => keys.indexOf(k)).sort(),
      multi: q.type === "MULTIPLE_CHOICE",
    }),
  };
});

// Đề NxSkillUp (để đoán tác giả: có cả câu không nằm trong bộ 810)
const exams = JSON.parse(readFileSync("data/source/nxskillup-exams.json", "utf8"));
const nxRows = exams.flatMap((e) =>
  e.questions.map((text, i) => ({ code: e.code, pos: i + 1, ...row({ stem: text, options: e.options?.[i] ?? [], correct: [], multi: false }) })),
);

// Bộ mới
const newRows = [];
const courses = COURSES.map((c) => {
  const d = JSON.parse(readFileSync(c.file, "utf8"));
  d.tests.forEach((t, ti) =>
    t.questions.forEach((q, qi) => {
      const letters = q.prompt.answers.map((_, i) => String.fromCharCode(97 + i));
      newRows.push({
        course: c.id,
        quiz: ti + 1,
        quizId: t.quiz.id,
        pos: qi + 1,
        udemyId: q.id,
        section: q.section,
        ...row({
          stem: q.prompt.question,
          options: q.prompt.answers,
          correct: q.correct_response.map((l) => letters.indexOf(l)).sort(),
          multi: q.assessment_type === "multi-select",
        }),
        stemText: stripHtml(q.prompt.question).replace(/\s+/g, " ").trim(),
        answersText: q.prompt.answers.map((a) => stripHtml(a).replace(/\s+/g, " ").trim()),
      });
    }),
  );
  return { ...c, title: d.course.title, url: d.course.url, lastUpdate: d.course.last_update_date };
});

const rowOf = new Map(); // kết quả → dòng đã chuẩn hoá
const sameSet = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const results = newRows.map((r) => {
  const res = buildResult(r);
  rowOf.set(res, r);
  return res;
});
function buildResult(r) {
  let best = null, bc = null;
  for (const o of oldRows) {
    const c = compare(r, o);
    if (!bc || c.score > bc.score) [best, bc] = [o, c];
  }
  // câu NxSkillUp gần nhất
  let nx = null, nc = null;
  for (const o of nxRows) {
    const c = compare(r, o);
    if (!nc || c.score > nc.score) [nx, nc] = [o, c];
  }
  const exact = r.stem === best.stem && r.optKey === best.optKey;
  const matched = exact || bc.score >= MATCH_MIN || bc.stem >= STEM_MIN;
  // Đáp án đúng: ánh xạ đáp án đúng mới sang chỉ số đáp án cũ qua ghép cặp.
  const mappedCorrect = r.correct.map((i) => bc.map.get(i)).filter((x) => x !== undefined).sort((a, b) => a - b);
  const answerChanged = matched ? !sameSet(mappedCorrect, best.correct) : null;
  const changes = [];
  if (matched) {
    if (r.stem !== best.stem) changes.push("stem");
    if (r.optKey !== best.optKey) changes.push("options");
    if (answerChanged) changes.push("answer");
    if (r.multi !== best.multi) changes.push("type");
  }
  const status = !matched ? "new" : changes.length === 0 ? "identical" : "revised";
  // Chi tiết thay đổi đáp án (chỉ câu khớp): đáp án đúng có bị viết lại không, mấy đáp án sai bị
  // viết lại, thứ tự đáp án có đổi không, có bỏ tên model (Haiku/Sonnet/Opus) không.
  let detail = null;
  if (matched) {
    const edited = [...bc.map].filter(([i, j]) => r.opts[i].t !== best.opts[j].t);
    const corrSims = r.correct.map((i) => (bc.map.has(i) ? jaccard(r.opts[i].g, best.opts[bc.map.get(i)].g) : 0));
    const MODEL = /\b(haiku|sonnet|opus)\b/;
    const oldAll = best.stem + " " + best.opts.map((o) => o.t).join(" ");
    const newAll = r.stem + " " + r.opts.map((o) => o.t).join(" ");
    const len = (row, idx) => idx.map((i) => row.opts[i].t.length);
    const avg = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
    const wrongNew = r.opts.map((_, i) => i).filter((i) => !r.correct.includes(i));
    const wrongOld = best.opts.map((_, i) => i).filter((i) => !best.correct.includes(i));
    detail = {
      correctEdited: edited.some(([i]) => r.correct.includes(i)),
      correctSimilarity: +Math.min(...corrSims).toFixed(3),
      distractorsEdited: edited.filter(([i]) => !r.correct.includes(i)).length,
      orderChanged: [...bc.map].some(([i, j]) => i !== j),
      modelNamesRemoved: MODEL.test(oldAll) && !MODEL.test(newAll),
      // độ dài trung bình đáp án đúng / đáp án sai (chữ đã chuẩn hoá), cũ và mới
      lenRatioOld: +(avg(len(best, best.correct)) / avg(len(best, wrongOld))).toFixed(3),
      lenRatioNew: +(avg(len(r, r.correct)) / avg(len(r, wrongNew))).toFixed(3),
    };
  }
  return {
    course: r.course,
    quiz: r.quiz,
    pos: r.pos,
    udemyId: r.udemyId,
    section: r.section,
    type: r.multi ? "multi" : "single",
    status,
    oldN: matched ? best.n : null,
    similarity: +bc.score.toFixed(3),
    stemSimilarity: +bc.stem.toFixed(3),
    optionSimilarity: +bc.opts.toFixed(3),
    nearestOldN: best.n,
    answerChanged,
    changes,
    detail,
    nxskillup: { code: nx.code, pos: nx.pos, similarity: +nc.score.toFixed(3) },
    duplicateOf: null,
  };
}

// Câu trùng trong bộ mới (cùng khoá hoặc giữa 2 khoá): đề + tập đáp án giống nguyên văn,
// hoặc điểm tổng ≥ MATCH_MIN. Câu xuất hiện sau ghi duplicateOf = câu xuất hiện đầu tiên.
const dupPairs = [];
for (let i = 0; i < results.length; i++) {
  for (let j = 0; j < i; j++) {
    const a = rowOf.get(results[i]), b = rowOf.get(results[j]);
    const exact = a.stem === b.stem && a.optKey === b.optKey;
    let score = 1;
    if (!exact) {
      const st = jaccard(a.sg, b.sg);
      if (st < 0.4) continue;
      score = compare(a, b).score;
      if (score < MATCH_MIN) continue;
    }
    dupPairs.push({ a: results[i], b: results[j], exact, score });
    if (!results[i].duplicateOf) {
      const root = results[j].duplicateOf ?? results[j];
      results[i].duplicateOf = { course: root.course, quiz: root.quiz, pos: root.pos, udemyId: root.udemyId, exact, similarity: +score.toFixed(3) };
    }
  }
}

// Câu cũ bị bỏ
const usedOld = new Map();
for (const r of results) if (r.oldN) usedOld.set(r.oldN, [...(usedOld.get(r.oldN) ?? []), r]);
const dropped = oldRows.map((o) => o.n).filter((n) => !usedOld.has(n));

const out = {
  generatedBy: "scripts/udemy/match-ccao-f.mjs",
  thresholds: { matchMin: MATCH_MIN, stemMin: STEM_MIN, method: "3-gram ký tự Jaccard; điểm = 0,5 đề + 0,5 đáp án (ghép cặp, không theo thứ tự)" },
  courses: courses.map(({ file, ...c }) => ({ ...c, file })),
  summary: Object.fromEntries(
    COURSES.map((c) => {
      const rs = results.filter((r) => r.course === c.id);
      const cnt = (s) => rs.filter((r) => r.status === s).length;
      const uniq = rs.filter((r) => !r.duplicateOf || r.duplicateOf.course !== c.id);
      const ucnt = (s) => uniq.filter((r) => r.status === s).length;
      return [
        c.id,
        {
          total: rs.length,
          identical: cnt("identical"),
          revised: cnt("revised"),
          new: cnt("new"),
          distinct: uniq.length,
          distinctIdentical: ucnt("identical"),
          distinctRevised: ucnt("revised"),
          distinctNew: ucnt("new"),
          oldCovered: new Set(rs.filter((r) => r.oldN).map((r) => r.oldN)).size,
        },
      ];
    }),
  ),
  droppedOld: dropped,
  duplicates: dupPairs.map((p) => ({
    a: { course: p.a.course, quiz: p.a.quiz, pos: p.a.pos, udemyId: p.a.udemyId },
    b: { course: p.b.course, quiz: p.b.quiz, pos: p.b.pos, udemyId: p.b.udemyId },
    exact: p.exact,
    similarity: +p.score.toFixed(3),
  })),
  questions: results,
};
// Mỗi câu / cặp trùng một dòng cho dễ đọc diff.
const { questions, duplicates, ...head } = out;
const lines = (arr) => arr.map((x) => "  " + JSON.stringify(x)).join(",\n");
writeFileSync(
  OUT,
  JSON.stringify({ ...head, droppedOld: "@DROPPED@" }, null, 1)
    .replace('"@DROPPED@"', JSON.stringify(head.droppedOld))
    .replace(/\n}$/, "") +
    `,\n "duplicates": [\n${lines(duplicates)}\n ],\n "questions": [\n${lines(questions)}\n ]\n}\n`,
);
console.log(JSON.stringify(out.summary, null, 1));
console.log("Câu cũ bị bỏ:", dropped.length, "Cặp trùng trong bộ mới:", dupPairs.length);
