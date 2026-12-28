"use client";
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (<section className="band"><div className="wrap narrow stack"><h1>Something went wrong</h1><p className="lead">Sorry, that page didn’t load. Nothing you downloaded is affected.</p><button className="btn" onClick={reset}>Try again</button></div></section>);
}
