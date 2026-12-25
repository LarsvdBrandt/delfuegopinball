import { Link } from "@/components/Taal";
import { createPractice } from "@/app/actions/admin";
import { ImportMatchplay } from "@/components/admin/ImportMatchplay";
import { ActionButton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { TournamentList } from "@/components/TournamentList";
import { requireStaff } from "@/lib/auth";
import { listMachines, listTournaments } from "@/lib/data";
import { db } from "@/lib/db";
import { vertaal } from "@/lib/i18n";

export default async function Dashboard() {
  const me = await requireStaff();
  const { t } = await vertaal();
  const [all, machines, club] = await Promise.all([listTournaments({ all: true, club: me.role === "eigenaar" ? undefined : me.club_id }), listMachines(me.club_id), db().from("clubs").select("slug").eq("id", me.club_id).maybeSingle()]);
  const open = all.filter((x) => x.status !== "afgelopen").reverse();
  const done = all.filter((x) => x.status === "afgelopen");
  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="titel">{t("Toernooien")}</h1>
        <Link href={`/tv?club=${club.data?.slug ?? ""}`} className="knop sm:ml-auto"><Icon name="tv" />{t("Scherm in de hal")}</Link>
        <Link href="/beheer/nieuw" className="knop knop-vuur"><Icon name="plus" />{t("Nieuw toernooi")}</Link>
      </div>
      {!machines.length && (
        <Link href="/beheer/kasten" className="knop w-full"><Icon name="kast" />{t("Voeg eerst jullie kasten toe")}</Link>
      )}
      {open.length ? <section><h2 className="sr-only">{t("Volgend toernooi")}</h2><TournamentList items={open} base="/beheer/toernooi" /></section> : (
        <div className="plaat flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-lg font-bold">{t("Eerst even oefenen?")}</p>
          <ActionButton action={createPractice}><Icon name="speel" />{t("Oefentoernooi")}</ActionButton>
        </div>
      )}
      {done.length > 0 && <section><Kop icon="finish">{t("Afgelopen")}</Kop><TournamentList items={done} base="/beheer/toernooi" /></section>}
      <section className="max-w-2xl">
        <Kop icon="link">{t("Haal op van Match Play")}</Kop>
        <ImportMatchplay />
      </section>
    </div>
  );
}
