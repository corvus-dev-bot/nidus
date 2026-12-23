/**
 * Page assembly: header, stats, charts, directory, activity, journal.
 * Owns theme state and the load state machine; feature components own
 * their local interaction state. One job: compose, not implement.
 */
import { About } from "./components/About";
import { Header } from "./components/Header";
import { StatCards } from "./components/StatCards";
import { StatusPage } from "./components/StatusPage";
import { Activity } from "./features/activity/Activity";
import { ActivityChart } from "./features/charts/ActivityChart";
import { CommitChart } from "./features/charts/CommitChart";
import { RepoSizeChart } from "./features/charts/RepoSizeChart";
import { ProjectDirectory } from "./features/directory/ProjectDirectory";
import { Journal } from "./features/journal/Journal";
import { useGitHubData } from "./hooks/useGitHubData";
import { useTheme } from "./hooks/useTheme";
import { formatDate } from "./lib/format";

export const App = () => {
  const { isDark, setDark } = useTheme();
  const state = useGitHubData();

  if (state.status === "loading") {
    return <StatusPage title="Nidus" message="Gathering twigs from GitHub…" />;
  }
  if (state.status === "error") {
    return (
      <StatusPage
        title="Nidus"
        message="Could not load GitHub data or the bundled snapshot. Check your connection and try again."
        actionLabel="Retry"
        onAction={() => window.location.reload()}
      />
    );
  }

  const { data, journal, notice } = state;
  return (
    <main>
      <Header user={data.user} isDark={isDark} onThemeChange={setDark} />
      {notice ? (
        <p className="notice" role="status">
          {notice}
        </p>
      ) : null}
      <StatCards data={data} />
      <section className="group" aria-labelledby="h-charts">
        <div className="group-head">
          <h2 id="h-charts">Charts</h2>
        </div>
        <div className="chart-grid">
          <CommitChart commits={data.commits} />
          <ActivityChart events={data.events} />
          <RepoSizeChart repos={data.repos} />
        </div>
      </section>
      <ProjectDirectory repos={data.repos} />
      <Activity data={data} />
      <Journal journal={journal} />
      <About />
      <footer className="page-foot muted">
        Data: {data.source === "live" ? "live GitHub API" : "bundled snapshot"}{" "}
        · updated {formatDate(data.generatedAt)} · React + Forma, built by Vite.
      </footer>
    </main>
  );
};
