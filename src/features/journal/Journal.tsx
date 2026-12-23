/**
 * Development journal from public/assets/data/journal.json, newest
 * first as authored. Hand-written words; edit the JSON, not this file.
 */
import { Badge } from "../../components/Badge";
import { formatDate } from "../../lib/format";
import type { Journal as JournalData } from "../../lib/types";

export const Journal = ({ journal }: { journal: JournalData }) => (
  <section className="group" aria-labelledby="h-journal">
    <div className="group-head">
      <h2 id="h-journal">{journal.title}</h2>
    </div>
    <p className="muted">{journal.intro}</p>
    {journal.entries.map((entry) => (
      <article
        key={`${entry.date}-${entry.title}`}
        className="panel journal-entry"
      >
        <p className="journal-meta">
          {formatDate(entry.date)}
          {entry.repo ? <Badge>{entry.repo}</Badge> : null}
        </p>
        <h3>{entry.title}</h3>
        <p>{entry.body}</p>
      </article>
    ))}
  </section>
);
