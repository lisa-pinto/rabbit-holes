import { jsxs, jsx } from 'preact/jsx-runtime';

// node_modules/@quartz-community/utils/dist/lang.js
function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

// src/components/styles/connected-topics.scss
var connected_topics_default = ".connected-topics {\n  display: flex;\n  flex-direction: column;\n}\n.connected-topics > h3 {\n  font-size: 1rem;\n  margin: 0;\n}\n.connected-topics > ul {\n  list-style: none;\n  padding: 0;\n  margin: 0.5rem 0;\n}\n.connected-topics > ul > li {\n  display: flex;\n  flex-direction: column;\n  margin: 0.4rem 0;\n}\n.connected-topics > ul > li > a {\n  background-color: transparent;\n  padding: 0;\n}\n.connected-topics .connected-topics-tags {\n  font-family: var(--codeFont);\n  font-size: 0.75rem;\n  text-transform: uppercase;\n  letter-spacing: 0.04em;\n  color: var(--gray);\n}\n.connected-topics .connected-topics-empty {\n  font-size: 0.9rem;\n  color: var(--gray);\n}";
function simplifySlug(fp) {
  const res = stripSlashes(trimSuffix(fp, "index"), true);
  return res.length === 0 ? "/" : res;
}
function joinSegments(...args) {
  if (args.length === 0) {
    return "";
  }
  let joined = args.filter((segment) => segment !== "" && segment !== "/").map((segment) => stripSlashes(segment)).join("/");
  const first = args[0];
  const last = args[args.length - 1];
  if (first?.startsWith("/")) {
    joined = "/" + joined;
  }
  if (last?.endsWith("/")) {
    joined = joined + "/";
  }
  return joined;
}
function endsWith(s, suffix) {
  return s === suffix || s.endsWith("/" + suffix);
}
function trimSuffix(s, suffix) {
  if (endsWith(s, suffix)) {
    s = s.slice(0, -suffix.length);
  }
  return s;
}
function stripSlashes(s, onlyStripPrefix) {
  if (s.startsWith("/")) {
    s = s.substring(1);
  }
  if (!onlyStripPrefix && s.endsWith("/")) {
    s = s.slice(0, -1);
  }
  return s;
}
function pathToRoot(slug2) {
  let rootPath = slug2.split("/").filter((x) => x !== "").slice(0, -1).map((_) => "..").join("/");
  if (rootPath.length === 0) {
    rootPath = ".";
  }
  return rootPath;
}
function resolveRelative(current, target) {
  const res = joinSegments(pathToRoot(current), simplifySlug(target));
  return res;
}
var defaultOptions = {
  title: "Connected topics",
  ignoreTags: ["rabbit-hole"],
  hideWhenEmpty: true,
  limit: 0
};
var normaliseTag = (tag) => tag.trim().replace(/^#/, "").toLowerCase();
function tagsOf(file) {
  const raw = file.frontmatter?.tags;
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/[,\s]+/) : [];
  return [
    ...new Set(
      list.filter((t) => typeof t === "string" && t.trim() !== "").map(normaliseTag)
    )
  ];
}
function selectConnectedTopics(allFiles, current, ignoreTags) {
  const ignored = new Set(ignoreTags.map(normaliseTag));
  const mine = new Set(tagsOf(current).filter((t) => !ignored.has(t)));
  if (mine.size === 0) return [];
  const currentSlug = current.slug ? simplifySlug(current.slug) : "";
  const results = [];
  for (const file of allFiles) {
    if (file.unlisted === true || !file.slug) continue;
    if (file.slug.startsWith("tags/") || file.slug.endsWith("/index") || file.slug === "index") {
      continue;
    }
    if (simplifySlug(file.slug) === currentSlug) continue;
    const sharedTags = tagsOf(file).filter((t) => mine.has(t));
    if (sharedTags.length > 0) results.push({ file, sharedTags });
  }
  const titleOf = (f) => (f.frontmatter?.title ?? f.slug ?? "").toLowerCase();
  return results.sort(
    (a, b) => b.sharedTags.length - a.sharedTags.length || titleOf(a.file).localeCompare(titleOf(b.file))
  );
}
var ConnectedTopics_default = ((opts) => {
  const options = { ...defaultOptions, ...opts };
  const ConnectedTopics = ({
    fileData,
    allFiles,
    displayClass
  }) => {
    const currentSlug = fileData.slug;
    let topics = selectConnectedTopics(
      allFiles,
      fileData,
      options.ignoreTags
    );
    if (options.limit > 0) topics = topics.slice(0, options.limit);
    if (topics.length === 0) {
      if (options.hideWhenEmpty) return null;
      return /* @__PURE__ */ jsxs("div", { class: classNames(displayClass, "connected-topics"), children: [
        /* @__PURE__ */ jsx("h3", { children: options.title }),
        /* @__PURE__ */ jsx("p", { class: "connected-topics-empty", children: "No other pages share a tag yet." })
      ] });
    }
    return /* @__PURE__ */ jsxs("div", { class: classNames(displayClass, "connected-topics"), children: [
      /* @__PURE__ */ jsx("h3", { children: options.title }),
      /* @__PURE__ */ jsx("ul", { children: topics.map(({ file, sharedTags }) => /* @__PURE__ */ jsxs("li", { children: [
        /* @__PURE__ */ jsx("a", { href: resolveRelative(currentSlug, file.slug), class: "internal", children: file.frontmatter?.title ?? file.slug }),
        /* @__PURE__ */ jsx("span", { class: "connected-topics-tags", children: sharedTags.join(" \xB7 ") })
      ] })) })
    ] });
  };
  ConnectedTopics.css = connected_topics_default;
  return ConnectedTopics;
});

export { ConnectedTopics_default as ConnectedTopics };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map