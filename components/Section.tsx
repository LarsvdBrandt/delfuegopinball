import { Icon, type IconName } from "./Icon";

/** Kop van een blok, met het icoon in een vakje ervoor. Overal hetzelfde. */
export function Kop({ icon, children, as: Tag = "h2", className = "mb-5" }: { icon: IconName; children: React.ReactNode; as?: "h2" | "h3"; className?: string }) {
  return (
    <Tag className={`kop flex items-center gap-3 ${className}`}>
      <span className="vakje"><Icon name={icon} className="size-[1.125rem]" /></span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
    </Tag>
  );
}

export function Section({ title, icon, children, id }: { title: string; icon: IconName; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24">
      <Kop icon={icon}>{title}</Kop>
      {children}
    </section>
  );
}

export function PageTitle({ children, icon }: { children: React.ReactNode; icon: IconName }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 pt-12 sm:px-6 sm:pt-16">
      <span className="vakje size-12 rounded-2xl sm:size-14"><Icon name={icon} className="size-6 sm:size-7" /></span>
      <h1 className="titel">{children}</h1>
    </div>
  );
}
