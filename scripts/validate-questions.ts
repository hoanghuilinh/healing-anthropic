// Kiểm tra dữ liệu câu hỏi: chạy `npm run validate` (cũng chạy tự động trước `npm run build`).
// Chạy bằng node --experimental-strip-types (Node 22.6+), không cần cài thêm gì.
// Cấu trúc: questions/<cert>.json, questions/<cert>/ai/<domain>.json, questions/<cert>/team/<từ>-<đến>.json.
// Mỗi chứng chỉ kiểm theo domain, kỹ năng, bài học và dữ liệu gốc của chính nó (CCAO-F: ccao-f-810.json;
// chứng chỉ khác: data/source/<mã>-nxskillup.json nếu có).
// CCAO-F bộ Udemy (questions/ccao-f/udemy/<từ>-<đến>.json, id ccao-f-0001…): mọi câu có original.udemy được so với
// data/source/ccao-f-udemy.json (đề, các bước, đáp án theo thứ tự Udemy, đáp án đúng, vị trí trên Udemy).
// Đặt CCAO_F_UDEMY_ONLY=1 (giai đoạn 3, docs/CCAO-F-UDEMY-PLAN.md) thì mọi câu CCAO-F phải thuộc bộ Udemy.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CERTS } from "../src/data/certs.ts";
import { TRAP_TAGS, type Question } from "../src/lib/types.ts";
import { CONFUSABLE_PAIRS, GLOSSARY } from "../src/data/glossary.ts";
import { LESSONS, lessonsFor, readingMinutes } from "../src/data/lessons/index.ts";
import { PREP_TASKS } from "../src/data/prep.ts";

const dir = join(import.meta.dirname, "..", "src", "data", "questions");
const errors: string[] = [];
// Cảnh báo: không chặn build, chỉ in ra để xem lại.
const warnings: string[] = [];
// Ngưỡng lộ đáp án qua độ dài (giống scripts/audit-vi-length.mjs).
const LENGTH_MARGIN = 1.1;

// Bài học: slug duy nhất, domain hợp lệ, thuật ngữ có trong bảng thuật ngữ.
const lessonSlugs = new Set(LESSONS.map((l) => l.slug));
if (lessonSlugs.size !== LESSONS.length) errors.push("bài học: có slug bị trùng");
const termIds = new Set(GLOSSARY.map((t) => t.id));
// Domain id là duy nhất giữa các chứng chỉ, nên bài học thuộc chứng chỉ có domain của bài (bài học không có trường cert).
const certOfDomain = new Map(CERTS.flatMap((c) => c.domains.map((d) => [d.id, c] as const)));
if (certOfDomain.size !== CERTS.reduce((n, c) => n + c.domains.length, 0)) errors.push("certs.ts: có domain id trùng giữa các chứng chỉ");
/** Slug bài học của từng chứng chỉ (rỗng: chứng chỉ chưa có bài học, câu không cần lessonRef). */
const lessonsOf = new Map(CERTS.map((c) => [c.code, new Set(lessonsFor(c.code).map((l) => l.slug))]));
for (const p of CONFUSABLE_PAIRS) {
  for (const id of [p.a, p.b]) if (!termIds.has(id)) errors.push(`thuật ngữ dễ nhầm: "${id}" không có trong bảng thuật ngữ`);
  if (p.a === p.b) errors.push(`thuật ngữ dễ nhầm: cặp "${p.a}" trùng chính nó`);
}
for (const l of LESSONS) {
  const lc = certOfDomain.get(l.domain);
  const lcSkills = new Set((lc?.domains ?? []).flatMap((d) => (d.skills ?? []).map((s) => s.id)));
  if (!lc) errors.push(`bài ${l.slug}: domain "${l.domain}" không thuộc chứng chỉ nào trong certs.ts`);
  if (!l.skills?.length) errors.push(`bài ${l.slug}: thiếu skills (kỹ năng chính thức)`);
  for (const s of l.skills ?? []) if (lc && !lcSkills.has(s)) errors.push(`bài ${l.slug}: kỹ năng "${s}" không có trong ${lc.code}`);
  for (const t of l.terms) if (!termIds.has(t)) errors.push(`bài ${l.slug}: thuật ngữ "${t}" không có trong bảng thuật ngữ`);
  if (!l.sources.length) errors.push(`bài ${l.slug}: thiếu tài liệu chính thức`);
  const d = l.depth;
  if (!d) errors.push(`bài ${l.slug}: thiếu phần đào sâu (src/data/lessons/depth)`);
  else {
    if (d.why.length < 2) errors.push(`bài ${l.slug}: cần ít nhất 2 đoạn "vì sao"`);
    if (d.contrasts.length < 1) errors.push(`bài ${l.slug}: cần ít nhất 1 ví dụ sai/đúng`);
    if (d.trapNotes.length < 2) errors.push(`bài ${l.slug}: cần ít nhất 2 bẫy kèm cách nhận ra`);
    if (d.confusions.length < 1) errors.push(`bài ${l.slug}: cần ít nhất 1 khái niệm dễ nhầm`);
    if (d.checklist.length < 3) errors.push(`bài ${l.slug}: checklist cần ít nhất 3 mục`);
  }
  const minutes = readingMinutes(l);
  if (minutes < 3 || minutes > 5) errors.push(`bài ${l.slug}: thời gian đọc ${minutes} phút, ngoài khoảng 3–5`);
}
// Việc thực hành trên Claude (trang Lộ trình): mã không trùng, bài học liên quan phải có.
for (const [code, tasks] of Object.entries(PREP_TASKS)) {
  const seen = new Set<string>();
  for (const t of tasks) {
    if (seen.has(t.id)) errors.push(`${code} thực hành: mã "${t.id}" bị trùng`);
    seen.add(t.id);
    if (!LESSONS.some((l) => l.slug === t.lesson)) errors.push(`${code} thực hành "${t.id}": không có bài ${t.lesson}`);
  }
}
const ids = new Set<string>();
let total = 0;

