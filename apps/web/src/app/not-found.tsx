import Link from "next/link";
import { Illustration } from "../components/Illustration";
export default function NotFound() {
  return (<section className="band"><div className="wrap pagehead"><div className="stack"><p className="eyebrow">Error 404</p><h1>We can’t find that page</h1><p className="lead">The link may be old, or the resource may have moved.</p><p><Link className="btn" href="/resources">Browse resources</Link> <Link className="btn ghost" href="/">Go home</Link></p></div><Illustration slot="state-notfound" className="spot wide" /></div></section>);
}
