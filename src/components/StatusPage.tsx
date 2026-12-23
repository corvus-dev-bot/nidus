/**
 * Full-page status for loading and hard failure — the visitor never
 * sees a blank page.
 */
interface StatusPageProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const StatusPage = ({
  title,
  message,
  actionLabel,
  onAction,
}: StatusPageProps) => (
  <main>
    <header className="page-head">
      <h1>{title}</h1>
    </header>
    <p className="intro" role="status">
      {message}
    </p>
    {actionLabel && onAction ? (
      <p className="status-action">
        <button type="button" className="button" onClick={onAction}>
          {actionLabel}
        </button>
      </p>
    ) : null}
  </main>
);
