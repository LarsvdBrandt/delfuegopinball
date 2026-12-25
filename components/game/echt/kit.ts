// Spelregels om mee te bouwen: letters, lampen die iets waard zijn, opdrachten, multiballs. Elke echte kast zet deze stukken zo neer als op de kast in de zaal.
import type { Machine } from "../engine";
import type { Cue, Scene, What } from "../types";

export type Tekst = readonly [nl: string, en: string];
type Een<T> = T | readonly T[];
type Per = "spel" | "bal";
const lijst = <T,>(x: Een<T>): readonly T[] => (Array.isArray(x) ? x : [x]) as readonly T[];
export const nl = (n: number) => Math.round(n).toLocaleString("nl-NL");

/** Wat een tik gewoon oplevert, zonder dat er iets brandt. */
export type Punten = { bumper: number; sling: number; doel: number; baan: number; helling: number; gat: number; spinner: number; onder: number };
type Ding = { wis(per: Per): void; tik?(dt: number): void; wil?(schot: string): number };

export class Kit {
  /** Alles telt zo vaak. */
  keer = 1;
  bonusKeer = 1;
  bonusTel = 0;
  /** Punten per stap van de bonus. */
  bonusPer = 1_000;
  maxBonus = 99;
  /** Hoe lang een gat de bal vasthoudt; -1 is op slot. Een regel mag dit veranderen tijdens het vangen. */
  houd = 0.9;
  /** Laatst geraakte schot, en alles sinds het afschieten. */
  laatst = "";
  geraakt: string[] = [];
  /** Nog niets geraakt sinds het afschieten. */
  begin = true;
  multi: Multi | null = null;
  readonly modi: Modus[] = [];
  private bijlijst = new Map<string, ((id: string) => void)[]>();
  private lampen = new Map<string, () => number>();
  private dingen: Ding[] = [];
  private klokken: { t: number; doe: () => void }[] = [];
  private dicht = new Map<string, () => boolean>();
  private zin: (() => string | null) | null = null;
  private wens: (() => readonly string[]) | null = null;
  private spelStart: (() => void)[] = [];
  private balStart: (() => void)[] = [];
  private flips: ((knop: 0 | 1) => void)[] = [];
  private schoten: Set<string>;

  constructor(readonly g: Machine, readonly punten: Punten) {
    this.schoten = new Set(Object.keys((g.layout as { schoten?: object }).schoten ?? {}));
  }

  // ---------- Voor de kasten ----------

  /** Doet iets als een van deze onderdelen geraakt wordt: baan, helling, gat, doel, spinner of bumper. */
  bij(ids: Een<string>, doe: (id: string) => void) { for (const id of lijst(ids)) this.bijlijst.set(id, [...(this.bijlijst.get(id) ?? []), doe]); }
  bijFlip(doe: (knop: 0 | 1) => void) { this.flips.push(doe); }
  bijSpel(doe: () => void) { this.spelStart.push(doe); }
  bijBal(doe: () => void) { this.balStart.push(doe); }
  punt(n: number) { this.g.add(Math.round((n * this.keer) / 10) * 10); }
  /** Tekst op het scherm van de kast. Echte kasten praten Engels. Niet langer dan 21 tekens per regel. */
  zeg(tekst: string, sub?: string | number, groot = false, scene?: Scene) { this.g.show(tekst, typeof sub === "number" ? nl(sub) : sub, groot, scene); }
  /** Punten erbij, met tekst en een geluidje. */
  prijs(tekst: string, n: number, geluid: Cue = "bank", groot = false, scene?: Scene) { this.punt(n); this.zeg(tekst, n * this.keer, groot, scene); this.g.cue(geluid); }
  lamp(id: Een<string>, stand: (nr: number) => number | boolean) { lijst(id).forEach((x, i) => this.lampen.set(x, () => +stand(i))); }
  na(sec: number, doe: () => void) { this.klokken.push({ t: sec, doe }); }
  /** Een gat dat maar soms open is. */
  alleenAls(gat: string, open: () => boolean) { this.dicht.set(gat, open); }
  /** De regel onder de score als er niets bijzonders loopt. */
  regel(f: () => string | null) { this.zin = f; }
  /** Waar je het beste op kunt schieten, op volgorde. Zonder dit: waar een pijl brandt. */
  wil(f: () => readonly string[]) { this.wens = f; }
  extraBal() { this.g.extraBalls++; this.g.cue("extra"); this.zeg("EXTRA BALL", undefined, true, "flits"); }
  bonus(n = 1) { this.bonusTel = Math.min(this.maxBonus, this.bonusTel + n); }
  /** Een willekeurige keuze. */
  kies<T>(uit: readonly T[]): T { return uit[Math.floor(this.g.rng() * uit.length)]; }

