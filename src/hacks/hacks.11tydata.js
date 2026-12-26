import { creditsHtml, toHtml } from "../../lib/readme.js";

// Optional chaining, because Eleventy also calls these functions before there is any data.
const repo = (d) => d.hacksRepo?.[d.hack];

export default {
  layout: "hack.njk",
  tags: "hacks",
  section: "hacks",
  permalink: (d) => `/hacks/${d.page.fileSlug}/`,
  // From the hack's readme and release. The page file's own title, pitch and tested come first; Eleventy makes them "" when it has none.
  eleventyComputed: {
    title: (d) => d.title || repo(d)?.title,
    pitch: (d) => d.pitch || repo(d)?.intro?.join(" "),
    description: (d) => d.pitch,
    release: (d) => repo(d)?.release,
    version: (d) => repo(d)?.version,
    released: (d) => repo(d)?.released,
    patch: (d) => repo(d)?.patch,
    rom: (d) => ({ ...repo(d)?.rom, patched: repo(d)?.patched }),
    patch_notes: (d) => repo(d)?.patchNotes ?? [],
    tested: (d) => d.tested || repo(d)?.tested,
    body: (d) => repo(d)?.sections ? toHtml(repo(d), { showIntro: d.show_intro }) : "",
    credits_body: (d) => repo(d)?.sections ? creditsHtml(repo(d)) : "",
  },
};
