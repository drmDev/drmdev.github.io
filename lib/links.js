/** Makes links to other sites open in a new tab. Links inside the site and zip downloads, which don't leave the page, stay as they are. */
export function newTabs(html, siteUrl) {
  const home = new URL(siteUrl).host;
  return html.replace(/<a\s[^>]*>/g, (tag) => {
    const href = tag.match(/\shref="(https?:\/\/[^"]+)"/)?.[1];
    if (!href || /\starget=/.test(tag)) return tag;
    const { host, pathname } = new URL(href.replaceAll("&amp;", "&"));
    return host === home || pathname.endsWith(".zip") ? tag : tag.replace(/>$/, ' target="_blank" rel="noopener">');
  });
}
