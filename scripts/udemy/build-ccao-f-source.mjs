#!/usr/bin/env node
/**
 * Tạo data/source/ccao-f-udemy.json: 630 câu CCAO-F của 2 khoá Udemy (Maarek 6 đề × 70, Kane 3 đề × 70),
 * cùng cấu trúc data/source/ccao-f-810.json, thêm domain, udemy, status (và feedbacks với câu Kane).
 *
 * Nguồn (dữ liệu thô, không sửa tay):
 *   - data/source/udemy/udemy-practice-exams-claude-certified-associate-foundations-ccao-f.json  (Maarek)
 *   - data/source/udemy/udemy-claude-certified-associate-foundations-practice-exam-pack.json      (Kane)
 *   - data/source/udemy/ccao-f-match.json (npm run udemy:match-ccao-f): status, oldN của từng câu
 *
 * Quy tắc:
 *   - Chữ lấy nguyên văn từ Udemy, chỉ chuyển HTML sang văn bản như ccao-f-810.json: mỗi <p> một đoạn
 *     (cách nhau một dòng trống), <br> xuống dòng (hai <br> liền nhau thành dòng trống), bỏ in đậm/nghiêng,
 *     <code> thành `backtick`, <a> giữ chữ (link gom vào links), <img> bỏ khỏi chữ (URL ghi ở images),
 *     giải mã &gt; &amp;... Không sửa chữ.
 *   - Key đáp án A, B, C... theo đúng thứ tự answers của Udemy (khác thứ tự đáp án của bộ 810).
 *   - Số n (docs/NUMBERING.md, quyết định 2026-12-21): đánh số lại 1..630 theo Maarek đề 1 câu 1–70 (1–70),
 *     đề 2 (71–140) … đề 6 (351–420), rồi Kane đề 1 (421–490), đề 2 (491–560), đề 3 (561–630); id app ccao-f-0001…
 *     Câu identical/revised ghi thêm oldN (số câu cũ trong ccao-f-810.json) để tra cứu và điền sẵn phần làm giàu.
 *
 * Kiểm (thoát lỗi nếu sai): 630 câu, n 1..630 không trùng, oldN không trùng, đáp án đúng khớp correct_response của Udemy,
 * câu identical khớp nguyên văn đề và tập đáp án của ccao-f-810.json, đáp án đúng của câu identical/revised
 * ghép đúng đáp án đúng cũ.
 *
 * Chạy: npm run udemy:build-ccao-f
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const rd = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const OUT = "data/source/ccao-f-udemy.json";

const COURSES = [
  { id: "maarek", matchId: "practice-exams", file: "data/source/udemy/udemy-practice-exams-claude-certified-associate-foundations-ccao-f.json" },
  { id: "kane", matchId: "exam-pack", file: "data/source/udemy/udemy-claude-certified-associate-foundations-practice-exam-pack.json" },
];

// section của Udemy (đúng tên 6 domain exam guide v1.1) -> id domain trong src/data/certs.ts.
const DOMAIN = {
  "Task Definition and Prompting": "task-prompting",
  "Output Evaluation and Quality Control": "output-quality",
  "Capability, Model, and Context Selection": "capability-selection",
  "Workflow Design and Integration": "workflow-design",
  "Configuration and Knowledge Management": "config-knowledge",
  "Responsible Use, Data Protection, and Governance": "responsible-governance",
};
{
  // Đối chiếu với certs.ts để bảng trên không lệch khi certs.ts đổi tên domain.
  const certs = readFileSync(join(root, "src/data/certs.ts"), "utf8");
  for (const [en, id] of Object.entries(DOMAIN)) {
    const re = new RegExp(`id: "${id}",\\s*name: \\{ en: "${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`);
    if (!re.test(certs)) throw new Error(`certs.ts không có domain "${id}" tên "${en}"`);
  }
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s.replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m),
  );
const unknownTags = new Set();

/** HTML của Udemy -> văn bản như ccao-f-810.json. Gom link và ảnh vào out (nếu có). */
function toText(html, out) {
  let s = String(html ?? "").replace(/\s+/g, " ");
  s = s.replace(/<img\b[^>]*?src="([^"]*)"[^>]*>/gi, (_, src) => {
    out?.images.push(decode(src));
    return "";
  });
  s = s.replace(/<a\b[^>]*?href="([^"]*)"[^>]*>(.*?)<\/a>/gi, (_, href, inner) => {
    const text = decode(inner.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    out?.links.push({ text, href: decode(href) });
    return inner;
  });
  s = s.replace(/<code>(.*?)<\/code>/gi, "`$1`");
  s = s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?p\b[^>]*>/gi, "\n\n");
  s = s.replace(/<\/?([a-z0-9]+)\b[^>]*>/gi, (_, tag) => {
    if (!/^(strong|b|i|em|span|u)$/i.test(tag)) unknownTags.add(tag.toLowerCase());
    return "";
  });
  s = decode(s);
  return s
    .split("\n")
    .map((l) => l.replace(/ {2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Kết quả so khớp với bộ 810.
const match = rd("data/source/udemy/ccao-f-match.json");
const matchById = new Map(match.questions.map((m) => [`${m.course}:${m.udemyId}`, m]));
const old = new Map(rd("data/source/ccao-f-810.json").questions.map((q) => [q.n, q]));

const errors = [];
const questions = [];
let nextN = 1;
const nrm = (s) => s.replace(/\s+/g, " ").trim();
// "identical" trong ccao-f-match.json là giống sau khi bỏ dấu câu; so lỏng như vậy, ghi riêng câu lệch dấu câu.
const loose = (s) => s.normalize("NFKC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const punctOnly = [];

for (const c of COURSES) {
  const d = rd(c.file);
  d.tests.forEach((t, ti) => {
    const test = ti + 1;
    const num = Number(/Exam\s*(\d+)/i.exec(t.quiz.title)?.[1]);
    if (num !== test) errors.push(`${c.id}: đề thứ ${test} có tên "${t.quiz.title}"`);
    if (t.questions.length !== 70) errors.push(`${c.id} đề ${test}: ${t.questions.length} câu (cần 70)`);
    t.questions.forEach((uq, qi) => {
      const pos = qi + 1;
      const at = `${c.id} đề ${test} câu ${pos} (${uq.id})`;
      const m = matchById.get(`${c.matchId}:${uq.id}`);
      if (!m) return errors.push(`${at}: không có trong ccao-f-match.json`);
      if (m.quiz !== test || m.pos !== pos) errors.push(`${at}: ccao-f-match.json ghi đề ${m.quiz} câu ${m.pos}`);
      const domain = DOMAIN[uq.section];
      if (!domain) errors.push(`${at}: section lạ "${uq.section}"`);
      const p = uq.prompt;
      const keys = p.answers.map((_, i) => String.fromCharCode(65 + i));
      const correct = uq.correct_response.map((l) => l.toUpperCase()).sort();
      const multi = uq.assessment_type === "multi-select";
      if (!multi && uq.assessment_type !== "multiple-choice") errors.push(`${at}: assessment_type lạ ${uq.assessment_type}`);
      if (correct.some((k) => !keys.includes(k))) errors.push(`${at}: đáp án đúng ${correct} ngoài ${keys}`);
      if (multi ? correct.length < 2 : correct.length !== 1) errors.push(`${at}: số đáp án đúng ${correct.length} không hợp loại câu`);

      const n = nextN++;
      const oldN = m.status === "identical" || m.status === "revised" ? m.oldN : null;

      const extra = { links: [], images: [] };
      const question = toText(p.question);
      const options = p.answers.map((a, i) => ({ key: keys[i], text: toText(a) }));
      const explanation = toText(p.explanation, extra);
      const links = [];
      for (const l of extra.links) if (!links.some((x) => x.href === l.href)) links.push(l);
      const q = {
        n,
        type: multi ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
        question,
        options,
        correct,
        explanation,
        links,
        ...(extra.images.length ? { images: extra.images } : {}),
        domain,
        status: m.status,
        ...(oldN ? { oldN } : {}),
        udemy: { course: c.id, test, pos, id: uq.id },
      };
      const fb = (p.feedbacks ?? []).map((f) => toText(f));
      if (fb.some(Boolean)) {
        if (fb.length !== keys.length || fb.some((f) => !f)) errors.push(`${at}: feedbacks thiếu cho một số đáp án`);
        q.feedbacks = Object.fromEntries(keys.map((k, i) => [k, fb[i]]));
      }
      if (c.id === "kane" && !q.feedbacks) errors.push(`${at}: câu Kane không có feedbacks`);
      if (!question || options.some((o) => !o.text) || !explanation) errors.push(`${at}: đề, đáp án hoặc giải thích rỗng`);

      // Đối chiếu với bộ 810.
      if (m.status === "identical" || m.status === "revised") {
        const o = old.get(oldN);
        if (!o) errors.push(`${at}: không có câu cũ ${oldN}`);
        else {
          const oldCorrect = o.options.filter((x) => o.correct.includes(x.key)).map((x) => nrm(x.text)).sort();
          const newCorrect = options.filter((x) => correct.includes(x.key)).map((x) => nrm(x.text)).sort();
          const L = (arr) => arr.map(loose).sort().join("|");
          if (m.status === "identical") {
            if (loose(o.question) !== loose(question)) errors.push(`${at}: identical nhưng đề khác câu cũ ${oldN}`);
            if (L(o.options.map((x) => x.text)) !== L(options.map((x) => x.text))) errors.push(`${at}: identical nhưng tập đáp án khác câu cũ ${oldN}`);
            if (L(oldCorrect) !== L(newCorrect)) errors.push(`${at}: identical nhưng đáp án đúng khác câu cũ ${oldN}`);
            const exact = nrm(o.question) === nrm(question) && o.options.map((x) => nrm(x.text)).sort().join("|") === options.map((x) => nrm(x.text)).sort().join("|");
            if (!exact) punctOnly.push(n);
          }
          if (m.answerChanged) errors.push(`${at}: ccao-f-match.json ghi đổi đáp án đúng`);
        }
      }
      questions.push(q);
    });
  });
}

// Kiểm tổng.
if (questions.length !== 630) errors.push(`có ${questions.length} câu (cần 630)`);
const ns = questions.map((q) => q.n);
const dup = ns.filter((n, i) => ns.indexOf(n) !== i);
if (dup.length) errors.push(`n bị trùng: ${dup.join(", ")}`);
const olds = questions.map((q) => q.oldN).filter(Boolean);
if (new Set(olds).size !== olds.length) errors.push("oldN bị trùng");
if (olds.length !== 359) errors.push(`${olds.length} câu có oldN (cần 359 = 177 identical + 182 revised)`);
if (unknownTags.size) errors.push(`thẻ HTML chưa xử lý: ${[...unknownTags].join(", ")}`);
const leftover = questions.filter((q) => /<\/?[a-z][^>]*>|&(amp|gt|lt|quot|nbsp);/i.test(JSON.stringify([q.question, q.options, q.explanation, q.feedbacks])));
if (leftover.length) errors.push(`còn thẻ HTML hoặc entity ở câu ${leftover.map((q) => q.n).join(", ")}`);

if (errors.length) {
  console.error(`Lỗi (${errors.length}):\n- ` + errors.join("\n- "));
  process.exit(1);
}

questions.sort((a, b) => a.n - b.n);
const count = (f) => questions.filter(f).length;
const out = {
  cert: "CCAO-F",
  source:
    "Bo de Udemy lay ngay 2026-12-21: 'Practice Exams Claude Certified Associate Foundations CCAO-F' (Stephane Maarek, Abhishek Singh; 6 de x 70) va 'Claude Certified Associate - Foundations Practice Exam Pack' (Frank Kane; 3 de x 70). Tao bang scripts/udemy/build-ccao-f-source.mjs tu data/source/udemy/, xem data/source/README.md.",
  count: questions.length,
  knownIssues: [
    "HTML da chuyen sang van ban: mat in dam, nghieng; code trong backtick; link nam rieng trong links (chu cua link giu trong giai thich).",
    `Anh minh hoa trong giai thich (Maarek) bi bo khoi chu, URL ghi o images (${count((q) => q.images)} cau).`,
    "Thu tu dap an theo Udemy, khac thu tu dap an cua cau cung so trong ccao-f-810.json (bo 810 da bi xao).",
    "Cau Kane co giai thich chung (explanation) va giai thich rieng tung dap an (feedbacks, theo key).",
    ...(punctOnly.length ? [`Cau identical nhung lech dau cau so voi cau cu trong ccao-f-810.json (ccao-f-match.json bo dau cau khi so), n: ${punctOnly.join(", ")}. Chu tieng Anh lay theo file nay.`] : []),
    "domain lay tu section cua Udemy (6 domain exam guide v1.1); lech domain app da gan cho cau cu o khoang 1/4 so cau.",
  ],
  questions,
};
writeFileSync(join(root, OUT), JSON.stringify(out, null, 1) + "\n");
const by = (k) => questions.reduce((a, q) => ((a[k(q)] = (a[k(q)] ?? 0) + 1), a), {});
console.log(`Đã ghi ${OUT}: ${questions.length} câu, n ${Math.min(...ns)}–${Math.max(...ns)}, không trùng.`);
console.log("status:", by((q) => q.status), "khoá:", by((q) => q.udemy.course), "loại:", by((q) => q.type));
console.log("domain:", by((q) => q.domain));
if (punctOnly.length) console.log(`Câu identical chỉ lệch dấu câu so với ccao-f-810.json (n): ${punctOnly.join(", ")}`);
console.log(`Có ảnh: ${count((q) => q.images)} câu; có feedbacks: ${count((q) => q.feedbacks)} câu; không có link: ${count((q) => !q.links.length)} câu.`);

// Kiểm lại độc lập trên file vừa ghi: đáp án đúng và chữ đáp án khớp dữ liệu thô của Udemy 100%.
{
  const written = rd(OUT).questions;
  const raw = new Map();
  for (const c of COURSES) for (const t of rd(c.file).tests) for (const uq of t.questions) raw.set(`${c.id}:${uq.id}`, uq);
  const bad = [];
  for (const q of written) {
    const uq = raw.get(`${q.udemy.course}:${q.udemy.id}`);
    const want = uq.correct_response.map((l) => l.toUpperCase()).sort().join(",");
    if (want !== [...q.correct].sort().join(",")) bad.push(`${q.n}: đáp án đúng ${q.correct} khác Udemy ${want}`);
    if (uq.prompt.answers.length !== q.options.length) bad.push(`${q.n}: số đáp án khác Udemy`);
    uq.prompt.answers.forEach((a, i) => {
      if (loose(toText(a)) !== loose(q.options[i].text) || q.options[i].key !== String.fromCharCode(65 + i)) bad.push(`${q.n}: đáp án ${i + 1} khác Udemy`);
    });
  }
  if (bad.length) {
    console.error(`Kiểm lại thất bại:\n- ${bad.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`Kiểm lại: ${written.length}/630 câu có đáp án đúng và thứ tự đáp án khớp Udemy.`);
}
