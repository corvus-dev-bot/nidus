/**
 * @fileoverview Regenerates public/assets/data/snapshot.json from the public
 * GitHub REST API for corvus-dev-bot.
 *
 * Run by hand (`npm run snapshot`) and on a schedule by
 * .github/workflows/update-data.yml. The snapshot is the page's offline
 * fallback: if the live API is rate-limited or unreachable, the site
 * renders this file instead of blanking. Only public fields are kept —
 * author emails and other personal data are deliberately stripped, so the
 * committed snapshot is safe to publish. No token is used or needed;
 * GITHUB_TOKEN is honoured when CI provides one, purely for rate limits.
 */
import { writeFile } from "node:fs/promises";

const USER = "corvus-dev-bot";
const API = "https://api.github.com";
const OUTPUT = new URL("../public/assets/data/snapshot.json", import.meta.url);

/**
 * Fetches one API path as JSON, with the headers GitHub asks for.
 * @param {string} path - API path beginning with "/".
 * @returns {Promise<Object|Array>} Parsed JSON body.
 */
const getJson = async (path) => {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "nidus-snapshot",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const response = await fetch(`${API}${path}`, { headers });
  if (!response.ok) {
    throw new Error(`GitHub API ${path} -> HTTP ${response.status}`);
  }
  return response.json();
};

/** Keeps only the public repo fields the page renders. */
const pickRepo = (repo) => ({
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

/** Keeps commit subject/date/link only — never author emails. */
const pickCommit = (commit, repoName) => ({
  repo: repoName,
  sha: commit.sha.slice(0, 7),
  message: commit.commit.message.split("\n")[0],
  date: commit.commit.author.date,
  htmlUrl: commit.html_url,
});

/** Keeps issue/PR fields the page renders. */
const pickIssue = (issue, repoName) => ({
  repo: repoName,
  number: issue.number,
  title: issue.title,
  state: issue.state,
  isPullRequest: Boolean(issue.pull_request),
  htmlUrl: issue.html_url,
  createdAt: issue.created_at,
  updatedAt: issue.updated_at,
  labels: (issue.labels ?? []).map((label) => label.name),
});

/** Keeps release fields the page renders. */
const pickRelease = (release, repoName) => ({
  repo: repoName,
  tag: release.tag_name,
  name: release.name || release.tag_name,
  htmlUrl: release.html_url,
  publishedAt: release.published_at,
  prerelease: release.prerelease,
});

/** Keeps public event fields for the activity breakdown. */
const pickEvent = (event) => ({
  type: event.type,
  repo: event.repo?.name?.split("/")[1] ?? null,
  createdAt: event.created_at,
});

/**
 * Builds the whole snapshot document. Per-repo calls are capped so a
 * growing account cannot exhaust the unauthenticated rate limit in one run.
 * @returns {Promise<Object>} Snapshot document ready to serialise.
 */
const buildSnapshot = async () => {
  const user = await getJson(`/users/${USER}`);
  const repos = (
    await getJson(`/users/${USER}/repos?per_page=100&sort=pushed`)
  ).map(pickRepo);

  const commits = [];
  const issues = [];
  const releases = [];
  for (const repo of repos.slice(0, 10)) {
    const [repoCommits, repoIssues, repoReleases] = await Promise.all([
      getJson(`/repos/${USER}/${repo.name}/commits?per_page=30`),
      getJson(`/repos/${USER}/${repo.name}/issues?state=all&per_page=30`),
      getJson(`/repos/${USER}/${repo.name}/releases?per_page=10`),
    ]);
    commits.push(...repoCommits.map((c) => pickCommit(c, repo.name)));
    issues.push(...repoIssues.map((i) => pickIssue(i, repo.name)));
    releases.push(...repoReleases.map((r) => pickRelease(r, repo.name)));
  }

  const events = (await getJson(`/users/${USER}/events/public?per_page=100`))
    .map(pickEvent)
    .filter((event) => event.repo);

  const byDateDesc = (a, b) =>
    new Date(b.date ?? b.updatedAt ?? b.publishedAt ?? b.createdAt) -
    new Date(a.date ?? a.updatedAt ?? a.publishedAt ?? a.createdAt);

  return {
    generatedAt: new Date().toISOString(),
    source: "snapshot",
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

const snapshot = await buildSnapshot();
await writeFile(OUTPUT, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(
  `snapshot.json: ${snapshot.repos.length} repos, ` +
    `${snapshot.commits.length} commits, ${snapshot.issues.length} ` +
    `issues/PRs, ${snapshot.releases.length} releases, ` +
    `${snapshot.events.length} events`,
);
