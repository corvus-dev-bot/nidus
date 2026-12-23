/**
 * Segmented control (one of N choices), 44px targets, proper
 * radiogroup semantics for assistive tech.
 */
interface SegmentsProps<T extends string> {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export const Segments = <T extends string>({
  label,
  values,
  value,
  onChange,
}: SegmentsProps<T>) => (
  <div className="segments" role="radiogroup" aria-label={label}>
    {values.map((option) => (
      <button
        key={option}
        type="button"
        role="radio"
        aria-checked={option === value}
        className={option === value ? "segment is-active" : "segment"}
        onClick={() => onChange(option)}
      >
        {option}
      </button>
    ))}
  </div>
);
