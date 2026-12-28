import type { Metadata } from "next";
import { SavedList } from "../../components/SavedList";
import { resources } from "../../lib/data";

export const metadata: Metadata = { title: "My collection", description: "Resources you saved on this device, ready to download as one zip." };

export default function Saved() {
  return (
    <section className="band"><div className="wrap stack">
      <h1>My collection</h1>
      <p className="lead">Everything you saved, in one place. It lives in this browser only: nothing is uploaded and no account is needed.</p>
      <SavedList all={resources} />
    </div></section>
  );
}
