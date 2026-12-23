// Sinh src/data/lessons/meta.json (slug, domain, tiêu đề) từ nội dung bài học: npm run lessons:meta
import { writeFileSync } from "node:fs";
import { LESSONS } from "../src/data/lessons/index.ts";

writeFileSync("src/data/lessons/meta.json", JSON.stringify(LESSONS.map(({ slug, domain, title }) => ({ slug, domain, title })), null, 1) + "\n");
console.log(`meta.json: ${LESSONS.length} bài`);
