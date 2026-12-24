import { Lamp } from "./Letters";

export function Section({ title, letter, intro, children, id }: {
  title: string; letter?: string; intro?: string; children: React.ReactNode; id?: string;
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h2 className="chroom w-fit text-4xl sm:text-6xl">{title}</h2>
          {intro && <p className="mt-3 max-w-xl text-as">{intro}</p>}
        </div>
        {letter && <Lamp letter={letter} />}
      </div>
      {children}
    </section>
  );
}

export function PageTitle({ children, intro }: { children: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20">
      <h1 className="chroom w-fit text-5xl sm:text-7xl">{children}</h1>
      {intro && <p className="mt-4 max-w-2xl text-lg text-as">{intro}</p>}
    </div>
  );
}