  telling(per: Per = "spel", begin = 0) { const x = new Telling(per, begin); this.dingen.push(x); return x; }
  rij(o: RijOpties) { const x = new Rij(this, o); this.dingen.push(x); return x; }
  licht(o: LichtOpties) { const x = new Licht(this, o); this.dingen.push(x); return x; }
  modus(o: ModusOpties) { const x = new Modus(this, o); this.dingen.push(x); this.modi.push(x); return x; }
  multiball(o: MultiOpties) { const x = new Multi(this, o); this.dingen.push(x); return x; }
  /** Dubbele punten (of meer) voor een tijdje. */
  dubbel(keer: number, sec: number) { this.keer = keer; this.zeg(`${keer}X SCORING`, undefined, true); this.g.cue("super"); this.na(sec, () => { this.keer = 1; }); }

  /** Een duwer in de linker buitenbaan. */
  kickback(lamp: string, begin = true) {
    const l = this.licht({ lamp, bij: "kickback", doe: () => { this.houd = 0.25; this.g.cue("saved"); this.zeg("KICKBACK"); } });
    this.alleenAls("kickback", () => l.is);
    if (begin) this.bijSpel(() => l.aan());
    return l;
  }
  /** Eerste schot: een van de baantjes bovenin knippert. */
  eersteSchot(banen: readonly string[], lampen: readonly string[], punten: () => number, doe?: () => void) {
    let kies = 0;
    const vorig = lampen.map((l) => this.lampen.get(l));
    this.balStart.push(() => { kies = Math.floor(this.g.rng() * banen.length); });
    this.lamp(lampen, (i) => (this.begin && kies === i ? 3 : vorig[i]?.() ?? 0));
    this.bij(banen, (id) => { if (this.begin && banen[kies] === id) { this.prijs("SKILL SHOT", punten(), "skill", true, "flits"); doe?.(); } });
    return { zet: (i: number) => { kies = i; } };
  }

  // ---------- Voor de motor ----------

  newGame() { this.keer = 1; this.bonusTel = 0; this.dingen.forEach((d) => d.wis("spel")); this.spelStart.forEach((f) => f()); }
  newBall() {
    this.klokken = [];
    this.keer = this.bonusKeer = 1;
    this.multi = null;
    this.begin = true;
    this.laatst = "";
    this.geraakt = [];
    this.dingen.forEach((d) => d.wis("bal"));
    this.balStart.forEach((f) => f());
    this.klepje(true);
  }
  /** Het klepje bovenin: dicht als er een bal afgeschoten wordt, daarna kan de bal er van twee kanten langs. */
  private klepje(dicht: boolean) { if (this.g.layout.walls.some((w) => w.id === "klep")) this.g.gate("klep", dicht); }

