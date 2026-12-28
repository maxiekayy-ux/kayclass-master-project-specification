/** Three original backdrops, drawn as inline SVG data URIs (no files, works offline). Light tints so text stays readable. */
export type SceneId = "garden" | "library" | "seaside";
export const SCENES: { id: SceneId; name: string }[] = [{ id: "garden", name: "Garden" }, { id: "library", name: "Library" }, { id: "seaside", name: "Seaside" }];

/** Backdrops are now flat colour fields with a soft dot pattern (no drawn scenery), so nothing collides with the controls. */
export const SCENE_CSS = `
.scene{position:fixed;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(rgba(20,20,60,.07) 2px,transparent 2.5px);background-size:26px 26px}
.app[data-scene=garden] .scene{background-color:#EEF7F0}
.app[data-scene=library] .scene{background-color:#FFF7DB}
.app[data-scene=seaside] .scene{background-color:#E5EEFC}`;
