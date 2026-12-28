import { mount } from "./ui";
import type { Bank, GameMode } from "./types";

const node = document.getElementById("kayclass-bank");
const root = document.getElementById("app");
if (!node || !root) throw new Error("KayClass game: missing #kayclass-bank or #app");
const bank = JSON.parse(node.textContent || "{}") as Bank;
const q = new URLSearchParams(location.search);
const seed = q.has("seed") ? Number(q.get("seed")) : undefined;
const mode = (q.get("mode") as GameMode | null) ?? undefined;
const game = mount(root, bank, { seed, mode });
(window as unknown as { __kayclass: typeof game }).__kayclass = game;
