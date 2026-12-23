/**
 * GitHub data layer: cache -> live unauthenticated REST API -> bundled
 * snapshot. Components consume GitHubData and never fetch directly, so
 * rate-limit and fallback policy lives in exactly one place.
 *
 * No token ever ships in code. Per-repo calls cap at 10 repos to respect
 * the unauthenticated limit (60 requests/hour/IP). Only public fields
 * are kept — author emails are deliberately stripped, mirroring
 * scripts/update-snapshot.mjs which generates the snapshot fallback.
 */
import { formatDate } from "./format";
import type { GitHubData, Repo } from "./types";

const GITHUB_USER = "corvus-dev-bot";
const API_BASE = "https://api.github.com";
const CACHE_KEY = "nidus.github-cache";
const CACHE_TTL_MS = 15 * 60 * 1000;
/* Base-aware so the snapshot resolves under /nidus/ in production and
   under the dev server locally. */
const SNAPSHOT_URL = `${import.meta.env.BASE_URL}assets/data/snapshot.json`;
export const JOURNAL_URL = `${import.meta.env.BASE_URL}assets/data/journal.json`;

/**
 * Fetches one GitHub API path. Throws with the HTTP status so callers
 * can tell a rate limit (403/429) from a network failure.
 */
const getJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as T;
};

/* Raw API shapes are `any`-adjacent by nature; pickers below are the
   boundary where untrusted JSON becomes typed GitHubData. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any;

/** Public repo fields only — mirrors scripts/update-snapshot.mjs. */
const pickRepo = (repo: Raw): Repo => ({
  name: repo.name,
  description: repo.description,
  htmlUrl: repo.html_url,
  homepage: repo.homepage || null,
  language: repo.language,
  sizeKb: repo.size,
  stars: repo.stargazers_count,
  forks: repo.forks_count,
  openIssues: repo.open_issues_count,
  topics: repo.topics ?? [],
  defaultBranch: repo.default_branch,
  createdAt: repo.created_at,
  updatedAt: repo.updated_at,
  pushedAt: repo.pushed_at,
  archived: repo.archived,
  fork: repo.fork,
});

/** Builds the snapshot document shape from the live API. */
const fetchLive = async (): Promise<GitHubData> => {
  const user = await getJson<Raw>(`/users/${GITHUB_USER}`);
  const repos = (
    await getJson<Raw[]>(`/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`)
  ).map(pickRepo);
  const commits: GitHubData["commits"] = [];
  const issues: GitHubData["issues"] = [];
  const releases: GitHubData["releases"] = [];
  for (const repo of repos.slice(0, 10)) {
    const [repoCommits, repoIssues, repoReleases] = await Promise.all([
      getJson<Raw[]>(`/repos/${GITHUB_USER}/${repo.name}/commits?per_page=30`),
      getJson<Raw[]>(
        `/repos/${GITHUB_USER}/${repo.name}/issues?state=all&per_page=30`,
      ),
      getJson<Raw[]>(`/repos/${GITHUB_USER}/${repo.name}/releases?per_page=10`),
    ]);
    commits.push(
      ...repoCommits.map((commit) => ({
        repo: repo.name,
        sha: String(commit.sha).slice(0, 7),
        message: String(commit.commit.message).split("\n")[0],
        date: commit.commit.author.date,
        htmlUrl: commit.html_url,
      })),
    );
    issues.push(
      ...repoIssues.map((issue) => ({
        repo: repo.name,
        number: issue.number,
        title: issue.title,
        state: issue.state,
        isPullRequest: Boolean(issue.pull_request),
        htmlUrl: issue.html_url,
        createdAt: issue.created_at,
        updatedAt: issue.updated_at,
        labels: (issue.labels ?? []).map((label: Raw) => label.name),
      })),
    );
    releases.push(
      ...repoReleases.map((release) => ({
        repo: repo.name,
        tag: release.tag_name,
        name: release.name || release.tag_name,
        htmlUrl: release.html_url,
        publishedAt: release.published_at,
        prerelease: release.prerelease,
      })),
    );
  }
  const events = (
    await getJson<Raw[]>(`/users/${GITHUB_USER}/events/public?per_page=100`)
  )
    .map((event) => ({
      type: event.type as string,
      repo: (event.repo?.name?.split("/")[1] as string) ?? null,
      createdAt: event.created_at as string,
    }))
    .filter((event) => event.repo);
  const byDateDesc = (
    a: { date?: string; updatedAt?: string; publishedAt?: string },
    b: { date?: string; updatedAt?: string; publishedAt?: string },
  ) =>
    new Date(b.date ?? b.updatedAt ?? b.publishedAt ?? 0).getTime() -
    new Date(a.date ?? a.updatedAt ?? a.publishedAt ?? 0).getTime();
  return {
    generatedAt: new Date().toISOString(),
    source: "live",
    user: {
      login: user.login,
      name: user.name,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      bio: user.bio,
      publicRepos: user.public_repos,
      followers: user.followers,
      following: user.following,
      createdAt: user.created_at,
    },
    repos,
    commits: commits.sort(byDateDesc).slice(0, 100),
    issues: issues.sort(byDateDesc).slice(0, 50),
    releases: releases.sort(byDateDesc).slice(0, 30),
    events,
  };
};

export interface LoadedData {
  data: GitHubData;
  /** Human notice when showing snapshot instead of live data. */
  notice: string | null;
}

/**
 * Loads GitHub data with cache and snapshot fallback, so the page never
 * blanks when the API rate-limits or is unreachable.
 */
export const loadGitHubData = async (): Promise<LoadedData> => {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as {
      savedAt: number;
      data: GitHubData;
    } | null;
    if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
      return { data: cached.data, notice: null };
    }
  } catch {
    /* Cache is an optimisation; ignore unreadable storage. */
  }
  try {
    const data = await fetchLive();
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), data }),
      );
    } catch {
      /* Full/blocked storage must not break the page. */
    }
    return { data, notice: null };
  } catch (error) {
    const response = await fetch(SNAPSHOT_URL);
    if (!response.ok) throw error;
    const data = (await response.json()) as GitHubData;
    const message = error instanceof Error ? error.message : "";
    const reason = /HTTP 40[39]|HTTP 429/.test(message)
      ? "GitHub API rate limit reached"
      : "Live GitHub data unavailable";
    return {
      data,
      notice: `${reason} — showing the bundled snapshot from ${formatDate(data.generatedAt)}.`,
    };
  }
};