/** Câu team mà bản gốc chỉ có tiếng Việt (theo chứng chỉ); stem.en và options[].en là bản dịch sang tiếng Anh. */
const EN_TRANSLATED_FROM_VI: Record<string, Set<number>> = { "ccao-f": new Set([574]) };

type FileInfo = { file: string; certSlug: string; kind: "plain" | "ai" | "team" | "extra" | "udemy"; domain?: string; range?: [number, number] };
// Giai đoạn 3 của bộ Udemy: bật để chặn mọi câu CCAO-F không lấy từ data/source/ccao-f-udemy.json.
const CCAO_F_UDEMY_ONLY = process.env.CCAO_F_UDEMY_ONLY === "1";
const files: FileInfo[] = [];
const allIds = new Set<string>();
for (const entry of readdirSync(dir, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".json")) {
    files.push({ file: entry.name, certSlug: entry.name.replace(/\.json$/, ""), kind: "plain" });
  } else if (entry.isDirectory()) {
    for (const sub of readdirSync(join(dir, entry.name), { withFileTypes: true })) {
      if (!sub.isDirectory()) {
        if (sub.name.endsWith(".json")) errors.push(`${entry.name}/${sub.name}: file câu hỏi phải nằm trong ai/, team/, extra/ hoặc udemy/`);
        continue;
      }
      for (const f of readdirSync(join(dir, entry.name, sub.name)).filter((f) => f.endsWith(".json"))) {
        const file = `${entry.name}/${sub.name}/${f}`;
        if (sub.name === "ai") files.push({ file, certSlug: entry.name, kind: "ai", domain: f.replace(/\.json$/, "") });
        else if (sub.name === "team") {
          const m = /^(\d{4})-(\d{4})\.json$/.exec(f);
          if (!m) errors.push(`${file}: tên file lô team phải dạng 0001-0020.json`);
          files.push({ file, certSlug: entry.name, kind: "team", range: m ? [Number(m[1]), Number(m[2])] : undefined });
          const index = readFileSync(join(dir, entry.name, sub.name, "index.ts"), "utf8");
          if (!index.includes(`./${f}`)) errors.push(`${file}: chưa được import trong ${entry.name}/team/index.ts`);
        } else if (sub.name === "extra") {
          const m = /^(\d{4})-(\d{4})\.json$/.exec(f);
          if (!m) errors.push(`${file}: tên file bộ sưu tầm phải dạng 0001-0118.json`);
          files.push({ file, certSlug: entry.name, kind: "extra", range: m ? [Number(m[1]), Number(m[2])] : undefined });
        } else if (sub.name === "udemy" && entry.name === "ccao-f") {
          const m = /^(\d{4})-(\d{4})\.json$/.exec(f);
          if (!m) errors.push(`${file}: tên file lô Udemy phải dạng 0001-0025.json`);
          files.push({ file, certSlug: entry.name, kind: "udemy", range: m ? [Number(m[1]), Number(m[2])] : undefined });
          const indexPath = join(dir, entry.name, sub.name, "index.ts");
          if (!existsSync(indexPath) || !readFileSync(indexPath, "utf8").includes(`./${f}`)) errors.push(`${file}: chưa được import trong ${entry.name}/udemy/index.ts`);
        } else errors.push(`${file}: thư mục ${sub.name} không hợp lệ (chỉ ai/, team/, extra/; CCAO-F thêm udemy/)`);
      }
    }
  }
}

