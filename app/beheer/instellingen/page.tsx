import { refreshFeed, removeStaff, resetPassword } from "@/app/actions/admin";
import { ApiKey, ClubForm, PasswordForm, StaffForm } from "@/components/admin/SettingsForms";
import { Icon } from "@/components/Icon";
import { ActionButton } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import type { Club } from "@/lib/data";
import { listBackups } from "@/lib/backup";
import { db, must } from "@/lib/db";
import { feedStates } from "@/lib/feeds";
import { ago, number, shortDate } from "@/lib/format";

export const maxDuration = 60;

export default async function Settings() {
  const me = await requireStaff();
  const owner = me.role === "eigenaar", manager = me.role !== "host";
  const [club, staff, secrets, feeds, copies] = await Promise.all([
    db().from("clubs").select("*").eq("id", me.club_id).single(),
    db().from("staff").select("user_id, username, display_name, role").eq("club_id", me.club_id).order("created_at"),
    owner ? db().from("secrets").select("key, hint") : { data: [] },
    owner ? feedStates() : [],
    owner ? listBackups().catch(() => []) : [],
  ]);
  const hint = (key: string) => secrets.data?.find((s) => s.key === key)?.hint ?? null;
  const { contact_name: _, contact_email: __, ...shown } = must(club);
  return (
    <div className="space-y-16">
      <h1 className="chroom w-fit text-5xl">Instellingen</h1>
      {manager && <section><h2 className="mb-5 text-3xl">Over de club</h2><ClubForm club={shown satisfies Club} /></section>}
      {owner && (
        <section>
          <h2 className="mb-5 text-3xl">Koppelingen</h2>
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <ApiKey name="matchplay" hint={hint("matchplay")}><p><a className="link" href="https://app.matchplay.events/account/tokens" target="_blank" rel="noreferrer">Maak een token aan</a></p></ApiKey>
            <ApiKey name="ifpa" hint={hint("ifpa")}><p><a className="link" href="https://api.ifpapinball.com/docs" target="_blank" rel="noreferrer">Vraag een sleutel aan</a></p></ApiKey>
            <ApiKey name="pinballmap" hint={hint("pinballmap")}><p><a className="link" href="https://pinballmap.com/api_token" target="_blank" rel="noreferrer">Vraag een token aan</a></p></ApiKey>
          </div>
          <h3 className="mb-3 mt-10 text-2xl">Elke dag bijgewerkt</h3>
          <ul className="max-w-4xl">
            {feeds.map((f) => {
              const missing = f.needs && !hint(f.needs);
              return (
                <li key={f.key} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b-2 border-rand py-2.5">
                  <Icon name={missing ? "slot" : f.error ? "kruis" : f.okAt ? "ok" : "klok"} className={`size-6 ${missing ? "text-as" : f.error ? "text-gloed" : "text-goud"}`} />
                  <span className="min-w-0 flex-1 basis-44"><strong>{f.label}</strong> <span className="text-as">{f.source}</span></span>
                  <span className="cijfers text-as">{missing ? "Sleutel nodig" : <>{f.okAt ? `${number(f.count)}, ${ago(f.okAt)}` : "Nog niet opgehaald"}</>}</span>
                  {!missing && <ActionButton className="link" action={refreshFeed.bind(null, f.key)}><Icon name="opnieuw" className="size-6" /><span className="sr-only">Ververs {f.label}</span></ActionButton>}
                  {f.error && !missing && <span className="w-full pl-10 text-sm text-goud">{f.error}</span>}
                </li>
              );
            })}
          </ul>
          <h3 className="mb-3 mt-10 text-2xl">Reservekopie</h3>
          <div className="flex flex-wrap items-center gap-3">
            <a className="knop knop-klein" href="/beheer/instellingen/kopie" download><Icon name="download" />Download alles van nu</a>
            {copies.length > 0 && (
              <details>
                <summary className="link w-fit">Eerdere dagen</summary>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {copies.map((day) => <li key={day}><a className="knop knop-klein" href={`/beheer/instellingen/kopie?dag=${day}`} download><Icon name="download" />{shortDate(new Date(`${day}T12:00:00Z`))}</a></li>)}
                </ul>
              </details>
            )}
          </div>
        </section>
      )}
      <section className="grid gap-12 lg:grid-cols-2">
        {manager && (
          <div>
            <h2 className="mb-5 text-3xl">Hosts</h2>
            <ul className="mb-8">
              {must(staff).map((s) => (
                <li key={s.user_id} className="flex flex-wrap items-center gap-x-4 border-b-2 border-rand py-3">
                  <span className="flex-1"><strong>{s.display_name}</strong> <span className="text-as">({s.username})</span></span>
                  {s.role !== "host" && <span className="text-as">{s.role}</span>}
                  {s.role !== "eigenaar" && s.user_id !== me.user_id && (owner || s.role === "host") && (
                    <>
                      <ActionButton className="link" action={resetPassword.bind(null, s.user_id)} confirm="Nieuw wachtwoord?"><Icon name="sleutel" className="size-6" /><span className="sr-only">Nieuw wachtwoord</span></ActionButton>
                      <ActionButton className="link" action={removeStaff.bind(null, s.user_id)} confirm="Zeker weten?"><Icon name="weg" className="size-6" /><span className="sr-only">Verwijder</span></ActionButton>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <h3 className="mb-4 text-2xl">Host toevoegen</h3>
            <StaffForm />
          </div>
        )}
        <div><h2 className="mb-5 text-3xl">Je wachtwoord</h2><PasswordForm /></div>
      </section>
    </div>
  );
}
