const origin = "https://protoxcommunityhub.pages.dev";

const tabMeta = {
  glbs: {
    title: "Protox Community Hub",
    description: "Discover community creations for Protox.io. Explore 3D models, CSS themes, crosshairs, scopes, and sounds from fellow players."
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

export function modelPath(model, type = "glb") {
  const slug = model.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return type + "/" + slug;
}

export function metadata(model, tab = "glbs") {
  if (!model) {
    const meta = tabMeta[tab] || tabMeta.glbs;
    const url = origin + "/" + (tabMeta[tab] ? tab : "glbs");
    return {
      title: meta.title,
      description: meta.description,
      url,
      "og:title": meta.title,
      "og:description": meta.description,
      "og:url": url,
      "og:image": new URL("src/assets/icon.png", origin).href,
      "og:image:alt": "Protox Community Hub",
      "twitter:card": "summary"
    };
  }
  const suffix = model.type === "css" && model.owner || "Protox Community Hub";
  const title = model.name + " - " + suffix;
  const credit = model.owner ? " by " + model.owner : "";
  const description = model.type === "css"
    ? "Preview and download " + model.name + credit + ", a CSS theme for Protox.io."
    : "Preview " + model.name + credit + " in 3D and download the GLB for Protox.io.";
  const image = model.type === "css" ? model.Image : model.downloadUrl.replace(/\.glb$/i, ".webp");
  const url = origin + "/" + modelPath(model, model.type);
  return {
    title, description, url,
    "og:title": title,
    "og:description": description,
    "og:url": url,
    "og:image": new URL(image, origin).href,
    "og:image:alt": model.name,
    "twitter:card": "summary_large_image"
  };
}
