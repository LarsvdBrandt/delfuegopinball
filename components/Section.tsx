import { Icon, type IconName } from "./Icon";
import { Lamp } from "./Letters";

export function Section({ title, icon, letter, children, id }: {
  title: string; icon: IconName; letter?: string; children: React.ReactNode; id?: string;
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
      <div className="mb-6 flex items-center gap-3">
        <Icon name={icon} className="size-9 text-vlam sm:size-11" />
        <h2 className="text-3xl xs:text-4xl sm:text-5xl">{title}</h2>
        {letter && <span className="ml-auto"><Lamp letter={letter} /></span>}
      </div>
      {children}
    </section>
  );
}

export function PageTitle({ children, icon }: { children: React.ReactNode; icon: IconName }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 pt-16 sm:px-6 sm:pt-20">
      <Icon name={icon} className="size-12 text-vlam sm:size-16" />
      <h1 className="chroom w-fit text-5xl sm:text-7xl">{children}</h1>
    </div>
  );
}
