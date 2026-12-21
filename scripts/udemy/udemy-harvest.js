// Dán vào Console của Brave (F12, tab Console) khi đang mở một trang trên www.udemy.com và đã đăng nhập.
// Nếu Brave chặn dán, gõ: allow pasting  rồi Enter, sau đó dán lại.
// Script chỉ ĐỌC dữ liệu các khoá bạn đã mua có chữ "Claude", rồi tải về mỗi khoá một file JSON.
// Bản 6: lấy câu theo trang 100 câu, bỏ câu trùng id, lấy lại tới khi đủ số câu API báo (bản 3-5 có thể trùng/thiếu câu vì API không giữ thứ tự giữa các trang). Bản 5: nếu đang mở trang một khoá (udemy.com/course/<slug>/...) thì chỉ lấy khoá đó; lấy thêm tên tác giả; lọc khoá theo Claude/Anthropic/mã chứng chỉ. Bản 4: bỏ tham số version (lấy đủ 70 câu). Bản 3: lấy câu theo trang 20 câu, ghi số câu API báo. Bản 2: không gửi header Authorization (trình duyệt tự gửi phiên đăng nhập), có danh sách khoá dự phòng.
(async () => {
  const FALLBACK_SLUGS = [
    "practice-exams-claude-certified-associate-foundations-ccao-f",
    "claude-certified-associate-foundations-practice-exam-pack",
  ];
  const log = (...a) => console.log("%c[udemy-harvest]", "color:#16a34a;font-weight:bold", ...a);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const headers = { Accept: "application/json, text/plain, */*" };

  async function get(url) {
    for (let i = 0; i < 4; i++) {
      const r = await fetch(url, { credentials: "include", headers });
      if (r.ok) return r.json();
      if (r.status === 429 || r.status >= 500) { await sleep(3000 * (i + 1)); continue; }
      throw new Error(r.status + " " + url);
    }
    throw new Error("Thử lại 4 lần vẫn lỗi: " + url);
  }
  async function all(url) {
    const out = [];
    let next = url;
    let count = null;
    while (next) {
      const j = await get(next);
      if (count === null) count = j.count;
      out.push(...(j.results || []));
      next = j.next;
      await sleep(1000);
    }
    out.count = count;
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

  let courses = [];
  const FIELDS = "fields[course]=id,title,url,last_update_date,visible_instructors&fields[user]=display_name";
  const here = location.pathname.match(/^\/course\/([^/]+)/);
  if (here) {
    try { courses.push(await get(`/api-2.0/courses/${here[1]}/?${FIELDS}`)); log("Đang mở trang khoá, chỉ lấy khoá này."); }
    catch (e) { log("Không đọc được khoá đang mở: " + e.message); }
  }
  if (!courses.length) try {
    log("Đang tìm các khoá đã mua...");
    courses = (await all(`/api-2.0/users/me/subscribed-courses/?page_size=100&${FIELDS}`))
      .filter((c) => /claude|anthropic|cca[orp]|ccdv|ccar/i.test(c.title));
  } catch (e) {
    log("Không đọc được danh sách khoá (" + e.message + "), dùng danh sách dự phòng.");
  }
  if (!courses.length) {
    for (const s of FALLBACK_SLUGS) {
      try { courses.push(await get(`/api-2.0/courses/${s}/?${FIELDS}`)); }
      catch (e) { log("Không đọc được khoá " + s + ": " + e.message); }
      await sleep(1000);
    }
  }
  courses.sort((a, b) => (/associate|ccao/i.test(b.title) ? 1 : 0) - (/associate|ccao/i.test(a.title) ? 1 : 0));
  log("Sẽ lấy " + courses.length + " khoá:", courses.map((c) => c.title + " (" + (c.visible_instructors || []).map((i) => i.display_name).join(", ") + ")"));
  if (!courses.length) return log("Không có khoá nào. Kiểm tra lại đã đăng nhập chưa.");

  const summary = [];
  for (const c of courses) {
    log("Khoá: " + c.title);
    const items = await all(
      `/api-2.0/courses/${c.id}/subscriber-curriculum-items/?page_size=200&fields[quiz]=id,title,type,num_assessments,description,duration,pass_percent&fields[lecture]=id,title&fields[chapter]=id,title`
    );
    const quizzes = items.filter((x) => x._class === "quiz");
    const tests = [];
    for (const q of quizzes) {
      const byId = new Map();
      let apiCount = null;
      for (let round = 0; round < 6; round++) {
        const got = await all(
          `/api-2.0/quizzes/${q.id}/assessments/?page_size=100&fields[assessment]=id,assessment_type,prompt,correct_response,section,question_plain,related_lectures`
        );
        if (apiCount === null) apiCount = got.count;
        for (const x of got) if (!byId.has(x.id)) byId.set(x.id, x);
        if (byId.size >= (apiCount || q.num_assessments || 0)) break;
        log(`  ${q.title}: mới có ${byId.size}/${apiCount} câu khác nhau, lấy lại lần ${round + 2}...`);
        await sleep(3000);
      }
      const qs = [...byId.values()];
      qs.count = apiCount;
      if (qs.length < apiCount) log(`  CẢNH BÁO ${q.title}: chỉ lấy được ${qs.length}/${apiCount} câu khác nhau`);
      const noAnswer = qs.filter((x) => !x.correct_response || !x.correct_response.length).length;
      log(`  ${q.title}: ${qs.length}/${q.num_assessments} câu (API count ${qs.count})${noAnswer ? ", " + noAnswer + " câu KHÔNG có đáp án" : ""}`);
      tests.push({ quiz: q, apiCount: qs.count, questions: [...qs] });
      await sleep(3000);
    }
    const total = tests.reduce((s, t) => s + t.questions.length, 0);
    summary.push({ title: c.title, tests: tests.length, questions: total });
    const slug = (c.url || "").split("/").filter(Boolean).pop() || String(c.id);
    download(`udemy-${slug}.json`, { harvestedAt: new Date().toISOString(), course: c, tests });
    await sleep(5000);
  }
  console.table(summary);
  log("Xong. Các file udemy-*.json đã tải về thư mục Downloads. Gửi các file đó cho Claude trong chat.");
})().catch((e) => console.error("[udemy-harvest] Lỗi:", e));
