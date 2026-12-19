interface Props {
  hex: string;
  label?: string;
  className?: string;
}

/** A color chip. The swatch itself is decorative; the hex is always printed beside or below it. */
export default function Swatch({ hex, label, className = 'h-10 w-10' }: Props) {
  return (
    <span
      aria-hidden="true"
      title={label ? `${label} ${hex}` : hex}
      style={{ backgroundColor: hex }}
      className={`inline-block shrink-0 rounded-lg border border-ink/20 ${className}`}
    />
  );
}