// Dữ liệu gốc của câu team (theo chứng chỉ), để kiểm tra đáp án và nội dung không bị đổi.
// CCAO-F: data/source/ccao-f-810.json (câu 1–810; câu từ 811 chưa có nguồn). Chứng chỉ khác: data/source/<mã>-nxskillup.json
// (mảng câu cùng cấu trúc n, question, options, correct, explanation, links), có thể chưa có.
const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
type SourceQ = { question: string; options: { key: string; text: string }[]; correct: string[] };
const TEAM_SOURCE_FILE: Record<string, string> = { "ccao-f": "ccao-f-810.json" };
const teamBanks = new Map<string, { file: string; max: number; byN: Map<number, SourceQ> } | null>();
function teamBank(slug: string) {
  if (teamBanks.has(slug)) return teamBanks.get(slug)!;
  const file = TEAM_SOURCE_FILE[slug] ?? `${slug}-nxskillup.json`;
  const path = join(import.meta.dirname, "..", "data", "source", file);
  let bank: { file: string; max: number; byN: Map<number, SourceQ> } | null = null;
  if (existsSync(path) || TEAM_SOURCE_FILE[slug]) {
    try {
      const raw = JSON.parse(readFileSync(path, "utf8"));
      const list = (Array.isArray(raw) ? raw : raw.questions) as (SourceQ & { n: number })[];
      const byN = new Map(list.map((q) => [q.n, q]));
      bank = { file, max: Math.max(0, ...byN.keys()), byN };
    } catch {
      errors.push(`không đọc được data/source/${file}`);
    }
  }
  teamBanks.set(slug, bank);
  return bank;
}

// Dữ liệu gốc của bộ đề sưu tầm CCAO-F, để kiểm tra đáp án và chữ tiếng Anh không bị đổi.
const extraBank = new Map<number, { q: string; opts: { k: string; t: string }[]; ans: string[] }>();
try {
  const raw = JSON.parse(readFileSync(join(import.meta.dirname, "..", "data", "source", "ccao-f-extra-118.json"), "utf8"));
  for (const q of raw.questions) extraBank.set(q.n, q);
} catch {
  errors.push("không đọc được data/source/ccao-f-extra-118.json");
}

