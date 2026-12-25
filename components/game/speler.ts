// De lus van een kast: motor, beeld, geluid en scherm. Komt pas binnen na een klik op Start of op een voorbeeld, en draait alleen zolang er iets te zien is.
import { Voorbeeld } from "./demo";
import { type Display, glasMaat, makeDisplay, type Show } from "./display";
import { Machine } from "./engine";
import { type Hulp, inTaal, loadTable, type Wijs } from "./load";
import type { Sound } from "./sound";
import { findTable, type Slug } from "./tables/catalog";
import { type Beeld, maakBeeld } from "./toon";

export type Woorden = { taal: string; zeg(tekst: string): string; getal(n: number): string };
export type Meld = {
  over(score: number): void;
  /** Voorbeeld is klaar. */
  klaar(): void;
  stap(nr: number): void;
  /** Tabblad weg of tafel uit beeld, midden in een potje. */
  pauze(): void;
};
/** Zestig beelden per seconde is genoeg, ook op een scherm dat er 120 kan. */
const BEELD = 1000 / 60;

export async function maakSpeler(slug: Slug, vak: HTMLElement, glas: HTMLCanvasElement, geluid: Sound, woorden: () => Woorden, meld: Meld): Promise<Speler> {
  // Het lettertype moet er zijn voor de kast getekend wordt
  const font = getComputedStyle(document.body).fontFamily, fonts = ["", "italic "].map((i) => document.fonts.load(`${i}800 20px ${font}`));
  const [{ table, art, wijs, demos }] = await Promise.all([loadTable(slug), Promise.allSettled(fonts)]);
  const g = new Machine(table), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return new Speler(g, await maakBeeld(vak, g, slug, art, calm), { wijs, demos }, vak, glas, makeDisplay(findTable(slug)!.display), geluid, woorden, meld, calm);
}

export class Speler {
  demo: Voorbeeld | null = null;
  /** Er wordt echt gespeeld, dus geen voorbeeld. */
  potje = false;
  private frame = 0;
  private vorig = 0;
  private beurt = 0;
  private glasOp = 0;
  /** Het scherm moet helemaal opnieuw: net begonnen, of een andere maat. */
  private vers = true;
  private zicht = true;
  private show: { e: Show; until: number } | null = null;
  private rij: Show[] = [];
  private nu: Wijs | null = null;
  private sinds = 0;
  private maat: ResizeObserver;
  private oog: IntersectionObserver;
  private ctx: CanvasRenderingContext2D;

  constructor(readonly g: Machine, readonly beeld: Beeld, private hulp: Hulp, private vak: HTMLElement, private glas: HTMLCanvasElement, private scherm: Display, private geluid: Sound, private woorden: () => Woorden, private meld: Meld, private calm: boolean) {
    this.ctx = glas.getContext("2d")!;
    this.maat = new ResizeObserver(() => { this.meet(); if (!this.frame) this.stil(); });
    this.maat.observe(vak);
    this.oog = new IntersectionObserver(([e]) => { this.zicht = e.isIntersecting; this.kijk(); }, { threshold: 0.1 });
    this.oog.observe(vak);
    document.addEventListener("visibilitychange", this.kijk);
    this.meet();
  }

  get bezig() { return !!this.demo || this.potje; }
  get draait() { return this.frame > 0; }

  start() {
    this.demo?.weg();
    this.demo = null;
    this.schoon();
    this.g.start();
    this.potje = true;
    this.lopen();
  }
  toon(id: string): boolean {
    const d = this.hulp.demos[id];
    if (!d || this.potje) return false;
    this.demo?.weg();
    this.schoon();
    this.demo = new Voorbeeld(this.g, d, this.meld.stap, this.calm);
    this.lopen();
    return true;
  }
  tekst(id: string, stap: number) { const t = this.hulp.demos[id]?.[stap]?.tekst; return t && inTaal(t, this.woorden().taal); }
  stop() {
    this.demo?.weg();
    this.demo = null;
    this.potje = false;
    this.schoon();
    this.g.attract();
    this.rust();
  }
  stilte(uit: boolean) { this.geluid.muted = uit; }
  pauze() { this.rust(); }
  verder() { this.lopen(); }
  weg() {
    this.stop();
    this.maat.disconnect();
    this.oog.disconnect();
    document.removeEventListener("visibilitychange", this.kijk);
    this.geluid.close();
    this.beeld.dispose();
  }

