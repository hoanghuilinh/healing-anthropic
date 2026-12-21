// Tạo file nháp cho một lô câu CCAO-F bộ Udemy từ data/source/ccao-f-udemy.json (npm run udemy:build-ccao-f).
//   npm run enrich:prepare-udemy -- 1 25        (câu n 1–25, id ccao-f-0001 … ccao-f-0025)
//   npm run enrich:prepare-udemy -- --lot 1     (lô số 1 = câu 1–25, lô k = câu 25k-24 … 25k; xem docs/CCAO-F-UDEMY-PLAN.md)
// Kết quả: data/drafts/ccao-f-udemy/0001-0025.json theo schema Question (src/lib/types.ts).
//
// Phần lấy từ Udemy (không sửa): stem.en, steps[].en (câu sắp xếp thứ tự), options[].en theo thứ tự Udemy, answer,
// domain (section của Udemy), original.explanationEn (câu Kane: giải thích chung + giải thích từng đáp án), sources.
// Phần làm giàu tiếng Việt:
//   - status "identical": điền sẵn mọi trường từ câu cũ trong src/data/questions/ccao-f/team/ (original.oldN), đáp án
//     ghép theo nội dung sang thứ tự Udemy. Không có TODO, trừ skill khi domain Udemy khác domain cũ.
//   - status "revised": như trên, nhưng ghi "TODO (bản cũ: ...)" ở chỗ chữ tiếng Anh đổi: stem.vi nếu đề đổi,
//     options[i].vi và why nếu đáp án đó đổi chữ, cặp keywords không còn nguyên văn.
//   - status "new": TODO như enrich:prepare.
// Viết xong: chuyển sang src/data/questions/ccao-f/udemy/0001-0025.json (giai đoạn 3, xem docs/CCAO-F-UDEMY-PLAN.md).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CERTS } from "../../src/data/certs.ts";
import type { Question } from "../../src/lib/types.ts";

const root = join(import.meta.dirname, "..", "..");
const LOT = 25;
const args = process.argv.slice(2);
let from: number, to: number;
const lotAt = args.indexOf("--lot");
if (lotAt >= 0) {
  const k = Number(args[lotAt + 1]);
  from = (k - 1) * LOT + 1;
  to = k * LOT;
} else {
  from = Number(args[0]);
  to = Number(args[1] ?? args[0]);
}

type Src = {
  n: number;
  type: string;
  question: string;
  options: { key: string; text: string }[];
  correct: string[];
  explanation: string;
  links: { text: string; href: string }[];
  images?: string[];
  domain: string;
  status: "identical" | "revised" | "new";
  oldN?: number;
  udemy: { course: "maarek" | "kane"; test: number; pos: number; id: number };
  feedbacks?: Record<string, string>;
};
const srcPath = join(root, "data", "source", "ccao-f-udemy.json");
if (!existsSync(srcPath)) {
  console.error("Chưa có data/source/ccao-f-udemy.json, chạy npm run udemy:build-ccao-f trước.");
  process.exit(1);
}
const bank: Src[] = JSON.parse(readFileSync(srcPath, "utf8")).questions;
const maxN = Math.max(...bank.map((q) => q.n));
if (!from || !to || to < from || from > maxN) {
  console.error("Cách dùng: npm run enrich:prepare-udemy -- <từ> <đến>   hoặc   -- --lot <số lô>");
  console.error(`  ví dụ: npm run enrich:prepare-udemy -- 1 25   (n từ 1 tới ${maxN})`);
  process.exit(1);
}
to = Math.min(to, maxN);

const cert = CERTS.find((c) => c.code === "CCAO-F")!;
const teamDir = join(root, "src", "data", "questions", "ccao-f", "team");
const team = new Map<number, Question>();
if (existsSync(teamDir))
  for (const f of readdirSync(teamDir).filter((f) => f.endsWith(".json")))
    for (const q of JSON.parse(readFileSync(join(teamDir, f), "utf8")) as Question[]) team.set(q.original!.n, q);

