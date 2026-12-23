/**
 * Tabbed activity lists: commits, issues/PRs, releases. Each tab has a
 * designed empty state; rows are full-height tap targets.
 */
import { useState } from "react";
import { Segments } from "../../components/Segments";
import { formatAgo, formatDate } from "../../lib/format";
import type { GitHubData } from "../../lib/types";

type Tab = "commits" | "issues" | "releases";

/** One linked list row: title link plus muted meta line. */
const ListRow = ({
  href,
  title,
  meta,
}: {
  href: string;
  title: string;
  meta: string;
}) => (
  <li className="list-row">
    <a className="tap-link" href={href}>
      {title}
    </a>
    <span className="muted">{meta}</span>
  </li>
);

export const Activity = ({ data }: { data: GitHubData }) => {
  const [tab, setTab] = useState<Tab>("commits");
  const panels: Record<Tab, React.ReactNode> = {
    commits:
      data.commits.length === 0 ? (
        <p className="empty">No commits tracked yet.</p>
      ) : (
        <ul className="list">
          {data.commits.slice(0, 20).map((commit) => (
            <ListRow
              key={`${commit.repo}-${commit.sha}`}
              href={commit.htmlUrl}
              title={commit.message}
              meta={`${commit.repo} · ${commit.sha} · ${formatAgo(commit.date)}`}
            />
          ))}
        </ul>
      ),
    issues:
      data.issues.length === 0 ? (
        <p className="empty">No issues or pull requests yet.</p>
      ) : (
        <ul className="list">
          {data.issues.slice(0, 20).map((issue) => (
            <ListRow
              key={`${issue.repo}-${issue.number}`}
              href={issue.htmlUrl}
              title={`#${issue.number} ${issue.title}`}
              meta={`${issue.repo} · ${issue.isPullRequest ? "pull request" : "issue"} · ${issue.state} · ${formatAgo(issue.updatedAt)}`}
            />
          ))}
        </ul>
      ),
    releases:
      data.releases.length === 0 ? (
        <p className="empty">No releases yet.</p>
      ) : (
        <ul className="list">
          {data.releases.map((release) => (
            <ListRow
              key={`${release.repo}-${release.tag}`}
              href={release.htmlUrl}
              title={`${release.repo} ${release.tag}`}
              meta={`${release.name} · ${formatDate(release.publishedAt)}`}
            />
          ))}
        </ul>
      ),
  };

  return (
    <section className="group" aria-labelledby="h-activity">
      <div className="group-head">
        <h2 id="h-activity">Activity</h2>
      </div>
      <Segments
        label="Activity type"
        values={["commits", "issues", "releases"] as const}
        value={tab}
        onChange={setTab}
      />
      <article className="panel list-panel">{panels[tab]}</article>
    </section>
  );
};
