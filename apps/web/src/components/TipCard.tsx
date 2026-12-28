"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export interface Tip { issue: string; response: string; lesson: string; href: string }

export function TipCard({ tips }: { tips: Tip[] }) {
  const [i, setI] = useState(0);
  const t = tips[i % tips.length];
  return (
    <div className="tipcard">
      <Image className="tipfox" src="/art/pal0.webp" alt="" width={220} height={220} unoptimized />
      <div className="tipbubble" aria-live="polite">
        <p className="tipk">Something children often get wrong</p>
        <p className="tipq">{t.issue}</p>
        <p className="tipa"><b>Try this:</b> {t.response}</p>
        <div className="tipf"><Link href={t.href}>From “{t.lesson}”</Link><button type="button" className="btn sun small" onClick={() => setI((n) => (n + 1 + Math.floor(Math.random() * (tips.length - 1))) % tips.length)}>Another tip</button></div>
      </div>
    </div>
  );
}
