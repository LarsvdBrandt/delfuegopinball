"use server";
import { redirect } from "next/navigation";
import { authClient, loginEmail } from "@/lib/auth";
import { attempt, type Result, UserError } from "@/lib/errors";
import { limit } from "@/lib/secrets";

export async function login(_: Result | null, form: FormData): Promise<Result> {
  return attempt(async () => {
    const username = String(form.get("username") ?? "").trim().toLowerCase();
    const password = String(form.get("password") ?? "");
    if (!username || !password) throw new UserError("Vul je gebruikersnaam en wachtwoord in.");
    const forget = await limit("login", 10, 600, username);
    const supabase = await authClient();
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail(username), password });
    if (error) throw new UserError("Deze gebruikersnaam en dit wachtwoord horen niet bij elkaar.");
    await forget(); // alleen mislukte pogingen tellen
    redirect("/beheer");
  });
}

export async function logout() {
  const supabase = await authClient();
  await supabase.auth.signOut();
  redirect("/");
}
