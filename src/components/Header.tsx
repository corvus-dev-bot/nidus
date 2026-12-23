/**
 * Page header: avatar (with initials fallback if the avatar host is
 * unreachable), title, intro, and theme toggle. Stacks on narrow
 * screens so the intro never squeezes into a sliver at 360px.
 */
import { useState } from "react";
import type { GitHubData } from "../lib/types";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  user: GitHubData["user"];
  isDark: boolean;
  onThemeChange: (on: boolean) => void;
}

export const Header = ({ user, isDark, onThemeChange }: HeaderProps) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  return (
    <header className="page-head hero-head">
      <div className="title-row">
        {avatarFailed ? (
          <span className="avatar avatar-fallback" aria-hidden="true">
            {user.login.slice(0, 1).toUpperCase()}
          </span>
        ) : (
          <img
            className="avatar"
            src={user.avatarUrl}
            alt=""
            aria-hidden="true"
            onError={() => setAvatarFailed(true)}
          />
        )}
        <div>
          <h1>Nidus</h1>
          <p className="intro">
            Latin for nest — the GitHub command center for{" "}
            <a href={user.htmlUrl}>{user.login}</a>.
          </p>
        </div>
      </div>
      <ThemeToggle isDark={isDark} onChange={onThemeChange} />
    </header>
  );
};
