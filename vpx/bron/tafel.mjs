// Bouwt de tafel als losse JSON- en OBJ-bestanden, die vpxtool daarna tot één .vpx samenvoegt.
import { mkdirSync, writeFileSync, copyFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join, parse } from "node:path";
import * as M from "./maten.mjs";
import { INSERTS, KLEUR, veelhoek } from "./inserts.mjs";
import { Vorm } from "./vorm.mjs";
import { modellen } from "./modellen.mjs";

const items = [], obj = new Map(), collecties = {};
const pt = (x, y, z = 0, extra = {}) => ({ x, y, z, smooth: false, is_slingshot: false, has_auto_texture: true, tex_coord: 0, is_locked: false, editor_layer_visibility: true, ...extra });
const punten = (p) => p.map(([x, y, z, extra]) => pt(x, y, z ?? 0, extra));
const klok = { is_timer_enabled: false, timer_interval: 100 };

function zet(type, naam, data, laag = "Speelveld", col = []) {
  if (naam.length > 31) throw new Error(`Naam te lang: ${naam}`);
  if (items.some((i) => i.naam.toLowerCase() === naam.toLowerCase())) throw new Error(`Dubbele naam: ${naam}`);
  items.push({ type, naam, laag, data: { ...data, name: naam } });
  for (const c of [].concat(col)) (collecties[c] ??= []).push(naam);
}

// ---------- materiaal ----------
const materialen = [];
const materiaal = (name, o = {}) => materialen.push({
  name, type: "basic", wrap_lighting: 0.25, roughness: 0.6, glossy_image_lerp: 1, thickness: 0.05, edge: 1, edge_alpha: 1, opacity: 1,
  base_color: "#ffffff", glossy_color: "#303030", clearcoat_color: "#000000", opacity_active: false, elasticity: 0, elasticity_falloff: 0, friction: 0, scatter_angle: 0,
  refraction_tint: "#ffffff", ...o,
});
materiaal("Speelveld", { wrap_lighting: 0, roughness: 0.12, edge: 0.6, base_color: "#f2f2f2", glossy_color: "#3a3a3a", clearcoat_color: "#0c0c0c" });
materiaal("Chroom", { type: "metal", wrap_lighting: 0.3, roughness: 0.85, base_color: "#c8c8cc", clearcoat_color: "#ffffff" });
materiaal("Staal", { type: "metal", wrap_lighting: 0.2, roughness: 0.55, base_color: "#8e8f94" });
materiaal("Goud", { type: "metal", wrap_lighting: 0.3, roughness: 0.75, base_color: "#d79a2c" });
materiaal("Zwart", { base_color: "#0b0807", glossy_color: "#2a2a2a" });
materiaal("RoetPlastic", { base_color: "#15100e", glossy_color: "#5a5a5a", roughness: 0.8 });
materiaal("RoodPlastic", { base_color: "#c4160a", glossy_color: "#6a5a5a", roughness: 0.8, wrap_lighting: 0.4 });
materiaal("RoodGlas", { type: "metal", base_color: "#d01806", glossy_color: "#ffb0a0", clearcoat_color: "#ff6040", opacity: 0.82, opacity_active: true, wrap_lighting: 0.7 });
materiaal("OranjeGlas", { type: "metal", base_color: "#ff6a00", glossy_color: "#ffd0a0", clearcoat_color: "#ffa060", opacity: 0.8, opacity_active: true, wrap_lighting: 0.7 });
materiaal("BlauwGlas", { type: "metal", base_color: "#1d86e0", glossy_color: "#c0e4ff", clearcoat_color: "#80c8ff", opacity: 0.8, opacity_active: true, wrap_lighting: 0.7 });
materiaal("WitRubber", { base_color: "#e9e4da", glossy_color: "#0a0a0a", edge: 0 });
materiaal("ZwartRubber", { base_color: "#1c1a19", glossy_color: "#141414", edge: 0 });
materiaal("RoodRubber", { base_color: "#d81408", glossy_color: "#2a1414", edge: 0.4 });
materiaal("FlipperPlastic", { base_color: "#ffffff", glossy_color: "#6a6a6a", roughness: 0.4, wrap_lighting: 1 });
materiaal("Beeld", { wrap_lighting: 0, roughness: 0.7, glossy_color: "#3c3c3c" });
materiaal("BeeldMat", { wrap_lighting: 0.1, roughness: 0.2, glossy_color: "#101010", edge: 0.5 });
materiaal("BeeldGlas", { wrap_lighting: 0.1, roughness: 0.8, glossy_color: "#585858", clearcoat_color: "#282828", opacity: 0.999, opacity_active: true });
materiaal("RandPlastic", { base_color: "#e8dcc4", glossy_color: "#6a6a6a", roughness: 0.8, wrap_lighting: 0.4 });
materiaal("Helling", { wrap_lighting: 0.2, roughness: 0.85, base_color: "#fff4ea", glossy_color: "#909090", clearcoat_color: "#303030", opacity: 0.42, opacity_active: true, edge: 1, edge_alpha: 0.5 });

