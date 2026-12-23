"use client";

import { useMemo } from "react";
import { hasGlossary } from "@/data/glossary.ts";
import { lessonMetaFor } from "@/data/lessons/meta.ts";
import { EXAM_SETS } from "@/data/questionSets.ts";
import type { ExamRecord } from "@/lib/exam.ts";
import { buildPlan, dailyActivity, isPlan, planKey, type PlanState } from "@/lib/plan.ts";
import { lastResults } from "@/lib/practice.ts";
import { useHydrated, useNow, useStoredValue, type Attempt } from "@/lib/storage.ts";
import type { Cert, QuestionMeta } from "@/lib/types.ts";

const NO_ATTEMPTS: Attempt[] = [];
const NO_EXAMS: ExamRecord[] = [];
const NO_READ: string[] = [];

/**
 * Lộ trình của chứng chỉ, tính lại mỗi khi dữ liệu học thay đổi.
 * `state` null: chưa thiết lập; `plan` null: chưa thiết lập, đã bỏ qua, hoặc chưa đọc được localStorage.
 */
export function usePlan(cert: Cert, questions: QuestionMeta[]) {
  const hydrated = useHydrated();
  const now = useNow();
  const state = useStoredValue<PlanState | null>(planKey(cert.code), null);
  const attempts = useStoredValue<Attempt[]>("attempts", NO_ATTEMPTS);
  const exams = useStoredValue<ExamRecord[]>("exam:history", NO_EXAMS);
  const read = useStoredValue<string[]>("lessons:read", NO_READ);

  const plan = useMemo(() => {
    if (!hydrated || !now || !isPlan(state)) return null;
    const ids = new Set(questions.map((q) => q.id));
    return buildPlan({
      cert,
      slug: cert.code.toLowerCase(),
      questions,
      lessons: lessonMetaFor(cert.code),
      readLessons: new Set(read),
      last: lastResults(attempts.filter((a) => ids.has(a.qid))),
      exams,
      examSets: EXAM_SETS,
      hasCards: hasGlossary(cert.code),
      settings: state,
      now,
    });
  }, [hydrated, now, state, cert, questions, read, attempts, exams]);

  const activity = useMemo(() => {
    const ids = new Set(questions.map((q) => q.id));
    return dailyActivity(attempts.filter((a) => ids.has(a.qid)), now);
  }, [attempts, questions, now]);

  return { hydrated, state: hydrated ? state : null, settings: isPlan(state) ? state : null, plan, activity };
}
