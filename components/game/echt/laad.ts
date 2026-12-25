// Haalt alleen de kast op die bekeken of gespeeld wordt.
import type { Slug } from "../tables/catalog";
import type { Kunst } from "./kunst";
import type { EchtSlug } from "./lijst";
import type { Kast } from "./tafel";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- elke kast heeft zijn eigen stand
type Lader = { kast: () => Promise<{ kast: Kast<any> }>; kunst: () => Promise<{ kunst: Kunst }> };
const LADERS: Record<EchtSlug, Lader> = {
  mousin: { kast: () => import("./mousin/tafel"), kunst: () => import("./mousin/kunst") },
  cactus: { kast: () => import("./cactus/tafel"), kunst: () => import("./cactus/kunst") },
  continued: { kast: () => import("./continued/tafel"), kunst: () => import("./continued/kunst") },
  godzilla: { kast: () => import("./godzilla/tafel"), kunst: () => import("./godzilla/kunst") },
  ghostbusters: { kast: () => import("./ghostbusters/tafel"), kunst: () => import("./ghostbusters/kunst") },
  tomcat: { kast: () => import("./tomcat/tafel"), kunst: () => import("./tomcat/kunst") },
  diner: { kast: () => import("./diner/tafel"), kunst: () => import("./diner/kunst") },
  pinbot: { kast: () => import("./pinbot/tafel"), kunst: () => import("./pinbot/kunst") },
  partyzone: { kast: () => import("./partyzone/tafel"), kunst: () => import("./partyzone/kunst") },
  mnemonic: { kast: () => import("./mnemonic/tafel"), kunst: () => import("./mnemonic/kunst") },
  maverick: { kast: () => import("./maverick/tafel"), kunst: () => import("./maverick/kunst") },
  tommy: { kast: () => import("./tommy/tafel"), kunst: () => import("./tommy/kunst") },
  mars: { kast: () => import("./mars/tafel"), kunst: () => import("./mars/kunst") },
  jurassic: { kast: () => import("./jurassic/tafel"), kunst: () => import("./jurassic/kunst") },
  startrek: { kast: () => import("./startrek/tafel"), kunst: () => import("./startrek/kunst") },
  hook: { kast: () => import("./hook/tafel"), kunst: () => import("./hook/kunst") },
  actionhero: { kast: () => import("./actionhero/tafel"), kunst: () => import("./actionhero/kunst") },
  bigbuck: { kast: () => import("./bigbuck/tafel"), kunst: () => import("./bigbuck/kunst") },
  pirates: { kast: () => import("./pirates/tafel"), kunst: () => import("./pirates/kunst") },
  ripleys: { kast: () => import("./ripleys/tafel"), kunst: () => import("./ripleys/kunst") },
};
export const haalKast = async (slug: Slug) => (await LADERS[slug as EchtSlug].kast()).kast;
export const haalKunst = async (slug: Slug) => (await LADERS[slug as EchtSlug].kunst()).kunst;
