import type { Machine } from "./engine";
import type { Ctx, Look } from "./paint";
import type { Renderer } from "./render";
import type { Bumper } from "./types";

/** Hoe een kast eruitziet. Alles wat stilstaat wordt een keer getekend. */
export interface Art {
  look: Look;
  /** Plaatje op een lampje, als pad van 24 bij 24. */
  icons?: Record<string, string>;
  /** De tekening op het speelveld, onder alles. */
  field(ctx: Ctx, logo: HTMLImageElement | null): void;
  /** Buitenkant van het veld en alles wat boven de rails ligt: platen en de voorplaat. */
  covers(ctx: Ctx, logo: HTMLImageElement | null): void;
  /** Voorplaat onderin; de bal verdwijnt eronder. */
  apron(ctx: Ctx, logo: HTMLImageElement | null): void;
  /** Verhoogd speelveld. */
  upper?(ctx: Ctx): void;
  bumper(ctx: Ctx, b: Bumper, lit: boolean): void;
  /** Elk beeld opnieuw: onder de ballen. */
  under?(r: Renderer, g: Machine, dt: number): void;
  /** Elk beeld opnieuw: boven alles. */
  over?(r: Renderer, g: Machine, dt: number): void;
  /** Op het verhoogde speelveld, onder de ballen daar. */
  onUpper?(r: Renderer, g: Machine, dt: number): void;
  /** De lampjes staan al op de tekening: die lichten dan zelf op. */
  foto?: boolean;
  /** Plaatjes die er eerst moeten zijn. */
  laad?(): Promise<void>;
}
