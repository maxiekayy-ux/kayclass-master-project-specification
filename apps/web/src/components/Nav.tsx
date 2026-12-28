"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSaved } from "../lib/saved";

const LINKS = [
  { href: "/learning", label: "Curriculum" },
  { href: "/resources", label: "Resources" },
  { href: "/templates", label: "Templates" },
  { href: "/bundles", label: "Bundles" },
  { href: "/play", label: "Play" },
  { href: "/make", label: "Make" },
  { href: "/saved", label: "Saved" },
  { href: "/help", label: "Help" },
];

export function Nav() {
  const path = usePathname();
  const { ids } = useSaved();
  return (
    <nav className="main" aria-label="Main">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={path === l.href || path.startsWith(l.href + "/") ? "page" : undefined}>
          {l.label}{l.href === "/saved" && ids.length > 0 ? <span className="navcount" aria-label={`${ids.length} saved`}>{ids.length}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
