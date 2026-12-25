"use client";
import NextForm from "next/form";
import NextLink from "next/link";
import { type ComponentProps, createContext, useContext } from "react";
import { notatie } from "@/lib/format";
import { pad, type Taal, vertaler } from "@/lib/taal";

export const maakTaal = (taal: Taal, words: Record<string, string> | null) => ({ taal, t: vertaler(words), ...notatie(taal) });
const Ctx = createContext(maakTaal("nl", null));
export const TaalGever = Ctx.Provider;

/** De taal van deze pagina in de browser. Op de server is het vertaal(). */
export const useTaal = () => useContext(Ctx);

/** Link en Form die vanzelf in de taal van de bezoeker blijven. */
export function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={pad(useTaal().taal, href)} {...rest} />;
}
export function Form({ action, ...rest }: Omit<ComponentProps<typeof NextForm>, "action"> & { action: string }) {
  return <NextForm action={pad(useTaal().taal, action)} {...rest} />;
}