// ---------- natuurkunde: waarden uit docs/PhysicValues.txt van Visual Pinball ----------
const FYS = {
  metaal: { elasticity: 0.3, elasticity_falloff: 0, friction: 0.2, scatter: 0 },
  geleider: { elasticity: 0.375, elasticity_falloff: 0, friction: 0.1, scatter: 0 },
  hout: { elasticity: 0.4, elasticity_falloff: 0, friction: 0.25, scatter: 0 },
  rubber: { elasticity: 0.8, elasticity_falloff: 0.17, friction: 0.7, scatter: 2 },
  paal: { elasticity: 0.75, elasticity_falloff: 0.15, friction: 0.7, scatter: 3 },
};

// ---------- bouwstenen ----------
// VPX 10.8 botst alleen met de buitenkant van een vorm als de punten tegen de klok in staan (10.9 draait ze zelf om).
const linksom = (p) => p.reduce((s, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return s + x * y2 - x2 * y; }, 0) < 0;
function wand(naam, p, o = {}) {
  const { h0 = 0, h1 = 50, fysica = "metaal", vast = true, boven = null, zij = null, beeldBoven = "", beeldZij = "", klap = false, sling = null, laag = "Speelveld", col, licht = 1, raakbaar = true } = o;
  const f = FYS[fysica], om = !linksom(p), zijde = sling && (om ? (2 * p.length - 2 - sling.zijde) % p.length : sling.zijde);
  if (om) p = [...p].reverse();
  zet("Wall", naam, {
    hit_event: !!col || klap || sling !== null, is_droppable: !vast, is_flipbook: false, is_bottom_solid: false, is_collidable: raakbaar, ...klok, threshold: 1.5,
    image: beeldBoven, side_image: beeldZij, side_material: zij ?? "", top_material: boven ?? "", slingshot_material: "", height_bottom: h0, height_top: h1,
    display_texture: false, slingshot_force: sling?.kracht ?? 80, slingshot_threshold: 2.5, elasticity: f.elasticity, elasticity_falloff: f.elasticity_falloff, friction: f.friction, scatter: f.scatter,
    is_top_bottom_visible: !!boven, slingshot_animation: false, is_side_visible: !!zij, disable_lighting_top: 0, disable_lighting_below: licht, is_reflection_enabled: true,
    physics_material: "", overwrite_physics: true,
    drag_points: p.map(([x, y], i) => pt(x, y, 0, { is_slingshot: zijde === i })),
  }, laag, col ?? []);
}
const cirkel = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);

function model(naam, vorm, o = {}) {
  const { x = 0, y = 0, z = 0, beeld = "", mat = "Beeld", vast = true, laag = "Decor", draai = 0, zichtbaar = true, licht = 0, onder = 1, achterkant = false, diepte = 0, optellen = false, alfa = 100, col, raakbaar = false, spiegel = true } = o;
  obj.set(naam, vorm.obj(naam));
  zet("Primitive", naam, {
    position: { x, y, z }, size: { x: 1, y: 1, z: 1 }, rot_and_tra: [0, 0, draai, 0, 0, 0, 0, 0, 0], image: beeld, normal_map: "", sides: 4, material: mat, side_color: "#969696",
    is_visible: zichtbaar, draw_textures_inside: false, hit_event: false, threshold: 2, elasticity: 0.3, elasticity_falloff: 0, friction: 0.3, scatter: 0, edge_factor_ui: 0.25, collision_reduction_factor: 0,
    is_collidable: raakbaar, is_toy: !raakbaar, use_3d_mesh: true, static_rendering: vast, disable_lighting_top: licht, disable_lighting_below: onder, is_reflection_enabled: spiegel, backfaces_enabled: achterkant,
    physics_material: "", overwrite_physics: true, display_texture: false, object_space_normal_map: false, min_aa_bound: null, max_aa_bound: null, mesh_file_name: "", depth_bias: diepte,
    add_blend: optellen, use_depth_mask: !optellen, alpha: alfa, color: "#ffffff", light_map: "", reflection_probe: "", reflection_strength: 1, refraction_probe: "", refraction_thickness: 10,
  }, laag, col ?? []);
}

function rubber(naam, p, o = {}) {
  zet("Rubber", naam, {
    height: o.z ?? 27, hit_height: o.z ?? 27, thickness: o.dik ?? 9, hit_event: false, material: o.mat ?? "WitRubber", ...klok, image: "", elasticity: 0.9, elasticity_falloff: 0.17, friction: 0.9, scatter: 5,
    is_collidable: false, is_visible: o.zichtbaar ?? true, static_rendering: o.vast ?? true, show_in_editor: false, rot_x: 0, rot_y: 0, rot_z: 0, is_reflection_enabled: true, physics_material: "", overwrite_physics: true,
    drag_points: p.map(([x, y]) => pt(x, y, 0, { smooth: o.rond ?? true })),
  });
}
/** Lijn om cirkels heen gespannen, zoals een elastiek om palen. */
function omspan(palen, r) {
  const uit = [];
  palen.forEach(([x, y], i) => {
    const [ax, ay] = palen.at(i - 1), [bx, by] = palen[(i + 1) % palen.length];
    const n1 = Math.atan2(-(x - ax), y - ay), n2 = Math.atan2(-(bx - x), by - y);
    let d = n2 - n1; while (d < 0) d += 2 * Math.PI;
    for (let k = 0; k <= 4; k++) uit.push([x + r * Math.cos(n1 + (d * k) / 4), y + r * Math.sin(n1 + (d * k) / 4)]);
  });
  return uit;
}

