import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types";
import { classNames } from "../util/lang";
import style from "./styles/connected-topics.scss";
import { resolveRelative, simplifySlug } from "../util/path";

export interface ConnectedTopicsOptions {
  /** Heading shown above the list. */
  title: string;
  /** Tags that never count as a connection (e.g. a tag every note has). */
  ignoreTags: string[];
  /** Hide the whole section when no other page shares a tag. */
  hideWhenEmpty: boolean;
  /** Maximum number of pages to list; 0 means no limit. */
  limit: number;
}

type QuartzComponentConstructor<Options extends object | undefined = undefined> = (
  opts: Options,
) => QuartzComponent;

const defaultOptions: ConnectedTopicsOptions = {
  title: "Connected topics",
  ignoreTags: ["rabbit-hole"],
  hideWhenEmpty: true,
  limit: 0,
};

export interface TopicCandidate {
  unlisted?: boolean;
  slug?: string;
  frontmatter?: { title?: string; tags?: unknown };
}

export interface ConnectedTopic<T> {
  file: T;
  sharedTags: string[];
}

const normaliseTag = (tag: string) => tag.trim().replace(/^#/, "").toLowerCase();

export function tagsOf(file: TopicCandidate): string[] {
  const raw = file.frontmatter?.tags;
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/[,\s]+/) : [];
  return [
    ...new Set(
      list.filter((t): t is string => typeof t === "string" && t.trim() !== "").map(normaliseTag),
    ),
  ];
}

/**
 * Pages that share at least one tag with the current page, most shared tags first,
 * then alphabetically by title. Tag pages, folder pages and unlisted pages are skipped.
 */
export function selectConnectedTopics<T extends TopicCandidate>(
  allFiles: T[],
  current: TopicCandidate,
  ignoreTags: string[],
): ConnectedTopic<T>[] {
  const ignored = new Set(ignoreTags.map(normaliseTag));
  const mine = new Set(tagsOf(current).filter((t) => !ignored.has(t)));
  if (mine.size === 0) return [];

  const currentSlug = current.slug ? simplifySlug(current.slug) : "";
  const results: ConnectedTopic<T>[] = [];

  for (const file of allFiles) {
    if (file.unlisted === true || !file.slug) continue;
    if (file.slug.startsWith("tags/") || file.slug.endsWith("/index") || file.slug === "index") {
      continue;
    }
    if (simplifySlug(file.slug) === currentSlug) continue;

    const sharedTags = tagsOf(file).filter((t) => mine.has(t));
    if (sharedTags.length > 0) results.push({ file, sharedTags });
  }

  const titleOf = (f: T) => (f.frontmatter?.title ?? f.slug ?? "").toLowerCase();
  return results.sort(
    (a, b) =>
      b.sharedTags.length - a.sharedTags.length || titleOf(a.file).localeCompare(titleOf(b.file)),
  );
}

export default ((opts?: Partial<ConnectedTopicsOptions>) => {
  const options: ConnectedTopicsOptions = { ...defaultOptions, ...opts };

  const ConnectedTopics: QuartzComponent = ({
    fileData,
    allFiles,
    displayClass,
  }: QuartzComponentProps & { displayClass?: string }) => {
    const currentSlug = fileData.slug as string;
    let topics = selectConnectedTopics(
      allFiles as TopicCandidate[],
      fileData as TopicCandidate,
      options.ignoreTags,
    );
    if (options.limit > 0) topics = topics.slice(0, options.limit);

    if (topics.length === 0) {
      if (options.hideWhenEmpty) return null;
      return (
        <div class={classNames(displayClass, "connected-topics")}>
          <h3>{options.title}</h3>
          <p class="connected-topics-empty">No other pages share a tag yet.</p>
        </div>
      );
    }

    return (
      <div class={classNames(displayClass, "connected-topics")}>
        <h3>{options.title}</h3>
        <ul>
          {topics.map(({ file, sharedTags }) => (
            <li>
              <a href={resolveRelative(currentSlug, file.slug as string)} class="internal">
                {file.frontmatter?.title ?? file.slug}
              </a>
              <span class="connected-topics-tags">{sharedTags.join(" · ")}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  ConnectedTopics.css = style;

  return ConnectedTopics;
}) satisfies QuartzComponentConstructor;
