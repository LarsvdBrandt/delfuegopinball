import Link from "next/link";
import { createPractice } from "@/app/actions/admin";
import { ImportMatchplay } from "@/components/admin/ImportMatchplay";
import { ActionButton } from "@/components/admin/ui";
import { TournamentList } from "@/components/TournamentList";
import { requireStaff } from "@/lib/auth";
import { listMachines, listTournaments } from "@/lib/data";

export default async function Dashboard() {
  await requireStaff();
  const [all, machines] = await Promise.all([listTournaments(true), listMachines()]);
  const open = all.filter((t) => t.status !== "afgelopen").reverse();
  const done = all.filter((t) => t.status === "afgelopen");
  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="chroom w-fit text-5xl">Toernooien</h1>
        <Link href="/beheer/nieuw" className="knop knop-vuur sm:ml-auto">Nieuw toernooi</Link>
      </div>
      {!machines.length && (
        <p className="plaat p-5">Zet eerst jullie flipperkasten erin, dan verdeelt de site ze over de potjes. <Link className="link" href="/beheer/kasten">Kasten toevoegen</Link></p>
      )}
      {open.length ? <TournamentList items={open} base="/beheer/toernooi" /> : (
        <div className="plaat space-y-4 p-6">
          <p className="text-lg">Er staat nog niets gepland. Eerst even uitproberen? Een oefentoernooi heeft 8 nepspelers en is alleen voor jullie zichtbaar.</p>
          <ActionButton action={createPractice}>Start een oefentoernooi</ActionButton>
        </div>
      )}
      {done.length > 0 && <section><h2 className="mb-4 text-3xl">Afgelopen</h2><TournamentList items={done} base="/beheer/toernooi" /></section>}
      <section className="max-w-2xl">
        <h2 className="text-3xl">Loopt het al op Match Play?</h2>
        <p className="mb-4 mt-2 text-as">Plak de link en het toernooi staat ook op jullie eigen site, met een stand die vanzelf meeloopt.</p>
        <ImportMatchplay />
      </section>
    </div>
  );
}
