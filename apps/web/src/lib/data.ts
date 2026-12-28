import catalogJson from "../generated/catalog.json";
import type { Catalog, Resource, ResourceType } from "@kayclass/content/catalog";

export const catalog = catalogJson as unknown as Catalog;
export const resources: Resource[] = catalog.resources;
export const slug = (id: string) => id.replace(/\./g, "-");
export const unslug = (s: string) => s.replace(/-/g, ".");
export const resourcesForLesson = (lessonId: string) => resources.filter((r) => r.lessonId === lessonId);
export const resourceById = (id: string) => resources.find((r) => r.id === id);
export const countByType = (t: ResourceType) => resources.filter((r) => r.type === t).length;
export const formatKb = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
export const SITE = "KayClass";
