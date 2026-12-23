/**
 * Display formatting helpers shared by components. Pure functions only —
 * no fetching, no state — so they are trivial to reason about and test.
 */

/** "23 Dec 2026" from an ISO date; empty string for missing dates. */
export const formatDate = (iso: string | null | undefined): string =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

/** Compact relative time ("3h ago") for activity lists. */
export const formatAgo = (iso: string): string => {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 86400 * 30) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(iso);
};

/** Kilobytes (GitHub's repo size unit) to a readable size. */
export const formatSize = (kb: number): string =>
  kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
