import { Icon } from "./Icon";

/** Backglass van de kast. Het beeld komt rechtstreeks van OPDB, wij slaan niets op. */
export function Backglass({ image, size = "small", className = "" }: { image: string | null | undefined; size?: "small" | "medium"; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden bg-roet ${className}`}>
      {image
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`${image}-${size}.jpg`} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-full object-cover" />
        : <Icon name="kast" className="size-1/2 max-h-12 text-rand" />}
    </span>
  );
}
