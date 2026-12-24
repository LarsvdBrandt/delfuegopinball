import { TournamentForm } from "@/components/admin/TournamentForm";
import { Icon } from "@/components/Icon";
import { requireStaff } from "@/lib/auth";
import { listMachines } from "@/lib/data";
import { toLocalInput } from "@/lib/format";

export default async function NewTournament() {
  await requireStaff();
  const machines = (await listMachines()).filter((m) => m.active);
  const inFiveWeeks = toLocalInput(new Date(Date.now() + 35 * 864e5)).slice(0, 10) + "T19:30";
  return (
    <>
      <h1 className="chroom w-fit text-5xl">Nieuw toernooi</h1>
      <p className="mb-8 mt-3 flex items-center gap-2 text-as"><Icon name="wereld" />Voor de IFPA-ranglijst: minstens 30 dagen vooruit</p>
      <TournamentForm machines={machines} values={{
        name: "", description: "", starts: inFiveWeeks, format: "matchplay", group_size: 4, rounds_planned: 5, strikes: 3, max_players: null, machine_ids: [],
      }} />
    </>
  );
}
