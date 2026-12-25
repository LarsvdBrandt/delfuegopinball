import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { UserError } from "./errors";

export type Role = "eigenaar" | "beheerder" | "host";
export type Staff = { user_id: string; username: string; display_name: string; role: Role; club_id: string };

/** Inloggen gaat met een gebruikersnaam; Supabase wil een e-mailadres, dus dat maken we ervan. */
export const loginEmail = (username: string) => `${username.trim().toLowerCase()}@login.delfuegopinball.local`;

export async function authClient() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // In een servercomponent mag je geen cookies zetten; proxy.ts ververst de sessie.
        }
      },
    },
  });
}

export const getStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await authClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: staff } = await db()
    .from("staff").select("user_id, username, display_name, role, club_id").eq("user_id", data.user.id).maybeSingle();
  return staff as Staff | null;
});

export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/login");
  return staff;
}

/** Eigenaar van de hele site: clubs, koppelingen en spelers. */
export async function requireOwner(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== "eigenaar") throw new UserError("Alleen de eigenaar kan dit aanpassen.");
  return staff;
}

/** Beheerder van een club, of de eigenaar. */
export async function requireManager(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role === "host") throw new UserError("Alleen de beheerder van de club kan dit aanpassen.");
  return staff;
}

/** Een host mag alleen bij gegevens van de eigen club. De eigenaar mag overal bij. */
export function own(staff: Staff, clubId: string | null | undefined) {
  if (staff.role !== "eigenaar" && staff.club_id !== clubId) throw new UserError("Dit hoort bij een andere club.");
}
