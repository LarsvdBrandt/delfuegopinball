"use client";
import { Icon } from "@/components/Icon";
import { useTaal } from "@/components/Taal";

export function PrintButton() {
  const { t } = useTaal();
  return <button type="button" className="knop knop-vuur" onClick={() => print()}><Icon name="print" />{t("Print")}</button>;
}
