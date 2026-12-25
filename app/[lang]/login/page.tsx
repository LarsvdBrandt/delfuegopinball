import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getStaff } from "@/lib/auth";
import { vertaal } from "@/lib/i18n";
import { pad } from "@/lib/taal";
import logo from "@/public/brand/logo-klein.webp";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await vertaal();
  return { title: t("Inloggen"), robots: { index: false } };
}

export default async function Login() {
  const { t, taal } = await vertaal();
  if (await getStaff()) redirect(pad(taal, "/beheer"));
  return (
    <div className="mx-auto max-w-sm px-4 pt-16">
      <Image src={logo} alt="" className="mx-auto h-40 w-auto" />
      <h1 className="titel mt-6 text-center">{t("Inloggen")}</h1>
      <LoginForm />
    </div>
  );
}
