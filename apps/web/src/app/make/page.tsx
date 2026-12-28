import type { Metadata } from "next";
import { GameMaker } from "../../components/GameMaker";

export const metadata: Metadata = {
  title: "Make a game",
  description: "Type your own questions, words or sentences and get a single-screen class game. No accounts, nothing uploaded, works offline once downloaded.",
};

export default function Make() {
  return (
    <section className="band"><div className="wrap stack">
      <div className="pagehead"><div>
        <h1>Make your own game</h1>
        <p className="lead">Type your own questions, words or sentences and get a game for the whole class, on one screen, with teams. Download it as one file that works with the internet off.</p>
      </div></div>
      <GameMaker />
    </div></section>
  );
}