  private schoon() {
    this.vers = true;
    this.show = null;
    this.rij.length = 0;
    this.nu = null;
    this.beeld.spot = this.beeld.wijs = null;
  }
  private meet() {
    this.beeld.resize();
    const [b, h] = glasMaat(findTable(this.g.table.slug)!.display, this.glas.clientWidth, this.glas.clientHeight);
    if (this.glas.width !== b || this.glas.height !== h) { this.glas.width = b; this.glas.height = h; this.vers = true; }
  }
  /** Een enkel beeld, zonder de lus te starten. */
  private stil() {
    if (this.g.phase === "attract" && !this.demo) return; // dan staat het vaste plaatje er
    this.beeld.draw(0);
    this.teken(performance.now());
  }
  private kijk = () => {
    const ziet = this.zicht && !document.hidden;
    if (!this.bezig) return;
    if (!ziet && this.frame) { this.rust(); if (!this.demo) this.meld.pauze(); }
    else if (ziet && this.demo) this.lopen();
  };
  private lopen() {
    this.geluid.wake();
    if (this.frame) return;
    this.vorig = this.beurt = performance.now();
    this.frame = requestAnimationFrame(this.lus);
  }
  private rust(na = 0) {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.geluid.rust(na);
  }

  /** De pijl wijst kort als er iets nieuws te doen is, en af en toe nog eens. */
  private wijzen(now: number) {
    const { g, beeld } = this, w = g.phase === "playing" && !g.tilted ? this.hulp.wijs(g) : null;
    if (w?.x !== this.nu?.x || String(w?.tekst) !== String(this.nu?.tekst)) this.sinds = now;
    this.nu = w;
    const lang = (now - this.sinds) / 1000;
    beeld.wijs = w && (g.waiting || lang < 5 || lang % 11 < 3) ? w : null;
    beeld.spot = null;
  }
  private teken(now: number) {
    const { glas, show } = this;
    this.glasOp = now;
    this.scherm.paint(this.ctx, glas.width, glas.height, { g: this.g, now, show: show && now < show.until ? show.e : null, hint: this.demo || !this.nu ? undefined : inTaal(this.nu.tekst, this.woorden().taal), demo: !!this.demo, calm: this.calm, ...this.woorden() }, this.vers);
    this.vers = false;
  }

  private lus = (now: number) => {
    this.frame = requestAnimationFrame(this.lus);
    if (now < this.beurt - 2) return;
    this.beurt = Math.max(this.beurt + BEELD, now - BEELD);
    const { g, beeld, rij, demo: d } = this, dt = Math.max(0, Math.min(0.05, (now - this.vorig) / 1000));
    this.vorig = now;
    if (d) {
      d.tik(dt);
      beeld.spot = beeld.wijs = d.stap?.punt ?? null;
    } else {
      g.update(dt);
      this.wijzen(now);
    }
    const events = g.events.splice(0);
    let over = false;
    beeld.react(events, this.woorden().getal);
    if (!d) { this.geluid.react(events); this.geluid.drive(dt, g.phase === "playing" && !g.tilted ? g.rules.mood?.() ?? 0 : 0); }
    for (const e of events) {
      if (e.type === "show") rij.push(e);
      if (e.type === "cue" && e.name === "over") over = true;
    }
    // Meldingen wachten kort op elkaar, een grote gaat voor
    if (rij.length && (!this.show || now > this.show.until - (rij[0].big && !this.show.e.big ? 9999 : 550))) {
      const e = rij.shift()!;
      this.show = { e, until: now + (e.big ? 1900 : 1200) * (d ? 1.5 : 1) };
      if (rij.length > 3) rij.splice(0, rij.length - 3);
    }
    beeld.draw(dt);
    if (now - this.glasOp > 45) this.teken(now);
    if (over) {
      this.potje = false;
      this.schoon();
      this.rust(2.5); // laat het slotdeuntje nog klinken
      this.meld.over(g.score);
    } else if (d?.klaar) {
      d.weg();
      this.demo = null;
      beeld.spot = beeld.wijs = null;
      beeld.draw(0.2);
      this.rust();
      this.meld.klaar();
    }
  };
}
