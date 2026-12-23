/**
 * Dark-mode switch: the real Forma Toggle, vendored from source so it
 * shares this app's React. Label matches The Corvi's theme control.
 */
import { Toggle } from "../forma";

interface ThemeToggleProps {
  isDark: boolean;
  onChange: (on: boolean) => void;
}

export const ThemeToggle = ({ isDark, onChange }: ThemeToggleProps) => (
  <div className="theme-control">
    <span>Dark</span>
    <Toggle label="Dark mode" value={isDark} onChange={onChange} />
  </div>
);
