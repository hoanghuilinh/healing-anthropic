import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, ExternalLink, Lightbulb, X } from "lucide-react";
import { ReadToggle } from "@/components/LessonRead.tsx";
import { LessonTerms } from "@/components/TermInfo.tsx";
import { SectionTitle } from "@/components/PageHeader.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { CERTS, certSlug, getCert } from "@/data/certs.ts";
import { termsFor } from "@/data/glossary.ts";
import { getLesson, lessonsFor, readingMinutes } from "@/data/lessons/index.ts";
import { QUESTIONS } from "@/data/questions/index.ts";

export function generateStaticParams() {
  // Chỉ bài học của chính chứng chỉ (xét theo domain); chứng chỉ chưa có bài học thì không tạo trang nào.
  return CERTS.filter((c) => c.status === "active").flatMap((c) => lessonsFor(c.code).map((l) => ({ cert: certSlug(c.code), slug: l.slug.split("/") })));
}

type Params = Promise<{ cert: string; slug: string[] }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lesson = getLesson((await params).slug.join("/"));
  return { title: lesson ? lesson.title : "Bài học" };
}

export default async function LessonPage({ params }: { params: Params }) {
  const p = await params;
  const cert = getCert(p.cert);
  const lesson = getLesson(p.slug.join("/"));
  if (!cert || !lesson || cert.status === "soon") notFound();
  const certLessons = lessonsFor(cert.code);
  if (!certLessons.includes(lesson)) notFound();

  const slug = certSlug(cert.code);
  const d = lesson.depth;
  const domain = cert.domains.find((d) => d.id === lesson.domain);
  const questions = QUESTIONS[cert.code].filter((q) => q.lessonRef === lesson.slug);
  const terms = termsFor(cert.code).filter((t) => lesson.terms.includes(t.id));
  const inDomain = certLessons.filter((l) => l.domain === lesson.domain);
  const i = certLessons.indexOf(lesson);
  const prev = certLessons[i - 1];
  const next = certLessons[i + 1];

  const list = "m-0 flex list-disc flex-col gap-2 pl-5";
  const link = "text-foreground underline underline-offset-4";

  return (
    <article className="flex flex-col gap-8 text-sm leading-7 sm:text-base">
      <header className="flex flex-col gap-2">
        <nav aria-label="Vị trí" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <Link href={`/lessons/${slug}`} className={link}>
            Bài học {cert.code}
          </Link>
          <ChevronRight className="size-3" aria-hidden />
          <span>{domain?.name.vi}</span>
        </nav>
        <h1 className="m-0 text-xl leading-tight font-semibold tracking-tight sm:text-2xl">{lesson.title}</h1>
        <p className="m-0 text-xs text-muted-foreground tabular-nums">
          {readingMinutes(lesson)} phút đọc · {questions.length} câu luyện tập
        </p>
        <p className="m-0 text-base text-muted-foreground sm:text-lg">{lesson.summary}</p>
      </header>

      <section className="flex flex-col gap-3">
        <SectionTitle>Ý chính</SectionTitle>
        <ul className={list}>
          {lesson.keyPoints.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>

      {d && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Vì sao lại như vậy</SectionTitle>
          {d.why.map((x) => (
            <p key={x} className="m-0">
              {x}
            </p>
          ))}
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card size="sm">
          <CardContent className="flex flex-col gap-3">
            <SectionTitle className="text-base">Khi nào dùng</SectionTitle>
            <ul className={list}>
              {lesson.whenToUse.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex flex-col gap-3">
            <SectionTitle className="text-base">Khi nào không</SectionTitle>
            <ul className={list}>
              {lesson.whenNot.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>Ví dụ tình huống</SectionTitle>
        <Card size="sm">
          <CardContent className="flex flex-col gap-3">
            <p className="m-0">
              <strong className="font-medium">Tình huống: </strong>
              {lesson.example.situation}
            </p>
            <p className="m-0">
              <strong className="font-medium">Cách làm: </strong>
              {lesson.example.approach}
            </p>
          </CardContent>
        </Card>
      </section>

      {d && d.contrasts.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>So sánh cách làm sai và đúng</SectionTitle>
          <div className="flex flex-col gap-4">
            {d.contrasts.map((c) => (
              <div key={c.situation} className="flex flex-col gap-2">
                <p className="m-0 font-medium">{c.situation}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <p className="m-0 flex gap-2 rounded-2xl bg-destructive/10 p-3">
                    <X className="mt-1.5 size-4 shrink-0 text-destructive" aria-hidden />
                    <span>
                      <strong className="font-medium text-destructive">Sai: </strong>
                      {c.wrong}
                    </span>
                  </p>
                  <p className="m-0 flex gap-2 rounded-2xl bg-success/10 p-3">
                    <Check className="mt-1.5 size-4 shrink-0 text-success" aria-hidden />
                    <span>
                      <strong className="font-medium text-success">Đúng: </strong>
                      {c.right}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionTitle>Bẫy hay gặp khi thi</SectionTitle>
        {d ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {d.trapNotes.map((t) => (
              <li key={t.trap} className="flex flex-col gap-1 rounded-2xl border bg-card p-3">
                <strong className="font-medium">{t.trap}</strong>
                <span className="text-muted-foreground">Cách nhận ra: {t.spot}</span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className={list}>
            {lesson.traps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
      </section>

      {d && d.confusions.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Dễ nhầm với</SectionTitle>
          <dl className="m-0 flex flex-col gap-3">
            {d.confusions.map((c) => (
              <div key={c.with} className="flex flex-col gap-0.5">
                <dt className="font-medium">{c.with}</dt>
                <dd className="m-0 text-muted-foreground">{c.diff}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {d && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Checklist áp dụng</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {d.checklist.map((x) => (
              <li key={x} className="flex gap-2">
                <Check className="mt-1.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex gap-3 rounded-2xl bg-muted/50 p-4">
        <Lightbulb className="mt-1.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <div className="flex flex-col gap-2">
          <strong className="font-medium">Nhớ nhanh</strong>
          <ul className={list}>
            {lesson.recap.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      {terms.length > 0 && (
        <section className="flex flex-col gap-2">
          <strong className="font-medium">Thuật ngữ liên quan</strong>
          <LessonTerms terms={terms} slug={slug} />
        </section>
      )}

      <section className="flex flex-col gap-2">
        <strong className="font-medium">Tài liệu chính thức</strong>
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {lesson.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 ${link}`}>
                {s.title}
                <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        {questions.length > 0 && (
          <Button size="lg" asChild>
            <Link href={`/practice/${slug}?lesson=${encodeURIComponent(lesson.slug)}`}>
              Luyện {questions.length} câu của bài này
            </Link>
          </Button>
        )}
        <ReadToggle slug={lesson.slug} />
      </div>

      {inDomain.length > 1 && (
        <section className="flex flex-col gap-2">
          <strong className="font-medium">Cùng domain</strong>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {inDomain
              .filter((l) => l.slug !== lesson.slug)
              .map((l) => (
                <li key={l.slug}>
                  <Link href={`/lessons/${slug}/${l.slug}`} className={link}>
                    {l.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}

      <nav aria-label="Bài trước và bài sau" className="grid gap-2 sm:grid-cols-2">
        {prev ? (
          <Button variant="outline" size="lg" className="min-w-0 justify-start" asChild>
            <Link href={`/lessons/${slug}/${prev.slug}`}>
              <ChevronLeft data-icon="inline-start" aria-hidden />
              <span className="truncate">{prev.title}</span>
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button variant="outline" size="lg" className="min-w-0 justify-end" asChild>
            <Link href={`/lessons/${slug}/${next.slug}`}>
              <span className="truncate">{next.title}</span>
              <ChevronRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        )}
      </nav>
    </article>
  );
}
