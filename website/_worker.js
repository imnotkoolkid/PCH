const repository = "https://raw.githubusercontent.com/imnotkoolkid/PCH/refs/heads/main/";

const tabMeta = {
  glbs: {
    title: "Protox Community Hub",
    description: "Discover and Download community mods for Protox.io. Such as 3D models, CSS themes, crosshairs, scopes, sounds and more"
  },
  css: {
    title: "CSS Themes - Protox Community Hub",
    description: "Preview and download community CSS themes for Protox.io."
  },
  crosshairs: {
    title: "Crosshairs & Scopes - Protox Community Hub",
    description: "Community crosshairs and scopes for Protox.io."
  },
  sounds: {
    title: "Sounds - Protox Community Hub",
    description: "Community sound packs for Protox.io."
  }
};

function rewriteMeta(response, tags, title, canonical) {
  const html = new HTMLRewriter()
    .on("title", { element(el) { el.setInnerContent(title); } })
    .on('link[rel="canonical"]', { element(el) { el.setAttribute("href", canonical); } })
    .on("meta", {
      element(el) {
        const key = el.getAttribute("property") || el.getAttribute("name");
        if (Object.hasOwn(tags, key)) el.setAttribute("content", tags[key]);
      }
    });
  return html.transform(response);
}

async function findResource(type, slug) {
  const response = await fetch(repository + "data/" + type + ".json", {
    cf: { cacheEverything: true, cacheTtl: 300 }
  });
  if (!response.ok) return;
  const models = await response.json();
  return models.find(model =>
    model.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === slug
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET") return env.ASSETS.fetch(request);

    if (/^\/(?:index\.html|glb\/?)?$/.test(url.pathname)) {
      return Response.redirect(new URL("/glbs" + url.search, url), 302);
    }

    const tabMatch = url.pathname.match(/^\/(glbs|css|crosshairs|sounds)\/?$/);
    if (tabMatch) {
      const tab = tabMatch[1];
      const meta = tabMeta[tab];
      const canonical = url.origin + "/" + tab;
      const page = await env.ASSETS.fetch(new URL("/", url));
      return rewriteMeta(page, {
        description: meta.description,
        "og:title": meta.title,
        "og:description": meta.description,
        "og:url": canonical
      }, meta.title, canonical);
    }

    const match = url.pathname.match(/^\/(glb|css)\/([a-z0-9-]+)\/?$/);
    if (!match) return env.ASSETS.fetch(request);

    const page = env.ASSETS.fetch(new URL("/", url));
    try {
      const [, type, slug] = match;
      const model = await findResource(type, slug);
      if (!model) return page;

      const title = model.name + " - " + (type === "css" && model.owner || "Protox Community Hub");
      const credit = model.owner ? " by " + model.owner : "";
      const description = type === "css"
        ? "Preview and download " + model.name + credit + ", a CSS theme for Protox.io."
        : "Preview " + model.name + credit + " in 3D and download the GLB for Protox.io.";
      const image = new URL(type === "css" ? model.Image : model.downloadUrl.replace(/\.glb$/i, ".webp"), repository).href;
      const canonical = url.origin + "/" + type + "/" + slug;
      const tags = {
        description,
        "og:title": title,
        "og:description": description,
        "og:url": canonical,
        "og:image": image,
        "og:image:alt": model.name,
        "twitter:card": "summary_large_image"
      };
      return rewriteMeta(await page, tags, title, canonical);
    } catch (error) {
      console.error("Resource preview unavailable", error);
      return page;
    }
  }
};
