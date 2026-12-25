"use client";
import { useState } from "react";
import { approveClub, rejectClub } from "@/app/actions/admin";
import { Fact, Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";
import { ActionButton, Copy } from "../ui";

type Row = { id: string; name: string; place: string; contact: string; email: string };

/** De nieuwe login blijft hier staan tot je de pagina verlaat. */
export function ClubRequests({ rows }: { rows: Row[] }) {
  const { t } = useTaal();
  const [made, setMade] = useState<{ club: Row; login: string } | null>(null);
  const [before, after] = t("Mail deze login naar {email}. Je ziet hem maar een keer.").split("{email}");
  return (
    <>
      {made && (
        <div role="status" className="plaat mb-5 max-w-2xl space-y-3 p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
          <h3 className="flex items-center gap-3 text-lg"><Icon name="ok" className="size-6 text-goud" />{t("{club} doet mee", { club: made.club.name })}</h3>
          <p>{before}<a className="link" href={`mailto:${made.club.email}`}>{made.club.email}</a>{after}</p>
          <p className="cijfers text-xl font-extrabold [overflow-wrap:anywhere]">{made.login}</p>
          <Copy text={made.login}>{t("Kopieer")}</Copy>
        </div>
      )}
      {rows.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((c) => (
            <li key={c.id} className="plaat space-y-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
              <h3 className="text-lg">{c.name}</h3>
              <p className="flex flex-wrap gap-2"><Fact icon="pin">{c.place}</Fact><Fact icon="speler">{c.contact}</Fact><a className="pil" href={`mailto:${c.email}`}><Icon name="mail" /><span className="min-w-0 [overflow-wrap:anywhere]">{c.email}</span></a></p>
              <div className="flex flex-wrap gap-2">
                <ActionButton className="knop knop-klein" confirm={t("Ja, maak een login")} action={async () => {
                  const res = await approveClub(c.id);
                  if (res.ok) setMade({ club: c, login: res.message ?? "" });
                  return res;
                }}><Icon name="ok" />{t("Toelaten")}</ActionButton>
                <ActionButton className="knop knop-klein" action={rejectClub.bind(null, c.id)} confirm={t("Zeker weten?")}><Icon name="weg" />{t("Weiger")}</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-as">{t("Geen aanvragen.")}</p>}
    </>
  );
}
