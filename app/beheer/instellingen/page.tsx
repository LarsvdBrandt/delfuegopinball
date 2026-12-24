import { deleteGameScore, removeStaff, syncNow } from "@/app/actions/admin";
import { ApiKey, ClubForm, PasswordForm, StaffForm } from "@/components/admin/SettingsForms";
import { ActionButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { getClub, topScores } from "@/lib/data";
import { db, must } from "@/lib/db";
import { number } from "@/lib/format";

export default async function Settings() {
  const me = await requireStaff();
  const owner = me.role === "eigenaar";
  const [club, scores, staff, secrets] = await Promise.all([
    getClub(), topScores(20),
    db().from("staff").select("user_id, username, display_name, role").order("created_at"),
    db().from("secrets").select("key, hint"),
  ]);
  const hint = (key: string) => secrets.data?.find((s) => s.key === key)?.hint ?? null;
  return (
    <div className="space-y-16">
      <h1 className="chroom w-fit text-5xl">Instellingen</h1>
      {owner && (
        <>
          <section><h2 className="mb-5 text-3xl">Over de club</h2><ClubForm club={club} /></section>
          <section>
            <h2 className="mb-5 text-3xl">Koppelingen</h2>
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
              <ApiKey name="matchplay" hint={hint("matchplay")}>
                <p>Toont de stand van jullie Match Play-toernooien op deze site.</p>
                <p>Log in op Match Play en maak een token aan bij <a className="link" href="https://app.matchplay.events/account/tokens" target="_blank" rel="noreferrer">Account, API tokens</a>.</p>
              </ApiKey>
              <ApiKey name="ifpa" hint={hint("ifpa")}>
                <p>Zoekt spelers op, toont hun plek op de wereldranglijst en laat toernooien in de buurt zien.</p>
                <p>Vraag een sleutel aan via <a className="link" href="https://www.ifpapinball.com" target="_blank" rel="noreferrer">ifpapinball.com</a>, onder Resources, API.</p>
              </ApiKey>
            </div>
            {hint("ifpa") && <div className="mt-5"><ActionButton action={syncNow}>Haal nu IFPA-gegevens op</ActionButton></div>}
          </section>
        </>
      )}
      <section className="grid gap-12 lg:grid-cols-2">
        {owner && (
          <div>
            <h2 className="mb-5 text-3xl">Wie mag toernooien hosten?</h2>
            <ul className="mb-8">
              {must(staff).map((s) => (
                <li key={s.user_id} className="flex items-center gap-4 border-b border-rand/60 py-3">
                  <span className="flex-1"><strong>{s.display_name}</strong> <span className="text-as">({s.username})</span></span>
                  {s.role === "eigenaar" ? <span className="text-as">eigenaar</span>
                    : <ActionButton className="link" action={removeStaff.bind(null, s.user_id)} confirm="Zeker weten?">Verwijder</ActionButton>}
                </li>
              ))}
            </ul>
            <h3 className="mb-4 text-2xl">Iemand toevoegen</h3>
            <StaffForm />
          </div>
        )}
        <div><h2 className="mb-5 text-3xl">Je wachtwoord</h2><PasswordForm /></div>
      </section>
      <section>
        <h2 className="mb-5 text-3xl">Online topscores</h2>
        {scores.length ? (
          <ul className="max-w-xl">
            {scores.map((s) => (
              <li key={s.id} className="flex items-center gap-4 border-b border-rand/60 py-2">
                <strong className="flex-1">{s.name}</strong><span className="cijfers">{number(s.score)}</span>
                <ActionButton className="link" action={deleteGameScore.bind(null, s.id)} confirm="Zeker weten?">Wis</ActionButton>
              </li>
            ))}
          </ul>
        ) : <p className="text-as">Nog geen scores.</p>}
      </section>
    </div>
  );
}
