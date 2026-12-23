/**
 * Horizontal bars for repository sizes, labelled with primary language.
 * Pure presentation: sorting/capping happens here, data comes from props.
 */
import { Badge } from "../../components/Badge";
import { formatSize } from "../../lib/format";
import type { Repo } from "../../lib/types";

export const RepoSizeChart = ({ repos }: { repos: Repo[] }) => {
  const sorted = [...repos].sort((a, b) => b.sizeKb - a.sizeKb).slice(0, 8);
  const max = Math.max(1, ...sorted.map((repo) => repo.sizeKb));
  return (
    <article className="panel chart-panel">
      <h3>Repository sizes</h3>
      <p className="muted">Largest first, with primary language.</p>
      {sorted.length === 0 ? (
        <p className="empty">No repositories yet.</p>
      ) : (
        <ul className="size-bars">
          {sorted.map((repo) => (
            <li key={repo.name}>
              <span className="size-name">
                {repo.name}
                {repo.language ? <Badge>{repo.language}</Badge> : null}
              </span>
              <span className="size-track">
                <span
                  className="size-fill"
                  style={{
                    width: `${Math.max(4, (repo.sizeKb / max) * 100)}%`,
                  }}
                />
              </span>
              <span className="size-value">{formatSize(repo.sizeKb)}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};
