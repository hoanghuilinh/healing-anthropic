// Dán vào Console của Brave (F12, tab Console) khi đang mở bất kỳ trang nào trên www.udemy.com và đã đăng nhập.
// Nếu Brave chặn dán, gõ: allow pasting  rồi Enter, sau đó dán lại.
// Script chỉ ĐỌC dữ liệu các khoá bạn đã mua có chữ "Claude" trong tên, rồi tải về mỗi khoá một file JSON.
// Không gửi dữ liệu đi đâu khác ngoài udemy.com và máy của bạn.
(async () => {
  const KEYWORD = /claude/i;
  const log = (...a) => console.log("%c[udemy-harvest]", "color:#16a34a;font-weight:bold", ...a);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const cookie = (n) => (document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")) || [])[1];
  const token = cookie("access_token");
  const headers = { Accept: "application/json, text/plain, */*", "X-Requested-With": "XMLHttpRequest" };
  if (token) headers.Authorization = "Bearer " + decodeURIComponent(token);

  async function get(url) {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(url, { credentials: "include", headers });
      if (r.ok) return r.json();
      if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
      throw new Error(r.status + " " + url);
    }
    throw new Error("Thử lại 4 lần vẫn lỗi: " + url);
  }
  async function all(url) {
    const out = [];
    let next = url;
    while (next) {
      const j = await get(next);
      out.push(...(j.results || []));
      next = j.next;
      await sleep(300);
    }
    return out;
  }
  function download(name, data) {
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  log("Đang tìm các khoá đã mua có chữ Claude...");
  const courses = (await all(
    "/api-2.0/users/me/subscribed-courses/?page_size=100&search=claude&fields[course]=id,title,url,visible_instructors,last_update_date&fields[user]=display_name"
  )).filter((c) => KEYWORD.test(c.title));
  // CCAO-F trước
  courses.sort((a, b) => (/associate|ccao/i.test(b.title) ? 1 : 0) - (/associate|ccao/i.test(a.title) ? 1 : 0));
  log("Tìm thấy " + courses.length + " khoá:", courses.map((c) => c.title));
  if (!courses.length) return log("Không thấy khoá nào. Kiểm tra lại đã đăng nhập đúng tài khoản chưa.");

  const summary = [];
  for (const c of courses) {
    log("Khoá: " + c.title);
    const items = await all(
      `/api-2.0/courses/${c.id}/subscriber-curriculum-items/?page_size=200&fields[quiz]=id,title,type,num_assessments,description,duration,pass_percent&fields[lecture]=id,title&fields[chapter]=id,title`
    );
    const quizzes = items.filter((x) => x._class === "quiz");
    const tests = [];
    for (const q of quizzes) {
      const qs = await all(
        `/api-2.0/quizzes/${q.id}/assessments/?version=1&page_size=250&fields[assessment]=id,assessment_type,prompt,correct_response,section,question_plain,related_lectures`
      );
      const noAnswer = qs.filter((x) => !x.correct_response || !x.correct_response.length).length;
      log(`  ${q.title}: ${qs.length} câu${noAnswer ? ", " + noAnswer + " câu KHÔNG có đáp án" : ""}`);
      tests.push({ quiz: q, questions: qs });
      await sleep(500);
    }
    const total = tests.reduce((s, t) => s + t.questions.length, 0);
    summary.push({ title: c.title, tests: tests.length, questions: total });
    const slug = (c.url || "").split("/").filter(Boolean).pop() || String(c.id);
    download(`udemy-${slug}.json`, { harvestedAt: new Date().toISOString(), course: c, tests });
    await sleep(1500);
  }
  console.table(summary);
  log("Xong. Các file udemy-*.json đã tải về thư mục Downloads. Gửi các file đó cho Claude trong chat.");
})().catch((e) => console.error("[udemy-harvest] Lỗi:", e));
