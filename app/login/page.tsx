import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getStaff } from "@/lib/auth";
import logo from "@/public/brand/logo-klein.webp";

export const metadata: Metadata = { title: "Inloggen", robots: { index: false } };

export default async function Login() {
  if (await getStaff()) redirect("/beheer");
  return (
    <div className="mx-auto max-w-sm px-4 pt-16">
      <Image src={logo} alt="" className="mx-auto h-40 w-auto" />
      <h1 className="chroom mx-auto mt-6 w-fit text-5xl">Inloggen</h1>
      <LoginForm />
      <p className="mt-6 text-center text-as">Alleen voor de organisatie. Meespelen kan zonder account.</p>
    </div>
  );
}
