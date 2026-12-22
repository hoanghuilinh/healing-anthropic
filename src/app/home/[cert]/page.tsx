import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Dashboard } from "@/components/Dashboard.tsx";
import { CERTS, certSlug, getCert } from "@/data/certs.ts";
import { termsFor } from "@/data/glossary.ts";
import { lessonsFor } from "@/data/lessons/index.ts";
import { QUESTION_META } from "@/data/questions/index.ts";

export const dynamicParams = false;
export function generateStaticParams() {
  return CERTS.map((c) => ({ cert: certSlug(c.code) }));
}

export async function generateMetadata({ params }: { params: Promise<{ cert: string }> }): Promise<Metadata> {
  const cert = getCert((await params).cert);
  return { title: cert ? `Trang chủ ${cert.code}` : "Trang chủ" };
}

/** Trang chủ của một chứng chỉ (chứng chỉ mặc định dùng "/", xem navHref). */
export default async function CertHome({ params }: { params: Promise<{ cert: string }> }) {
  const cert = getCert((await params).cert);
  if (!cert) notFound();
  return (
    <Dashboard cert={cert} questions={QUESTION_META[cert.code]} lessonCount={lessonsFor(cert.code).length} termCount={termsFor(cert.code).length} />
  );
}
