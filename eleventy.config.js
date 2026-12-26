import rss from "@11ty/eleventy-plugin-rss";
import { card, siteIcon } from "./lib/card.js";
import { loadHacks, repoPath } from "./lib/hacks-repo.js";
import { checkPages, copyShot } from "./lib/pages.js";
import fs from "node:fs";

const OUT = "_site";
const newestFirst = (a, b) => b.date - a.date || b.inputPath.localeCompare(a.inputPath);

export default function (config) {
  config.addPlugin(rss);
  config.addPassthroughCopy({ "src/assets": "assets" });
  config.addWatchTarget("./lib/");
  config.addWatchTarget(`${repoPath().replaceAll("\\", "/")}/games/*/*/dist/readme.txt`);

  let hacks; // read again before each build
  config.on("eleventy.before", () => {
    hacks = loadHacks(repoPath());
    const noPage = checkPages("src/hacks", hacks, repoPath());
    if (noPage.length) console.log(`No page yet: ${noPage.join(", ")}`);
  });
  config.addFilter("shot", (file, game, slug) => copyShot(OUT, hacks, file, game, slug));

  config.addShortcode("card", (title, kicker) => card(OUT, title, kicker));

  config.addFilter("day", (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }));
  config.addFilter("shortDay", (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }));
  config.addFilter("isoDay", (d) => new Date(d).toISOString().slice(0, 10));
  // "Game - Hack name" goes on two lines in headlines.
  config.addFilter("twoLines", (title) => title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(" - ", "<br>")
    .replace(/\([^)]*\)/g, '<span class="whole">$&</span>')); // never breaks inside "(Human or AI)"
  // A post's first picture, for the home page.
  config.addFilter("firstImage", (md) => {
    const m = md.match(/!\[([^\]]*)\]\(([^)\s]+)\)/);
    return m && { alt: m[1], src: m[2] };
  });
  config.addFilter("withoutTitle", (html) => html.replace(/<h1[^>]*>.*?<\/h1>/s, ""));
  config.addFilter("bySlug", (items, slug) => {
    const hit = items.find((i) => i.fileSlug === slug);
    if (!hit) throw new Error(`site.json: no hack called "${slug}"`);
    return hit;
  });
  // The hacks page's sections, from "groups" in site.json. A hack that is in none of them comes first, under "New".
  config.addFilter("inGroups", (items, groups) => {
    const bySlug = new Map(items.map((i) => [i.fileSlug, i]));
    const take = (slug) => {
      const hit = bySlug.get(slug);
      if (!hit) throw new Error(`site.json: no hack called "${slug}", or it is in two groups`);
      bySlug.delete(slug);
      return hit;
    };
    const listed = groups.map((g) => ({ name: g.name, hacks: g.hacks.map(take) }));
    return [{ name: "New", hacks: [...bySlug.values()].sort((a, b) => b.data.released.localeCompare(a.data.released)) }, ...listed].filter((g) => g.hacks.length);
  });
  // Hacks that someone asked for, newest release first.
  config.addFilter("requested", (items) => items.filter((h) => h.data.request).sort((a, b) => hacks[b.data.hack].time - hacks[a.data.hack].time));
  config.addFilter("shortName", (title) => title.split(" - ")[0].replace(/ \([^)]*\)$/, "")); // the console shows next to it
  // The picture of a game in progress, if there is one.
  config.addFilter("cookingPic", (number) => fs.existsSync(`src/assets/cooking/${number}.png`) && `/assets/cooking/${number}.png`);
  config.addFilter("consoles", (hacks) => Object.entries(hacks.reduce((n, h) => ({ ...n, [h.data.console]: (n[h.data.console] ?? 0) + 1 }), {})).sort());

  config.addCollection("hacks", (api) => api.getFilteredByGlob("src/hacks/*.md").sort((a, b) => a.fileSlug.localeCompare(b.fileSlug)));
  config.addCollection("posts", (api) => api.getFilteredByGlob("src/blog/*.md").sort(newestFirst));

  // "TODO: ..." anywhere in a page's text is shown as a visible note.
  config.addTransform("todo", function (html) {
    return this.page.outputPath?.endsWith(".html") ? html.replace(/(?<=>[^<]*)TODO:[^<]*/g, (t) => `<mark class="todo">${t.trim()}</mark>`) : html;
  });
  config.on("eleventy.before", () => siteIcon(`${OUT}/assets`));

  return { dir: { input: "src", output: OUT }, markdownTemplateEngine: false, htmlTemplateEngine: "njk" };
}
