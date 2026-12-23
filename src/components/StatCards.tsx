/**
 * Overview stat cards derived from the loaded data document.
 */
import type { GitHubData } from "../lib/types";

export const StatCards = ({ data }: { data: GitHubData }) => {
  const openIssues = data.issues.filter(
    (issue) => issue.state === "open",
  ).length;
  const stats: Array<[string, number]> = [
    ["Repositories", data.repos.length],
    ["Commits tracked", data.commits.length],
    ["Open issues / PRs", openIssues],
    ["Releases", data.releases.length],
  ];
  return (
    <section className="stats" aria-label="Overview">
      {stats.map(([label, value]) => (
        <article key={label} className="panel stat">
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
        </article>
      ))}
    </section>
  );
};
