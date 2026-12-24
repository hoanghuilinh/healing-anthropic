"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CERTS, certSlug } from "@/data/certs.ts";
import { HOME_SECTION, navHref, navLabel, parsePath } from "@/lib/nav.ts";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";
import { BrandLogo } from "./BrandLogo.tsx";
import { AppSidebar } from "./AppSidebar.tsx";
import { FocusContext } from "./FocusMode.tsx";
import { TOPBAR_SLOT } from "./topbarSlot.ts";
import { PlanBar } from "./PlanBar.tsx";

/** Cookie do SidebarProvider ghi mỗi khi người dùng thu / mở thanh bên. */
const SIDEBAR_COOKIE = "sidebar_state";

/**
 * Khung trang: thanh bên bên trái, thanh trên cùng (nút thu / mở, vị trí trang), nội dung và chân trang.
 * Nội dung mọi trang cùng một độ rộng (`max-w-4xl`, căn giữa vùng còn lại) nên chuyển trang không bị co dãn;
 * trừ Luyện tập khi người học chọn bố cục rộng: `data-wide` (hai cột) hoặc `data-frame` (khung cố định vừa màn hình).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  // Lựa chọn thu / mở của người dùng (nhớ qua cookie). Đọc sau khi hydrate để HTML tĩnh không phụ thuộc cookie.
  const [userOpen, setUserOpen] = useState(true);
  useEffect(() => {
    const saved = document.cookie.match(new RegExp(`(?:^|; )${SIDEBAR_COOKIE}=(true|false)`))?.[1];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc cookie một lần sau hydrate
    if (saved) setUserOpen(saved === "true");
  }, []);

  // Chế độ tập trung (đang thi thử): thu thanh bên, người dùng vẫn mở lại được trong lúc đó.
  const [focus, setFocusState] = useState(false);
  const [focusOpen, setFocusOpen] = useState(false);
  const setFocus = useCallback((on: boolean) => {
    setFocusState(on);
    setFocusOpen(false);
  }, []);

  const { section, cert } = parsePath(usePathname());
  // Màu thương hiệu theo chứng chỉ: data-cert trên <html> để cả Dialog, Select, Popover đổi màu theo.
  useEffect(() => {
    document.documentElement.dataset.cert = cert;
  }, [cert]);

  return (
    <FocusContext.Provider value={setFocus}>
      <SidebarProvider open={focus ? focusOpen : userOpen} onOpenChange={focus ? setFocusOpen : setUserOpen}>
        <AppSidebar />
        <SidebarInset className="min-w-0 has-data-wide:overflow-x-clip has-data-frame:h-dvh has-data-frame:overflow-hidden">
          <TopBar />
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 has-data-wide:max-w-6xl has-data-wide:gap-4 has-data-wide:py-4 sm:px-6 sm:py-8 sm:has-data-wide:py-4 has-data-frame:min-h-0 has-data-frame:max-w-none has-data-frame:gap-0 has-data-frame:p-0 sm:has-data-frame:p-0">
            {/* Đang làm bài thi (chế độ tập trung) thì ẩn để không phân tán. */}
            {!focus && <PlanBar section={section} cert={cert} />}
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </FocusContext.Provider>
  );
}

/** Thanh trên cùng của vùng nội dung: nút thu / mở thanh bên và vị trí trang (chứng chỉ, mục). */
function TopBar() {
  const pathname = usePathname();
  const { section, cert } = parsePath(pathname);
  const code = CERTS.find((c) => certSlug(c.code) === cert)!.code;
  const label = navLabel(section);
  // Trang con của một mục (một bài học): mục là link, trang con không có tên riêng ở đây.
  const isSubpage = !!section && pathname.split("/").filter(Boolean).length > 2;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarTrigger size="icon" className="-ml-1" />
        </TooltipTrigger>
        <TooltipContent side="bottom">Thanh bên (Ctrl + B)</TooltipContent>
      </Tooltip>
      {/* Dưới lg thanh bên ẩn trong Sheet: hiện logo để trang vẫn có nhận diện. Từ lg đã có huy hiệu chứng chỉ ở thanh bên. */}
      <Link href={navHref({ section: "" }, cert)} aria-label="CertPrep, Trang chủ" className="flex items-center gap-2 rounded-md font-semibold tracking-tight text-foreground no-underline outline-none focus-visible:ring-3 focus-visible:ring-ring/30 lg:hidden">
        <BrandLogo className="size-6" />
        <span className="hidden sm:inline">CertPrep</span>
      </Link>
      <Separator orientation="vertical" className="mr-1 data-vertical:h-4 data-vertical:self-center" />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap">
          {section ? (
            <>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink asChild>
                  <Link href={navHref({ section: "" }, cert)} className="no-underline">
                    {code}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem>
                {isSubpage ? (
                  <BreadcrumbLink asChild>
                    <Link href={navHref({ section }, cert)} className="no-underline">
                      {label}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </>
          ) : (
            <BreadcrumbItem>
              <BreadcrumbPage>{pathname === "/" || pathname.startsWith(`/${HOME_SECTION}/`) ? "Trang chủ" : "CertPrep"}</BreadcrumbPage>
            </BreadcrumbItem>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div id={TOPBAR_SLOT} className="ml-auto flex shrink-0 items-center gap-2" />
    </header>
  );
}
