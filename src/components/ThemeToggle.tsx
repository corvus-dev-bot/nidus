/**
 * Dark-mode switch. A real button with aria-pressed; the knob position
 * and teal accent come from styles.css, surfaces from Forma tokens.
 */
interface ThemeToggleProps {
  isDark: boolean;
  onChange: (on: boolean) => void;
}

export const ThemeToggle = ({ isDark, onChange }: ThemeToggleProps) => (
  <div className="theme-control">
    <span aria-hidden="true">{isDark ? "☾" : "☀"}</span>
    <span>Dark</span>
    <button
      type="button"
      className={isDark ? "switch is-on" : "switch"}
      aria-label="Dark mode"
      aria-pressed={isDark}
      onClick={() => onChange(!isDark)}
    >
      <span className="switch-knob" />
    </button>
  </div>
);
