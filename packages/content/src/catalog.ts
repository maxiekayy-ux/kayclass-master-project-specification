/** Resource catalog types and search. Pure functions (no node/browser APIs) so the website and tests share them. */
export const RESOURCE_TYPES = ["worksheet", "flashcards", "slides", "game", "assessment", "reading", "answer-key"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const TYPE_LABEL: Record<ResourceType, string> = {
  worksheet: "Worksheet set", flashcards: "Flashcards", slides: "Classroom slides", game: "Interactive game",
  assessment: "Assessment", reading: "Reading page", "answer-key": "Answer key",
};

export interface ResourceFile {
  label: string; path: string; format: "pdf" | "pptx" | "html";
  paper?: "a4" | "letter"; ink?: "colour" | "lowink"; spelling?: "en-GB" | "en-US"; sizeKb: number;
}
export interface Resource {
  id: string; lessonId: string; unitId: string; curriculumId: string; type: ResourceType;
  title: string; description: string;
  grade: number; subject: string; ageRange: [number, number]; proficiency: string[];
  skills: { id: string; name: string; domain: string }[];
  keywords: string[];
  objectives: string[];
  durationMinutes: number;
  free: boolean; editable: boolean; printable: boolean; offline: boolean;
  materials: string[];
  printing: { papers: string[]; inks: string[]; pages: number } | null;
  preview: string; previewAlt: string;
  files: ResourceFile[];
  stamp: string; version: string;
  changelog: { version: string; date: string; summary: string }[];
  licence: string;
  reviewStatus: string; reviewed: boolean;
  limitations: string[];
}
export interface Catalog { generatedFor: string; resources: Resource[] }

export interface Filters {
  query?: string;
  grade?: number; subject?: string; skillDomain?: string; skillId?: string; age?: number; proficiency?: string;
  type?: ResourceType; curriculum?: string; maxMinutes?: number;
  access?: "free" | "premium"; editable?: boolean; printable?: boolean; offline?: boolean; unit?: string; lesson?: string;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

/** Filter then rank. Every non-empty filter must match (AND). Text query tokens must all match somewhere (AND), ranked by where. */
export function searchResources(all: Resource[], f: Filters): Resource[] {
  const tokens = f.query ? norm(f.query).split(" ").filter(Boolean) : [];
  const scored: { r: Resource; score: number }[] = [];
  for (const r of all) {
    if (f.grade !== undefined && r.grade !== f.grade) continue;
    if (f.subject && r.subject !== f.subject) continue;
    if (f.skillDomain && !r.skills.some((s) => s.domain === f.skillDomain)) continue;
    if (f.skillId && !r.skills.some((s) => s.id === f.skillId)) continue;
    if (f.age !== undefined && !(r.ageRange[0] <= f.age && f.age <= r.ageRange[1])) continue;
    if (f.proficiency && !r.proficiency.includes(f.proficiency)) continue;
    if (f.type && r.type !== f.type) continue;
    if (f.curriculum && r.curriculumId !== f.curriculum) continue;
    if (f.maxMinutes !== undefined && r.durationMinutes > f.maxMinutes) continue;
    if (f.access && (f.access === "free") !== r.free) continue;
    if (f.editable !== undefined && r.editable !== f.editable) continue;
    if (f.printable !== undefined && r.printable !== f.printable) continue;
    if (f.offline !== undefined && r.offline !== f.offline) continue;
    if (f.unit && r.unitId !== f.unit) continue;
    if (f.lesson && r.lessonId !== f.lesson) continue;
    let score = 0;
    if (tokens.length) {
      const title = norm(r.title), kw = r.keywords.map(norm), desc = norm(`${r.description} ${r.skills.map((s) => s.name).join(" ")} ${TYPE_LABEL[r.type]} ${r.objectives.join(" ")}`);
      let ok = true;
      for (const t of tokens) {
        const inTitle = title.includes(t), inKw = kw.some((k) => k === t || k.startsWith(t)), inDesc = desc.includes(t);
        if (!inTitle && !inKw && !inDesc) { ok = false; break; }
        score += (inKw ? 5 : 0) + (inTitle ? 4 : 0) + (inDesc ? 1 : 0);
      }
      if (!ok) continue;
    }
    scored.push({ r, score });
  }
  return scored.sort((a, b) => b.score - a.score || a.r.lessonId.localeCompare(b.r.lessonId) || RESOURCE_TYPES.indexOf(a.r.type) - RESOURCE_TYPES.indexOf(b.r.type)).map((x) => x.r);
}

/** Facet counts for the filter UI, computed against the *other* active filters so counts never promise zero results. */
export function facetCounts(all: Resource[], f: Filters, key: "type" | "skillDomain" | "proficiency"): Record<string, number> {
  const out: Record<string, number> = {};
  const without = { ...f, [key]: undefined } as Filters;
  for (const r of searchResources(all, without)) {
    const vals = key === "type" ? [r.type] : key === "proficiency" ? r.proficiency : [...new Set(r.skills.map((s) => s.domain))];
    for (const v of vals) out[v] = (out[v] ?? 0) + 1;
  }
  return out;
}

/** URL <-> filters, so every search is a shareable, bookmarkable link. */
export function filtersFromParams(p: URLSearchParams): Filters {
  const f: Filters = {};
  const s = (k: string) => p.get(k) || undefined;
  const n = (k: string) => (p.get(k) && !Number.isNaN(Number(p.get(k))) ? Number(p.get(k)) : undefined);
  const b = (k: string) => (p.get(k) === "1" ? true : undefined);
  f.query = s("q"); f.grade = n("grade"); f.subject = s("subject"); f.skillDomain = s("skill"); f.age = n("age"); f.proficiency = s("level");
  const t = s("type"); if (t && (RESOURCE_TYPES as readonly string[]).includes(t)) f.type = t as ResourceType;
  f.curriculum = s("curriculum"); f.maxMinutes = n("minutes");
  const a = s("access"); if (a === "free" || a === "premium") f.access = a;
  f.editable = b("editable"); f.printable = b("printable"); f.offline = b("offline"); f.unit = s("unit"); f.lesson = s("lesson");
  return Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)) as Filters;
}
export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  const set = (k: string, v: unknown) => { if (v !== undefined && v !== "" && v !== false) p.set(k, v === true ? "1" : String(v)); };
  set("q", f.query); set("grade", f.grade); set("subject", f.subject); set("skill", f.skillDomain); set("age", f.age); set("level", f.proficiency);
  set("type", f.type); set("curriculum", f.curriculum); set("minutes", f.maxMinutes); set("access", f.access);
  set("editable", f.editable); set("printable", f.printable); set("offline", f.offline); set("unit", f.unit); set("lesson", f.lesson);
  return p;
}
