import Image from "next/image";
import { artSrc } from "../lib/art";

/** Renders a slot's illustration if the file exists, otherwise nothing. Decorative: hidden from assistive tech. */
export function Illustration({ slot, className, priority }: { slot: string; className?: string; priority?: boolean }) {
  const a = artSrc(slot);
  if (!a) return null;
  return <Image className={`ill ${className ?? ""}`} src={a.src} alt="" aria-hidden width={a.w} height={a.h} unoptimized priority={priority} />;
}
