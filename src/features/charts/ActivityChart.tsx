/**
 * Donut chart of public event types (pushes, PRs, releases, ...),
 * hand-rolled SVG. Segments and legend rows are both tappable buttons;
 * the legend doubles as the data table.
 */
import { useState } from "react";
import type { GitHubEvent } from "../../lib/types";
import { CHART_COLORS } from "./chartColors";

export const ActivityChart = ({ events }: { events: GitHubEvent[] }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const counts: Record<string, number> = {};
  for (const event of events) {
    const label = event.type.replace(/Event$/, "");
    counts[label] = (counts[label] ?? 0) + 1;
  }
  const slices = Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
  const total = Math.max(
    1,
    slices.reduce((sum, s) => sum + s.count, 0),
  );
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <article className="panel chart-panel">
      <h3>Activity breakdown</h3>
      <p className="muted">Recent public events by type.</p>
      {slices.length === 0 ? (
        <p className="empty">No public events yet.</p>
      ) : (
        <div className="donut-wrap">
          <svg
            viewBox="0 0 180 180"
            className="donut"
            role="img"
            aria-label={`Donut chart of ${total} public events`}
          >
            {slices.map((slice, index) => {
              const length = (slice.count / total) * circumference;
              const element = (
                <circle
                  key={slice.label}
                  cx={90}
                  cy={90}
                  r={radius}
                  fill="none"
                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                  strokeWidth={selected === slice.label ? 30 : 24}
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 90 90)"
                  className="chart-bar"
                  onClick={() => setSelected(slice.label)}
                  onMouseEnter={() => setSelected(slice.label)}
                >
                  <title>{`${slice.label}: ${slice.count}`}</title>
                </circle>
              );
              offset += length;
              return element;
            })}
            <text x={90} y={86} textAnchor="middle" className="donut-total">
              {total}
            </text>
            <text x={90} y={106} textAnchor="middle" className="chart-label">
              events
            </text>
          </svg>
          <ul className="legend">
            {slices.map((slice, index) => (
              <li key={slice.label}>
                <button
                  type="button"
                  className="legend-button"
                  aria-pressed={selected === slice.label}
                  onClick={() => setSelected(slice.label)}
                  onMouseEnter={() => setSelected(slice.label)}
                >
                  <span
                    className="legend-swatch"
                    style={{
                      background: CHART_COLORS[index % CHART_COLORS.length],
                    }}
                  />
                  {slice.label} · {slice.count}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="chart-readout" aria-live="polite">
        {selected
          ? `${selected}: ${counts[selected]} of ${total} events`
          : "Tap a segment or legend row for detail."}
      </p>
    </article>
  );
};
