/**
 * Gộp tiến độ học của hai máy (bản trên máy và bản trên Supabase) mà không làm mất dữ liệu.
 * Hàm thuần, không đụng tới localStorage hay mạng, để dễ kiểm tra.
 *
 * Mỗi khoá localStorage (bỏ tiền tố "acp:") gộp theo quy tắc riêng:
 * - attempts, exam:history: cộng dồn, bỏ bản trùng.
 * - review, cards (lịch ôn): mỗi mục lấy bản có updatedAt mới hơn.
 * - lessons:read: hợp hai danh sách.
 * - practice:pos (vị trí Luyện tập theo bộ lọc): mỗi bộ lọc lấy vị trí có `at` mới hơn.
 * - practice:reset (mốc làm lại từ đầu): mỗi câu lấy mốc muộn hơn.
 * - review:init: đã dựng ở một máy là đủ.
 * - Còn lại (cài đặt, bài thi đang làm dở): lấy bản sửa sau cùng (theo thời điểm sửa của khoá).
 * Sau khi gộp, bỏ tiến độ của bộ CCAO-F cũ (pruneRetired).
 */

export interface Snapshot {
  v: 1;
  /** Giá trị của từng khoá; null nghĩa là khoá đã bị xoá. */
  keys: Record<string, unknown>;
  /** Thời điểm sửa (ms) của từng khoá. */
  mtimes: Record<string, number>;
}

export const EMPTY_SNAPSHOT: Snapshot = { v: 1, keys: {}, mtimes: {} };

type Rec = Record<string, unknown>;
const isObj = (x: unknown): x is Rec => typeof x === "object" && x !== null && !Array.isArray(x);

function unionBy<T>(a: T[], b: T[], id: (x: T) => string, order: (x: T) => number): T[] {
  const seen = new Map<string, T>();
  for (const x of [...a, ...b]) if (!seen.has(id(x))) seen.set(id(x), x);
  return [...seen.values()].sort((x, y) => order(x) - order(y));
}

function mergeValue(key: string, a: unknown, b: unknown, ma: number, mb: number): unknown {
  if (a === undefined || a === null) return mb >= ma || a === undefined ? b : a;
  if (b === undefined || b === null) return ma >= mb || b === undefined ? a : b;

  if ((key === "attempts" || key === "exam:history") && Array.isArray(a) && Array.isArray(b)) {
    const id =
      key === "attempts"
        ? (x: Rec) => `${x.qid}|${x.at}|${x.mode ?? "practice"}`
        : (x: Rec) => `${x.cert}|${x.at}|${x.preset}`;
    return unionBy(a as Rec[], b as Rec[], id, (x) => Number(x.at) || 0);
  }
  if ((key === "review" || key === "cards") && isObj(a) && isObj(b)) {
    const out: Rec = { ...a };
    for (const [id, item] of Object.entries(b)) {
      const mine = out[id];
      const t = (x: unknown) => (isObj(x) ? Number(x.updatedAt) || 0 : -1);
      if (t(item) > t(mine)) out[id] = item;
    }
    return out;
  }
  if (key === "practice:pos" && isObj(a) && isObj(b)) {
    const out: Rec = { ...a };
    const t = (x: unknown) => (isObj(x) ? Number(x.at) || 0 : -1);
    for (const [k, pos] of Object.entries(b)) if (t(pos) > t(out[k])) out[k] = pos;
    return out;
  }
  if (key === "practice:reset" && isObj(a) && isObj(b)) {
    const out: Rec = { ...a };
    for (const [id, at] of Object.entries(b)) if ((Number(at) || 0) > (Number(out[id]) || 0)) out[id] = at;
    return out;
  }
  if (key === "lessons:read" && Array.isArray(a) && Array.isArray(b)) {
    return [...new Set([...a, ...b])];
  }
  if (key === "review:init") return Boolean(a) || Boolean(b);
  // Mặc định: bản sửa sau cùng thắng; bằng nhau thì giữ bản trên máy (a).
  return mb > ma ? b : a;
}

/**
 * Id câu CCAO-F của bộ cũ (team 3 chữ số, "ai", sưu tầm "x"), bỏ khi chuyển sang bộ Udemy ngày 2026-12-21.
 * Bộ mới dùng id 4 chữ số "ccao-f-0001…0630", không trùng các id này.
 */
export const RETIRED_QID = /^ccao-f-(\d{3}|ai-\d+|x-\d+)$/;
/** Lần thi thử CCAO-F trước lúc chuyển sang bộ Udemy (bản ghi lịch sử thi không lưu id câu nên lọc theo thời điểm). */
export const CCAO_F_UDEMY_SINCE = Date.parse("2026-12-21T05:30:00Z");

/**
 * Bỏ tiến độ học của bộ CCAO-F cũ khỏi giá trị của một khoá; trả `undefined` nếu khoá không cần đổi.
 * Dùng khi gộp với bản trên Supabase (để dữ liệu cũ trên máy khác không quay lại) và khi chuyển dữ liệu trên máy (kv.ts).
 */
export function pruneRetired(key: string, value: unknown): unknown {
  const retired = (id: unknown) => typeof id === "string" && RETIRED_QID.test(id);
  if (key === "attempts" && Array.isArray(value)) {
    const next = value.filter((x) => !(isObj(x) && retired(x.qid)));
    return next.length === value.length ? undefined : next;
  }
  if (key === "exam:history" && Array.isArray(value)) {
    const next = value.filter((x) => !(isObj(x) && x.cert === "CCAO-F" && (Number(x.at) || 0) < CCAO_F_UDEMY_SINCE));
    return next.length === value.length ? undefined : next;
  }
  if ((key === "review" || key === "practice:pos") && isObj(value)) {
    const entries = Object.entries(value).filter(([k, v]) => !retired(k) && !(isObj(v) && (retired(v.qid) || retired(v.id))));
    return entries.length === Object.keys(value).length ? undefined : Object.fromEntries(entries);
  }
  if (key.startsWith("exam:session:") && isObj(value) && Array.isArray(value.ids) && value.ids.some(retired)) return null;
  return undefined;
}

/** Gộp hai bản; `a` là bản trên máy (được ưu tiên khi hoà). Tiến độ của bộ CCAO-F cũ bị bỏ (pruneRetired). */
export function mergeSnapshots(a: Snapshot, b: Snapshot): Snapshot {
  const keys: Rec = {};
  const mtimes: Record<string, number> = {};
  for (const key of new Set([...Object.keys(a.keys), ...Object.keys(b.keys)])) {
    const ma = a.mtimes[key] ?? 0;
    const mb = b.mtimes[key] ?? 0;
    const merged = mergeValue(key, a.keys[key], b.keys[key], ma, mb) ?? null;
    const pruned = pruneRetired(key, merged);
    keys[key] = pruned === undefined ? merged : pruned;
    if (ma || mb) mtimes[key] = Math.max(ma, mb);
  }
  return { v: 1, keys, mtimes };
}

/** So sánh nông theo JSON (đủ cho dữ liệu nhỏ, chỉ dùng để quyết định có cần ghi hay không). */
export const sameJSON = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
