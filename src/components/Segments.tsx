/**
 * Segmented control: the real Forma Segments (sliding indicator motion
 * included), typed wrapper so callers keep their string-union values.
 */
import { Segments as FormaSegments } from "../forma";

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
  <FormaSegments
    label={label}
    values={[...values]}
    value={value}
    onChange={(next) => onChange(next as T)}
  />
);
