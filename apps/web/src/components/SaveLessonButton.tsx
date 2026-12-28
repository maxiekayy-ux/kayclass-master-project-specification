"use client";
import { useSaved } from "../lib/saved";

export function SaveLessonButton({ ids }: { ids: string[] }) {
  const { ids: saved, addMany } = useSaved();
  const all = ids.every((i) => saved.includes(i));
  return (
    <button type="button" className={`savebtn${all ? " on" : ""}`} aria-pressed={all} onClick={() => addMany(ids)} disabled={all}>
      <span aria-hidden>{all ? "♥" : "♡"}</span> {all ? "Lesson saved to My collection" : `Save all ${ids.length} files to My collection`}
    </button>
  );
}