// So chữ: bỏ khác biệt dấu câu, hoa thường, khoảng trắng (giống scripts/udemy/match-ccao-f.mjs).
const loose = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const grams = (s: string) => {
  const t = ` ${loose(s)} `;
  const g = new Set<string>();
  for (let i = 0; i + 3 <= t.length; i++) g.add(t.slice(i, i + 3));
  return g;
};
const jaccard = (a: Set<string>, b: Set<string>) => {
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter || 1);
};
/** Ghép đáp án mới với đáp án cũ: trùng chữ trước, còn lại ghép tham lam theo 3-gram. Trả về chỉ số cũ cho mỗi đáp án mới. */
function pairOptions(news: string[], olds: string[]): number[] {
  const map = new Array<number>(news.length).fill(-1);
  const used = new Set<number>();
  news.forEach((t, i) => {
    const j = olds.findIndex((o, k) => !used.has(k) && loose(o) === loose(t));
    if (j >= 0) {
      map[i] = j;
      used.add(j);
    }
  });
  const pairs: [number, number, number][] = [];
  news.forEach((t, i) => olds.forEach((o, j) => map[i] < 0 && !used.has(j) && pairs.push([jaccard(grams(t), grams(o)), i, j])));
  pairs.sort((p, q) => q[0] - p[0]);
  for (const [, i, j] of pairs) {
    if (map[i] >= 0 || used.has(j)) continue;
    map[i] = j;
    used.add(j);
  }
  return map;
}

const isOrdering = (q: Src) => q.options.every((o) => /^\d(\s*,\s*\d)+$/.test(o.text.trim()));
function splitSteps(question: string) {
  const parts = question.trim().split(/\n+\((\d+)\)\s*/);
  const steps: string[] = [];
  for (let i = 1; i < parts.length; i += 2) steps.push(parts[i + 1].trim());
  return { head: parts[0].trim(), steps };
}

const warnings: string[] = [];
const stats = { identical: 0, revised: 0, new: 0, todoSkill: 0 };

