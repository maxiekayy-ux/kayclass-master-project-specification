import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cssVariables } from "@kayclass/design-tokens";
import { Nav } from "../components/Nav";
import { CommandBar, CommandButton } from "../components/CommandBar";
import { buildLessonIndex } from "../lib/lessonIndex";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KayClass: one curriculum, every classroom format", template: "%s | KayClass" },
  description: "Original primary English curriculum with matching worksheets, slides, offline games and assessments, built for real, mixed-ability classrooms.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: { type: "website", siteName: "KayClass", images: [{ url: "/premium/og.jpg", width: 1200, height: 630, alt: "KayClass pack covers" }] },
  twitter: { card: "summary_large_image", images: ["/premium/og.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#5A31D6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><style dangerouslySetInnerHTML={{ __html: cssVariables() }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site">
          <div className="wrap">
            <Link className="logo" href="/" aria-label="KayClass home"><b>Kay<span>Class</span></b></Link>
            <Nav />
            <CommandButton />
          </div>
        </header>
        <CommandBar index={buildLessonIndex(false)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="site">
          <div className="wrap cols">
            <div>
              <strong>KayClass</strong>
              <p>One curriculum. Every classroom format. Built for real classrooms.</p>
              <p>Lessons are pilot drafts until a teacher has signed them off. Each page says which it is.</p>
            </div>
            <div><strong>Explore</strong><ul><li><Link href="/learning">Curriculum</Link></li><li><Link href="/resources">Free resources</Link></li><li><Link href="/play">Games</Link></li></ul></div>
            <div><strong>Support</strong><ul><li><Link href="/help">Help and printing</Link></li><li><Link href="/help#licence">Licence</Link></li><li><Link href="/help#limits">Known limitations</Link></li></ul></div>
          </div>
        </footer>
      </body>
    </html>
  );
}
