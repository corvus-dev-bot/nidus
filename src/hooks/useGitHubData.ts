/**
 * Loads GitHub data and the journal in parallel and exposes a small
 * state machine (loading / ready / error) so App renders designed
 * states instead of blanking. Data policy lives in lib/github.ts.
 */
import { useEffect, useState } from "react";
import { JOURNAL_URL, loadGitHubData } from "../lib/github";
import type { GitHubData, Journal } from "../lib/types";

export type LoadState =
  | { status: "loading" }
  | {
      status: "ready";
      data: GitHubData;
      journal: Journal;
      notice: string | null;
    }
  | { status: "error" };

export const useGitHubData = (): LoadState => {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [{ data, notice }, journal] = await Promise.all([
          loadGitHubData(),
          fetch(JOURNAL_URL).then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json() as Promise<Journal>;
          }),
        ]);
        if (!cancelled) setState({ status: "ready", data, journal, notice });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
};
