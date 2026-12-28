"use client";
import { useSaved } from "../lib/saved";

export function SaveButton({ id, title }: { id: string; title: string }) {
  const { has, toggle } = useSaved();
  const on = has(id);
  return (
    <button type="button" className={`savebtn${on ? " on" : ""}`} aria-pressed={on} aria-label={on ? `Remove ${title} from my collection` : `Save ${title} to my collection`} onClick={() => toggle(id)}>
      <span aria-hidden>{on ? "♥" : "♡"}</span> {on ? "Saved" : "Save"}
    </button>
  );
}
