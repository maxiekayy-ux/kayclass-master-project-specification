export type Accent = "green" | "blue" | "clay" | "sun";
export const ACCENTS: Record<Accent, { main: string; soft: string; label: string }> = {
  green: { main: "#1B6B43", soft: "#DFF3E6", label: "Green" },
  blue: { main: "#1F6FB5", soft: "#DCEBFA", label: "Blue" },
  clay: { main: "#C0502B", soft: "#FBE3D8", label: "Clay" },
  sun: { main: "#B7850A", soft: "#FFF3C9", label: "Sun" },
};

export interface Field { key: string; label: string; kind: "text" | "area" | "picture" | "design" | "sticker"; hint?: string }
export interface Template {
  id: string; title: string; blurb: string; landscape: boolean; fields: Field[]; defaults: Record<string, string>;
}

export const TEMPLATES: Template[] = [
  { id: "certificate", title: "Certificate", blurb: "A well done certificate for one child. Type the name and reason, print, sign.", landscape: true,
    fields: [
      { key: "design", label: "Design", kind: "design" }, { key: "heading", label: "Award title", kind: "text" }, { key: "name", label: "Child's name", kind: "text" },
      { key: "reason", label: "What it is for", kind: "area" }, { key: "by", label: "Signed by", kind: "text" },
      { key: "date", label: "Date", kind: "text" }, { key: "pic", label: "Picture", kind: "picture" },
    ],
    defaults: { design: "stars", heading: "Super Star Award", name: "", reason: "for reading with a big voice and trying hard every day", by: "", date: "", pic: "" } },
  { id: "name-tags", title: "Name tags", blurb: "Desk and cubby name tags, eight to a page. One name per line.", landscape: false,
    fields: [{ key: "names", label: "Names (one per line)", kind: "area", hint: "Use first names only." }, { key: "pic", label: "Picture on every tag (optional)", kind: "picture" }],
    defaults: { names: "Mia\nLeo\nSam\nNoor", pic: "" } },
  { id: "reward-chart", title: "Reward chart", blurb: "A weekly chart with the goals you choose and a tick box for each day.", landscape: false,
    fields: [
      { key: "title", label: "Title", kind: "text" }, { key: "name", label: "Child's name (optional)", kind: "text" },
      { key: "goals", label: "Goals (one per line)", kind: "area" }, { key: "prize", label: "When the chart is full", kind: "text" }, { key: "sticker", label: "Prize picture", kind: "sticker" },
    ],
    defaults: { title: "My week", name: "", goals: "I listened to the teacher\nI kept my hands to myself\nI read a book at home\nI tidied up", prize: "A sticker and a high five", sticker: "trophy" } },
  { id: "labels", title: "Classroom labels", blurb: "Labels for boxes, shelves and walls. If a word matches one of our pictures, the picture is added.", landscape: false,
    fields: [{ key: "words", label: "Label words (one per line)", kind: "area", hint: "Try: pen, book, bag, desk, cap, map" }],
    defaults: { words: "pen\nbook\nbag\ndesk\ncap\nmap" } },
  { id: "parent-letter", title: "Letter home", blurb: "A short, friendly letter on school letterhead. Edit every word.", landscape: false,
    fields: [
      { key: "school", label: "School or class name", kind: "text" }, { key: "date", label: "Date", kind: "text" },
      { key: "greeting", label: "Greeting", kind: "text" }, { key: "body", label: "Message", kind: "area" }, { key: "sign", label: "Sign-off", kind: "text" },
    ],
    defaults: { school: "", date: "", greeting: "Dear families,", body: "This week we are learning the sound -at (cat, hat, mat). Please ask your child to read the words aloud and find something at home that rhymes.\n\nThank you for your support.", sign: "Warm regards," } },
  { id: "class-jobs", title: "Class jobs chart", blurb: "Give every child a job for the week. Type the jobs, print, and write the names in.", landscape: false,
    fields: [{ key: "title", label: "Title", kind: "text" }, { key: "jobs", label: "Jobs (one per line)", kind: "area" }],
    defaults: { title: "Our class jobs", jobs: "Line leader\nDoor holder\nBoard cleaner\nBook helper\nPlant carer\nLight monitor\nPencil checker\nMessenger" } },
  { id: "class-rules", title: "Class rules poster", blurb: "A big, friendly poster of your class rules. Keep them short and positive.", landscape: true,
    fields: [{ key: "title", label: "Title", kind: "text" }, { key: "rules", label: "Rules (one per line, up to six)", kind: "area" }, { key: "sticker", label: "Corner picture", kind: "sticker" }],
    defaults: { title: "Our class rules", rules: "We listen when others speak\nWe use kind words\nWe walk inside\nWe look after our things\nWe try our best", sticker: "star" } },
  { id: "timetable", title: "Weekly timetable", blurb: "A Monday to Friday timetable. Type your lesson times, print, and fill in the boxes.", landscape: true,
    fields: [{ key: "title", label: "Title", kind: "text" }, { key: "name", label: "Class or child's name (optional)", kind: "text" }, { key: "times", label: "Times or periods (one per line)", kind: "area" }],
    defaults: { title: "My week", name: "", times: "8:30\n9:20\n10:30\n11:20\n13:00\n13:50" } },
  { id: "birthday-chart", title: "Birthday chart", blurb: "Twelve month boxes with room for names and dates, starting from the month you choose.", landscape: false,
    fields: [{ key: "title", label: "Title", kind: "text" }, { key: "start", label: "First month", kind: "text", hint: "Try January, or September for a school year." }],
    defaults: { title: "Our birthdays", start: "January" } },
];
export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id);

export const CERT_DESIGNS: { id: string; label: string; title: string; reason: string; dark?: boolean }[] = [
  { id: "stars", label: "Gold stars and books", title: "Super Star Award", reason: "for reading with a big voice and trying hard every day" },
  { id: "kind", label: "Kindness garden", title: "Kindness Award", reason: "for being a kind friend and helping others" },
  { id: "space", label: "Space superstar", title: "Space Superstar Award", reason: "for aiming high and reaching for the stars" },
  { id: "jungle", label: "Jungle effort", title: "Great Effort Award", reason: "for never giving up, even when it was tricky" },
];
export const QUICK_TITLES = ["Super Star Award", "Kindness Award", "Great Reader", "Star Writer", "Maths Whiz", "Great Effort Award", "Helper of the Week", "Most Improved", "Star of the Week", "Brave Learner"];
