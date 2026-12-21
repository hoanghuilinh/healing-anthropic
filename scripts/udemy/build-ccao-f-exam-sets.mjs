/**
 * Tạo src/data/examSets.json (bộ đề con của CCAO-F theo đề gốc trên Udemy) từ data/source/ccao-f-udemy.json.
 * Mỗi đề Udemy (Maarek 1–6, Kane 1–3) là một bộ đề con; câu xếp theo vị trí trong đề gốc.
 *
 *   npm run udemy:exam-sets-ccao-f
 */
import { readFileSync, writeFileSync } from "node:fs";

const src = JSON.parse(readFileSync("data/source/ccao-f-udemy.json", "utf8"));
const COURSES = {
  maarek: { name: "Maarek", code: "ccao-f-udemy-maarek" },
  kane: { name: "Kane", code: "ccao-f-udemy-kane" },
};

const groups = new Map();
for (const q of src.questions) {
  const id = `${q.udemy.course}-${q.udemy.test}`;
  if (!groups.has(id)) groups.set(id, { course: q.udemy.course, test: q.udemy.test, items: [] });
  groups.get(id).items.push(q);
}

const order = Object.keys(COURSES);
const result = {};
for (const g of [...groups.values()].sort((a, b) => order.indexOf(a.course) - order.indexOf(b.course) || a.test - b.test)) {
  const c = COURSES[g.course];
  if (!c) throw new Error(`khoá lạ: ${g.course}`);
  const items = g.items.sort((a, b) => a.udemy.pos - b.udemy.pos);
  result[`${g.course}-${g.test}`] = {
    code: `${c.code}-${String(g.test).padStart(2, "0")}`,
    name: `${c.name} ${g.test}`,
    total: items.length,
    questions: items.map((q) => q.n),
  };
}

writeFileSync("src/data/examSets.json", JSON.stringify(result, null, 2) + "\n");
console.log(Object.entries(result).map(([k, v]) => `${k}: ${v.questions.length}`).join(", "));
