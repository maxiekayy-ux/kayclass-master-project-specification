# Content schema

Defined in `packages/content/src/schema.ts` (Zod). Hierarchy: Curriculum -> Unit -> Lesson -> Objective -> Vocabulary/Reading/Items -> Outputs.

- **Item** kinds: `choice`, `build` (sentence tiles, punctuation separate), `sequence`. Each has level (support/core/challenge), skill ids, art keys.
- **Lesson** also holds teacher plan, games enabled, assessment, differentiation, provenance, editorial stage + signoffs, changelog.
- **Skills** form a prerequisite graph; validated for existence and cycles.
- `validateAll()` is the automated gate (schema, graph, ids, art keys, pools per mode, variants, spelling). It never implies human review.
- Localisation: `BRITISH_TO_AMERICAN` list, applied only to allow-listed text fields.
- Editorial stages: Draft -> Automated validation -> Educational review -> Rights review -> Visual review -> Testing -> Approval -> Publication. All five lessons are at stage 2.
