import type { Metadata } from "next";
import { Link } from "@/components/Taal";
import { ClubSignup } from "@/components/ClubSignup";
import { Fact, Icon } from "@/components/Icon";
import { PageTitle, Section } from "@/components/Section";
import { HOME, listClubs } from "@/lib/data";
import { vertaal } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Clubs"), description: t("Flipperclubs die hun toernooien hier organiseren. Gratis voor elke club.") };
}
export const revalidate = 300;

export default async function Clubs() {
  const [clubs, { t, countryName }] = await Promise.all([listClubs(), vertaal()]);
  return (
    <>
      <PageTitle icon="huis">Clubs</PageTitle>
      <ul className="mx-auto grid max-w-7xl gap-4 px-4 pt-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {clubs.map((c) => (
          <li key={c.id} className="op">
            <Link href={c.slug === HOME ? "/" : `/clubs/${c.slug}`} className="plaat group flex h-full items-center gap-4 p-5">
              <span className="vakje"><Icon name="vuur" className="size-[1.125rem]" /></span>
              <span className="min-w-0 flex-1"><strong className="block text-lg font-bold leading-snug">{c.name}</strong><span className="text-as">{[c.city, countryName(c.country)].filter(Boolean).join(", ")}</span></span>
              <Icon name="pijl" className="size-5 text-as" />
            </Link>
          </li>
        ))}
      </ul>
      <Section title={t("Jouw club erbij?")} icon="plus">
        <p className="mb-6 flex flex-wrap gap-2"><Fact icon="munt">{t("Gratis")}</Fact><Fact icon="beker">{t("Eigen toernooien")}</Fact><Fact icon="kast">{t("Eigen kasten en records")}</Fact></p>
        <div className="max-w-2xl"><ClubSignup /></div>
      </Section>
    </>
  );
}
