// Cập nhật docs/ENRICHMENT-PROGRESS.md: câu team nào đã làm giàu, câu nào chưa, theo từng chứng chỉ.
//   npm run enrich:progress
// CCAO-F: bộ Udemy (630 câu của data/source/ccao-f-udemy.json, câu ở src/data/questions/ccao-f/udemy/);
// chứng chỉ khác: dữ liệu gốc data/source/<mã>-nxskillup.json, câu ở <mã>/team/ (tổng số câu lấy từ file gốc).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CERTS } from "../../src/data/certs.ts";

const root = join(import.meta.dirname, "..", "..");

function sourceTotal(slug: string): { file: string; total: number } | null {
  const file = slug === "ccao-f" ? "ccao-f-udemy.json" : `${slug}-nxskillup.json`;
  const path = join(root, "data", "source", file);
  if (!existsSync(path)) return null;
  const raw = JSON.parse(readFileSync(path, "utf8"));
  const list = (Array.isArray(raw) ? raw : raw.questions) as { n: number }[];
  // Câu thêm từ đề Udemy mới (npm run udemy:exam-sets) nối tiếp số cuối của file nguồn.
  const updates = JSON.parse(readFileSync(join(root, "data", "source", "udemy-updates.json"), "utf8")) as Record<string, { n: number }[]>;
  return { file, total: Math.max(0, ...[...list, ...(updates[slug] ?? [])].map((q) => q.n)) };
}

function section(code: string, slug: string, TOTAL: number): { md: string; summary: string } {
  const teamDir = join(root, "src", "data", "questions", slug, slug === "ccao-f" ? "udemy" : "team");
  const done = new Map<number, { file: string; domain: string; type: string }>();
  if (existsSync(teamDir)) {
    for (const f of readdirSync(teamDir).filter((f) => f.endsWith(".json"))) {
      for (const q of JSON.parse(readFileSync(join(teamDir, f), "utf8"))) done.set(q.original.n, { file: f, domain: q.domain, type: q.type });
    }
  }

  const ranges: string[] = [];
  let start: number | null = null;
  for (let n = 1; n <= TOTAL + 1; n++) {
    const has = done.has(n) && n <= TOTAL;
    if (has && start === null) start = n;
    if (!has && start !== null) {
      ranges.push(start === n - 1 ? `${start}` : `${start}–${n - 1}`);
      start = null;
    }
  }
  let next = 1;
  while (done.has(next)) next++;

  const byDomain: Record<string, number> = {};
  for (const v of done.values()) byDomain[v.domain] = (byDomain[v.domain] ?? 0) + 1;

  const rows: string[] = [];
  for (let s = 1; s <= TOTAL; s += 50) {
    const e = Math.min(s + 49, TOTAL);
    let c = 0;
    for (let n = s; n <= e; n++) if (done.has(n)) c++;
    rows.push(`| ${s}–${e} | ${c}/${e - s + 1} | ${c === e - s + 1 ? "xong" : c ? "đang làm" : ""} |`);
  }

  const pct = Math.round((done.size / TOTAL) * 100);
  const md = `- Đã xong: **${done.size}/${TOTAL}** câu (${pct}%).
- Các khoảng đã xong: ${ranges.length ? ranges.join(", ") : "chưa có"}.
- Câu tiếp theo cần làm: **${next <= TOTAL ? next : "hết"}**.
- Theo domain: ${Object.entries(byDomain).sort((a, b) => b[1] - a[1]).map(([d, c]) => `${d} ${c}`).join(", ") || "chưa có"}.

| Khoảng | Đã xong | Trạng thái |
|---|---|---|
${rows.join("\n")}
`;
  return { md, summary: `${code} ${done.size}/${TOTAL}, câu tiếp theo ${next <= TOTAL ? next : "hết"}` };
}

type Part = { code: string; slug: string; total: number; file: string; md: string };
const list: Part[] = [];
const summaries: string[] = [];
for (const c of CERTS) {
  const slug = c.code.toLowerCase();
  const src = sourceTotal(slug);
  if (!src) continue;
  const { md, summary } = section(c.code, slug, src.total);
  summaries.push(summary);
  list.push({ code: c.code, slug, total: src.total, file: src.file, md });
}
const md = `# Tiến độ làm giàu câu hỏi

> File này do \`npm run enrich:progress\` tạo ra. Đừng sửa tay; chạy lại lệnh sau mỗi lô.
${list
  .map(
    (p) => `
## ${p.code}: ${p.slug === "ccao-f" ? "bộ Udemy" : "Bộ đề chính"} (${p.total} câu, \`data/source/${p.file}\`)

Nháp: \`${p.slug === "ccao-f" ? "npm run enrich:prepare-udemy -- --lot <k>" : `npm run enrich:prepare -- --cert ${p.slug} <từ> <đến>`}\`.

${p.md}`,
  )
  .join("")}`;
writeFileSync(join(root, "docs", "ENRICHMENT-PROGRESS.md"), md);
console.log(`Đã cập nhật docs/ENRICHMENT-PROGRESS.md: ${summaries.join("; ")}.`);
