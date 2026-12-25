// A post is a plain Markdown file named YYYY-MM-DD-name.md. Its title is the "# Heading" on top,
// its summary the first paragraph; `title:` and `description:` in front matter override them.
const plain = (md) => md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();

function summary(raw) {
  const first = raw.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).find((p) => p && !p.startsWith("#")) ?? "";
  const text = plain(first);
  if (text.length <= 200) return text;
  const cut = text.slice(0, 200);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

export default {
  layout: "post.njk",
  tags: "posts",
  section: "blog",
  permalink: (d) => `/blog/${d.page.fileSlug}/`,
  eleventyComputed: {
    title: (d) => d.title || plain(d.page.rawInput?.match(/^#\s+(.+)$/m)?.[1] ?? d.page.fileSlug),
    description: (d) => d.description || summary(d.page.rawInput ?? ""),
  },
};