function schakelaar(naam, x, y, o = {}) {
  const b = o.b ?? 22, h = o.h ?? 14, a = ((o.hoek ?? 0) * Math.PI) / 180;
  zet("Trigger", naam, {
    center: { x, y }, radius: 25, rotation: o.hoek ?? 0, wire_thickness: 0, scale_x: 1, scale_y: 1, ...klok, material: "Chroom", surface: o.op ?? "", is_visible: !!o.vorm, is_enabled: true, hit_height: o.hoog ?? 50,
    shape: o.vorm ?? "none", anim_speed: 1, is_reflection_enabled: true,
    drag_points: [[-b, h], [b, h], [b, -h], [-b, -h]].map(([dx, dy]) => pt(x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a))),
  }, "Schakelaars");
}
const kicker = (naam, x, y, o = {}) => zet("Kicker", naam, {
  center: { x, y }, radius: o.r ?? 25, ...klok, material: "", surface: "", is_enabled: o.aan ?? true, kicker_type: "invisible", scatter: o.strooi ?? 0, hit_accuracy: 0.7, hit_height: 40, orientation: 0, fall_through: false, legacy_mode: true,
}, "Schakelaars");

function helling(naam, p, breed, o = {}) {
  zet("Ramp", naam, {
    height_bottom: 0, height_top: 0, width_bottom: breed, width_top: o.breedEind ?? breed, material: o.mat ?? "Helling", ...klok, ramp_type: o.soort ?? "flat", image: o.beeld ?? "", image_alignment: "wrap", image_walls: false,
    left_wall_height: o.wand ?? 130, right_wall_height: o.wand ?? 130, left_wall_height_visible: o.zicht ?? 34, right_wall_height_visible: o.zicht ?? 34, hit_event: false, threshold: 2,
    elasticity: 0.3, friction: o.wrijving ?? 0.04, scatter: 0, is_collidable: o.raakbaar ?? true, is_visible: o.zichtbaar ?? true, depth_bias: o.diepte ?? 0, wire_diameter: 6, wire_distance_x: 40, wire_distance_y: 40, is_reflection_enabled: false,
    physics_material: "", overwrite_physics: true, drag_points: punten(p),
  }, "Hellingen");
}

function lamp(naam, x, y, vorm, o = {}) {
  zet("Light", naam, {
    center: { x, y }, height: o.z ?? 12, falloff_radius: o.bereik ?? 60, falloff_power: o.macht ?? 2, state_u32: o.aan ? 1 : 0, state: o.aan ? 1 : 0, color: o.kleur ?? "#ffb060", color2: o.kleurVol ?? "#ffffff", ...klok, blink_pattern: "10", image: "",
    blink_interval: o.knipper ?? 125, intensity: o.kracht ?? 10, transmission_scale: o.door ?? 0, surface: "", is_backglass: false, depth_bias: o.diepte ?? 0, fade_speed_up: o.op ?? 0.2, fade_speed_down: o.neer ?? 0.1,
    is_bulb_light: true, is_image_mode: false, show_bulb_mesh: !!o.peer, has_static_bulb_mesh: true, show_reflection_on_ball: o.opBal ?? true, mesh_radius: o.peer ?? 20, bulb_modulate_vs_add: o.mix ?? 0.9, bulb_halo_height: o.halo ?? 0,
    shadows: o.schaduw ? "raytraced_ball_shadows" : "none", fader: o.uitdoof ?? "linear", visible: true, drag_points: vorm.map(([a, b]) => pt(a, b, 0, { smooth: o.rond ?? false })),
  }, "Lampen", o.col ?? []);
}

function flitser(naam, p, hoogte, o = {}) {
  zet("Flasher", naam, {
    height: hoogte, rot_x: o.rx ?? 0, rot_y: o.ry ?? 0, rot_z: o.rz ?? 0, color: o.kleur ?? "#ffffff", ...klok, image_a: o.beeld ?? "", image_b: "", alpha: o.alfa ?? 100, modulate_vs_add: o.mix ?? 0.5, is_visible: o.zichtbaar ?? true,
    add_blend: o.optellen === false ? "none" : "add", render_mode: o.dmd ? "dmd" : "flasher", render_style: 0, glass_roughness: 0, glass_ambient: 0, glass_pad_top: 0, glass_pad_bottom: 0, glass_pad_left: 0, glass_pad_right: 0,
    image_src_link: "", display_texture: false, depth_bias: o.diepte ?? 0, image_alignment: "wrap", filter: "none", filter_amount: 100, light_map: "", backglass: false,
    drag_points: punten(p),
  }, "Lampen", o.col ?? []);
}
const recht = (x, y, b, h) => [[x - b / 2, y - h / 2], [x + b / 2, y - h / 2], [x + b / 2, y + h / 2], [x - b / 2, y + h / 2]];
const timer = (naam, ms, aan = true) => zet("Timer", naam, { center: { x: 30 + items.length % 900, y: -60 }, is_timer_enabled: aan, timer_interval: ms, backglass: false }, "Schakelaars");