  private raak(id: string) {
    if (this.schoten.has(id)) { this.laatst = id; this.geraakt.push(id); if (this.geraakt.length > 40) this.geraakt.shift(); }
    // Alles wat bij dit onderdeel hoort, in de volgorde waarin de kast het heeft neergezet
    for (const f of this.bijlijst.get(id) ?? []) f(id);
    this.begin = false;
  }
  hit(what: What, id: string, dir: number): number {
    const p = this.punten, k = this.keer, g = this.g;
    if (what === "launch") { this.klepje(true); this.na(2.5, () => this.klepje(false)); return 0; }
    if (what === "flip") { this.flips.forEach((f) => f(+id as 0 | 1)); return 0; }
    if (g.tilted) return 0;
    if (what === "lane") {
      if (dir < 0) return 0;
      const onder = /^(in|uit)-/.test(id);
      this.raak(id);
      return (onder ? p.onder : p.baan) * k;
    }
    if (what === "sling") return p.sling * k;
    if (!["bumper", "target", "spin", "ramp"].includes(what)) return 0;
    this.raak(id);
    return (what === "bumper" ? p.bumper : what === "target" ? p.doel : what === "spin" ? p.spinner : p.helling) * k;
  }
  hole(id: string): number {
    this.houd = 0.9;
    if (id !== "kickback") this.g.add(this.punten.gat * this.keer);
    this.raak(id);
    return this.houd;
  }
  open(id: string) { return this.dicht.get(id)?.() ?? true; }
  tick(dt: number) {
    for (const d of this.dingen) d.tik?.(dt);
    if (!this.klokken.length) return;
    const nu = this.klokken.filter((x) => (x.t -= dt) <= 0);
    if (nu.length) { this.klokken = this.klokken.filter((x) => x.t > 0); nu.forEach((x) => x.doe()); }
  }
  ballLost(over: number) { if (over <= 1) this.multi?.stop(); }
  bonusPunten() { return this.bonusTel * this.bonusPer * this.bonusKeer; }
  /** Hoe fel er iets te halen is op dit schot: 0 niets, 2 knippert, 3 haast. */
  waard(schot: string) { return this.dingen.reduce((m, d) => Math.max(m, d.wil?.(schot) ?? 0), 0); }
  lampStand(id: string): number {
    const f = this.lampen.get(id);
    if (id.startsWith("pijl-")) return Math.max(f?.() ?? 0, this.waard(id.slice(5)));
    if (f) return f();
    if (id.startsWith("bumper-")) return 1;
    if (id === "opnieuw") return this.g.extraBalls > 0 ? 1 : this.g.saveLeft > 0 ? 2 : 0;
    const x = /^x-(\d+)$/.exec(id);
    return x ? +(this.bonusKeer >= +x[1]) : 0;
  }
  line() {
    const m = this.modi.find((x) => x.loopt);
    if (m) return `${m.o.naam} ${Math.ceil(m.over)}`;
    if (this.multi?.loopt) return this.multi.zin();
    return this.zin?.() ?? `BALL ${this.g.ballNr}`;
  }
  mood() { return this.multi?.loopt ? 2 : this.modi.some((m) => m.loopt) ? 1 : 0; }
  wants(): string[] {
    const vast = this.wens?.() ?? [], mikbaar = new Set(this.g.layout.aims.map((a) => a.shot));
    const licht = [...mikbaar].map((s) => [s, this.waard(s)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([s]) => s);
    return [...new Set([...(this.multi?.loopt || this.modi.some((m) => m.loopt) ? [...licht, ...vast] : [...vast, ...licht])])];
  }
}

/** Een getal dat vanzelf op nul gaat bij een nieuw spel of een nieuwe bal. */
export class Telling {
  n: number;
  constructor(private per: Per, private begin: number) { this.n = begin; }
  wis(per: Per) { if (per === "spel" || per === this.per) this.n = this.begin; }
}

type RijOpties = {
  lampen: readonly string[];
  /** Elk onderdeel zet zijn eigen lampje aan. */
  bij?: readonly string[];
  /** Een van deze zet het volgende lampje aan. */
  volgende?: Een<string>;
  per?: Per;
  punten?: number;
  /** Bij elke nieuwe letter. */
  raak?(nr: number): void;
  klaar(): void;
  /** Blijft vol staan tot je leeg() doet. */
  blijft?: boolean;
  /** Lampjes schuiven mee met de flippers. */
  schuif?: boolean;
  /** Telt alleen mee als dit waar is. */
  als?(): boolean;
};
/** Letters verzamelen, of doelen afmaken. */
export class Rij {
  vak: boolean[];
  private knip = 0;
  constructor(private k: Kit, readonly o: RijOpties) {
    this.vak = o.lampen.map(() => false);
    k.lamp(o.lampen, (i) => (this.knip > 0 ? 3 : this.vak[i] ? 1 : 0));
    if (o.bij) k.bij(o.bij, (id) => this.raak(o.bij!.indexOf(id)));
    if (o.volgende) k.bij(o.volgende, () => this.volgende());
    if (o.schuif) k.bijFlip((s) => { this.vak = s ? [this.vak.at(-1)!, ...this.vak.slice(0, -1)] : [...this.vak.slice(1), this.vak[0]]; });
  }
  get n() { return this.vak.filter(Boolean).length; }
  get vol() { return this.vak.every(Boolean); }
  volgende() { const i = this.vak.indexOf(false); if (i >= 0) this.raak(i); }
  raak(i: number) {
    if (this.vak[i] || this.o.als?.() === false) return;
    this.vak[i] = true;
    if (this.o.punten) this.k.punt(this.o.punten);
    this.o.raak?.(i);
    if (!this.vol) return;
    this.knip = 1;
    if (!this.o.blijft) this.leeg();
    this.o.klaar();
  }
  leeg() { this.vak = this.vak.map(() => false); }
  /** Voor de voorbeelden: de eerste n aan, of precies deze. */
  zet(x: number | readonly number[]) { this.vak = this.vak.map((_, i) => (typeof x === "number" ? i < x : x.includes(i))); this.knip = 0; }
  wis(per: Per) { if (per === "spel" || per === this.o.per) { this.leeg(); this.knip = 0; } }
  tik(dt: number) { this.knip = Math.max(0, this.knip - dt); }
}

type LichtOpties = {
  /** Lampjes die knipperen als het aan staat. De pijl bij het schot doet vanzelf mee. */
  lamp?: Een<string>;
  bij: Een<string>;
  doe(id: string): void;
  /** Gaat niet uit na een keer raken. */
  blijft?: boolean;
  /** Gaat uit bij een nieuwe bal. */
  per?: Per;
};
/** Een schot dat iets waard is zolang het licht brandt. */
export class Licht {
  over = 0;
  constructor(k: Kit, readonly o: LichtOpties) {
    if (o.lamp) k.lamp(o.lamp, () => this.stand);
    k.bij(o.bij, (id) => { if (!this.is) return; if (!o.blijft) this.over = 0; o.doe(id); });
  }
  get is() { return this.over > 0; }
  get stand() { return this.over <= 0 ? 0 : this.over < 6 ? 3 : 2; }
  aan(sec = Infinity) { this.over = Math.max(this.over, sec); }
  uit() { this.over = 0; }
  wis(per: Per) { if (per === "spel" || per === this.o.per) this.over = 0; }
  tik(dt: number) { this.over = Math.max(0, this.over - dt); }
  wil(schot: string) { return lijst(this.o.bij).includes(schot) ? this.stand : 0; }
}

type ModusOpties = {
  /** Op het scherm, hoogstens 17 tekens. */
  naam: string;
  sec: number;
  schoten: Een<string> | (() => Een<string>);
  /** Zo vaak raken is klaar. Zonder dit loopt hij tot de tijd om is. */
  nodig?: number;
  punten: number;
  /** Elke treffer levert zoveel meer op dan de vorige. */
  erbij?: number;
  /** Lampje dat aangeeft of je hem gespeeld hebt. */
  lamp?: string;
  /** Elk schot telt een keer. */
  elk?: boolean;
  raak?(id: string, n: number): void;
  klaar?(): void;
  /** Tijd om. */
  af?(): void;
};
/** Een opdracht op tijd. */
export class Modus {
  over = 0;
  n = 0;
  gespeeld = false;
  private gehad = new Set<string>();
  constructor(private k: Kit, readonly o: ModusOpties) {
    if (o.lamp) k.lamp(o.lamp, () => (this.loopt ? 2 : this.gespeeld ? 1 : 0));
    const alle = typeof o.schoten === "function" ? [] : lijst(o.schoten);
    k.bij(typeof o.schoten === "function" ? Object.keys((k.g.layout as { schoten?: object }).schoten ?? {}) : alle, (id) => this.raak(id));
  }
  get loopt() { return this.over > 0; }
  get schoten() { const s = this.o.schoten; return lijst(typeof s === "function" ? s() : s).filter((x) => !this.o.elk || !this.gehad.has(x)); }
  start(sec = this.o.sec) {
    this.over = sec; this.n = 0; this.gehad.clear(); this.gespeeld = true;
    this.k.zeg(this.o.naam, undefined, true);
    this.k.g.cue("mode");
  }
  stop() { this.over = 0; }
  private raak(id: string) {
    if (!this.loopt || !this.schoten.includes(id)) return;
    this.n++;
    this.gehad.add(id);
    const waard = this.o.punten + (this.o.erbij ?? 0) * (this.n - 1), klaar = this.o.nodig !== undefined && this.n >= this.o.nodig;
    this.o.raak?.(id, this.n);
    if (klaar) this.over = 0;
    this.k.prijs(klaar ? `${this.o.naam} DONE`.slice(0, 21) : this.o.naam, waard, klaar ? "win" : "bank", klaar);
    if (klaar) this.o.klaar?.();
  }
  wis(per: Per) { if (per === "bal") this.over = 0; else { this.over = 0; this.gespeeld = false; } }
  tik(dt: number) {
    if (!this.loopt) return;
    this.over = Math.max(0, this.over - dt);
    if (!this.over) { this.k.g.cue("lose"); this.o.af?.(); }
  }
  wil(schot: string) { return this.loopt && this.schoten.includes(schot) ? (this.over < 6 ? 3 : 2) : 0; }
}

type MultiOpties = {
  naam?: string;
  /** Hoeveel ballen er in totaal meedoen. */
  ballen: number;
  /** Waar de jackpot brandt. Een functie mag ook, als hij wisselt. */
  jackpot?: Een<string> | (() => Een<string>);
  punten?: number;
  /** Elke jackpot is zoveel meer waard. */
  erbij?: number;
  /** De jackpot brandt niet vanzelf: zet hem aan met licht(). */
  eerst?: boolean;
  lamp?: Een<string>;
  /** Na zoveel jackpots brandt de superjackpot op dit schot. */
  super?: { na: number; schot: Een<string>; punten: number };
  /** Seconden dat elke bal terugkomt. */
  redding?: number;
  begin?(): void;
  raak?(id: string, n: number): void;
  einde?(): void;
};
/** Meer ballen tegelijk, met jackpots. */
export class Multi {
  loopt = false;
  n = 0;
  brandt = false;
  superAan = false;
  constructor(private k: Kit, readonly o: MultiOpties) {
    if (o.lamp) k.lamp(o.lamp, () => (this.loopt ? (this.superAan ? 3 : this.brandt ? 2 : 1) : 0));
    const vast = typeof o.jackpot === "function" ? Object.keys((k.g.layout as { schoten?: object }).schoten ?? {}) : lijst(o.jackpot ?? []);
    k.bij([...new Set([...vast, ...lijst(o.super?.schot ?? [])])], (id) => this.raak(id));
  }
  private get schoten() { const j = this.o.jackpot; return j === undefined ? [] : lijst(typeof j === "function" ? j() : j); }
  /** `uit`: gat waar ballen op slot liggen, die komen los. De rest komt via de afschietbaan. Start je vanuit een gat, dan komt de bal daar ook vanzelf weer uit. */
  start(uit?: Een<string>) {
    const { k, o } = this, g = k.g;
    if (k.multi?.loopt && k.multi !== this) k.multi.stop();
    k.multi = this;
    this.loopt = true;
    this.n = 0;
    this.superAan = false;
    this.brandt = !o.eerst;
    let vast = 0;
    for (const gat of lijst(uit ?? [])) { const n = g.locked[gat] ?? 0; if (n) { g.release(gat, n, 1.4 + vast * 0.6); vast += n; } }
    const erbij = o.ballen - g.balls.length - vast;
    if (erbij > 0) g.serve(erbij);
    g.protect(o.redding ?? 12);
    g.cue("multiball");
    k.zeg(o.naam ?? "MULTIBALL", undefined, true, "ballen");
    o.begin?.();
  }
  /** Zet de jackpot aan of uit. */
  licht(aan = true) { if (this.loopt) this.brandt = aan; }
  stop() {
    if (!this.loopt) return;
    this.loopt = this.brandt = this.superAan = false;
    if (this.k.multi === this) this.k.multi = null;
    this.o.einde?.();
  }
  private raak(id: string) {
    const { k, o } = this;
    if (!this.loopt) return;
    if (this.superAan && o.super && lijst(o.super.schot).includes(id)) {
      this.superAan = false;
      this.brandt = !o.eerst;
      this.n = 0;
      return k.prijs("SUPER JACKPOT", o.super.punten, "super", true, "flits");
    }
    if (!this.brandt || !this.schoten.includes(id)) return;
    const waard = (o.punten ?? 0) + (o.erbij ?? 0) * this.n;
    this.n++;
    if (o.eerst) this.brandt = false;
    if (o.super && this.n >= o.super.na) { this.superAan = true; this.brandt = false; }
    k.prijs("JACKPOT", waard, "jackpot", true, "flits");
    o.raak?.(id, this.n);
  }
  zin() { return this.superAan ? "SUPER JACKPOT IS LIT" : this.brandt && this.schoten.length ? "JACKPOT IS LIT" : this.o.naam ?? "MULTIBALL"; }
  wis() { this.loopt = this.brandt = this.superAan = false; this.n = 0; }
  wil(schot: string) { return !this.loopt ? 0 : this.superAan && lijst(this.o.super!.schot).includes(schot) ? 3 : this.brandt && this.schoten.includes(schot) ? 2 : 0; }
}