// Dữ liệu gốc bộ Udemy CCAO-F (npm run udemy:build-ccao-f), để kiểm câu có original.udemy.
type UdemySrc = SourceQ & { n: number; type: string; domain: string; udemy: { course: string; test: number; pos: number; id: number } };
let udemyBank: Map<number, UdemySrc> | null = null;
function udemySource(): Map<number, UdemySrc> {
  if (udemyBank) return udemyBank;
  try {
    const raw = JSON.parse(readFileSync(join(import.meta.dirname, "..", "data", "source", "ccao-f-udemy.json"), "utf8"));
    udemyBank = new Map((raw.questions as UdemySrc[]).map((q) => [q.n, q]));
  } catch {
    errors.push("không đọc được data/source/ccao-f-udemy.json");
    udemyBank = new Map();
  }
  return udemyBank;
}
/** So một câu bộ Udemy với data/source/ccao-f-udemy.json: chữ tiếng Anh, thứ tự đáp án, đáp án đúng phải khớp 100%. */
function checkUdemy(q: Question, err: (m: string) => void) {
  const u = q.original?.udemy;
  const src = udemySource().get(q.original?.n ?? NaN);
  if (!src) return err(`không có câu ${q.original?.n} trong data/source/ccao-f-udemy.json`);
  if (!u || u.course !== src.udemy.course || u.test !== src.udemy.test || u.pos !== src.udemy.pos || u.id !== src.udemy.id)
    err(`original.udemy khác bản gốc (gốc: ${src.udemy.course} đề ${src.udemy.test} câu ${src.udemy.pos}, id ${src.udemy.id})`);
  if ((src.type === "MULTIPLE_CHOICE" ? "multi" : "single") !== q.type) err(`type khác bản gốc (${src.type})`);
  if (src.options.map((o) => o.key).join(",") !== (q.options ?? []).map((o) => o.key).join(",")) err("danh sách đáp án khác bản gốc Udemy");
  if ([...src.correct].sort().join(",") !== [...(q.answer ?? [])].sort().join(",")) err(`đáp án đúng khác bản gốc Udemy (gốc: ${src.correct.join(",")})`);
  for (const o of q.options ?? []) {
    const so = src.options.find((x) => x.key === o.key);
    if (so && norm(so.text) !== norm(o.en)) err(`đáp án ${o.key}: chữ tiếng Anh khác bản gốc Udemy`);
  }
  // Câu sắp xếp: phần đầu đề ở stem.en, các bước (1)…(n) ở steps.
  const full = q.steps ? [q.stem.en, ...q.steps.map((s, i) => `(${i + 1}) ${s.en}`)].join(" ") : q.stem.en;
  if (norm(src.question) !== norm(full ?? "")) err("stem.en (và steps) khác đề gốc Udemy");
  if (src.domain !== q.domain) warnings.push(`${q.id}: domain "${q.domain}" khác section của Udemy ("${src.domain}")`);
}

