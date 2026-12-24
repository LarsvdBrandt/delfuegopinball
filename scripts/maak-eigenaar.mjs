// Maakt het eerste beheeraccount. Draaien: node --env-file=.env.local scripts/maak-eigenaar.mjs <gebruikersnaam> <naam>
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [username, name] = process.argv.slice(2);
if (!username || !name) throw new Error("Geef een gebruikersnaam en een naam op.");
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const password = randomBytes(12).toString("base64url");
const { data, error } = await db.auth.admin.createUser({ email: `${username}@login.delfuegopinball.local`, password, email_confirm: true });
if (error) throw error;
const res = await db.from("staff").insert({ user_id: data.user.id, username, display_name: name, role: "eigenaar" });
if (res.error) throw res.error;
console.log(`Gebruikersnaam: ${username}\nWachtwoord: ${password}`);
