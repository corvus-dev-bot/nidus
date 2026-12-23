/**
 * About section: what Nidus is, where it lives, and how it works.
 * Detail sits behind a Forma Accordion, like The Corvi's card detail.
 */
import { Accordion } from "../forma";

const LIVE_SITE = "https://corvus-dev-bot.github.io/nidus/";
const REPO = "https://github.com/corvus-dev-bot/nidus";

export const About = () => (
  <section className="group" aria-labelledby="h-about">
    <div className="group-head">
      <h2 id="h-about">About</h2>
    </div>
    <article className="panel about-panel">
      <p>
        Nidus — Latin for nest — is a GitHub command center tracking
        repositories, commits, issues, releases and development activity, with
        interactive charts, a project directory and a development journal.
      </p>
      <p className="about-links">
        <a className="tap-link" href={LIVE_SITE}>
          Live site ↗
        </a>
        <a className="tap-link" href={REPO}>
          Repository ↗
        </a>
      </p>
      <Accordion
        items={[
          {
            title: "How it works",
            content:
              "Live data comes from the public GitHub API, cached for 15 minutes, with a bundled snapshot as fallback so the page never blanks. A scheduled workflow refreshes the snapshot daily; CI checks formatting, types, references and size on every change.",
          },
          {
            title: "Built with",
            content:
              "React and TypeScript, split into components, styled with Forma — its Toggle, Segments, Accordion and Badge are vendored from source so they share the app's single React copy, with Forma's motion layer for transitions.",
          },
          {
            title: "Limitations",
            content:
              "The unauthenticated GitHub API allows 60 requests per hour per address, so caching and the snapshot matter. Only public data is shown, and no tokens live in the code.",
          },
        ]}
      />
    </article>
  </section>
);
