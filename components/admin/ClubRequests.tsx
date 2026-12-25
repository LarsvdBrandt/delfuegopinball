"use client";
import { useState } from "react";
import { approveClub, rejectClub } from "@/app/actions/admin";
import { Fact, Icon } from "@/components/Icon";
import { ActionButton, Copy } from "../ui";

type Row = { id: string; name: string; place: string; contact: string; email: string };

/** De nieuwe login blijft hier staan tot je de pagina verlaat. */
export function ClubRequests({ rows }: { rows: Row[] }) {
  const [made, setMade] = useState<{ club: Row; login: string } | null>(null);
  return (
    <>
      {made && (
        <div role="status" className="plaat mb-5 max-w-2xl space-y-3 p-5" style={{ "--lijn": "#ffb81c" } as React.CSSProperties}>
          <h3 className="flex items-center gap-3 text-2xl"><Icon name="ok" className="size-7 text-goud" />{made.club.name} doet mee</h3>
          <p>Mail deze login naar <a className="link" href={`mailto:${made.club.email}`}>{made.club.email}</a>. Je ziet hem maar een keer.</p>
          <p className="cijfers text-xl font-extrabold [overflow-wrap:anywhere]">{made.login}</p>
          <Copy text={made.login}>Kopieer</Copy>
        </div>
      )}
      {rows.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((c) => (
            <li key={c.id} className="plaat space-y-3 p-5" style={{ "--lijn": "#ff6a00" } as React.CSSProperties}>
              <h3 className="text-2xl">{c.name}</h3>
              <p className="grid gap-1 text-as"><Fact icon="pin">{c.place}</Fact><Fact icon="speler">{c.contact}</Fact><Fact icon="mail"><a className="link" href={`mailto:${c.email}`}>{c.email}</a></Fact></p>
              <div className="flex flex-wrap gap-2">
                <ActionButton className="knop knop-klein knop-vuur" confirm="Ja, maak een login" action={async () => {
                  const res = await approveClub(c.id);
                  if (res.ok) setMade({ club: c, login: res.message ?? "" });
                  return res;
                }}><Icon name="ok" />Toelaten</ActionButton>
                <ActionButton className="knop knop-klein" action={rejectClub.bind(null, c.id)} confirm="Zeker weten?"><Icon name="weg" />Weiger</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-as">Geen aanvragen.</p>}
    </>
  );
}
