"use client";
import { usePathname } from "next/navigation";

export function HideOnTv({ children }: { children: React.ReactNode }) {
  return usePathname().endsWith("/tv") ? null : children;
}
