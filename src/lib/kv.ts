import { pruneRetired } from "./syncMerge.ts";

/** Đọc/ghi JSON trong localStorage với tiền tố riêng của app. */
const PREFIX = "acp:";

/**
 * Phiên bản dữ liệu lưu trên máy. Tăng khi đổi cách lưu và thêm bước chuyển đổi bên dưới.
 * v2 (2026-12-04): 100 câu Claude tự viết đổi id "ccao-f-001…100" → "ccao-f-ai-001…100"
 *     để nhường dãy số gốc cho bộ câu của team (xem docs/NUMBERING.md).
 * v3 (2026-12-21): CCAO-F chuyển sang bộ Udemy (id "ccao-f-0001…0630"): bỏ tiến độ của bộ cũ
 *     (lịch sử trả lời, Ôn câu sai, vị trí Luyện tập, bài thi dở, lịch sử thi CCAO-F), xem pruneRetired.
 */
const SCHEMA_VERSION = 3;
let migrated = false;

const OLD_AI_ID = /^ccao-f-(\d{3})$/;
const renameId = (id: string) => {
  const m = OLD_AI_ID.exec(id);
  return m && Number(m[1]) <= 100 ? `ccao-f-ai-${m[1]}` : id;
};

function rawGet<T>(key: string): T | null {
  const raw = window.localStorage.getItem(PREFIX + key);
  return raw ? (JSON.parse(raw) as T) : null;
}
function rawSet(key: string, value: unknown) {
  window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

function migrate() {
  if (migrated || typeof window === "undefined") return;
  migrated = true;
  try {
    const version = rawGet<number>("schema") ?? 1;
    if (version < 2) {
      // Lịch sử trả lời
      const attempts = rawGet<{ qid: string }[]>("attempts");
      if (attempts) rawSet("attempts", attempts.map((a) => ({ ...a, qid: renameId(a.qid) })));
      // Lịch Ôn câu sai: khoá và qid
      const review = rawGet<Record<string, { qid: string }>>("review");
      if (review) {
        const next: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(review)) next[renameId(k)] = { ...v, qid: renameId(v.qid) };
        rawSet("review", next);
      }
      // Bài thi thử đang làm dở
      for (let i = 0; i < window.localStorage.length; i++) {
        const full = window.localStorage.key(i);
        if (!full?.startsWith(PREFIX + "exam:session:")) continue;
        const key = full.slice(PREFIX.length);
        const s = rawGet<{ ids: string[]; answers: Record<string, string[]>; flags: string[] }>(key);
        if (!s) continue;
        rawSet(key, {
          ...s,
          ids: s.ids.map(renameId),
          flags: s.flags.map(renameId),
          answers: Object.fromEntries(Object.entries(s.answers).map(([k, v]) => [renameId(k), v])),
        });
      }
    }
    if (version < 3) {
      const keys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const full = window.localStorage.key(i);
        if (full?.startsWith(PREFIX)) keys.push(full.slice(PREFIX.length));
      }
      for (const key of keys) {
        const next = pruneRetired(key, rawGet<unknown>(key));
        if (next === null) window.localStorage.removeItem(PREFIX + key);
        else if (next !== undefined) rawSet(key, next);
      }
    }
    if (version < SCHEMA_VERSION) rawSet("schema", SCHEMA_VERSION);
  } catch {
    // Dữ liệu hỏng: bỏ qua, app vẫn chạy.
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  migrate();
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Chuỗi JSON thô của một khoá (null nếu chưa có), dùng để so sánh rẻ xem dữ liệu có đổi không. */
export function readRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  migrate();
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown): void {
  migrate();
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    touch(key, Date.now());
  } catch {
    // Hết dung lượng hoặc chế độ riêng tư: bỏ qua, app vẫn chạy.
  }
  notify(key);
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
    touch(key, Date.now());
  } catch {
    // bỏ qua
  }
  notify(key);
}

// ---- Thời điểm sửa của từng khoá (để đồng bộ giữa các máy) ----
/** Khoá chỉ dùng trên máy này, không đồng bộ. */
const LOCAL_ONLY = new Set(["schema", "_mtimes"]);
const MTIMES = "_mtimes";

function touch(key: string, at: number) {
  if (LOCAL_ONLY.has(key)) return;
  const m = rawGet<Record<string, number>>(MTIMES) ?? {};
  m[key] = at;
  rawSet(MTIMES, m);
}

/** Toàn bộ dữ liệu đồng bộ được trên máy: giá trị (null = đã xoá) và thời điểm sửa của từng khoá. */
export function readAll(): { keys: Record<string, unknown>; mtimes: Record<string, number> } {
  migrate();
  const keys: Record<string, unknown> = {};
  const mtimes = { ...(rawGet<Record<string, number>>(MTIMES) ?? {}) };
  for (let i = 0; i < window.localStorage.length; i++) {
    const full = window.localStorage.key(i);
    if (!full?.startsWith(PREFIX)) continue;
    const key = full.slice(PREFIX.length);
    if (LOCAL_ONLY.has(key)) continue;
    try {
      keys[key] = rawGet(key);
    } catch {
      // Dữ liệu hỏng: bỏ qua khoá này.
    }
  }
  // Khoá đã xoá trên máy này vẫn còn thời điểm sửa: gửi đi dưới dạng null để máy khác cũng xoá.
  for (const key of Object.keys(mtimes)) if (!(key in keys)) keys[key] = null;
  return { keys, mtimes };
}

/** Ghi một khoá nhận từ máy khác, giữ nguyên thời điểm sửa của nó, rồi báo cho các component. */
export function applyKey(key: string, value: unknown, mtime: number | undefined): void {
  if (LOCAL_ONLY.has(key)) return;
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(PREFIX + key);
    else rawSet(key, value);
    if (mtime !== undefined) touch(key, mtime);
  } catch {
    // bỏ qua
  }
  notify(key);
}

// ---- Theo dõi thay đổi (cho useSyncExternalStore) ----
const listeners = new Map<string, Set<() => void>>();
const anyListeners = new Set<(key: string) => void>();
function notify(key: string) {
  for (const cb of listeners.get(key) ?? []) cb();
  for (const cb of anyListeners) cb(key);
}

/** Gọi `cb(key)` mỗi khi một khoá đổi trong tab này. Trả về hàm huỷ đăng ký. */
export function subscribeAll(cb: (key: string) => void): () => void {
  anyListeners.add(cb);
  return () => anyListeners.delete(cb);
}

/**
 * Gọi `cb` mỗi khi khoá `key` đổi: ghi trong tab này (writeJSON, removeKey) hoặc ở tab khác
 * (sự kiện storage). Trả về hàm huỷ đăng ký.
 */
export function subscribeKey(key: string, cb: () => void): () => void {
  const set = listeners.get(key) ?? new Set();
  listeners.set(key, set);
  set.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PREFIX + key) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
