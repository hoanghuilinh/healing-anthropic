import { useSyncExternalStore } from "react";

/** Từ `xl`: đủ chỗ cho các bố cục nhiều cột của Luyện tập. */
const QUERY = "(min-width: 80rem)";

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

export function useIsWide() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
