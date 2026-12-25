import Link from "next/link";
import { createPractice } from "@/app/actions/admin";
import { ImportMatchplay } from "@/components/admin/ImportMatchplay";
import { ActionButton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { TournamentList } from "@/components/TournamentList";
import { requireStaff } from "@/lib/auth";
import { listMachines, listTournaments } from "@/lib/data";
import { db } from "@/lib/db";

export default async function Dashboard() {
  const me = await requireStaff();
  const [all, machines, club] = await Promise.all([listTournaments({ all: true, club: me.role === "eigenaar" ? undefined : me.club_id }), listMachines(me.club_id), db().from("clubs").select("slug").eq("id", me.club_id).maybeSingle()]);
  const open = all.filter((t) => t.status !== "afgelopen").reverse();
  const done = all.filter((t) => t.status === "afgelopen");
  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="chroom w-fit text-5xl">Toernooien</h1>
        <Link href={`/tv?club=${club.data?.slug ?? ""}`} className="knop sm:ml-auto"><Icon name="tv" />Scherm in de hal</Link>
        <Link href="/beheer/nieuw" className="knop knop-vuur"><Icon name="plus" />Nieuw toernooi</Link>
      </div>
      {!machines.length && (
        <Link href="/beheer/kasten" className="knop w-full"><Icon name="kast" />Voeg eerst jullie kasten toe</Link>
      )}
      {open.length ? <TournamentList items={open} base="/beheer/toernooi" /> : (
        <div className="plaat flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-2xl font-extrabold">Eerst even oefenen?</p>
          <ActionButton action={createPractice}><Icon name="speel" />Oefentoernooi</ActionButton>
        </div>
      )}
      {done.length > 0 && <section><h2 className="mb-4 text-3xl">Afgelopen</h2><TournamentList items={done} base="/beheer/toernooi" /></section>}
      <section className="max-w-2xl">
        <h2 className="mb-4 flex items-center gap-3 text-3xl"><Icon name="link" className="size-7 text-vlam" />Haal op van Match Play</h2>
        <ImportMatchplay />
      </section>
    </div>
  );
}
