import { Icon, type IconName } from "./Icon";
import { Lamp } from "./Letters";

export function Section({ title, icon, letter, children, id }: {
  title: string; icon: IconName; letter?: string; children: React.ReactNode; id?: string;
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
      <div className="mb-5 flex items-center gap-2.5">
        <Icon name={icon} className="size-6 text-vlam sm:size-7" />
        <h2 className="kop">{title}</h2>
        {letter && <span className="ml-auto"><Lamp letter={letter} /></span>}
      </div>
      {children}
    </section>
  );
}

export function PageTitle({ children, icon }: { children: React.ReactNode; icon: IconName }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 pt-10 sm:px-6 sm:pt-14">
      <Icon name={icon} className="size-8 text-vlam sm:size-10" />
      <h1 className="titel">{children}</h1>
    </div>
  );
}
