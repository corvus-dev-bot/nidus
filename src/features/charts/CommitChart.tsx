/**
 * Bar chart of commits per day for the last 14 days, hand-rolled SVG.
 * Tapping/hovering a bar selects it and reads out below; invisible
 * full-height hit areas keep even zero-commit days tappable; a details
 * table carries the same numbers for precise review.
 */
import { useState } from "react";
import type { Commit } from "../../lib/types";
import { CHART_COLORS } from "./chartColors";

export const CommitChart = ({ commits }: { commits: Commit[] }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
      count: commits.filter((commit) => commit.date.startsWith(key)).length,
    };
  });
  const max = Math.max(1, ...days.map((day) => day.count));
  const width = 560;
  const height = 180;
  const barWidth = width / days.length;
  const selectedDay = days.find((day) => day.key === selected);

  return (
    <article className="panel chart-panel">
      <h3>Commits per day</h3>
      <p className="muted">Last 14 days. Tap a bar for its count.</p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart"
        role="img"
        aria-label={`Bar chart of commits per day, peak ${max} in one day`}
      >
        {days.map((day, index) => {
          const barHeight = (day.count / max) * (height - 30);
          return (
            <g key={day.key}>
              <rect
                x={index * barWidth + 4}
                y={height - 20 - barHeight}
                width={barWidth - 8}
                height={Math.max(barHeight, 2)}
                rx={4}
                fill={selected === day.key ? CHART_COLORS[1] : CHART_COLORS[0]}
                opacity={day.count === 0 ? 0.25 : 1}
              />
              {/* Full-height invisible hit area: 44px-friendly tapping
                  even on zero-commit days. */}
              <rect
                x={index * barWidth}
                y={0}
                width={barWidth}
                height={height - 20}
                fill="transparent"
                className="chart-bar"
                onClick={() => setSelected(day.key)}
                onMouseEnter={() => setSelected(day.key)}
              >
                <title>{`${day.label}: ${day.count} commits`}</title>
              </rect>
              {index % 2 === 0 ? (
                <text
                  x={index * barWidth + barWidth / 2}
                  y={height - 4}
                  textAnchor="middle"
                  className="chart-label"
                >
                  {day.label.split(" ")[0]}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <p className="chart-readout" aria-live="polite">
        {selectedDay
          ? `${selectedDay.label}: ${selectedDay.count} commits`
          : `${commits.length} commits tracked in total.`}
      </p>
      <details className="chart-table">
        <summary>Data table</summary>
        <table>
          <tbody>
            {days.map((day) => (
              <tr key={day.key}>
                <th scope="row">{day.label}</th>
                <td>{day.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
};
