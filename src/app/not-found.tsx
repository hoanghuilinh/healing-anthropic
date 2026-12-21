import type { Metadata } from "next";
import Link from "next/link";
import { House, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { PageHeader } from "@/components/PageHeader.tsx";
import { DEFAULT_CERT } from "@/lib/nav.ts";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

/** Trang 404: hiện trong khung trang của app (thanh bên, chế độ sáng / tối), thay cho trang mặc định tiếng Anh của Next.js. */
export default function NotFound() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Không tìm thấy trang"
        description="Đường dẫn có thể đã đổi hoặc gõ nhầm. Chọn một mục ở thanh bên, hoặc quay về một trong hai trang dưới đây."
      />
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/">
            <House data-icon="inline-start" aria-hidden />
            Về Trang chủ
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/practice/${DEFAULT_CERT}`}>
            <ListChecks data-icon="inline-start" aria-hidden />
            Luyện tập
          </Link>
        </Button>
      </div>
    </div>
  );
}
