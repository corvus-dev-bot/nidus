/**
 * Project directory: search, language filter, and sort over the
 * repository list. All state is local; filtering is derived in render
 * so the list can never drift from the controls.
 */
import { useState } from "react";
import { Badge } from "../../components/Badge";
import { formatAgo, formatSize } from "../../lib/format";
import type { Repo } from "../../lib/types";

type SortKey = "pushed" | "name" | "size";

export const ProjectDirectory = ({ repos }: { repos: Repo[] }) => {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("All");
  const [sort, setSort] = useState<SortKey>("pushed");
  const languages = [
    "All",
    ...new Set(repos.map((repo) => repo.language).filter(Boolean) as string[]),
  ];
  const visible = repos
    .filter(
      (repo) =>
        (language === "All" || repo.language === language) &&
        `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "size"
          ? b.sizeKb - a.sizeKb
          : new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime(),
    );

  return (
    <section className="group" aria-labelledby="h-projects">
      <div className="group-head">
        <h2 id="h-projects">Projects</h2>
        <Badge>{visible.length}</Badge>
      </div>
      <div className="controls">
        <input
          type="search"
          className="search"
          placeholder="Search projects…"
          aria-label="Search projects"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="select"
          aria-label="Filter by language"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        >
          {languages.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <select
          className="select"
          aria-label="Sort projects"
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
        >
          <option value="pushed">Recently pushed</option>
          <option value="name">Name</option>
          <option value="size">Size</option>
        </select>
      </div>
      {visible.length === 0 ? (
        <p className="empty panel">
          No projects match. Try a different search or language.
        </p>
      ) : (
        <div className="cards">
          {visible.map((repo) => (
            <article key={repo.name} className="panel repo-card">
              <h3>
                <a className="tap-link" href={repo.htmlUrl}>
                  {repo.name}
                </a>
                {repo.archived ? <Badge>archived</Badge> : null}
              </h3>
              <p className="muted">
                {repo.description ?? "No description yet."}
              </p>
              <p className="repo-meta">
                {[
                  repo.language,
                  formatSize(repo.sizeKb),
                  `★ ${repo.stars}`,
                  `⑂ ${repo.forks}`,
                  `pushed ${formatAgo(repo.pushedAt)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {repo.homepage ? (
                <p>
                  <a className="tap-link" href={repo.homepage}>
                    Live site ↗
                  </a>
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