function draft(q: Src) {
  const id = `ccao-f-${String(q.n).padStart(4, "0")}`;
  const multi = q.type === "MULTIPLE_CHOICE";
  const ordering = isOrdering(q);
  const split = ordering ? splitSteps(q.question) : { head: q.question.trim(), steps: [] };
  const explanationEn = q.feedbacks
    ? `${q.explanation.trim()}\n\n${q.options.map((o) => `Option ${o.key}: ${q.feedbacks![o.key]}`).join("\n\n")}`
    : q.explanation.trim();
  const base = {
    id,
    source: "team" as const,
    original: { n: q.n, udemy: q.udemy, ...(q.oldN ? { oldN: q.oldN } : {}), explanationEn, notes: [] as string[] },
    cert: "CCAO-F" as const,
    domain: q.domain,
  };
  const sources = q.links.filter((l) => /^https:\/\//.test(l.href)).map((l) => ({ title: l.text.trim(), url: l.href }));
  const old = q.oldN ? team.get(q.oldN) : undefined;
  stats[q.status]++;
  if (q.status !== "new" && !old) warnings.push(`${id}: không thấy câu cũ ${q.oldN} trong team/, làm như câu mới`);

  if (!old) {
    const keywordPair = { stem: "TODO cụm trong đề", option: "TODO cụm trong đáp án đúng" };
    return {
      ...base,
      skill: `TODO (kỹ năng của domain ${q.domain}: ${cert.domains.find((d) => d.id === q.domain)!.skills!.map((s) => s.id).join(", ")})`,
      type: multi ? "multi" : "single",
      stem: { en: split.head, vi: "TODO" },
      ...(ordering ? { steps: split.steps.map((en) => ({ en, vi: "TODO" })) } : {}),
      options: q.options.map((o) => ({ key: o.key, en: o.text.trim(), vi: ordering ? o.text.trim() : "TODO", why: "TODO" })),
      answer: q.correct,
      keywords: ordering ? [] : multi ? [keywordPair, { ...keywordPair }] : [keywordPair],
      tip: "TODO",
      asks: "TODO",
      lessonRef: "TODO",
      trapTags: [] as string[],
      sources,
    };
  }

  // Câu identical / revised: lấy phần làm giàu từ câu cũ, đáp án ghép theo nội dung.
  const todo = (oldText: string) => `TODO (bản cũ: ${oldText})`;
  const stemSame = loose(old.stem.en) === loose(split.head);
  const map = pairOptions(q.options.map((o) => o.text), old.options.map((o) => o.en));
  const options = q.options.map((o, i) => {
    const oo = old.options[map[i]];
    const isRight = q.correct.includes(o.key);
    if (!oo) return { key: o.key, en: o.text.trim(), vi: "TODO", why: "TODO" };
    if (old.answer.includes(oo.key) !== isRight) warnings.push(`${id}: đáp án ${o.key} ghép với đáp án cũ ${oo.key} nhưng khác đúng/sai, kiểm tay`);
    const same = loose(oo.en) === loose(o.text);
    return { key: o.key, en: o.text.trim(), vi: same ? oo.vi : todo(oo.vi), why: same ? oo.why : todo(oo.why) };
  });
  const steps = ordering
    ? split.steps.map((en, i) => {
        const os = old.steps?.[i];
        return { en, vi: os && loose(os.en) === loose(en) ? os.vi : todo(os?.vi ?? "") };
      })
    : undefined;
  const correctText = options.filter((o) => q.correct.includes(o.key)).map((o) => o.en.toLowerCase());
  const keywords = old.keywords.map((k) =>
    split.head.toLowerCase().includes(k.stem.toLowerCase()) && correctText.some((t) => t.includes(k.option.toLowerCase()))
      ? k
      : { stem: todo(k.stem), option: todo(k.option) },
  );
  const skills = cert.domains.find((d) => d.id === q.domain)!.skills!;
  let skill = old.skill;
  if (!skill || !skills.some((s) => s.id === skill)) {
    stats.todoSkill++;
    skill = `TODO (domain Udemy ${q.domain} khác domain cũ ${old.domain}, kỹ năng cũ ${old.skill}; chọn: ${skills.map((s) => s.id).join(", ")})`;
  }
  return {
    ...base,
    skill,
    type: multi ? "multi" : "single",
    stem: { en: split.head, vi: stemSame ? old.stem.vi : todo(old.stem.vi) },
    ...(steps ? { steps } : {}),
    options,
    answer: q.correct,
    keywords,
    tip: old.tip,
    asks: old.asks,
    lessonRef: old.lessonRef,
    trapTags: old.trapTags,
    sources,
  };
}

const list = bank.filter((q) => q.n >= from && q.n <= to).sort((a, b) => a.n - b.n).map(draft);
const pad = (n: number) => String(n).padStart(4, "0");
const outDir = join(root, "data", "drafts", "ccao-f-udemy");
mkdirSync(outDir, { recursive: true });
const out = join(outDir, `${pad(from)}-${pad(to)}.json`);
if (existsSync(out)) {
  console.error(`Đã có ${out}, không ghi đè.`);
  process.exit(1);
}
writeFileSync(out, JSON.stringify(list, null, 2) + "\n");
const todoCount = list.filter((q) => JSON.stringify(q).includes("TODO")).length;
console.log(`Đã tạo ${out} (${list.length} câu: ${stats.identical} identical, ${stats.revised} revised, ${stats.new} mới; ${todoCount} câu còn TODO, ${stats.todoSkill} câu phải chọn lại skill vì domain Udemy khác domain cũ).`);
if (warnings.length) console.warn(`Cần xem:\n- ${warnings.join("\n- ")}`);
console.log(`Viết xong thì chuyển sang src/data/questions/ccao-f/udemy/${pad(from)}-${pad(to)}.json (xem docs/CCAO-F-UDEMY-PLAN.md).`);
