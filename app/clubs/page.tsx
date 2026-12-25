import type { Metadata } from "next";
import Link from "next/link";
import { ClubSignup } from "@/components/ClubSignup";
import { Fact, Icon } from "@/components/Icon";
import { PageTitle, Section } from "@/components/Section";
import { HOME, listClubs } from "@/lib/data";
import { countryName } from "@/lib/format";

export const metadata: Metadata = { title: "Clubs", description: "Flipperclubs die hun toernooien hier organiseren. Gratis voor elke club." };
export const revalidate = 300;

export default async function Clubs() {
  const clubs = await listClubs();
  return (
    <>
      <PageTitle icon="huis">Clubs</PageTitle>
      <ul className="mx-auto grid max-w-7xl gap-4 px-4 pt-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {clubs.map((c) => (
          <li key={c.id}>
            <Link href={c.slug === HOME ? "/" : `/clubs/${c.slug}`} className="plaat group flex h-full items-center gap-4 p-5">
              <Icon name="vuur" className="size-6 text-vlam" />
              <span className="min-w-0 flex-1"><strong className="block text-lg font-bold leading-snug">{c.name}</strong><span className="text-as">{[c.city, countryName(c.country)].filter(Boolean).join(", ")}</span></span>
              <Icon name="pijl" className="size-5 text-as" />
            </Link>
          </li>
        ))}
      </ul>
      <Section title="Jouw club erbij?" icon="plus">
        <p className="mb-6 flex flex-wrap gap-x-8 gap-y-2 font-semibold"><Fact icon="munt">Gratis</Fact><Fact icon="beker">Eigen toernooien</Fact><Fact icon="kast">Eigen kasten en records</Fact></p>
        <div className="max-w-2xl"><ClubSignup /></div>
      </Section>
    </>
  );
}
