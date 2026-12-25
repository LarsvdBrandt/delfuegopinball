/** Roept fn steeds opnieuw aan, met minstens `ms` ertussen. Staat stil als het tabblad verborgen is of `aan()` nee zegt, en kost dan niets. */
export function tik(fn: (now: number) => void, ms: number, aan: () => boolean = () => true) {
  let timer = 0, frame = 0, weg = false;
  const plan = () => {
    timer = frame = 0;
    if (weg || document.hidden || !aan()) return;
    timer = window.setTimeout(() => { frame = requestAnimationFrame((now) => { fn(now); plan(); }); }, ms);
  };
  /** Kijk opnieuw of er iets te doen is. */
  const wek = () => { if (!timer && !frame) plan(); };
  document.addEventListener("visibilitychange", wek);
  wek();
  return { wek, stop: () => { weg = true; clearTimeout(timer); cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", wek); } };
}
