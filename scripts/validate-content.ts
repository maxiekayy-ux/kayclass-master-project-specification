import { lessons, validateAll, stamp } from "@kayclass/content";
const problems = validateAll();
for (const l of lessons) console.log(`  ${stamp(l)}  ${l.title}  [${l.editorial.stage}]`);
if (problems.length) {
  console.error(`\n${problems.length} content problem(s):`);
  for (const p of problems) console.error(`  ✗ ${p.lessonId} · ${p.where}: ${p.message}`);
  process.exit(1);
}
console.log(`\n✓ ${lessons.length} lessons pass automated validation (this is NOT educational/rights review).`);
