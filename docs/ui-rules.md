# Quy tắc giao diện (UI rules)

Mọi thay đổi giao diện phải theo file này. Phát sinh quy tắc mới thì cập nhật file này trước, rồi mới code.

Nền tảng: **shadcn/ui + Tailwind CSS v4**, preset `b1HXwyDE8` ([xem preset](https://ui.shadcn.com/create?preset=b1HXwyDE8), [trang preview](https://ui.shadcn.com/create?preset=b1HXwyDE8&item=preview)).

| Thông số | Giá trị |
|---|---|
| Style | Rhea (`radix-rhea` trong `components.json`) |
| Base color | Neutral |
| Theme, chart | Màu thương hiệu theo chứng chỉ (màu Tailwind, xem mục 2), thay cho Amber của preset |
| Font | Inter (heading và body), subset `latin` + `vietnamese` |
| Icon | Lucide (`lucide-react`) |
| Radius | Default (`--radius: 0.625rem`) |
| Menu | Default / Solid, accent Subtle |

## 1. File và nơi đặt code

- Token: `src/app/globals.css` (do shadcn sinh ra, chỉ thêm token mới khi file này cho phép).
- Component shadcn: `src/components/ui/`. Thêm bằng `npx shadcn@latest add <tên>`, không chép tay. Được sửa trong `ui/` để thêm variant dùng chung (ví dụ `success` của Badge); ghi lại trong mục 4.
- Component của app: `src/components/`. Ghép class bằng `cn()` từ `@/lib/utils`.
- Không còn CSS cũ: mọi kiểu dáng viết bằng class Tailwind dùng token trong `globals.css` hoặc component trong `src/components/ui/`. Không tạo lại file CSS riêng cho trang.
- Dark mode: class `.dark` trên `<html>`, quản lý bằng `next-themes` (`src/components/theme-provider.tsx`), mặc định sáng, nhớ lựa chọn gần nhất của người dùng (không có chế độ theo hệ điều hành), chọn ở chân thanh bên. Lựa chọn ghi thêm vào khoá `theme` nên đồng bộ qua tài khoản (`ThemeSync` trong `theme-provider.tsx` áp lựa chọn từ máy khác); màu thanh địa chỉ (`theme-color`) theo giao diện đang dùng.

## 2. Màu

Chỉ dùng biến của shadcn qua class Tailwind: `bg-background`, `bg-card`, `bg-muted`, `bg-primary`, `text-foreground`, `text-muted-foreground`, `text-primary-foreground`, `border-border`, `ring-ring`, `bg-destructive`, `text-destructive`, `bg-success`, `text-success`, `fill-chart-1` … `chart-5`, hoặc `var(--chart-1)` trong cấu hình biểu đồ.

**Cấm** trong component: mã hex, `rgb()`/`oklch()` viết tay, class màu Tailwind có sẵn (`text-orange-600`, `bg-green-50`, `border-amber-400`...), inline `style={{ color }}`. Inline style chỉ được dùng cho giá trị động không phải màu (ví dụ `left` của tooltip tự định vị). Thanh tiến độ dùng `Progress`, không dùng `style={{ width }}`.

| Vai trò | Token | Ghi chú |
|---|---|---|
| Nền trang | `background` | |
| Khối nội dung | `card` | Card, ô đáp án |
| Nền phụ, hover, chip | `muted`, `accent` | `accent` là xám nhạt (menu accent Subtle), không phải màu thương hiệu |
| Chữ chính / chữ phụ | `foreground` / `muted-foreground` | |
| **Màu thương hiệu** | `primary`, `primary-foreground` | Theo chứng chỉ đang học. Chỉ cho hành động chính và nhận diện (xem dưới) |
| Đúng | `success`, `success-foreground` | Token thêm ngoài preset (xem dưới) |
| Sai, xoá, lỗi | `destructive` | |
| Viền, ô nhập | `border`, `input` | |
| Focus | `ring` | |
| Biểu đồ | `chart-1` … `chart-5` | Thang màu thương hiệu, bậc 300 tới 700 (tối đảo lại) |
| Màu chứng chỉ | `cert` | Chỉ cho icon của mục nav đang mở (xem mục 6): bậc 600 (đúng màu huy hiệu), tối bậc 400 |

**Màu thương hiệu theo chứng chỉ.** Mỗi chứng chỉ một họ màu Tailwind, trùng màu huy hiệu (`public/certs/<mã>.svg`, bậc 600): CCAO-F `emerald`, CCDV-F `sky`, CCDV-P `indigo`, CCAR-F `purple`, CCAR-P `rose`. Đổi chứng chỉ thì nút chính, Checkbox, Radio, `Progress`, biểu đồ, icon nav đổi màu theo.

- Cách làm: `data-cert="<mã>"` trên `<html>` (script `certThemeScript` trong `layout.tsx` chạy trước khi trang hiện, `AppShell` cập nhật khi chuyển trang), nên cả phần hiện ngoài khung trang (Dialog, Select, Popover, Sheet) cũng đổi màu. `globals.css` khai báo mỗi chứng chỉ một khối `--brand-300` … `--brand-950` trỏ tới biến màu Tailwind (`var(--color-emerald-700)`); `primary`, `chart-*`, `sidebar-primary`, `cert` lấy từ các bậc đó. Không có mã màu tự đặt.
- Bậc màu (đã đo tương phản cho cả 5 màu): sáng `primary` bậc 700 chữ trắng (từ 5.3:1); tối `primary` bậc 400 chữ bậc 950 (từ 5.1:1). `chart-4` sáng bậc 600, tối bậc 400 (từ 3:1 trên nền card). Bậc 600 không dùng làm nền nút vì `emerald-600`, `sky-600` với chữ trắng dưới 4.5:1.
- `ring` (focus) giữ màu xám trung tính của preset: viền focus không được giống màu Đúng ở CCAO-F.
- Thêm chứng chỉ: thêm một khối `[data-cert="<mã>"]` trong `globals.css`, đo lại tương phản. **Tránh họ xanh lá và đỏ** (`green`, `emerald`, `lime`, `red`, `rose`) cho chứng chỉ mới vì trùng màu Đúng / Sai.

**Màu thương hiệu (`primary`) chỉ dùng cho:**

- Nền nhạt `bg-primary/20` đánh dấu chữ khớp khi tìm kiếm (trang Thuật ngữ).
- Một nút hành động chính mỗi khu vực: "Kiểm tra", "Câu tiếp", "Nộp bài", "Bắt đầu".
- Checkbox, Radio đang chọn; thẻ lựa chọn đề thi thử đang chọn; câu hiện tại trong bảng câu thi thử (lúc làm bài chưa có màu Đúng / Sai).
- Thanh `Progress`, huy hiệu số câu đến hạn ôn.
- Biểu đồ (qua `chart-*`).

**Trạng thái "đang chọn" và "đang xem" ở nơi có màu Đúng / Sai dùng màu trung tính, không dùng `primary`:** ô đáp án đang chọn trước khi kiểm tra (mục 7) và ô câu đang xem trong danh sách câu Luyện tập (mục 6). Lý do: CCAO-F màu `emerald` gần như trùng `success`, CCAR-P màu `rose` gần `destructive`; tách ra thì ở chứng chỉ nào "đang chọn" cũng không bị nhầm với "đúng" hay "sai".

**Không dùng `primary` làm màu chữ** (chữ thường dùng `foreground`, giữ đọc tốt ở mọi màu chứng chỉ). Link dùng `text-foreground underline underline-offset-4`; nút phụ dạng chữ dùng `Button variant="ghost"`, không dùng `variant="link"`.

**Token `success`** (đúng): thêm vào `globals.css` vì preset không có màu xanh lá; cố định, không đổi theo chứng chỉ. Sáng `oklch(0.448 0.119 151.328)` (green-800), tối `oklch(0.723 0.219 149.579)`. Sáng dùng green-800 vì chữ green-700 trên nền `bg-success/10` (Badge "Đúng", "Đạt") chỉ 4.3:1, dưới AA.

**Token `destructive`** sáng là `oklch(0.505 0.213 27.518)` (red-700), đậm hơn preset (red-600) một bậc: chữ red-600 trên nền `bg-destructive/10` (Badge "Sai", "Chưa sẵn sàng") chỉ 4:1. Tối giữ giá trị của preset. Không đổi lại hai token này về giá trị cũ. Đã khai báo trong `@theme inline` nên dùng được `bg-success`, `text-success`, `border-success`, `bg-success/10`.

## 3. Typography

Inter cho toàn site (`font-sans`). Thang chữ cố định, không tự đặt cỡ khác:

| Vai trò | Class |
|---|---|
| Tiêu đề trang (h1) | `text-2xl font-semibold tracking-tight` (mobile `text-xl`) |
| Tiêu đề mục (h2) | `text-lg font-semibold` |
| Tiêu đề card | `CardTitle` (mặc định của preset) |
| Câu hỏi (đề tiếng Anh) | `text-base font-medium leading-relaxed sm:text-lg` |
| Bản dịch đề | `text-sm leading-relaxed text-muted-foreground sm:text-base` (nhỏ hơn đề một bậc) |
| Đáp án | `text-sm sm:text-base` |
| Bản dịch đáp án | `text-xs text-muted-foreground sm:text-sm` |
| Thân bài (bài học, giải thích) | `text-sm leading-7 sm:text-base` |
| Caption, chú thích, đếm | `text-xs text-muted-foreground` |
| Số liệu stat card | `text-2xl font-semibold tabular-nums` |

Số đếm và phần trăm luôn có `tabular-nums`. Nguyên tắc chung: bản phụ luôn nhỏ hơn bản chính một bậc và dùng `text-muted-foreground`. Ba chế độ ngôn ngữ (thiết lập chung `lang`, dùng `QuestionStem` và `OptionText` trong `QuestionCard.tsx`, không tự render từng bản):

| Chế độ | Bản chính | Bản phụ |
|---|---|---|
| Song ngữ | Tiếng Anh | Tiếng Việt |
| Tiếng Anh | Tiếng Anh | Không có |
| Tiếng Việt | Tiếng Việt | Tiếng Anh, chỉ hiện khi bấm gợi ý từ khoá hoặc sau khi kiểm tra (từ khoá gạch chân trên chữ tiếng Anh, đề thi thật bằng tiếng Anh) |

Không có nút bật / tắt bản dịch riêng từng câu: chỉ một chỗ chọn ngôn ngữ để không trùng chức năng.

## 4. Component dùng cho việc gì

Không tự viết lại thứ shadcn đã có. Chưa có thì `shadcn add` trước.

| Việc | Component | Quy tắc |
|---|---|---|
| Nút | `Button` | `default` (màu thương hiệu) cho hành động chính, `outline` cho hành động phụ, `ghost` cho nút chữ hay nút icon, `destructive` cho xoá. Không quá một nút `default` trong một nhóm. |
| Ô chọn (bộ đề, domain, chứng chỉ) | `Select` | Không dùng `<select>` native. Trigger đặt `w-full` (hoặc độ rộng cố định); chevron do `SelectTrigger` tự đặt ở padding phải. Danh sách luôn bung xuống dưới ô chọn (`position="popper"`, `align="start"`, mặc định trong `ui/select.tsx`), rộng ít nhất bằng ô chọn; không dùng kiểu `item-aligned` đè lên ô. Nhãn đang chọn dài hơn ô thì rút gọn một dòng bằng dấu "…" (`truncate`, `min-w-0`, `flex-[1_1_auto]` trên `SelectValue`), chevron `flex-none` luôn hiện đủ bên phải, ô có `title` là nhãn đầy đủ; đã đặt sẵn trong `ui/select.tsx`, không tự thêm ở từng chỗ dùng. Trong menu xổ xuống vẫn hiện nhãn đầy đủ. Luôn bọc các `SelectItem` trong `<SelectGroup>`: ở style Rhea, khoảng đệm quanh option (`p-1`, đồng tâm với bo góc popup) nằm ở `SelectGroup`, thiếu nó thì option dính sát mép. Cần tìm kiếm thì dùng Combobox (`Popover` + `Command`). Ô chọn lọc có mục "Tất cả …" (bộ đề, domain) chia hai nhóm giống nhau: nhóm đầu là "Tất cả …", rồi `SelectSeparator`, rồi nhóm có `SelectLabel` ("Theo đề gốc", "Theo domain") chứa các lựa chọn cùng cấp. Ô chọn bộ đề (`SetPicker`): "Tất cả bộ đề (N câu)", dưới là Maarek 1–6, Kane 1–3; không có mục "Bộ đề chính" vì trùng "Tất cả bộ đề". |
| Ngôn ngữ hiển thị (Song ngữ / Tiếng Anh / Tiếng Việt) | `ToggleGroup type="single" variant="outline"` (`LangToggle`) | Luôn có một mục được chọn (bỏ qua giá trị rỗng). Nhãn ngắn, mỗi mục có Tooltip giải thích. Cùng nhãn ở mọi trang. |
| Chuyển tab nội dung (ví dụ trong Thống kê) | `Tabs` | |
| Đáp án một lựa chọn | `RadioGroup` dạng card | Xem mục 7 |
| Đáp án nhiều lựa chọn | `Checkbox` dạng card | Cùng trạng thái như mục 7 |
| Khối nội dung | `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`) | `size="sm"` cho stat card, ô nhỏ |
| Nhãn | `Badge` | Xem bảng Badge bên dưới |
| Tiến độ | `Progress` | |
| Xác nhận (nộp bài, bỏ lượt ôn) | `AlertDialog` | |
| Hộp thoại thông tin | `Dialog` | |
| Gợi ý khi rê chuột (nút icon) | `Tooltip` | Nút chỉ có icon bắt buộc có `aria-label` + Tooltip |
| Định nghĩa thuật ngữ trong câu | `Popover` (`TermPopover`, `w-80`) | Bấm được trên mobile (Tooltip không mở bằng chạm). Gồm tên, định nghĩa, "Đừng nhầm với"; nội dung popup chặn sự kiện bấm để không chọn đáp án |
| Menu tài khoản | `DropdownMenu` | |
| Điều hướng chính | `Sidebar` (`collapsible="icon"`) | Xem mục 6. Dưới `lg` tự thành `Sheet` bên trái. |
| Vị trí trang | `Breadcrumb` | Chỉ ở thanh trên của `AppShell` |
| Chọn chứng chỉ (thanh bên) | `DropdownMenu` | Ngoại lệ của quy tắc `Select`: cần chạy được ở thanh bên thu gọn và có mô tả hai dòng |
| Ô tìm kiếm | `Input` | |
| Phần thu gọn ("Cách tính", "Giải thích gốc") | `Collapsible` | Không dùng `<details>` |
| Đường kẻ | `Separator` | |
| Đang tải | `Skeleton` | |
| Danh sách câu (Luyện tập) | `Sheet` | Bên phải từ `lg`, từ dưới lên dưới `lg`. Xem mục 6 "Luyện tập" |

**Badge**, variant thống nhất:

| Nhãn | Variant |
|---|---|
| Domain | `secondary` |
| "Chọn 1 đáp án", "Chọn 2 đáp án" | `outline` |
| "Câu #1", "Sưu tầm #3", "AI #012" | `outline`, chữ `tabular-nums` |
| Bộ đề, "Sắp có" | `outline` |
| "Ngoài trọng tâm thi" (thuật ngữ có cờ `extended`, cạnh Badge domain ở trang Thuật ngữ) | `outline` |
| Kiểu bẫy (sau khi kiểm tra) | `outline`, chữ là tên ngắn (`trapName` trong `src/lib/types.ts`); kiểu bẫy có tên ngắn thì mô tả đầy đủ (`TRAP_TAGS`) hiện dưới nhãn dạng caption. Mô tả quá 60 ký tự bắt buộc có tên ngắn (`TRAP_SHORT`, tối đa 45 ký tự; validator kiểm tra). Biểu đồ và câu gợi ý ở Thống kê cũng dùng tên ngắn |
| Thuật ngữ trong câu (link) | `outline` |
| Đúng / Đạt | `success` (variant thêm trong `badge.tsx`: `bg-success/10 text-success`) |
| Sai / Chưa đạt | `destructive` |
| Số câu đến hạn (nav), "Yếu nhất" (Thống kê), "Đến hạn" (hàng ôn) | `default` |
| Mức sẵn sàng | `success` (gần sẵn sàng trở lên), `secondary` (đang tiến bộ), `destructive` (chưa sẵn sàng) |

## 5. Spacing và layout

- Chỉ dùng thang spacing Tailwind (bội số 4px): `1` (4), `2` (8), `3` (12), `4` (16), `6` (24), `8` (32). Không dùng giá trị lẻ kiểu `mt-[13px]`.
- Container: **mọi trang cùng một độ rộng** `mx-auto w-full max-w-4xl px-4 sm:px-6`, căn giữa vùng nội dung cạnh thanh bên (do `AppShell` đặt, trang không tự đặt `max-w` cho khung ngoài). Không chọn độ rộng theo trang: trước đây trang học `max-w-3xl` còn Trang chủ, Thống kê `max-w-5xl` làm mép trái nhảy khi chuyển trang. Đệm trên dưới `py-6 sm:py-8`.
- Khoảng cách giữa các khối lớn trong trang: `gap-6` (dùng `flex flex-col gap-6`, không dùng margin lẻ từng khối).
- Trong một nhóm: `gap-3` hoặc `gap-4`. Giữa các control cùng hàng: `gap-2`.
- **Control cùng hàng phải cao bằng nhau:** dùng size mặc định của preset (`h-8`) cho mọi Button, Select, ToggleGroup, Input trên thanh công cụ. Riêng thanh hành động cuối câu hỏi (Câu trước, Kiểm tra, Câu tiếp) dùng `size="lg"` (`h-9`) cho cả hàng. Không trộn hai size trong một hàng.
- **Thanh công cụ** (lọc, đổi cách hiển thị): `grid gap-2 *:min-w-0`, từ `sm` trở lên chia **cột bằng nhau** (`sm:grid-cols-2` hoặc `sm:grid-cols-3`), mỗi control `w-full`; dưới `sm` mỗi control một hàng. `ToggleGroup` trong ô lưới thì các mục chia đều (`grow basis-0`). Không để một control giãn chiếm phần còn lại. Nút phụ đi kèm (ví dụ "Xáo lại") không đặt trong lưới mà ở dòng đếm bên dưới ("Câu N/M", "Thẻ N/M"), bên phải. Ví dụ: Luyện tập (bộ đề, domain, ngôn ngữ) và Flashcard (domain, mặt trước, thứ tự) cùng `sm:grid-cols-3`; Thuật ngữ (tìm kiếm, domain) `sm:grid-cols-2`; Ôn câu sai và Thống kê chỉ có ô bộ đề nhưng vẫn đặt trong lưới `sm:grid-cols-2` (ô chiếm nửa trái), không để một ô chọn giãn hết chiều ngang. Ô ngôn ngữ đứng riêng (Ôn câu sai, xem lại kết quả Thi thử) giữ `LangToggle` mặc định (`w-full`, từ `sm` là `w-fit`).
- Breakpoint: chỉ dùng `sm` (640), `md` (768), `lg` (1024), `xl` (1280) của Tailwind. Kiểm tra ở 375px, 768px, 1280px.

## 6. Khung trang: thanh bên, thanh trên

Khung do `src/components/AppShell.tsx` dựng (shadcn `Sidebar`, `collapsible="icon"`); điều hướng khai báo ở `src/lib/nav.ts`.

- **Thanh bên** (`AppSidebar`), rộng 16rem, thu gọn còn 3rem (chỉ icon, rê chuột hiện Tooltip). Thu / mở bằng nút ở thanh trên hoặc Ctrl/Cmd + B; không có `SidebarRail` (mép phải không bấm, không kéo, không đổi con trỏ chuột); lựa chọn được nhớ qua cookie `sidebar_state`.
  - Đầu: **ô chọn chứng chỉ** (`DropdownMenu`, huy hiệu chứng chỉ, mã, cấp bậc). Không đặt logo CertPrep ở thanh bên: trùng vị trí và vai trò với ô chọn chứng chỉ; Trang chủ đã có mục riêng trong nav. Đổi chứng chỉ thì ở lại cùng mục (Trang chủ của chứng chỉ khác CCAO-F là `/home/<mã>`). Mọi thay đổi UI áp dụng cho cả 5 chứng chỉ, không viết riêng. Chứng chỉ chưa có nội dung: mờ, Badge `outline` "Sắp có", không chọn được.
  - Giữa: nav chia nhóm có `SidebarGroupLabel`: **Tổng quan** (Trang chủ, Về kỳ thi, Lộ trình, Thống kê), **Luyện thi** (Luyện tập, Thi thử, Ôn câu sai), **Học** (Bài học, Flashcard, Thuật ngữ). Thêm tính năng: thêm một mục vào `NAV` đúng nhóm, kèm icon trong bảng mục 8.
  - Mục đang mở: `aria-current="page"`, nổi lên như thẻ (sáng: `bg-background` + `ring-1 ring-sidebar-border` + `shadow-xs`; tối: `bg-sidebar-accent`), chữ `font-medium`. Không dùng chữ màu thương hiệu. Icon của mục đang mở tô **màu chứng chỉ** (`text-cert`, token `--cert`: bậc 600 trùng màu huy hiệu, tối bậc 400, xem mục 2). Chữ vẫn màu thường.
  - Số câu đến hạn (Ôn câu sai): `SidebarMenuBadge` nền `primary`; khi thu gọn thay bằng chấm `size-2 bg-primary` trên icon, số vẫn có trong Tooltip.
  - Hover: mục chưa mở nền `sidebar-accent` (xám, mặc định của preset). Mục đang mở giữ nền trắng, bóng đậm lên `shadow-md` (sáng); tối giữ nền `sidebar-accent`, không bóng.
  - Chân: dải chọn **Giao diện** (`ThemeToggle`): `ToggleGroup` kiểu tab, nền `bg-muted`, mục đang chọn là viên `bg-background shadow-sm`; hai mục Sáng (`Sun`, mặc định) và Tối (`Moon`), nhớ lựa chọn gần nhất. Thanh bên thu gọn thì thay bằng một nút icon đổi sáng / tối. Dưới là tài khoản: thẻ `bg-background ring-1 ring-sidebar-border shadow-xs`, rê chuột hoặc mở menu thì `shadow-md` như mục đang mở (tối: `bg-sidebar-accent`), avatar chữ cái đầu, tên, email; menu mở sang phải, trên mobile mở lên trên.
- **Dưới `lg` (1024px)** thanh bên thành `Sheet` trượt từ trái (`useIsMobile` trong `src/hooks/use-mobile.ts`), mở bằng nút ở thanh trên; bấm một mục thì Sheet tự đóng.
- **Thanh trên** của vùng nội dung: `sticky top-0 z-30 h-14 border-b bg-background/80 backdrop-blur`; nút thu / mở (icon `PanelLeft`, Tooltip "Thanh bên (Ctrl + B)"), dưới `lg` thêm logo CertPrep (`size-6`, chữ "CertPrep" từ `sm`, dẫn về Trang chủ) vì thanh bên đang ẩn, `Separator` dọc, rồi `Breadcrumb` "CCAO-F > Luyện tập" (mã chứng chỉ ẩn dưới `sm`; trang con như một bài học thì tên mục là link). Thanh dính riêng của trang (đồng hồ thi thử) đặt `top-14 z-20`.
- **Chế độ tập trung:** trang gọi `useFocusMode(true)` (`src/components/FocusMode.tsx`) thì thanh bên thu về icon, người dùng vẫn mở lại được; rời trang thì trở lại lựa chọn cũ. Đang dùng cho lúc làm bài Thi thử (bài làm tự lưu nên không cần hỏi khi rời trang).
- **Nút sang trang liên quan** (ví dụ Thuật ngữ và Flashcard): luôn đặt ở khối tiêu đề (`PageHeader` children), dạng `outline`, kèm icon của trang đích. Không dùng `default` (màu thương hiệu) vì đây là điều hướng phụ, không phải hành động chính. Thanh công cụ chỉ chứa control lọc hoặc đổi cách hiển thị.
- Mỗi trang mở đầu bằng khối tiêu đề: h1 theo thang chữ, dưới là caption mô tả ngắn (`text-sm text-muted-foreground`).
  - Trang công cụ (Luyện tập, Thi thử, Ôn câu sai, Bài học, Flashcard, Thuật ngữ, Thống kê) thêm một dòng "Khi nào dùng: …" (`PageHeader when`, `text-xs text-muted-foreground`, nhãn `font-medium text-foreground`) để người mới biết trang nằm ở đâu trong lộ trình. Không làm tour hướng dẫn bật popup từng bước.
  - Trang trống (chưa có dữ liệu) nói bước tiếp theo và có nút dẫn tới đó.
- **Thanh "Đang theo lộ trình"** (`PlanBar`, trong `AppShell`, trên nội dung trang): hiện khi người học bấm một việc ở trang Lộ trình hoặc thẻ Hôm nay (ghi vào sessionStorage `acp:plan-trail`, chỉ trong tab đang mở). Gồm icon `Route`, việc đang làm và chặng, nút `ghost` "Quay lại lộ trình" và nút icon `X` (có `aria-label`, Tooltip) để ẩn. Không hiện ở Trang chủ, Lộ trình, Thống kê và khi đang làm bài thi (chế độ tập trung).
- **Luyện tập** (`Practice`):
  - Nhận bộ lọc qua URL: `?domain=`, `?lesson=` (bài học), `?skill=` (kỹ năng, từ Thống kê và Lộ trình). Đang lọc theo bài học hoặc kỹ năng thì có dải `rounded-2xl bg-muted/50` nói đang luyện bao nhiêu câu của bài hay kỹ năng nào, kèm nút `ghost` "Luyện tất cả câu".
  - Dòng trên thanh tiến độ: nút `outline` `size="sm"` "Câu 200/810" (icon `Grid3x3`) mở **danh sách câu** (`Sheet`, `QuestionList`); cạnh nút là tiến độ thật của bộ lọc "Đã làm 200/810" (tính từ các lần trả lời đã lưu, không về 0 khi tải lại trang; không ghi phần trăm đúng vì đoán được câu đang làm đúng hay sai, xem ở Thống kê). `Progress` thể hiện số câu đã làm, không phải vị trí câu đang xem.
  - **Chế độ Xem đáp án / Tự làm** (`PracticeModeToggle`, Linh yêu cầu 2026-12-24): `ToggleGroup` `size="sm"` bên phải dòng trên thanh tiến độ (dưới `sm` xuống hàng riêng, rộng hết), nhớ ở khoá `practice:mode`, mặc định Tự làm. Xem đáp án: thẻ câu hiện sẵn đáp án đúng, vì sao đúng / sai và phần giải thích ("Đáp án: B"), không cho chọn, không ghi lần trả lời nên không đổi Đã làm, Thống kê, Ôn câu sai; có dòng caption nói rõ. Đổi về Tự làm thì ẩn đáp án ngay ở câu đang xem. Câu cuối có nút "Ẩn đáp án, tự làm từ câu 1". Không áp dụng cho Thi thử và Ôn câu sai.
  - **Bố cục** (`PracticeLayoutPicker`, Linh chốt 2026-12-24): nút `outline` "Bố cục: <tên>" (icon `LayoutPanelLeft`) ở bên phải thanh trên cùng, đặt vào `TOPBAR_SLOT` bằng portal nên luôn ở một chỗ. Bấm mở `Popover` có 4 thẻ hình thu nhỏ (`RadioGroup`), chọn là đổi ngay, giữ câu đang xem và phần giải thích vừa mở. Nhớ ở khoá `practice:layout`, dùng chung mọi chứng chỉ, mặc định Cơ bản. Chỉ có từ `xl`; hẹp hơn luôn là Cơ bản. Không áp dụng cho Thi thử và Ôn câu sai.
    - **Cơ bản** (`basic`): tiêu đề, thanh công cụ, thẻ câu hỏi một cột, cuộn cả trang.
    - **Hai cột** (`columns`, `data-wide`, `max-w-6xl`): công cụ một hàng, thẻ có đề và giải thích bên trái, đáp án bên phải; hàng chuyển câu dính đáy.
    - **Phòng thi** (`exam`, `data-frame`): khung vừa màn hình, đề và đáp án cuộn riêng, bảng bên phải (`PracticePanel`) có bộ lọc, chế độ và danh sách câu. Lưới "Tất cả" chỉ phân biệt đã làm / chưa làm để không lộ đáp án.
    - **Tập trung** (`focus`, `data-frame`): một câu giữa màn hình, đáp án lưới 2 cột, giải thích mở ở cột phải, thanh dưới đổi màu và ghi kết quả, danh sách câu trong `Popover`.
    - **Hàng chuyển câu ở đáy** (Linh chốt 2026-12-24): nền và đường kẻ tràn hết vùng nội dung, không hở hai bên; nút thẳng hàng với mép nội dung chính, không dạt ra mép màn hình để đỡ phải di chuột xa.
    - Phòng thi và Tập trung thu thanh bên về icon (`useFocusMode`). **Tính năng mới của Luyện tập phải có ở cả 4 bố cục.** Trong một hàng công cụ mọi control cao bằng nhau (`size` mặc định; Cơ bản dùng `sm` ở dòng tiến độ).
  - Danh sách câu: chú thích màu kèm số câu (Chưa làm, Đúng, Sai; không có "Đang xem" vì ô đang xem đã có vòng đen), `ToggleGroup` lọc Tất cả / Chưa làm / Sai / Đúng, ô `Input` "Tới câu số", lưới ô số chia nhóm 50 câu, nút chính "Tới câu chưa làm tiếp theo", nút `outline` "Làm lại từ đầu" (icon `RotateCcw`, chỉ hiện khi đã làm ít nhất một câu; đã làm hết thì thành nút chính). Bấm một ô thì nhảy tới câu đó và đóng Sheet; mở Sheet thì cuộn và focus ô đang xem.
  - Ô số: chưa làm `border`; đúng `border-success bg-success/10 text-success`; sai `border-destructive bg-destructive/10 text-destructive`; đang xem thêm `ring-2 ring-foreground ring-offset-2` (trung tính, không dùng `primary`: xem mục 2), `aria-current`. Mỗi ô có `aria-label` nói rõ trạng thái ("Câu 12, sai"), không chỉ dựa vào màu. Trạng thái lấy theo lần trả lời gần nhất của câu (mọi chế độ).
  - Vị trí câu đang xem được nhớ theo từng bộ lọc (chứng chỉ, bộ đề, domain hoặc bài học), lưu bằng mã câu ở khoá `practice:pos`, đồng bộ qua tài khoản như tiến độ khác. Mở lại ở giữa danh sách thì hiện dòng "Tiếp tục từ câu N" kèm nút `ghost` "Về câu 1" (chỉ chuyển câu, không xoá trạng thái).
  - **Làm lại từ đầu:** hỏi xác nhận bằng `AlertDialog`, rồi các câu của bộ lọc đang luyện về chưa làm và tới câu 1. Chỉ ghi mốc thời gian theo từng câu (khoá `practice:reset`), không xoá lịch sử trả lời, nên Thống kê, Lộ trình, Ôn câu sai giữ nguyên. Đã làm hết bộ lọc thì dưới hàng nút chuyển câu có dải "Bạn đã làm hết N câu" kèm nút này.
  - Ở chế độ Tự làm, trước khi kiểm tra, thẻ câu hỏi không hiện kết quả lần làm trước (đúng / sai, đáp án đã chọn) vì làm lộ đáp án (Linh chốt 2026-12-22). Trạng thái từng câu chỉ xem trong danh sách câu, khi người học tự mở.
- **Lộ trình** (`Roadmap`, `src/lib/plan.ts`): lộ trình ôn theo 4 giai đoạn, tự đánh dấu hoàn thành từ dữ liệu đã có (bài đã đọc, câu đã làm, điểm thi thử), người học không tự tick.
  - Thiết lập (`PlanSetup`): 3 câu hỏi bấm chọn, không bắt gõ: ngày thi (`Input type="date"` hoặc "Chưa có ngày"), số phút mỗi ngày (`ToggleGroup` 15 / 30 / 60), đã dùng Claude chưa (`ToggleGroup`). Nút chính "Tạo lộ trình", nút `ghost` "Bỏ qua, tự học". Lưu ở khoá `plan:<MÃ>` (đồng bộ qua tài khoản); đổi lại bằng nút `outline` "Đổi thiết lập" (mở `Dialog`).
  - Giai đoạn: 1 Nền tảng (mỗi domain một chặng: đọc bài học của domain, 20 câu gần nhất của domain đúng từ 70%; người đã dùng Claude thường xuyên thì đọc bài là tuỳ chọn), 2 Luyện sâu (làm hết ngân hàng câu, `DEEP_COVERAGE` trong `src/lib/plan.ts`; không còn domain dưới 70%), 3 Thi thử (chứng chỉ có đề gốc: mỗi đề gốc có một lần Đề đầy đủ từ 70%, việc kế tiếp là "Thi đề <tên>" dẫn tới `/exam/<mã>?set=<đề>`; chưa có đề gốc: 2 đề đầy đủ liên tiếp từ 70%), 4 Nước rút (7 ngày cuối trước ngày thi).
  - Mỗi giai đoạn là một `Card`, các chặng xếp dọc như stepper: xong `CircleCheck` `text-success`; đang làm ô tròn số `bg-primary text-primary-foreground` (trạng thái active); chưa tới ô tròn số `border text-muted-foreground`. Chặng đang làm mở sẵn các việc, việc kế tiếp là nút chính duy nhất; chặng khác thu gọn (`Collapsible`).
  - Dưới các giai đoạn (và dưới thẻ thiết lập khi chưa có lộ trình) là hai thẻ theo mục 6 "How to Prepare" của exam guide (`PrepCards`, dữ liệu ở `src/data/prep.ts`):
    - **Tự đánh giá theo 21 kỹ năng**: nhóm theo domain, mỗi kỹ năng một dòng trong danh sách `rounded-2xl border divide-y` (tên tiếng Việt, tên tiếng Anh `lang="en"` dạng caption), `ToggleGroup` `size="sm"` "Chưa vững / Tạm / Vững" (mỗi mục có Tooltip), dòng caption tỷ lệ đúng khi luyện tập, Badge `destructive` "Chấm Vững nhưng dưới 70%" khi tự chấm lệch kết quả, nút `ghost` `size="xs"` "Luyện kỹ năng này" (`/practice/<mã>?skill=<id>`). Lưu ở khoá `selfcheck:<MÃ>`.
    - **Thực hành trên Claude**: việc làm trên Claude thật (Project, Skill, connector, memory, chẩn đoán prompt, kiểm trích dẫn Research, chọn tính năng, chia việc người và Claude, chuẩn bị dữ liệu nhạy cảm), chia hai nhóm theo exam guide, mỗi dòng `Checkbox` kèm nhãn và nút icon `BookOpen` (Tooltip, `aria-label`) tới bài học liên quan; `Progress` "Đã làm N/M việc". Ngoại lệ của quy tắc "người học không tự tick": app không thấy được Claude của người học nên người học tự đánh dấu. Lưu ở khoá `prep:<MÃ>`.
  - Có ngày thi: chia ngày cho từng chặng, hiện ngày dự kiến xong và Badge "Đúng tiến độ" (`success`) hoặc "Chậm N chặng" (`secondary`, kèm gợi ý thêm phút học). Không có ngày thi: ước tính số ngày còn lại theo số phút mỗi ngày.
- **Thẻ "Hôm nay"** (`TodayCard`, đầu Trang chủ khi đã có lộ trình, thay danh sách "Việc nên làm hôm nay"): chặng đang làm, một việc chính với nút `default` "Tiếp tục", mục tiêu ngày (số câu theo số phút: 15 phút 10 câu, 30 phút 20 câu, 60 phút 40 câu) bằng `Progress`, chuỗi ngày học (icon `Flame`), việc phụ theo thứ tự ưu tiên (bài thi dở, câu sai đến hạn), link `ghost` "Xem lộ trình". Chưa có lộ trình thì Trang chủ hiện thẻ thiết lập; đã chọn "Bỏ qua" thì giữ giao diện cũ.
- **Flashcard** (`Flashcards`): vào là học ngay, không có lượt, lịch ôn hay tự chấm Nhớ / Chưa nhớ.
  - Thứ tự thẻ dùng chung với trang Thuật ngữ: A–Z theo tên tiếng Anh (`sortedTerms(cert)` trong `src/lib/terms.ts`), chỉ gồm thuật ngữ của chứng chỉ đang học. Không tự sắp xếp riêng ở trang nào.
  - Nút `outline` "Bảng thuật ngữ" (icon `BookA`) ở khối tiêu đề, cùng chỗ với nút `outline` "Học bằng flashcard" (icon `Layers`) của trang Thuật ngữ.
  - Thanh công cụ theo quy tắc mục 5, `sm:grid-cols-3` như Luyện tập: `Select` lọc domain, `ToggleGroup` mặt trước "Thuật ngữ / Nghĩa", `ToggleGroup` thứ tự "Mặc định / Xáo thẻ"; mỗi mục có Tooltip giải thích. Đang xáo thì dòng "Thẻ N/M" có thêm nút `ghost` `size="sm"` "Xáo lại" (icon `Shuffle`) ở bên phải. Thứ tự xáo được lưu (`cards:shuffle`), tải lại không xáo lại.
  - Nút `outline` `size="sm"` "Thẻ N/M" (icon `Grid3x3`) mở **danh sách thẻ** (`Sheet`, bên phải từ `lg`, từ dưới lên dưới `lg`): mỗi dòng số thứ tự và tên thuật ngữ theo thứ tự đang dùng, dòng đang học `ring-1 ring-primary bg-primary/5`, `aria-current`. Bấm một dòng thì tới thẻ đó và đóng Sheet.
  - Dưới là `Progress` và thẻ lật (bấm, Space, hoặc vuốt trái / phải trên màn hình cảm ứng để chuyển thẻ). Tên domain là caption `text-xs text-muted-foreground` ở góc trên bên trái thẻ, không dùng Badge (ngoại lệ của bảng Badge, để người học tập trung vào nội dung); đang lọc một domain thì ẩn. Thuật ngữ có cờ `extended` thêm "Ngoài trọng tâm thi" vào cùng dòng caption (cách bằng " · "); popup thuật ngữ thêm một dòng caption giải thích. Không ghi "Bấm để lật" trên thẻ.
  - Hàng nút `size="lg"`: "Thẻ trước" (`outline`), "Lật thẻ" (`default`), "Thẻ tiếp" (`outline`, thẻ cuối là "Về thẻ 1"); dưới `sm` hai nút bên chỉ còn icon, có `aria-label`. Một dòng hướng dẫn caption dưới hàng nút: thiết bị có chuột "Bấm vào thẻ hoặc nhấn Space để lật thẻ, phím mũi tên trái / phải để chuyển thẻ", màn hình cảm ứng (`pointer-coarse:`) "Chạm vào thẻ để lật, vuốt trái / phải để chuyển thẻ".
  - Vị trí thẻ nhớ theo từng thứ tự và domain (`cards:pos`). Flashcard vẫn nhận `?term=<mã>` để mở đúng thẻ.
  - Không có huy hiệu đến hạn cho Flashcard ở thanh bên, Trang chủ hay thẻ Hôm nay.
- Không có footer và không có dòng miễn trừ trên giao diện (đã bỏ ở chân thanh bên).
- **Trang 404** (`src/app/not-found.tsx`): hiện trong khung trang (thanh bên, sáng / tối), tiêu đề "Không tìm thấy trang", nút `default` "Về Trang chủ" (`House`) và `outline` "Luyện tập" (`ListChecks`). Không dùng trang 404 mặc định tiếng Anh của Next.js.
- **Thuật ngữ** (`Glossary`):
  - Thanh công cụ `sm:grid-cols-3`: ô tìm (`Input`), `Select` lọc (Tất cả, từng domain), `ToggleGroup` cách hiển thị "Gọn / Chi tiết" (lưu `terms:view`, mặc định Gọn). Đang lọc thì có dòng đếm "N/68 thuật ngữ".
  - Chỉ mục A–Z (`nav`, `sticky top-14 z-20 bg-background`) khi danh sách từ 10 thẻ: mỗi chữ cái một `Button ghost size="icon-sm"`, chữ không có thẻ thì `disabled`; bấm thì cuộn tới thẻ đầu tiên của chữ đó (thẻ có `scroll-mt-28` để không bị thanh trên và chỉ mục che).
  - Thẻ: tên tiếng Anh, Badge domain; định nghĩa; dòng "Đừng nhầm với <thuật ngữ>: <điểm khác>" (dữ liệu `CONFUSABLE_PAIRS` trong `src/data/glossary.ts`, hiện ở cả hai thẻ của cặp, tên thuật ngữ là link tới thẻ đó, thẻ vừa tới có `ring-2 ring-primary/40`).
  - Ví dụ song ngữ và link tài liệu chính thức (trên một dòng, tự xuống dòng khi hẹp): chế độ Chi tiết hiện sẵn; chế độ Gọn thu trong `Collapsible` với nút `ghost` `size="xs"` "Ví dụ và nguồn" (icon `ChevronDown`, xoay khi mở); đang tìm mà chữ khớp nằm trong ví dụ thì mở sẵn.
  - Tìm kiếm không phân biệt dấu (`fold` trong `src/lib/terms.ts`), phần chữ khớp tô bằng `<mark>` `rounded-sm bg-primary/20 text-foreground` (nền nhạt màu thương hiệu, chữ vẫn màu chữ thường).
  - Không có tính năng đánh dấu "Chưa nắm" thuật ngữ (Linh bỏ ngày 2026-12-22: đã có trang Thuật ngữ và popup). Không có nút "Lật thẻ này" và không liệt kê câu hỏi có dùng thuật ngữ.
  - Dòng "Đừng nhầm với" là component dùng chung `Confusables` trong `src/components/TermInfo.tsx`. Mục "Thuật ngữ liên quan" cuối bài học (`LessonTerms`) dùng lại: danh sách `rounded-2xl border divide-y`, mỗi dòng tên thuật ngữ (link tới thẻ ở trang Thuật ngữ), định nghĩa và "Đừng nhầm với" (tên thuật ngữ là link tới trang Thuật ngữ).
- **Thi thử** (`Exam`): cấu hình đề ở `src/lib/exam.ts` theo exam guide (không tự đặt số).
  - Mọi bài thi như đề thật (Linh chốt 2026-12-22): chỉ tiếng Anh, không popup thuật ngữ, đúng định dạng `EXAM_FORMATS` (CCAO-F 70 câu, 60 tính điểm, 120 phút; CCAR-F 60 câu, 120 phút). Màn chọn đề không có ô bộ đề, ô ngôn ngữ, thẻ kiểu đề hay ô "Như thi thật"; không có Đề ngắn, Đề điểm yếu (luyện điểm yếu ở Luyện tập, Ôn câu sai).
  - Màn chọn đề: mục "Như đề thật" (danh sách lưu ý), rồi mục **Chọn đề** (`ExamSetBoard`): với chứng chỉ có đề gốc thì caption "Đã đạt N/M đề", `Progress`; danh sách `rounded-2xl border divide-y`, mỗi đề gốc một dòng: tên đề, Badge (`outline` "Chưa thi"; `success` kèm `Check` hoặc `destructive` kèm `X` "Cao nhất N%"), caption lần gần nhất và số lần thi, nút `size="sm"` "Thi đề này" / "Thi lại" bắt đầu ngay. Dòng cuối "Đề ngẫu nhiên": chọn theo tỷ lệ domain từ cả ngân hàng, bỏ câu sắp xếp thứ tự. Đề gốc giữ đúng các câu của đề (kể cả câu sắp xếp, để điểm so được với đề gốc), chỉ xáo thứ tự. Một nút `default` duy nhất: đề Lộ trình chỉ tới (`?set=<đề gốc>`, dòng đó nền `bg-muted/50`), nếu không thì đề gốc đầu tiên chưa đạt, hết thì Đề ngẫu nhiên; các nút khác `outline`. Điểm tính từ lịch sử thi (`set` là đề đó, `examSetScores` trong `src/lib/exam.ts`).
  - Lúc làm bài: thanh dính có đồng hồ, "Đã làm N/M" và từ `sm` thêm "chậm N câu so với nhịp" khi chậm từ 3 câu; nhắc giờ ở mốc còn 30 và 10 phút (mốc nhỏ hơn nửa thời gian bài) bằng khối `role="status"` `rounded-2xl border bg-muted` có icon `Timer`, hiện một phút.
  - Nộp bài mở `AlertDialog` "Rà soát trước khi nộp": số câu chưa trả lời, đang đánh dấu, thời gian còn lại; hai nhóm nút số câu `outline` `size="icon-sm"` để nhảy tới câu đó.
  - Kết quả: phần trăm, "Điểm quy đổi ước tính" (thang 100–1000, mốc 720, kèm caption nói rõ là ước tính), "Cách làm bài" (3 stat card: trung bình mỗi câu, đổi đáp án từ đúng sang sai, câu làm lâu nhất), lọc xem lại thêm "Đổi đáp án" khi có. 10 câu không tính điểm có Badge `outline` "Không tính điểm".
- **Về kỳ thi** (`ExamInfoPage`, `/exam-info/<cert>`): thông tin chính thức từ exam guide, dữ liệu ở `src/data/examInfo.ts` (không viết số liệu trong component). Thứ tự: thẻ "Định dạng đề" (danh sách `dl` hai cột từ `sm`, mô tả thẻ có link PDF exam guide và ngày kiểm tra), Cách chấm điểm, Câu hỏi đo gì, 6 domain (mỗi domain một `Card`: số thứ tự và tên tiếng Anh `lang="en"`, tên tiếng Việt ở `CardDescription`, Badge `outline` tỷ lệ; danh sách kỹ năng `rounded-2xl border divide-y`; nút `ghost` "Luyện domain này"), Đăng ký thi, Quy định (lưới `Card size="sm"` `sm:grid-cols-2`), Thay đổi so với bản trước, App mô phỏng kỳ thi tới đâu. Trang Thi thử có nút `outline` "Về kỳ thi" (icon `FileText`) ở khối tiêu đề.
- **Trang chủ** là bảng điều khiển của chứng chỉ (`Dashboard`): người mới thấy thẻ giới thiệu, một nút chính "Bắt đầu luyện tập" và lộ trình 3 bước; người đã học thấy 4 stat card (mức sẵn sàng, câu đã làm, tỷ lệ đúng, thi thử gần nhất), "Việc nên làm hôm nay" (bài thi dở, câu sai đến hạn, domain yếu nhất dưới 70%, thi thử nếu quá 7 ngày, luyện câu mới; mục đầu có ô icon `bg-primary` và Badge "Nên làm trước") và tiến độ theo domain.

### Logo và huy hiệu chứng chỉ

- Logo CertPrep: SVG `public/brand/logo.svg`, chỉ hiện ở thanh trên dưới `lg`; favicon `src/app/icon.svg` (cùng file), `src/app/apple-icon.png` (180px, xuất từ SVG vì iOS không nhận SVG). Dùng qua `BrandLogo` (`src/components/BrandLogo.tsx`).
- Mỗi chứng chỉ một huy hiệu tròn, màu riêng, dạng SVG (nét ở mọi kích thước): `public/certs/<mã thường>.svg`, dùng qua `CertLogo` (`unoptimized`, Next không tối ưu SVG; `BrandLogo` cũng vậy). Hiện có: CCAO-F xanh lá, CCDV-F xanh dương, CCDV-P chàm, CCAR-F tím, CCAR-P đỏ hồng. Chứng chỉ "Sắp có" hiện `opacity-60`.
- Đây là ảnh, không phải icon: được ngoại lệ quy tắc màu ở mục 2 và quy tắc icon ở mục 8. Luôn đi kèm tên hoặc mã bằng chữ nên `alt=""`. Thêm chứng chỉ mới: thêm file SVG vào `public/certs/`.

## 7. Trạng thái ô đáp án

Toàn bộ card là vùng bấm (`<label>` gắn với `RadioGroupItem` / `Checkbox`). Control thật được ẩn bằng `sr-only` nhưng vẫn nhận focus; vòng tròn chữ cái A/B/C/D thay cho nút radio.

Bàn phím:

- Câu một đáp án: bấm chuột hoặc Space là chọn và kiểm tra ngay (giữ cách học cũ). Phím mũi tên chỉ di chuyển lựa chọn (chưa kiểm tra); khi đó hiện nút "Kiểm tra", hoặc nhấn Enter để kiểm tra.
- Câu nhiều đáp án: Tab tới từng ô, Space để chọn/bỏ, rồi bấm "Kiểm tra". Không dựa vào màu đơn thuần: trạng thái đúng/sai luôn kèm icon và chữ cho trình đọc màn hình.

| Trạng thái | Class chính |
|---|---|
| Mặc định | `rounded-2xl border bg-card p-4`, `cursor-pointer` |
| Hover | `hover:bg-muted/50` |
| Focus bàn phím | `has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30` |
| Đang chọn (chưa kiểm tra) | `border-foreground bg-muted` (trung tính, xem mục 2) |
| Đúng (sau kiểm tra) | `border-success bg-success/10`, icon `Check` `text-success`, chữ ẩn "Đáp án đúng" |
| Chọn sai | `border-destructive bg-destructive/10`, icon `X` `text-destructive`, chữ ẩn "Bạn chọn, sai" |
| Đáp án đúng bị bỏ sót | `border-success border-dashed` |
| Đáp án đúng ở chế độ Xem đáp án | như Đúng, chữ ẩn "Đáp án đúng"; đáp án còn lại giữ chữ rõ, không mờ |
| Khoá (đã kiểm tra, thi đã nộp) | không hover, `cursor-default`; đáp án không liên quan `opacity-70` |
| Disabled | `opacity-50 cursor-not-allowed` |

Ký hiệu A/B/C/D: ô tròn `size-6 rounded-full border text-xs font-medium`, đổi màu theo trạng thái của card (đang chọn: `border-foreground bg-foreground text-background`).

## 8. Icon

- Chỉ dùng `lucide-react`. Không emoji, không ký tự (`← → ↗ ✓ ✗ ▾`), không SVG tự vẽ, không thư viện khác.
- Trong câu chữ cũng không dùng ký tự mũi tên: viết bằng lời ("mốc 1, 3 rồi 7 ngày", "Từ thuật ngữ sang nghĩa"). Link dạng "Luyện domain này" đặt icon `ChevronRight` (`data-icon="inline-end"`) thay cho `→`.
- Kích thước: `size-4` (16px) trong nút, control, dòng chữ thường; `size-5` (20px) cạnh tiêu đề và số lớn. Riêng trong `Badge` và dòng caption `text-xs` dùng `size-3` (preset Badge tự ép `size-3`). Button của preset đã tự đặt `size-4` cho svg.
- Màu theo `currentColor`; icon trang trí có `aria-hidden`. Icon đứng trước chữ trong nút thêm `data-icon="inline-start"`, sau chữ thêm `data-icon="inline-end"`.
- Bảng dùng chung:

| Việc | Icon |
|---|---|
| Câu trước / Câu tiếp, Thẻ trước / Thẻ tiếp | `ChevronLeft` / `ChevronRight` |
| Từ khoá đề dẫn tới đáp án | `ArrowRight` |
| Đúng / Sai | `Check` / `X` |
| Đánh dấu câu (thi thử) | `Flag` |
| Dừng lượt ôn / lượt học | `SquareStop` |
| Học bằng flashcard | `Layers` |
| Thử lại khi lỗi tải | `RotateCw` |
| Đăng nhập / đăng xuất | `LogIn` / `LogOut` |
| Kết quả đúng / sai (tiêu đề) | `CircleCheck` / `CircleX` |
| Mẹo nhớ | `Lightbulb` |
| Gợi ý từ khoá | `Highlighter` |
| Bản dịch | `Languages` |
| Tài liệu chính thức | `ExternalLink` |
| Bài học | `BookOpen` |
| Báo lỗi | `Bug` |
| Thu / mở thanh bên | `PanelLeft` |
| Trang chủ | `House` |
| Mở menu chọn (chứng chỉ, tài khoản) | `ChevronsUpDown` |
| Sáng / tối | `Sun` / `Moon` |
| Thời gian thi, chế độ Thi thử | `Timer` |
| Chế độ Luyện tập / Theo domain | `ListChecks` / `LayoutGrid` |
| Chế độ Ôn câu sai, làm lại từ đầu | `RotateCcw` |
| Thuật ngữ / Thống kê | `BookA` / `ChartColumn` |
| Bố cục Luyện tập | `LayoutPanelLeft` |
| Danh sách câu (Luyện tập), danh sách thẻ (Flashcard) | `Grid3x3` |
| Xáo thẻ | `Shuffle` |
| Lộ trình | `Route` |
| Về kỳ thi (thông tin chính thức) | `FileText` |
| Chuỗi ngày học | `Flame` |
| Ngày thi | `CalendarDays` |
| Tìm kiếm | `Search` |
| Mở phần thu gọn ("Ví dụ và nguồn") | `ChevronDown` |

## 9. Biểu đồ

- Dùng shadcn Charts (Recharts): `ChartContainer`, `ChartTooltip` + `ChartTooltipContent`, `ChartLegend` + `ChartLegendContent`. Màu khai báo trong `ChartConfig` bằng `var(--chart-N)`, không đặt màu khác. Dark mode tự theo biến.
- Thang màu thương hiệu: sáng `chart-1` … `chart-5` là bậc 300 … 700, tối đảo lại (700 … 300) để `chart-4` luôn là bậc đạt 3:1. Với thang Amber cũ đã chạy validator bảng màu (skill dataviz): các bậc liền nhau quá giống nhau (ΔE 8.5 giữa `chart-4` và `chart-5`, dưới ngưỡng 15 ngay cả với mắt thường), và `chart-1`, `chart-2` dưới 3:1 trên nền trắng. Vì vậy:
  - **Mọi biểu đồ chỉ một chuỗi số liệu, màu `chart-4`** (đạt 3:1 trên nền card sáng và tối). Không dùng cột chồng hay nhiều đường phân biệt bằng các bậc của cùng một màu.
  - Cần so nhiều nhóm thì đặt nhóm trên trục (mỗi cột một nhóm) hoặc tách thành nhiều biểu đồ nhỏ.
  - Không tô màu theo đạt/chưa đạt trên biểu đồ (màu trạng thái để dành cho Badge kèm chữ); mốc 70% thể hiện bằng đường tham chiếu.
  - Biểu đồ một chuỗi không cần chú giải: tiêu đề mục nói nó là gì. Luôn có tooltip khi rê chuột/chạm và bảng hoặc danh sách số liệu đi kèm.
  - Cột bo 4px ở đầu (`radius={4}`), lưới và trục nhạt (`stroke` theo `border`, chữ trục `muted-foreground`), chữ số liệu dùng màu chữ, không dùng màu chuỗi.
- Mốc đạt 70%: `ReferenceLine` nét đứt, `stroke="var(--muted-foreground)"`.
- Bố trí trong Thống kê:

| Nội dung | Dạng |
|---|---|
| Số câu đã làm, tỉ lệ đúng, chuỗi ngày học, mức sẵn sàng | Stat card: `Card size="sm"`, nhãn `CardDescription`, số `text-2xl font-semibold tabular-nums`, chú thích caption. Lưới `grid-cols-2 lg:grid-cols-4 gap-4` |
| Tỉ lệ đúng theo domain | Bar ngang, `chart-4`, mốc 70%, kèm danh sách domain có Badge % và link luyện |
| Tỉ lệ đúng theo kỹ năng (21 kỹ năng exam guide) | Không vẽ biểu đồ (21 cột quá dày): danh sách nhóm theo domain, `rounded-2xl border divide-y`, mỗi dòng tên kỹ năng, tên tiếng Anh và "N/M câu đã làm" dạng caption, Badge % (`success` từ 70%, `destructive` dưới 70%, `outline` "chưa làm"), nút `ghost` "Luyện" (`?skill=`) |
| Số câu làm theo ngày (14 ngày gần nhất) | Bar dọc, `chart-4` |
| Điểm thi thử qua các lần | Line + điểm, `chart-4`, mốc 70%, kèm bảng điểm |
| Tiến độ ôn câu sai theo mốc | Stat card cho từng mốc (không vẽ cột chồng) |
| Kiểu bẫy hay mắc | Bar ngang, `chart-4` |

## 10. Accessibility

- Tương phản đạt WCAG AA ở cả sáng và tối (xem bậc màu thương hiệu ở mục 2).
- `muted-foreground` sáng là `oklch(0.53 0 0)`, tối hơn preset (`0.556`, neutral-500) một chút: bản của preset trên nền `muted` chỉ 4.34:1, nên chữ phụ trên nền xám (dải Sáng / Tối, phím `kbd`, ô đang chọn, thẻ tô nhạt `bg-primary/5`) không đạt AA. Bản mới đạt 4.8:1 trên `muted`. Không đổi lại về giá trị preset.
- Kiểm tương phản tự động bằng axe-core (`wcag2a`, `wcag2aa`) trên các trang chính, cả sáng và tối, khi đổi token màu.
- Mọi phần tử tương tác dùng được bằng bàn phím, có focus ring của preset (`ring-3 ring-ring/30`); không xoá `outline` mà không thay bằng ring.
- Nút chỉ có icon phải có `aria-label`. Trạng thái bật/tắt dùng thuộc tính của Radix (`data-state`, `aria-pressed`), không tự đặt.
- Ngôn ngữ: đoạn tiếng Anh có `lang="en"`.

## 11. Kiểm tra trước khi commit

```bash
npm run lint
npm run build
grep -rnE '#[0-9a-fA-F]{3,8}\b' src --include=*.tsx --exclude-dir=ui
grep -rnE '\b(text|bg|border|ring|fill|stroke|from|to)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|stone)-[0-9]{2,3}' src --include=*.tsx
grep -rn '<select' src --include=*.tsx
LC_ALL=C.UTF-8 grep -rnP '[\x{2190}-\x{21FF}\x{2713}-\x{2718}\x{25B2}-\x{25BE}]' src/components src/app --include=*.tsx
```

Mọi lệnh grep phải không ra kết quả (trừ dữ liệu câu hỏi trong `src/data/`). Lệnh tìm hex bỏ qua `src/components/ui/` vì `chart.tsx` của shadcn có selector khớp thuộc tính mặc định của Recharts (`[stroke='#ccc']`) để đè bằng token, không phải màu được dùng. Chụp màn hình trước/sau ở 375px và 1280px, cả sáng và tối, với trang có thay đổi.


## Ghi chú khi ẩn control

RadioGroupItem và Checkbox của preset có sẵn class `relative`, đè lên `sr-only`. Khi ẩn control để cả thẻ đáp án làm vùng bấm, dùng `className="absolute sr-only"` để `cn` gộp đúng và control không chiếm chỗ.

## Ghi chú khi bọc control có trạng thái bằng Tooltip

`TooltipTrigger asChild` (và `PopoverTrigger`, `DropdownMenuTrigger`) ghi thuộc tính `data-state` của chính nó (`closed`, `delayed-open`) lên phần tử con, đè lên `data-state="on"` / `"checked"` của `ToggleGroupItem`, `Toggle`, `Checkbox`. Vì vậy mục đang chọn mất màu active. Quy tắc:

- Style trạng thái chọn của control dựa thêm vào thuộc tính ARIA, không bị Tooltip ghi đè: `ToggleGroupItem` trong `ui/toggle-group.tsx` đã có `aria-checked:bg-muted aria-checked:text-foreground`, mục chưa chọn `text-muted-foreground` và hover nhạt (`bg-muted/50`) để không giống mục đang chọn.
- Thêm Tooltip cho control có trạng thái thì chụp màn hình kiểm tra lại trạng thái active (cả lúc đang rê chuột lên mục khác), không chỉ kiểm tra nội dung.
