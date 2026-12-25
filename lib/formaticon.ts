import type { IconName } from "@/components/Icon";
import type { Format } from "./engine";

/** Het icoon van elke spelvorm. Los bestand, zodat ook de browser en de zoekfunctie erbij kunnen. */
export const FORMAT_ICON: Record<Format, IconName> = { matchplay: "schud", strikes: "vuur", highscore: "doel", pingolf: "golf", afval: "schema", frenzy: "opnieuw" };