// ================= de tafel =================
export function maakTafel({ uit, script, beelden, geluiden }) {
  items.length = 0; obj.clear(); for (const k of Object.keys(collecties)) delete collecties[k]; 

  // --- rand en geleiders
  const rail = { zij: "Chroom", beeldZij: "staal", col: "Metaal" };
  wand("RandLinksboven", M.LINKSBOVEN, { ...rail, h1: 58, boven: "BeeldMat", beeldBoven: "platen" });
  wand("RandRechtsboven", M.RECHTSBOVEN, { ...rail, h1: 58, boven: "BeeldMat", beeldBoven: "platen" });
  wand("RandLinks", [[0, M.BOOG.y], [26, M.BOOG.y], [26, M.H], [0, M.H]], { fysica: "hout", zij: "BeeldMat", beeldZij: "hout", boven: "Zwart", h1: 58, col: "Hout" });
  wand("RandRechts", [[930, M.BOOG.y], [952, M.BOOG.y], [952, M.H], [930, M.H]], { fysica: "hout", zij: "BeeldMat", beeldZij: "hout", boven: "Zwart", h1: 58, col: "Hout" });
  wand("Scheiding", M.SCHEIDING, { fysica: "hout", zij: "BeeldMat", beeldZij: "hout", boven: "Zwart", h1: 54, col: "Hout" });
  wand("EilandLinks", M.EILAND_L, { ...rail }); wand("EilandRechts", M.EILAND_R, { ...rail });
  wand("RailBoven", M.RAIL_BOVEN, { ...rail }); wand("WandBumpers", M.WAND_BUMPERS, { ...rail, fysica: "rubber", col: "Rubbers", zij: "Chroom" });
  wand("BlokLinks", M.BLOK_L, { ...rail }); wand("BlokRechts", M.BLOK_R, { ...rail });
  wand("KelderLinks", M.BLOK_A, { ...rail }); wand("KelderRechts", M.BLOK_B, { ...rail }); wand("HaardWand", M.BLOK_C, { ...rail });
  wand("SchortWand", M.SCHORT_R, { ...rail, h1: 46, fysica: "geleider" });
  wand("GeleiderLinks", M.GELEIDER_L, { ...rail, fysica: "geleider", h1: 44, boven: "Chroom" }); wand("GeleiderRechts", M.GELEIDER_R, { ...rail, fysica: "geleider", h1: 44, boven: "Chroom" });
  wand("OnderLinks", M.SCHORT_L, { fysica: "hout", zij: "Zwart", h1: 60 }); wand("OnderRechts", M.SCHORT_RECHTS, { fysica: "hout", zij: "Zwart", h1: 60 });
  wand("OnderDicht", [[396, 2132], [492, 2132], [492, 2160], [396, 2160]], { fysica: "hout" });
  M.BANEN.schot.slice(1).forEach((x, i) => wand(`Baan${i + 1}`, [[x - 4, 176], [x, 171], [x + 4, 176], [x + 4, 258], [x, 263], [x - 4, 258]], { fysica: "rubber", h1: 44, zij: "RoodGlas", boven: "RoodGlas", licht: 0.5, col: "Rubbers" }));

  // Onzichtbare opvang waar de hellingen uitkomen, zodat de bal in de inlane valt.
  for (const s of [1, -1]) {
    const f = (x) => (s > 0 ? x : 2 * M.MIDDEN - x), k = s > 0 ? "L" : "R";
    wand(`Opvang${k}1`, [[84, 1420], [90, 1420], [92, 1560], [86, 1560]].map(([x, y]) => [f(x), y]), { h0: 52, h1: 130 });
    wand(`Opvang${k}2`, [[166, 1420], [172, 1420], [172, 1560], [166, 1560]].map(([x, y]) => [f(x), y]), { h0: 52, h1: 130 });
    wand(`Opvang${k}3`, [[88, 1512], [170, 1512], [170, 1518], [88, 1518]].map(([x, y]) => [f(x), y]), { h0: 58, h1: 130 });
  }

  // --- palen met rubber
  const paal = (naam, x, y, r = 9, raak = true) => {
    model(`p${naam}`, new Vorm().draai([[r - 1, 0], [r - 1, 6], [r * 0.6, 9], [r * 0.6, 20], [r * 0.6, 34], [r - 1, 37], [r - 1, 46], [r * 0.5, 50], [r * 0.42, 62], [0.01, 63]], 14), { x, y, mat: "RoodGlas", laag: "Palen", onder: 0.6, vast: true });
    model(`r${naam}`, new Vorm().draai([[r * 0.6, 21], [r + 0.6, 21.5], [r + 1.6, 24], [r + 1.8, 27], [r + 1.6, 30], [r + 0.6, 32.5], [r * 0.6, 33]], 18), { x, y, mat: "ZwartRubber", laag: "Palen" });
    if (raak) wand(`w${naam}`, cirkel(x, y, r + 1), { fysica: "paal", col: "Palen" });
  };
  paal("OrbitL", 118, 929); paal("SlangL", 186, 870); paal("SlangR", 307, 852, 8); paal("OrbitR", 770, 929); paal("HydrantL", 602, 840, 7); paal("HydrantR", 721, 870);
  paal("HaardL", 462, 730, 7); paal("HaardR", 562, 730, 7); paal("UitL", 90, 1464, 7); paal("UitR", 798, 1464, 7);
  paal("BlokL", 82, 1264, 7); paal("BlokR", 806, 1264, 7); paal("KelderL", 292, 712, 6); paal("KelderR", 450, 716, 6);
  paal("Bump1", 420, 432, 8); paal("Bump2", 787, 326, 8); paal("Bocht", 641, 700, 8);

  // --- slingshots
  for (const [k, p] of [["L", M.SLING_L], ["R", M.SLING_R]]) {
    const [boven, buiten, binnen] = k === "L" ? p : [p[2], p[1], p[0]];
    const band = omspan(k === "L" ? [boven, binnen, buiten] : [binnen, boven, buiten], 9); // zijde 4 is het schoppende elastiek
    wand(`Sling${k}`, band, { fysica: "rubber", h1: 46, sling: { zijde: 4, kracht: 70 }, col: "Rubbers" });
    const [v, w] = k === "L" ? [boven, binnen] : [binnen, boven], l = Math.hypot(w[0] - v[0], w[1] - v[1]);
    const uitgerekt = (d) => { const u = [...band]; u.splice(5, 0, [(v[0] + w[0]) / 2 + ((w[1] - v[1]) * (9 + d)) / l, (v[1] + w[1]) / 2 - ((w[0] - v[0]) * (9 + d)) / l]); return u; };
    rubber(`rSling${k}`, band, { vast: false, rond: false });
    rubber(`rSling${k}1`, uitgerekt(8), { vast: false, zichtbaar: false, rond: false }); rubber(`rSling${k}2`, uitgerekt(17), { vast: false, zichtbaar: false, rond: false });
    [boven, buiten, binnen].forEach(([x, y], i) => paal(`Hoek${k}${i}`, x, y, 7, false));
  }

  // --- flippers
  const f = M.FLIPPER;
  const flip = (naam, x, s) => zet("Flipper", naam, {
    center: { x, y: f.y }, base_radius: 20.6, end_radius: 11.8, flipper_radius_max: 114.6, return: 0.055, start_angle: s * f.rust, end_angle: s * f.op, override_physics: 0, mass: 1, ...klok, surface: "", material: "FlipperPlastic",
    rubber_material: "RoodRubber", rubber_thickness_int: 5, rubber_thickness: 5.9, rubber_height_int: 17, rubber_height: 17.6, rubber_width_int: 23, rubber_width: 23.5, strength: 2300, elasticity: 0.85, elasticity_falloff: 0.13, friction: 0.9,
    ramp_up: 2.5, scatter: 0, torque_damping: 0.75, torque_damping_angle: 6, flipper_radius_min: 0, is_visible: true, is_enabled: true, height: 50, image: "flipper", is_reflection_enabled: true,
  });
  flip("FlipperL", f.links, 1); flip("FlipperR", f.rechts, -1);

  // --- bumpers
  M.BUMPERS.forEach(([x, y], i) => {
    zet("Bumper", `Bumper${i + 1}`, {
      center: { x, y }, radius: M.BUMPER_R, is_timer_enabled: false, timer_interval: 90, threshold: 1, force: 7, scatter: 2, height_scale: 90, ring_speed: 0.5, orientation: i * 40, ring_drop_offset: 0, cap_material: "", base_material: "WitRubber",
      socket_material: "RoodPlastic", ring_material: "Chroom", surface: "", is_cap_visible: false, is_base_visible: true, is_ring_visible: true, is_socket_visible: true, hit_event: true, is_collidable: true, is_reflection_enabled: true,
    });
  });

  // --- doelen
  for (const [k, [x, y, h]] of Object.entries(M.DOEL)) {
    zet("HitTarget", `Doel${k}`, {
      position: { x, y, z: 0 }, size: { x: 40, y: 32, z: 32 }, rot_z: h, image: "", target_type: "hit_target_rectangle", material: "RoodPlastic", is_visible: false, is_legacy: false, use_hit_event: true, threshold: 1.5, elasticity: 0.35, elasticity_falloff: 0.3,
      friction: 0.2, scatter: 3, is_collidable: true, disable_lighting_top: 0, disable_lighting_below: 0, depth_bias: 0, is_reflection_enabled: true, is_dropped: false, drop_speed: 0.5, ...klok, raise_delay: 100, physics_material: "", overwrite_physics: true,
    });
  }
  M.DEL.x.forEach((x, i) => zet("HitTarget", `Val${i + 1}`, {
    position: { x, y: M.DEL.y, z: 0 }, size: { x: 46, y: 32, z: 32 }, rot_z: 0, image: "", target_type: "drop_target_simple", material: "RoodPlastic", is_visible: false, is_legacy: false, use_hit_event: true, threshold: 1.5, elasticity: 0.35, elasticity_falloff: 0.3,
    friction: 0.15, scatter: 3, is_collidable: true, disable_lighting_top: 0, disable_lighting_below: 0, depth_bias: 0, is_reflection_enabled: true, is_dropped: false, drop_speed: 0.35, ...klok, raise_delay: 100, physics_material: "", overwrite_physics: true,
  }));

  // --- spinner en poorten
  const [sx, sy] = M.PLEK.spinner;
  zet("Spinner", "Spinner", { center: { x: sx, y: sy }, rotation: 0, ...klok, height: 58, length: 66, damping: 0.985, angle_max: 0, angle_min: 0, elasticity: 0.3, is_visible: true, show_bracket: true, material: "BeeldGlas", image: "spinner", surface: "", is_reflection_enabled: true });
  const poort = (naam, x, y, l, h, soort) => zet("Gate", naam, { center: { x, y }, length: l, height: 58, rotation: h, material: "Chroom", ...klok, show_bracket: true, is_collidable: true, surface: "", elasticity: 0.3, angle_max: 1.5707964, angle_min: 0, friction: 0.05, damping: 0.975, gravity_factor: 1.5, is_visible: true, two_way: false, is_reflection_enabled: true, gate_type: soort });
  poort("PoortBaan", M.PLEK.poortBaan.x, M.PLEK.poortBaan.y, M.PLEK.poortBaan.l, -60, "wire_w");
  poort("PoortBoven", M.PLEK.poortBoven.x, M.PLEK.poortBoven.y, M.PLEK.poortBoven.l, 90, "wire_w");

  // --- hellingen
  // De draden zijn alleen om te zien; eronder ligt een onzichtbare goot met hoge wanden, zodat een harde bal er niet uit vliegt.
  const draad = { soort: "two_wire", mat: "Chroom", raakbaar: false }, goot = { zichtbaar: false, wrijving: 0.02, breedEind: 56 };
  helling("SlangGoot", M.SLANG.terug, 62, goot); helling("HydrantGoot", M.HYDRANT.terug, 62, goot);
  wand("PleinHek", [[100, 420], [250, 468], [250, 474], [100, 426]], { h0: 50, h1: 140 });
  helling("SlangHelling", M.SLANG.helling, M.SLANG.breed, { beeld: "helling", breedEind: M.SLANG.eind, zicht: 30 });
  helling("SlangDraad", M.SLANG.terug, 62, { ...draad, breedEind: 56 });
  helling("HydrantHelling", M.HYDRANT.helling, M.HYDRANT.breed, { beeld: "helling", breedEind: M.SLANG.eind, zicht: 30 });
  helling("HydrantDraad", M.HYDRANT.terug, 62, { ...draad, breedEind: 56 });

  // --- schakelaars
  const P = M.PLEK, W = "wire_d";
  schakelaar("swInL", ...P.inL, { vorm: W }); schakelaar("swInR", ...P.inR, { vorm: W }); schakelaar("swUitL", ...P.uitL, { vorm: W }); schakelaar("swUitR", ...P.uitR, { vorm: W });
  schakelaar("swOrbitL", ...P.orbitL, { vorm: W }); schakelaar("swOrbitR", ...P.orbitR, { vorm: W });
  M.BANEN.x.forEach((x, i) => schakelaar(`swBlus${i + 1}`, x, M.BANEN.trigger, { vorm: W }));
  schakelaar("swBaan", 902, 1960, { h: 40, b: 26 });
  schakelaar("swBaanUit", 902, 700, { h: 14, b: 26 });
  schakelaar("swSlang", 111, 464, { op: "SlangGoot", b: 14, h: 40, hoog: 120 });
  schakelaar("swSlangIn", 236, 812, { op: "SlangHelling", b: 34, h: 10, hoog: 50 });
  schakelaar("swHydrant", 540, 465, { op: "HydrantGoot", b: 14, h: 40, hoog: 120 });
  schakelaar("swHydrantIn", 668, 800, { op: "HydrantHelling", b: 34, h: 10, hoog: 50 });
  kicker("Haard", M.HAARD.x, M.HAARD.y, { r: 24 });
  M.KELDER.plekken.forEach((y, i) => kicker(`Kelder${i + 1}`, M.KELDER.x, y, { aan: false }));
  kicker("Nooduitgang", ...P.kickback, { r: 27, aan: false });
  kicker("Afschieter", ...P.afschiet, { aan: false }); kicker("Gat", ...P.gat, { r: 40 });
  kicker("Maker", 444, 1120, { aan: false });

  // --- plunger
  zet("Plunger", "Plunger", {
    center: { x: 902, y: 2110 }, width: 25, height: 20, z_adjust: 0, stroke: 90, speed_pull: 0.22, speed_fire: 190, plunger_type: "custom", anim_frames: 1, material: "Chroom", image: "", mech_strength: 85, is_mech_plunger: true, auto_plunger: false,
    park_position: 0.1667, scatter_velocity: 0, momentum_xfer: 1, ...klok, is_visible: true, is_reflection_enabled: true, surface: "", tip_shape: "0 .34; 2 .6; 3 .64; 5 .7; 7 .84; 8 .88; 9 .9; 11 .92; 14 .92; 39 .84", rod_diam: 0.6, ring_gap: 2, ring_diam: 0.94, ring_width: 3, spring_diam: 0.77, spring_gauge: 1.38, spring_loops: 8, spring_end_loops: 2.5,
  });

  const VOL = { geel: "#ffe27a", oranje: "#ffa040", rood: "#ff5a3a", blauw: "#8fd2ff", wit: "#fff8e8", goud: "#ffd257" };
  // --- lampjes in het speelveld
  for (const i of INSERTS) {
    lamp(i.naam, i.x, i.y, veelhoek(i, 1.04), { kleur: KLEUR[i.kleur], kleurVol: VOL[i.kleur], bereik: i.r * 3, kracht: 4.5, macht: 1.3, mix: 0.94, col: "Inserts", z: 20 });
  }

  // --- algemeen licht
  const gi = [[300, 1945, 1.5], [588, 1945, 1.5], [118, 1690], [210, 1560], [678, 1560], [770, 1690], [60, 1200], [828, 1200], [150, 880], [250, 700], [752, 880], [770, 700], [430, 660], [560, 620], [320, 560], [440, 480], [760, 440], [420, 330], [760, 230], [380, 60], [620, 40], [200, 190], [830, 170], [70, 420], [523, 160], [659, 160]];
  gi.forEach(([x, y, k], i) => lamp(`gi${i + 1}`, x, y, cirkel(x, y, 520, 32), { kleur: "#ffa050", kleurVol: "#ffe0b8", bereik: 520, macht: 2.2, kracht: k ?? (y > 800 ? 4.6 : 1.1), z: 34, halo: 0.5, mix: 0.985, door: 0.5, peer: 9, aan: true, col: "GI", uitdoof: "incandescent", schaduw: true, op: 0.05, neer: 0.03, diepte: 20 }));
  M.BUMPERS.forEach(([x, y], i) => {
    lamp(`lBumper${i + 1}`, x, y, cirkel(x, y, 150, 32), { kleur: "#ff5a10", kleurVol: "#ffd080", bereik: 150, macht: 2.2, kracht: 9, z: 60, halo: 1, door: 1, mix: 0.95, col: "Bumperlampen", uitdoof: "incandescent", op: 0.6, neer: 0.12 });
  });

  // --- flitslampen
  const fl = [["Links", 76, 330, "#ff7a20", 300], ["Rechts", 838, 480, "#ff7a20", 300], ["Midden", 440, 540, "#ff4a10", 380], ["Haard", 512, 690, "#ff8a20", 320], ["Sirene", 826, 560, "#ff2010", 300], ["Onder", 444, 1500, "#ffb060", 520], ["Water", 444, 1100, "#2ea8ff", 620]];
  for (const [n, x, y, k, r] of fl) lamp(`fl${n}`, x, y, cirkel(x, y, r, 36), { kleur: k, kleurVol: "#ffffff", bereik: r, macht: 2, kracht: 26, z: 60, halo: 1.2, door: 0.8, mix: 0.6, col: "Flitslampen", op: 1.2, neer: 0.25, uitdoof: "linear" });

  timer("Tik", 10); timer("Beeldtik", 33); timer("Rol", 20); timer("Vuurtik", 60);

  modellen({ model, wand, flitser, lamp, helling, recht, cirkel, Vorm, M, rubber });

  // ================= wegschrijven =================
  if (existsSync(uit)) rmSync(uit, { recursive: true });
  mkdirSync(join(uit, "gameitems"), { recursive: true });
  mkdirSync(join(uit, "images")); mkdirSync(join(uit, "sounds"));
  const J = (n, d) => writeFileSync(join(uit, n), JSON.stringify(d, null, 1));
  const lagen = [...new Set(items.map((i) => i.laag))];
  J("gameitems.json", items.map((i) => ({ file_name: `${i.type}.${i.naam}.json`, is_locked: false, editor_layer: lagen.indexOf(i.laag), editor_layer_name: i.laag, editor_layer_visibility: true })));
  for (const i of items) {
    writeFileSync(join(uit, "gameitems", `${i.type}.${i.naam}.json`), JSON.stringify({ [i.type]: i.data }));
    if (i.type === "Primitive") writeFileSync(join(uit, "gameitems", `Primitive.${i.naam}.obj`), obj.get(i.naam));
  }
  J("materials.json", materialen);
  J("collections.json", Object.entries(collecties).map(([name, l]) => ({ name, items: l, fire_events: ["Metaal", "Hout", "Rubbers", "Palen"].includes(name), stop_single_events: false, group_elements: true })));
  J("renderprobes.json", []); J("fonts.json", []);
  writeFileSync(join(uit, "version.txt"), "1080");
  writeFileSync(join(uit, "script.vbs"), script.replace(/\r?\n/g, "\r\n"));
  const neem = (map, doel) => (existsSync(map) ? readdirSync(map).filter((b) => /\.(png|webp|jpg|wav)$/.test(b)).sort().map((b) => { copyFileSync(join(map, b), join(uit, doel, b)); return b; }) : []);
  J("images.json", neem(beelden, "images").map((b) => ({ name: parse(b).name, path: b, alpha_test_value: 1, is_opaque: b.endsWith(".jpg") })));
  J("sounds.json", neem(geluiden, "sounds").map((b) => ({ name: parse(b).name, path: b, internal_name: "", fade: 0, volume: 0, balance: 0, output_target: /^(muz_|stem_|fx_)/.test(b) ? "backglass" : "table" })));
  J("info.json", {
    table_name: "Del Fuego - Blus het vuur", author_name: "Del Fuego Pinball", table_blurb: "Middernacht in Weert. Jij bent de brandweer, de bal is je waterbom.", table_rules: "Vul de tank, blus de vijf branden en ga dan het hart in: Inferno.", author_email: null,
    release_date: "2026", table_save_rev: "1", table_version: "1.0", author_website: "https://delfuegopinball.nl", table_save_date: "Fri Dec 25 12:00:00 2026", table_description: "Origineel ontwerp van Del Fuego Pinball, Weert.", properties: {}, properties_order: [],
  });
  J("gamedata.json", { ...GAMEDATA });
  return { items: items.length, driehoeken: [...obj.values()].reduce((s, o) => s + (o.match(/^f /gm)?.length ?? 0), 0) };
}

