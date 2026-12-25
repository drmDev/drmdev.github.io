export default {
  layout: "hack.njk",
  tags: "hacks",
  section: "hacks",
  permalink: (d) => `/hacks/${d.page.fileSlug}/`,
  eleventyComputed: {
    description: (d) => d.pitch,
    version: (d) => d.release?.match(/v[\d.]+$/)?.[0],
  },
};
