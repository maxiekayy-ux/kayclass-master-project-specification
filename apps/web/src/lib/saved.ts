"use client";
import { useCallback, useSyncExternalStore } from "react";

/** "My collection": resource ids saved on this device only (localStorage). Nothing is sent anywhere. */
const KEY = "kc-saved";
const EVENT = "kc-saved-change";
let cache: { raw: string | null; ids: string[] } = { raw: null, ids: [] };
const EMPTY: string[] = [];

function read(): string[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(KEY); } catch { return EMPTY; }
  if (raw === cache.raw) return cache.ids;
  let ids: string[] = [];
  try { const v = JSON.parse(raw ?? "[]"); if (Array.isArray(v)) ids = v.filter((x) => typeof x === "string"); } catch { ids = []; }
  cache = { raw, ids };
  return ids;
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb); window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}
function write(ids: string[]) {
  try { window.localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* private mode: ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useSaved() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((id: string) => {
    const cur = read();
    write(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }, []);
  const addMany = useCallback((add: string[]) => write([...new Set([...read(), ...add])]), []);
  const clear = useCallback(() => write([]), []);
  return { ids, toggle, addMany, clear, has: (id: string) => ids.includes(id) };
}