const perCert: Record<string, number> = {};
for (const { file, certSlug, kind, domain: fileDomain, range } of files) {
  const list = JSON.parse(readFileSync(join(dir, file), "utf8")) as Question[];
  const expectedCert = certSlug.toUpperCase();
  perCert[expectedCert] = (perCert[expectedCert] ?? 0) + list.length;
  const cert = CERTS.find((c) => c.code === expectedCert);
  if (!cert) errors.push(`${file}: không có chứng chỉ ${expectedCert} trong certs.ts`);

  for (const q of list) {
    total++;
    allIds.add(q.id);
    const at = `${file} › ${q.id ?? "(thiếu id)"}`;
    const err = (m: string) => errors.push(`${at}: ${m}`);

    if (JSON.stringify(q).includes("TODO")) err("còn chỗ TODO chưa điền");
    if (kind === "ai") {
      if (!/^[a-z]+-[a-z]-ai-\d{3}$/.test(q.id)) err("id câu tự viết phải dạng ccao-f-ai-001");
      if (q.source !== "ai") err(`source phải là "ai"`);
    }
    if (kind === "udemy") {
      const m = /^ccao-f-(\d{4})$/.exec(q.id);
      const n = m ? Number(m[1]) : NaN;
      if (!m) err("id câu bộ Udemy phải dạng ccao-f-0001 (n trong data/source/ccao-f-udemy.json)");
      if (q.source !== "team") err(`source phải là "team"`);
      if (!q.original || q.original.n !== n) err("original.n phải bằng số trong id");
      if (!q.original?.udemy) err("thiếu original.udemy");
      if (!q.original?.explanationEn) err("thiếu original.explanationEn");
      if (range && (n < range[0] || n > range[1])) err(`số ${n} nằm ngoài khoảng của file`);
    }
    if (q.original?.udemy && q.cert === "CCAO-F") checkUdemy(q, err);
    else if (CCAO_F_UDEMY_ONLY && expectedCert === "CCAO-F") err("CCAO_F_UDEMY_ONLY: câu CCAO-F phải thuộc bộ Udemy (có original.udemy)");
    if (kind === "team" && !q.original?.udemy) {
      // CCAO-F giữ 3 chữ số (ccao-f-001, sang 4 chữ số từ 1000); chứng chỉ khác luôn 4 chữ số (ccdv-f-0001).
      const ccao = certSlug === "ccao-f";
      const m = new RegExp(`^${certSlug}-(\\d{${ccao ? "3,4" : "4"}})$`).exec(q.id);
      const n = m ? Number(m[1]) : NaN;
      if (!m) err(`id câu team phải dạng ${certSlug}-${ccao ? "001" : "0001"} (số gốc)`);
      if (q.source !== "team") err(`source phải là "team"`);
      if (!q.original || q.original.n !== n) err("original.n phải bằng số trong id");
      if (!q.original?.explanationEn) err("thiếu original.explanationEn");
      if (range && (n < range[0] || n > range[1])) err(`số ${n} nằm ngoài khoảng của file`);
      const bank = teamBank(certSlug);
      const src = bank?.byN.get(n);
      // Câu gốc chỉ có tiếng Việt: chữ tiếng Anh là bản dịch (ghi trong original.notes), không so với bản gốc.
      const enFromVi = EN_TRANSLATED_FROM_VI[certSlug]?.has(n) ?? false;
      if (!bank) warnings.push(`${at}: chưa có dữ liệu gốc data/source/${certSlug}-nxskillup.json, không so được với bản gốc`);
      if (bank && n <= bank.max && src) {
        const keysSrc = src.options.map((o) => o.key).join(",");
        if (keysSrc !== (q.options ?? []).map((o) => o.key).join(",")) err("danh sách đáp án khác bản gốc");
        if ([...src.correct].sort().join(",") !== [...(q.answer ?? [])].sort().join(",")) err(`đáp án đúng khác bản gốc (gốc: ${src.correct.join(",")})`);
        if (!q.steps) for (const o of q.options ?? []) {
          const so = src.options.find((x) => x.key === o.key);
          if (so && !enFromVi && norm(so.text) !== norm(o.en)) err(`đáp án ${o.key}: chữ tiếng Anh khác bản gốc`);
        }
        if (!enFromVi && !norm(src.question).startsWith(norm(q.stem.en).slice(0, 60))) err("stem.en không khớp phần đầu đề gốc");
      } else if (bank && n <= bank.max) err(`không tìm thấy câu ${n} trong dữ liệu gốc (${bank.file})`);
    }
    if (kind === "extra") {
      const m = /^[a-z]+-[a-z]-x-(\d{3})$/.exec(q.id);
      const n = m ? Number(m[1]) : NaN;
      if (!m) err("id câu sưu tầm phải dạng ccao-f-x-001 (số gốc trong bộ)");
      if (q.source !== "extra") err(`source phải là "extra"`);
      if (q.set !== "extra") err(`set phải là "extra"`);
      if (!q.original || q.original.n !== n) err("original.n phải bằng số trong id");
      if (range && (n < range[0] || n > range[1])) err(`số ${n} nằm ngoài khoảng của file`);
      const src = extraBank.get(n);
      if (!src) err(`không tìm thấy câu ${n} trong dữ liệu gốc của bộ sưu tầm`);
      else {
        if (src.opts.map((o) => o.k).join(",") !== (q.options ?? []).map((o) => o.key).join(",")) err("danh sách đáp án khác bản gốc");
        if ([...src.ans].sort().join(",") !== [...(q.answer ?? [])].sort().join(",")) err(`đáp án đúng khác bản gốc (gốc: ${src.ans.join(",")})`);
        for (const o of q.options ?? []) {
          const so = src.opts.find((x) => x.k === o.key);
          if (so && norm(so.t) !== norm(o.en)) err(`đáp án ${o.key}: chữ tiếng Anh khác bản gốc`);
        }
        // Câu sắp xếp đã làm giàu: các bước (1)…(n) tách ra `steps`, phần đầu đề giữ trong stem.en.
        if (q.steps) {
          if (!norm(src.q).startsWith(norm(q.stem.en))) err("stem.en không khớp phần đầu đề gốc");
          q.steps.forEach((s, i) => {
            if (!norm(src.q).includes(`(${i + 1}) ${norm(s.en)}`)) err(`bước ${i + 1}: chữ tiếng Anh khác đề gốc`);
          });
        } else if (norm(src.q) !== norm(q.stem.en)) err("stem.en khác đề gốc");
      }
    }
    if (!q.id) err("thiếu id");
    else if (ids.has(q.id)) err("id bị trùng");
    else ids.add(q.id);
    if (q.cert !== expectedCert) err(`cert là ${q.cert}, nhưng file thuộc ${expectedCert}`);
    if (cert && !cert.domains.some((d) => d.id === q.domain)) err(`domain "${q.domain}" chưa khai báo cho ${expectedCert}`);
    const domainSkills = cert?.domains.find((d) => d.id === q.domain)?.skills;
    if (domainSkills?.length) {
      if (!q.skill) err("thiếu skill (kỹ năng chính thức của domain)");
      else if (!domainSkills.some((s) => s.id === q.skill)) err(`skill "${q.skill}" không thuộc domain ${q.domain}`);
    } else if (q.skill) err(`skill "${q.skill}": domain ${q.domain} chưa khai báo kỹ năng`);
    if (fileDomain && q.domain !== fileDomain) err(`domain là "${q.domain}" nhưng nằm trong file ${fileDomain}.json`);
    for (const s of q.sources ?? []) if (!s.title || !/^https:\/\//.test(s.url)) err(`source không hợp lệ: ${s.url}`);
    if (!q.stem?.en || !q.stem?.vi) err("stem thiếu en hoặc vi");

    const keys = new Set<string>();
    for (const o of q.options ?? []) {
      if (keys.has(o.key)) err(`đáp án ${o.key} bị trùng`);
      keys.add(o.key);
      if (!o.en || !o.vi) err(`đáp án ${o.key} thiếu en hoặc vi`);
      if (!o.why) err(`đáp án ${o.key} thiếu giải thích (why)`);
    }
    if ((q.options?.length ?? 0) < 2) err("cần ít nhất 2 đáp án");
    // Tối đa 6 đáp án A–F (một số câu NxSkillUp có 6 đáp án, chọn 3 hoặc 4).
    if ((q.options?.length ?? 0) > 6) err("tối đa 6 đáp án (A–F)");
    for (const o of q.options ?? []) if (!/^[A-F]$/.test(o.key)) err(`key đáp án "${o.key}" không hợp lệ (A–F)`);

    const answer = q.answer ?? [];
    for (const a of answer) if (!keys.has(a)) err(`answer ${a} không có trong options`);
    if (q.type === "single" && answer.length !== 1) err("single phải có đúng 1 đáp án đúng");
    if (q.type === "multi" && answer.length < 2) err("multi phải có từ 2 đáp án đúng");

    const correctText = q.options.filter((o) => answer.includes(o.key)).map((o) => o.en.toLowerCase());
    if (q.steps) {
      const n = q.steps.length;
      if (n < 3) err("câu thứ tự cần ít nhất 3 bước");
      for (const s of q.steps) if (!s.en || !s.vi) err("bước thiếu en hoặc vi");
      for (const o of q.options) {
        const seq = o.en.split(",").map((x) => Number(x.trim()));
        const ok = seq.length === n && new Set(seq).size === n && seq.every((x) => x >= 1 && x <= n);
        if (!ok) err(`đáp án ${o.key} không phải một thứ tự hợp lệ của 1..${n}`);
      }
      if (q.type !== "single") err("câu thứ tự phải là single");
    }
    const stems = (q.keywords ?? []).map((k) => k.stem.toLowerCase());
    if (new Set(stems).size !== stems.length) err("hai cặp từ khoá dùng trùng cụm trong đề (chỉ hiện được một số)");
    for (const k of q.keywords ?? []) {
      if (!q.stem.en.toLowerCase().includes(k.stem.toLowerCase())) err(`từ khoá "${k.stem}" không có trong stem.en`);
      if (!correctText.some((t) => t.includes(k.option.toLowerCase()))) err(`từ khoá "${k.option}" không có trong đáp án đúng`);
    }
    for (const t of q.trapTags ?? []) if (!(t in TRAP_TAGS)) err(`trapTag "${t}" không hợp lệ`);
    // lessonRef chỉ bắt buộc khi chứng chỉ đã có bài học; chưa có bài học thì để "" (không hiện nút "Học lại bài").
    const certLessons = lessonsOf.get(expectedCert as Question["cert"]) ?? new Set<string>();
    for (const f of ["tip", "asks"] as const) if (!q[f]) err(`thiếu ${f}`);
    if (certLessons.size && !q.lessonRef) err("thiếu lessonRef");
    if ((cert?.status === "active" || !certLessons.size) && q.lessonRef && !certLessons.has(q.lessonRef))
      err(`lessonRef "${q.lessonRef}" chưa có bài học của ${expectedCert}`);
    // Bản tiếng Việt không được làm lộ đáp án qua độ dài khi bản tiếng Anh không lộ:
    // đáp án đúng ngắn nhất dài hơn mọi đáp án sai trên 10% ở tiếng Việt nhưng không ở tiếng Anh.
    if (!q.steps && q.options.length && answer.length < q.options.length) {
      const right = q.options.filter((o) => answer.includes(o.key));
      const wrong = q.options.filter((o) => !answer.includes(o.key));
      const ratio = (k: "en" | "vi") =>
        Math.min(...right.map((o) => (o[k] ?? "").length)) / Math.max(...wrong.map((o) => (o[k] ?? "").length));
      const vi = ratio("vi"), en = ratio("en");
      if (vi > LENGTH_MARGIN && en <= LENGTH_MARGIN)
        warnings.push(`${q.id}: bản tiếng Việt lộ đáp án qua độ dài (vi ${vi.toFixed(2)}, en ${en.toFixed(2)}); dịch đáp án sai đầy đủ hơn hoặc rút gọn đáp án đúng`);
    }
  }
}

// Bộ đề con theo đề gốc NxSkillUp (scripts/nxskillup/match-exams.mjs): câu phải có thật, không trùng trong một đề.
{
  const examSets = JSON.parse(readFileSync(join(dir, "..", "examSets.json"), "utf8")) as Record<string, { questions: number[]; total: number }>;
  for (const [id, e] of Object.entries(examSets)) {
    const ids = e.questions.map((n) => `ccao-f-${String(n).padStart(3, "0")}`);
    if (new Set(ids).size !== ids.length) errors.push(`src/data/examSets.json › ${id}: có câu bị trùng`);
    if (ids.length > e.total) errors.push(`src/data/examSets.json › ${id}: nhiều câu hơn đề gốc (${e.total})`);
    for (const q of ids) if (!allIds.has(q)) errors.push(`src/data/examSets.json › ${id}: không có câu ${q}`);
  }
}

if (errors.length) {
  console.error(`Dữ liệu câu hỏi có ${errors.length} lỗi:\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log(`OK: ${total} câu hỏi hợp lệ.`, perCert);
if (warnings.length) {
  console.warn(`Cảnh báo (${warnings.length}, không chặn build; xem thêm: npm run audit:vi):\n- ` + warnings.join("\n- "));
}
