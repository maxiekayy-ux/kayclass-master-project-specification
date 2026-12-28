import type { Metadata } from "next";
export const metadata: Metadata = { title: "Help", description: "Printing, offline use, licence and known limitations." };

export default function Help() {
  return (
    <section className="band"><div className="wrap stack prose">
      <h1>Help</h1>
      <p className="lead">Quick answers for printing, games, the teaching tools and what is not finished yet.</p>
      <nav className="jump" aria-label="On this page"><a href="#print">Printing</a><a href="#offline">Games offline</a><a href="#tools">Teaching tools</a><a href="#limits">Known limitations</a></nav>
      <h2 id="print">Printing</h2>
      <ul><li>Choose <strong>A4</strong> or <strong>US Letter</strong> files to match your paper. Print at 100% (“actual size”), not “fit to page”.</li><li>Low-ink versions drop colour fills. They are not offered for lessons where colour is the thing being learned.</li><li>We check page counts automatically. We have not yet test-printed on physical printers across models.</li></ul>
      <h2 id="offline">Using games offline</h2>
      <p>Download the game file once. It is a single HTML file: open it in any modern browser, with no internet. Speech and sound depend on your device.</p>
      <h2 id="tools">Teaching tools</h2>
      <ul>
        <li><strong>Teach from your browser</strong> shows the lesson slides full screen. Keys: arrow keys or space to move, N for notes, F for full screen. It needs the internet to open the first time; for fully offline use, download the PowerPoint.</li>
        <li><strong>Lesson pack</strong> builds one zip on your device from the files on the lesson page. If a resource has no low-ink version (colour is the thing being learned), the pack includes the colour one.</li>
        <li><strong>Unit pack</strong> on each unit page builds one zip for every lesson in the unit, a folder per lesson, on your device.</li>
        <li><strong>Edit the worksheet</strong> lets you reword, reorder, hide or add questions (including picture questions from our library), add your name and class, show answers for a teacher copy, then print or save as PDF. Your changes stay in this browser only. You cannot upload your own pictures yet, and the KayClass footer and review label always print.</li>
        <li><strong>Names on PDFs</strong>: the pack stamps your name and class at the top of each PDF. Names in other scripts (for example Chinese) are drawn with the fonts on your device, so check the top of the first PDF.</li>
        <li><strong>Make your own game</strong> keeps your text on your device, in this browser only. Clearing site data removes it, so download the game file to keep it. Games you make are labelled as not reviewed by KayClass, because we have not read them.</li>
      </ul>
      <h2 id="licence">Licence</h2>
      <p>The final free-resource licence wording is pending legal review. Until it is published, use these resources in your own classroom only and do not resell or redistribute them.</p>
      <h2 id="limits">Known limitations</h2>
      <ul><li>All content is an AI-assisted pilot draft that has not yet had educational or rights review by a human.</li><li>The pictures and characters were made with an AI image tool and tidied by us. Copyright protection for AI-made images is limited in some countries; our notes are in the project’s content-rights record.</li><li>Editable slides use the free Andika font. Install it for the intended look.</li><li>No teacher pilot has been run yet, so we make no claims about results.</li></ul>
      <h2 id="privacy">Privacy</h2>
      <p>KayClass has no child accounts and the games send no data anywhere.</p>
    </div></section>
  );
}
