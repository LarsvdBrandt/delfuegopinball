// Vanwaar je naar een kast kijkt. Het voorgerekende beeld, het stilstaande plaatje en het spel gebruiken precies dezelfde kijkhoek. Zonder three.js, zodat de pagina licht blijft.

export type Kijk = {
  /** Uitsnede van de tafel: links, rechts en de voorkant, in speelveldmaten. */
  x0: number; x1: number; voor: number;
  /** Hoogte gedeeld door breedte van het beeld. */
  ratio: number;
  /** Hoe schuin je kijkt (graden, 0 is recht van boven) en van hoe ver. */
  schuin: number; ver: number;
};

/** Van tafel (x rechts, y naar de speler, z omhoog) naar beeld: x en y van 0 tot 1 vanaf linksboven. */
export function projectie({ x0, x1, voor, ratio, schuin, ver }: Kijk) {
  const a = (schuin * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), breed = x1 - x0, hoog = breed * ratio;
  return (x: number, y: number, z = 0) => {
    const op = (voor - y) * c + z * s, k = ver / (ver + (voor - y) * s - z * c); // hoe verder weg, hoe kleiner
    return { x: 0.5 + ((x - (x0 + x1) / 2) * k) / breed, y: 0.5 - ((op - hoog / 2) * k) / hoog };
  };
}
