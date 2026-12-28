import { TYPE_LABEL, type Resource, type ResourceFile } from "@kayclass/content/catalog";

/** The default file for a resource: A4, full colour, British spelling where there is a choice. */
export const pickFile = (r: Resource): ResourceFile | undefined =>
  r.files.find((f) => f.paper !== "letter" && f.ink !== "lowink" && f.spelling !== "en-US") ?? r.files[0];

const clean = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "-");

/** Builds one zip on the device from the default file of each resource. `group` adds a folder per lesson. */
export async function zipResources(items: Resource[], zipName: string, opts: { folders?: boolean; onProgress?: (done: number, total: number) => void } = {}) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  let n = 0;
  for (const r of items) {
    const f = pickFile(r); if (!f) continue;
    const res = await fetch(f.path); if (!res.ok) throw new Error(`${f.path} (${res.status})`);
    const ext = f.path.slice(f.path.lastIndexOf("."));
    const m = /\.u(\d+)\.l(\d+)$/.exec(r.lessonId);
    const lesson = `${m ? `U${m[1]} L${m[2]} ` : ""}${clean(r.title.split(": ")[0])}`;
    const name = opts.folders ? `${lesson}/${TYPE_LABEL[r.type]}${ext}` : `${lesson} - ${TYPE_LABEL[r.type]}${ext}`;
    zip.file(name, await res.arrayBuffer());
    opts.onProgress?.(++n, items.length);
  }
  zip.file("READ ME.txt", [zipName, "A4, full colour, British spelling where there is a choice.", "Print at 100% / Actual size.", "Lessons are pilot drafts that have not been reviewed by a teacher. See the Help page for licence and limits.", ""].join("\r\n"));
  const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 3 } });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = `${clean(zipName).toLowerCase().replace(/\s+/g, "-")}.zip`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
