// Het stilstaande plaatje van elke kast, gemaakt met vpx/web/stil.mjs. Dit is wat je ziet tot je op Start drukt.
import type { StaticImageData } from "next/image";
import blus from "./tables/blus/stil.webp";
import type { Eigen } from "./tables/catalog";
import smederij from "./tables/smederij/stil.webp";
import vuurtoren from "./tables/vuurtoren/stil.webp";
import vuurvreter from "./tables/vuurvreter/stil.webp";

export const STIL: Record<Eigen, StaticImageData> = { blus, vuurtoren, smederij, vuurvreter };
