import { refreshFeed, removeStaff, resetPassword } from "@/app/actions/admin";
import { ApiKey, ClubForm, PasswordForm, StaffForm } from "@/components/admin/SettingsForms";
import { Icon } from "@/components/Icon";
import { Kop } from "@/components/Section";
import { ActionButton } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import type { Club } from "@/lib/data";
import { listBackups } from "@/lib/backup";
import { db, must } from "@/lib/db";
import { feedStates } from "@/lib/feeds";
import { vertaal } from "@/lib/i18n";
import { pad } from "@/lib/taal";

export const maxDuration = 60;

export default async function Settings() {
  const me = await requireStaff();
  const { t, taal, ago, number, shortDate } = await vertaal();
  const owner = me.role === "eigenaar", manager = me.role !== "host";
  const [club, staff, secrets, feeds, copies] = await Promise.all([
    db().from("clubs").select("*").eq("id", me.club_id).single(),
    db().from("staff").select("user_id, username, display_name, role").eq("club_id", me.club_id).order("created_at"),
    owner ? db().from("secrets").select("key, hint") : { data: [] },
    owner ? feedStates() : [],
    owner ? listBackups().catch(() => []) : [],
  ]);
  const hint = (key: string) => secrets.data?.find((s) => s.key === key)?.hint ?? null;
  // Een bewaarde fout staat er in het Nederlands, met het nummer al ingevuld. Zo vinden we de vertaling terug.
  const failure = (error: string) => { const status = error.match(/\((\d{3})\)/)?.[1]; return status ? t(error.replace(`(${status})`, "({status})"), { status }) : t(error); };
  const { contact_name: _, contact_email: __, ...shown } = must(club);
  return (
    <div className="space-y-16">
      <h1 className="titel">{t("Instellingen")}</h1>
      {manager && <section><Kop icon="huis">{t("Over de club")}</Kop><ClubForm club={shown satisfies Club} /></section>}
      {owner && (
        <section>
          <Kop icon="link">{t("Koppelingen")}</Kop>
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <ApiKey name="matchplay" hint={hint("matchplay")}><a className="knop knop-klein" href="https://app.matchplay.events/account/tokens" target="_blank" rel="noreferrer"><Icon name="sleutel" />{t("Maak een token aan")}</a></ApiKey>
            <ApiKey name="ifpa" hint={hint("ifpa")}><a className="knop knop-klein" href="https://www.ifpapinball.com/api/documentation/" target="_blank" rel="noreferrer"><Icon name="sleutel" />{t("Vraag een sleutel aan")}</a></ApiKey>
            <ApiKey name="pinballmap" hint={hint("pinballmap")}><a className="knop knop-klein" href="https://pinballmap.com/api_token" target="_blank" rel="noreferrer"><Icon name="sleutel" />{t("Vraag een token aan")}</a></ApiKey>
          </div>
          <h3 className="mb-3 mt-10 text-lg">{t("Elke dag bijgewerkt")}</h3>
          <ul className="max-w-4xl">
            {feeds.map((f) => {
              const missing = f.needs && !hint(f.needs);
              return (
                <li key={f.key} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rand py-2.5">
                  <Icon name={missing ? "slot" : f.error ? "kruis" : f.okAt ? "ok" : "klok"} className={`size-6 ${missing ? "text-as" : f.error ? "text-gloed" : "text-goud"}`} />
                  <span className="flex min-w-0 flex-1 basis-44 flex-wrap items-center gap-2"><strong>{t(f.label)}</strong><span className="pil">{t(f.source)}</span></span>
                  <span className="cijfers text-as">{missing ? t("Sleutel nodig") : f.okAt ? `${number(f.count)}, ${ago(f.okAt)}` : t("Nog niet opgehaald")}</span>
                  {!missing && <ActionButton className="knop knop-klein" action={refreshFeed.bind(null, f.key)}><Icon name="opnieuw" /><span className="sr-only">{t("Ververs {bron}", { bron: t(f.label) })}</span></ActionButton>}
                  {f.error && !missing && <span className="w-full pl-10 text-sm text-goud">{failure(f.error)}</span>}
                </li>
              );
            })}
          </ul>
          <h3 className="mb-3 mt-10 text-lg">{t("Reservekopie")}</h3>
          <div className="flex flex-wrap items-start gap-3">
            <a className="knop knop-klein" href={pad(taal, "/beheer/instellingen/kopie")} download><Icon name="download" />{t("Download alles van nu")}</a>
            {copies.length > 0 && (
              <details>
                <summary className="knop knop-klein"><Icon name="klok" />{t("Eerdere dagen")}</summary>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {copies.map((day) => <li key={day}><a className="knop knop-klein" href={pad(taal, `/beheer/instellingen/kopie?dag=${day}`)} download><Icon name="download" />{shortDate(new Date(`${day}T12:00:00Z`))}</a></li>)}
                </ul>
              </details>
            )}
          </div>
        </section>
      )}
      <section className="grid gap-12 lg:grid-cols-2">
        {manager && (
          <div>
            <Kop icon="spelers">{t("Hosts")}</Kop>
            <ul className="mb-8">
              {must(staff).map((s) => (
                <li key={s.user_id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-rand py-3">
                  <span className="flex-1"><strong>{s.display_name}</strong> <span className="text-as">({s.username})</span></span>
                  {s.role !== "host" && <span className="pil">{t(s.role)}</span>}
                  {s.role !== "eigenaar" && s.user_id !== me.user_id && (owner || s.role === "host") && (
                    <>
                      <ActionButton className="knop knop-klein" action={resetPassword.bind(null, s.user_id)} confirm={t("Nieuw wachtwoord?")}><Icon name="sleutel" /><span className="sr-only">{t("Nieuw wachtwoord")}</span></ActionButton>
                      <ActionButton className="knop knop-klein" action={removeStaff.bind(null, s.user_id)} confirm={t("Zeker weten?")}><Icon name="weg" /><span className="sr-only">{t("Verwijder")}</span></ActionButton>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <h3 className="mb-4 text-lg">{t("Host toevoegen")}</h3>
            <StaffForm />
          </div>
        )}
        <div><Kop icon="sleutel">{t("Je wachtwoord")}</Kop><PasswordForm /></div>
      </section>
    </div>
  );
}
