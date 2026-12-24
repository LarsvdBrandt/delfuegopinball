"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-24 text-center">
      <h1 className="chroom mx-auto w-fit text-6xl">Tilt</h1>
      <p className="mt-4 text-lg">Deze pagina kon niet laden.</p>
      <button type="button" onClick={reset} className="knop knop-vuur mt-8">Probeer opnieuw</button>
    </div>
  );
}
