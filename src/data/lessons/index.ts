import { CERTS } from "../certs.ts";
import ccarF from "./ccar-f.json" with { type: "json" };
import ccarP from "./ccar-p.json" with { type: "json" };
import ccdvF from "./ccdv-f.json" with { type: "json" };
import ccdvP from "./ccdv-p.json" with { type: "json" };
import { DEPTH } from "./depth/index.ts";
import { FEATURES } from "./features.ts";
import { AI_FLUENCY, MODELS_CONTEXT, RESPONSIBLE_USE } from "./others.ts";
import { PROJECTS_SKILLS } from "./projects-skills.ts";
import { PROMPTING } from "./prompting.ts";
import { RELIABILITY } from "./reliability.ts";
import type { CertCode } from "@/lib/types.ts";
import type { Lesson } from "./types.ts";
import { V11_LESSONS } from "./v11.ts";

export type { Lesson };

// Domain id là duy nhất giữa các chứng chỉ, nên thứ tự domain của mọi chứng chỉ nối lại vẫn đúng cho từng chứng chỉ.
const DOMAIN_ORDER = CERTS.flatMap((c) => c.domains.map((d) => d.id));

/** Bài học của 4 chứng chỉ mới: mỗi kỹ năng chính thức một bài, slug "<domain>/<kỹ năng>", phần đào sâu nằm sẵn trong bài. */
const OTHER_CERTS = [...ccdvF, ...ccdvP, ...ccarF, ...ccarP] as Lesson[];

/** Mọi bài học, xếp theo thứ tự domain trong certs.ts (sort ổn định); phần đào sâu ghép theo slug. */
export const LESSONS: Lesson[] = [...PROMPTING, ...RELIABILITY, ...FEATURES, ...MODELS_CONTEXT, ...AI_FLUENCY, ...PROJECTS_SKILLS, ...RESPONSIBLE_USE, ...V11_LESSONS, ...OTHER_CERTS]
  .map((l) => (DEPTH[l.slug] ? { ...l, depth: DEPTH[l.slug] } : l))
  .sort((a, b) => DOMAIN_ORDER.indexOf(a.domain) - DOMAIN_ORDER.indexOf(b.domain));

/**
 * Bài học của một chứng chỉ: bài không có trường cert, nên xét theo domain của bài (domain id duy nhất giữa các chứng chỉ).
 * Chứng chỉ chưa có bài học trả mảng rỗng.
 */
export function lessonsFor(code: CertCode): Lesson[] {
  const domains = new Set(CERTS.find((c) => c.code === code)?.domains.map((d) => d.id));
  return LESSONS.filter((l) => domains.has(l.domain));
}

/** Bài học dạy một kỹ năng (ưu tiên bài có kỹ năng này đứng đầu). */
export function lessonForSkill(domain: string, skill: string | undefined): Lesson | undefined {
  if (!skill) return undefined;
  const inDomain = LESSONS.filter((l) => l.domain === domain && l.skills.includes(skill));
  return inDomain.find((l) => l.skills[0] === skill) ?? inDomain[0];
}

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

/** Tốc độ đọc giả định: khoảng 180 tiếng (âm tiết) mỗi phút cho tiếng Việt có thuật ngữ. */
export const WORDS_PER_MINUTE = 180;

export function lessonText(l: Lesson): string {
  const d = l.depth;
  return [
    l.summary,
    ...l.keyPoints,
    ...l.whenToUse,
    ...l.whenNot,
    l.example.situation,
    l.example.approach,
    ...(d ? d.trapNotes.flatMap((t) => [t.trap, t.spot]) : l.traps),
    ...l.recap,
    ...(d
      ? [...d.why, ...d.contrasts.flatMap((c) => [c.situation, c.wrong, c.right]), ...d.confusions.flatMap((c) => [c.with, c.diff]), ...d.checklist]
      : []),
  ].join(" ");
}

/** Ước lượng phút đọc. */
export function readingMinutes(l: Lesson): number {
  return Math.max(1, Math.round(lessonText(l).split(/\s+/).length / WORDS_PER_MINUTE));
}
