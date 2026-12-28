import { TEMPLATES } from "../lib/templates";
import type { MetadataRoute } from "next";
import { lessons, units } from "@kayclass/content";
import { resources, slug } from "../lib/data";
export const dynamic = "force-static";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/learning", "/resources", "/play", "/make", "/templates", "/saved", "/bundles", ...TEMPLATES.map((t) => `/templates/${t.id}`), "/help", "/learning/scope",
    ...units.map((u) => `/learning/${slug(u.id)}`),
    ...lessons.flatMap((l) => [`/learning/${slug(l.unitId)}/${slug(l.id)}`, `/play/${slug(l.id)}`, `/edit/${slug(l.id)}`, `/present/${slug(l.id)}`]),
    ...resources.map((r) => `/resources/${r.id}`)];
  return paths.map((p) => ({ url: base + p }));
}