const view = (k, o) => Object.fromEntries(Object.entries(o).map(([n, v]) => [`bg_${n}_${k}`, v]));
const GAMEDATA = {
  left: 0, top: 0, right: M.B, bottom: M.H,
  ...view("desktop", { view_mode: "camera", rotation: 0, inclination: 38, layback: 0, fov: 42, offset_x: 0, offset_y: 1150, offset_z: 1650, scale_x: 1, scale_y: 1, scale_z: 1, view_horizontal_offset: 0, view_vertical_offset: 11, window_top_z_offset: 370, window_bottom_z_offset: 139 }),
  bg_enable_fss: false,
  ...view("fullscreen", { view_mode: "window", rotation: 0, inclination: 25, layback: 70, fov: 77, offset_x: 0, offset_y: 370, offset_z: 1482, scale_x: 1.32, scale_y: 1.12, scale_z: 1.2, view_horizontal_offset: 0, view_vertical_offset: -5.5, window_top_z_offset: 263.5, window_bottom_z_offset: 40 }),
  ...view("full_single_screen", { view_mode: "camera", rotation: 0, inclination: 50, layback: 0, fov: 60, offset_x: 0, offset_y: 560, offset_z: 1560, scale_x: 1, scale_y: 1, scale_z: 1, view_horizontal_offset: 0, view_vertical_offset: 10, window_top_z_offset: 370, window_bottom_z_offset: 139 }),
  override_physics: 0, physic_profile: 0, override_physics_flipper: false, gravity: 1.7629848, friction: 0.075, elasticity: 0.25, elastic_falloff: 0, scatter: 0, default_scatter: 0, nudge_time: 5, physics_max_loops: 0,
  render_em_reels: true, render_decals: true, offset_x: 476, offset_y: 1081, zoom: 0.5, angle_tilt_max: 6.5, angle_tilt_min: 6, image: "speelveld", backglass_image_full_desktop: "achtergrond", backglass_image_full_fullscreen: "", backglass_image_full_single_screen: "achtergrond",
  image_backdrop_night_day: false, image_color_grade: "", ball_image: "", ball_spherical_mapping: false, ball_image_front: "", env_image: "omgeving", notes: "", screen_shot: "", display_backdrop: false, glass_top_height: 400, glass_bottom_height: 210,
  playfield_material: "Speelveld", backdrop_color: "#070403", global_difficulty: 0.2, light_ambient: "#000000", light0_emission: "#fff6ea", light_height: 5000, light_range: 4000000, light_emission_scale: 4200000, env_emission_scale: 1.35, global_emission_scale: 0.8, ao_scale: 1.75, ssr_scale: 1,
  ground_to_lockbar_height: 1685.97, table_sound_volume: 1, table_music_volume: 1, playfield_reflection_strength: 0.29, ball_decal_mode: false, ball_playfield_reflection_strength: 1, default_bulb_intensity_scale_on_ball: 1, user_detail_level: 10, overwrite_global_detail_level: true,
  show_grid: true, use_ao: 1, use_ssr: 1, tone_mapper: "reinhard", bloom_strength: 0.8, name: "Tafel", custom_colors: Array(16).fill("#000000"), locked: 0, exposure: 1,
};
