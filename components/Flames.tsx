const FLAME = "M0 0C-46-58-10-104-26-168C6-140 18-112 14-84C34-104 38-138 30-176C70-128 74-52 44 0Z";

/** Vlammenrand uit het logo, in vlakke kleuren. */
export function Flames({ className = "" }: { className?: string }) {
  const row = (color: string, scale: number, step: number, shift: number) =>
    Array.from({ length: Math.ceil(1500 / step) + 1 }, (_, i) => {
      const k = scale * (0.75 + 0.45 * Math.abs(Math.sin(i * 2.3 + shift)));
      return <path key={`${color}${i}`} d={FLAME} fill={color} transform={`translate(${(i * step + shift - 40).toFixed(1)} 262) scale(${(i % 2 ? -k : k).toFixed(3)} ${k.toFixed(3)})`} />;
    });
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${className}`}>
      {row("#3d0806", 1.25, 74, 0)}
      {row("#7d0f09", 0.8, 66, 22)}
      {row("#c9310a", 0.42, 48, 10)}
    </svg>
  );
}
