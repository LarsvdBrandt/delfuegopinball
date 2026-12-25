"use client";
import { EN } from "@/lib/en";
import { maakTaal, TaalGever } from "./Taal";

// Apart bestand, zodat een Nederlandse bezoeker de Engelse woorden niet hoeft te laden.
const en = maakTaal("en", EN);
export const TaalEn = ({ children }: { children: React.ReactNode }) => <TaalGever value={en}>{children}</TaalGever>;
