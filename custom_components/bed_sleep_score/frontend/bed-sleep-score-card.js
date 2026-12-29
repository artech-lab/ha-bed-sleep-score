/*
 * Bed Sleep Score Card for Home Assistant
 * https://github.com/artech-lab/ha-bed-sleep-score
 *
 * Dashboard card bundled with the Bed Sleep Score integration, which serves
 * and loads it automatically (no dashboard resource needed). It only displays
 * what the integration computes, in two layouts: "print" (the night as a
 * fingerprint on a clock, the default) and "classic" (ring, chips and bars).
 * Every entity is discovered from the device of the configured score sensor.
 *
 * One dependency-free file, no build step. Localized: English, Italian, German.
 * The source is UTF-8 (no BOM, LF); tests/check-encoding.mjs checks it.
 *
 * Copyright (C) 2026 The ha-bed-sleep-score contributors
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version. This program is distributed in the hope that it will be
 * useful, but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General
 * Public License for more details: <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// The integration appends its manifest version to the URL of this module.
const CARD_VERSION = new URL(import.meta.url).searchParams.get("v") || "dev";
const CARD_TAG = "bed-sleep-score-card";
const EDITOR_TAG = "bed-sleep-score-card-editor";
const INTEGRATION = "bed_sleep_score";

const STRINGS = {
  en: {
    card_name: "Bed Sleep Score",
    card_description:
      "Nightly sleep score from a bed motion sensor: the night as a fingerprint on a clock, movements, monitoring hours and history.",
    default_title: "Sleep quality",
    out_of: "out of 100",
    no_data: "No data",
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Needs work",
    window_active: "Window active",
    window_inactive: "Window inactive",
    sleep_window: "Sleep window",
    start: "Start",
    end: "End",
    longest: "Longest sleep",
    movements: "Movements",
    clusters: "Clustered moves",
    last_days: "Last {n} days",
    avg: "avg {v}",
    no_history: "No history yet",
    history_error: "History not available",
    no_entity: "Select the sleep score sensor of a Bed Sleep Score device.",
    continuity: "Continuity",
    movements_short: "Movements",
    wakeups: "Wake-ups",
    calm: "Calm",
    intensity: "Intensity",
    neutral_hint: "calm and intensity neutral: not enough signal",
    // editor
    e_entity: "Sleep score sensor",
    e_name: "Title",
    e_history_days: "History days",
    e_show_breakdown: "Show score breakdown",
    e_show_window: "Show sleep window",
    e_show_history: "Show history",
    // layout "print"
    p_tonight: "Last night",
    p_night: "{d} night",
    p_time: "It is {t}",
    p_play: "Relive the night",
    p_stop: "Stop",
    p_hint: "Drag the moon and the sun to change the hours.",
    p_no_detail: "Only the score is left of this night.",
    p_still: "No movements: a perfect print.",
    p_none: "Your first print arrives tomorrow morning.",
    p_longest: "without moving",
    p_movements: "movements",
    p_movements_one: "movement",
    p_clusters: "close together",
    p_clusters_one: "close together",
    p_score: "score {s}",
    p_image: "Print of the night, score {s}",
    p_monitoring: "Monitoring",
    p_a_night: "a night",
    p_hours: "Monitoring hours",
    p_save: "Save",
    p_cancel: "Cancel",
    p_same: "Start and end must be different.",
    p_fill: "Choose both times.",
    p_note: "The score arrives at the end time.",
    p_now: "A night is in progress: the change applies right away.",
    p_save_error: "The hours could not be saved. Try again.",
    e_layout: "Layout",
    e_layout_print: "Print on a clock",
    e_layout_classic: "Classic"
  },
  it: {
    card_name: "Bed Sleep Score",
    card_description:
      "Punteggio del sonno da un sensore di movimento sul letto: la notte come un'impronta digitale su un orologio, movimenti, orari del monitoraggio e storico.",
    default_title: "Qualità del sonno",
    out_of: "su 100",
    no_data: "Nessun dato",
    excellent: "Ottimo",
    good: "Buono",
    fair: "Discreto",
    poor: "Da migliorare",
    window_active: "Finestra attiva",
    window_inactive: "Finestra inattiva",
    sleep_window: "Finestra di sonno",
    start: "Inizio",
    end: "Fine",
    longest: "Sonno max",
    movements: "Movimenti",
    clusters: "Ravvicinati",
    last_days: "Ultimi {n} giorni",
    avg: "media {v}",
    no_history: "Nessun dato storico ancora disponibile",
    history_error: "Storico non disponibile",
    no_entity: "Seleziona il sensore punteggio sonno di un dispositivo Bed Sleep Score.",
    continuity: "Continuità",
    movements_short: "Movim.",
    wakeups: "Risvegli",
    calm: "Calma",
    intensity: "Intens.",
    neutral_hint: "calma e intensità neutre: segnale insufficiente",
    e_entity: "Sensore punteggio sonno",
    e_name: "Titolo",
    e_history_days: "Giorni di storico",
    e_show_breakdown: "Mostra dettaglio punteggio",
    e_show_window: "Mostra finestra di sonno",
    e_show_history: "Mostra storico",
    p_tonight: "Stanotte",
    p_night: "Notte di {d}",
    p_time: "Sono le {t}",
    p_play: "Rivivi la notte",
    p_stop: "Ferma",
    p_hint: "Trascina la luna e il sole per cambiare gli orari.",
    p_no_detail: "Di questa notte è rimasto solo il punteggio.",
    p_still: "Nessun movimento: un'impronta perfetta.",
    p_none: "La prima impronta arriva domattina.",
    p_longest: "senza muoverti",
    p_movements: "movimenti",
    p_movements_one: "movimento",
    p_clusters: "ravvicinati",
    p_clusters_one: "ravvicinato",
    p_score: "punteggio {s}",
    p_image: "Impronta della notte, punteggio {s}",
    p_monitoring: "Monitoraggio",
    p_a_night: "a notte",
    p_hours: "Orari del monitoraggio",
    p_save: "Salva",
    p_cancel: "Annulla",
    p_same: "Inizio e fine devono essere diversi.",
    p_fill: "Scegli entrambi gli orari.",
    p_note: "Il punteggio arriva all'ora di fine.",
    p_now: "Una notte è in corso: il cambio vale da subito.",
    p_save_error: "Non sono riuscito a salvare gli orari. Riprova.",
    e_layout: "Aspetto",
    e_layout_print: "Impronta sull'orologio",
    e_layout_classic: "Classico"
  },
  de: {
    card_name: "Bed Sleep Score",
    card_description: "Nächtlicher Schlafwert aus einem Bewegungssensor am Bett: die Nacht als Fingerabdruck auf einer Uhr, Bewegungen, Überwachungszeiten und Verlauf.",
    default_title: "Schlafqualität",
    out_of: "von 100",
    no_data: "Keine Daten",
    excellent: "Ausgezeichnet",
    good: "Gut",
    fair: "Mittelmäßig",
    poor: "Ausbaufähig",
    window_active: "Zeitfenster aktiv",
    window_inactive: "Zeitfenster inaktiv",
    sleep_window: "Schlafzeitfenster",
    start: "Beginn",
    end: "Ende",
    longest: "Längste Ruhe",
    movements: "Bewegungen",
    clusters: "Kurz nacheinander",
    last_days: "Letzte {n} Tage",
    avg: "Schnitt {v}",
    no_history: "Noch kein Verlauf",
    history_error: "Verlauf nicht verfügbar",
    no_entity: "Wähle den Schlafwert-Sensor eines Bed-Sleep-Score-Geräts.",
    continuity: "Kontinuität",
    movements_short: "Beweg.",
    wakeups: "Aufwachen",
    calm: "Ruhe",
    intensity: "Intensität",
    neutral_hint: "Ruhe und Intensität neutral: zu wenig Signal",
    p_tonight: "Letzte Nacht",
    p_night: "Nacht auf {d}",
    p_time: "Es ist {t} Uhr",
    p_play: "Nacht noch einmal erleben",
    p_stop: "Anhalten",
    p_hint: "Ziehe Mond und Sonne, um die Zeiten zu ändern.",
    p_no_detail: "Von dieser Nacht ist nur der Wert geblieben.",
    p_still: "Keine Bewegungen: ein perfekter Abdruck.",
    p_none: "Der erste Abdruck kommt morgen früh.",
    p_longest: "ohne Bewegung",
    p_movements: "Bewegungen",
    p_movements_one: "Bewegung",
    p_clusters: "kurz nacheinander",
    p_clusters_one: "kurz nacheinander",
    p_score: "Wert {s}",
    p_image: "Abdruck der Nacht, Wert {s}",
    p_monitoring: "Überwachung",
    p_a_night: "pro Nacht",
    p_hours: "Überwachungszeiten",
    p_save: "Speichern",
    p_cancel: "Abbrechen",
    p_same: "Beginn und Ende müssen verschieden sein.",
    p_fill: "Wähle beide Zeiten.",
    p_note: "Der Wert kommt zur Endzeit.",
    p_now: "Eine Nacht läuft gerade: Die Änderung gilt sofort.",
    p_save_error: "Die Zeiten konnten nicht gespeichert werden. Versuche es noch einmal.",
    e_entity: "Schlafwert-Sensor",
    e_name: "Titel",
    e_history_days: "Tage im Verlauf",
    e_show_breakdown: "Aufschlüsselung des Werts anzeigen",
    e_show_window: "Überwachungszeiten anzeigen",
    e_show_history: "Verlauf anzeigen",
    e_layout: "Darstellung",
    e_layout_print: "Abdruck auf der Uhr",
    e_layout_classic: "Klassisch"
  }
};

function langOf(hass) {
  const l = (hass && ((hass.locale && hass.locale.language) || hass.language)) ||
    (typeof navigator !== "undefined" ? navigator.language : "en");
  return String(l || "en").toLowerCase().split("-")[0];
}

function t(hass, key, vars) {
  const table = STRINGS[langOf(hass)] || STRINGS.en;
  let s = table[key] != null ? table[key] : (STRINGS.en[key] != null ? STRINGS.en[key] : key);
  if (vars) for (const k of Object.keys(vars)) s = s.replace("{" + k + "}", vars[k]);
  return s;
}

/* Maps the integration's translation keys to card config keys. */
const SIBLINGS = {
  score_7_day_average: "average_entity",
  movements: "movements_entity",
  clustered_movements: "clusters_entity",
  longest_undisturbed_sleep: "continuity_entity",
  window_active: "window_entity",
  window_start: "window_start_entity",
  window_end: "window_end_entity"
};

/* Any value but "classic", or none, is the default layout. */
const layoutOf = (config) => (config && config.layout === "classic" ? "classic" : "print");

function findScoreEntity(hass) {
  const reg = (hass && hass.entities) || {};
  for (const id of Object.keys(reg)) {
    const e = reg[id];
    if (e && e.platform === INTEGRATION && e.translation_key === "score") return id;
  }
  return null;
}

function discoverSiblings(hass, scoreEntity) {
  const out = {};
  const reg = (hass && hass.entities) || {};
  const me = reg[scoreEntity];
  if (!me || !me.device_id) return out;
  for (const id of Object.keys(reg)) {
    const e = reg[id];
    if (!e || e.device_id !== me.device_id || e.platform !== INTEGRATION) continue;
    const key = SIBLINGS[e.translation_key];
    if (key) out[key] = id;
  }
  return out;
}

async function ensureHaForm() {
  if (customElements.get("ha-form")) return;
  try {
    const helpers = await window.loadCardHelpers();
    const card = await helpers.createCardElement({ type: "entities", entities: [] });
    if (card && card.constructor && card.constructor.getConfigElement) await card.constructor.getConfigElement();
  } catch (e) {
    /* ha-form will be loaded by the edit dialog */
  }
}

const dayKey = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

/* Score per day, "YYYY-MM-DD", of the last n days. stats: from the long-term statistics, raw: from the
   history. keyOf turns milliseconds into a day. */
async function fetchScores(hass, ent, n, keyOf) {
  const first = new Date();
  first.setHours(0, 0, 0, 0);
  first.setDate(first.getDate() - (n - 1));
  const startISO = new Date(first.getTime() - 864e5).toISOString();
  const endISO = new Date().toISOString();
  const toMs = (x) => (typeof x === "number" ? (x < 1e12 ? x * 1000 : x) : Date.parse(x));
  const stats = {}, raw = {};
  let ok = false;

  // 1) Long-term statistics (survive the recorder purge): the last hourly
  //    bucket of each day holds the score computed that morning.
  try {
    const res = await hass.connection.sendMessagePromise({
      type: "recorder/statistics_during_period",
      start_time: startISO,
      end_time: endISO,
      statistic_ids: [ent],
      period: "hour",
      types: ["mean"]
    });
    const last = {};
    for (const r of (res && res[ent]) || []) {
      const ms = toMs(r.start);
      if (isNaN(ms) || r.mean == null || isNaN(r.mean)) continue;
      const k = keyOf(ms);
      if (!last[k] || ms > last[k]) {
        last[k] = ms;
        stats[k] = Number(r.mean);
      }
    }
    ok = true;
  } catch (e) {
    /* statistics not available yet */
  }

  // 2) Raw history with attributes: exact, keyed by the night_of attribute.
  try {
    const res = await hass.connection.sendMessagePromise({
      type: "history/history_during_period",
      start_time: startISO,
      end_time: endISO,
      entity_ids: [ent],
      minimal_response: false,
      no_attributes: false,
      significant_changes_only: false
    });
    for (const p of (res && res[ent]) || []) {
      const val = parseFloat(p.s !== undefined ? p.s : p.state);
      if (isNaN(val)) continue;
      let k = (p.a || p.attributes || {}).night_of;
      if (!k) {
        const ms = toMs(p.lu != null ? p.lu : (p.lc != null ? p.lc : p.last_updated));
        if (isNaN(ms)) continue;
        k = keyOf(ms);
      }
      raw[k] = val;
    }
    ok = true;
  } catch (e) {
    /* history not available */
  }
  return { stats, raw, ok };
}

const BREAKDOWN = [
  ["continuity", "continuity", 30],
  ["movements", "movements_short", 25],
  ["wakeups", "wakeups", 20],
  ["calm", "calm", 15],
  ["intensity", "intensity", 10]
];

/* Texts of the breakdown line: "Continuity 30/30", ... max: the max_points attribute, when there is one. */
function breakdownParts(hass, components, max, neutral) {
  const parts = BREAKDOWN.filter(([k]) => components[k] != null)
    .map(([k, label, points]) => `${t(hass, label)} ${Math.round(Number(components[k]))}/${max ? (max[k] != null ? max[k] : "?") : points}`);
  if (neutral) parts.push("(" + t(hass, "neutral_hint") + ")");
  return parts;
}

function fillBreakdown(el, parts) {
  const key = parts.join("|");
  el.hidden = !parts.length;
  if (el.getAttribute("data-key") === key) return;
  el.setAttribute("data-key", key);
  el.textContent = "";
  parts.forEach((p, i) => {
    if (i) el.appendChild(document.createTextNode(" · "));
    const span = document.createElement("span");
    span.className = "part";
    span.textContent = p;
    el.appendChild(span);
  });
}

/* ------------------------------------------------ the print: geometry and drawing */

/* The print lies on a clock: it is the slice between the start and the end of the night, and a movement
   bends the rings at the hour it happened. Times are minutes from midnight of the day the night starts in;
   `face` is the length of one turn in minutes, 720 or 1440.

   A night, as returned by bed_sleep_score/nights:
   {night_of, start, end, score, continuity_minutes, movements, clustered_movements, events: [[minute, seconds, peak]]}
   A night known only by its score has events === null. `scale` comes with the same response. */
const PRINT = { rings: 15, first: 40, step: 6.2, hub: 36, hand: 148, hours: 172, box: [-190, -187, 380, 373], replayMs: 9000 };
const KNOB = { step: 5, min: 60, max: 660, max24: 1380 }; /* minutes: what the two cursors can set */

const hmToMin = (hm) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
const minToHm = (m) => { const x = (m % 1440 + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
const windowLength = (start, end) => (end - start + 1440) % 1440;
const clockAngle = (m, face) => m / face * 2 * Math.PI - Math.PI / 2;
const clockXY = (m, r, face) => { const a = clockAngle(m, face); return [r * Math.cos(a), r * Math.sin(a)]; };
/* Pointer position to minutes on the face. */
const clockMinutes = (x, y, face) => ((Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI) * face + face) % face;

/* A window longer than 11 hours would cover a 12-hour face twice: those use a 24-hour face. */
const faceFor = (...lengths) => (Math.max(...lengths) > KNOB.max ? 1440 : 720);

/* The recorded night on the clock. startMinute: local time of night.start, in minutes. */
function nightOnClock(night, startMinute) {
  if (!night || !night.events) return null;
  const length = Math.max(1, (Date.parse(night.end) - Date.parse(night.start)) / 60000);
  return { a: startMinute, b: startMinute + length, events: night.events.map(([at, , peak]) => [startMinute + at, peak]) };
}

/* Which parts of the slice to draw. "solid": monitored. "dots": between the cursors but not monitored
   that night. "faded": monitored, but outside the cursors as they are now. */
function printParts(rec, start, length, face) {
  if (!rec) return [{ a: start, b: start + length, kind: "dots" }];
  let a = start, best = -Infinity;
  for (const k of [start - 1440, start, start + 1440]) {
    const over = Math.min(rec.b, k + length) - Math.max(rec.a, k);
    if (over > best) { best = over; a = k; }
  }
  const b = a + length;
  if (best <= 0 || Math.max(b, rec.b) - Math.min(a, rec.a) > face) return [{ a: rec.a, b: rec.b, kind: "solid" }];
  return [
    { a, b: rec.a, kind: "dots" }, { a: rec.a, b: a, kind: "faded" },
    { a: Math.max(a, rec.a), b: Math.min(b, rec.b), kind: "solid" },
    { a: rec.b, b, kind: "dots" }, { a: b, b: rec.b, kind: "faded" }
  ].filter((x) => x.b - x.a > .5);
}

/* Stable per date, so the same night always has the same print. */
const printPhase = (nightOf) => (Number(String(nightOf).replace(/-/g, "")) % 97) / 97 * 2 * Math.PI;

/* Radius of a ring at minute m. r: radius at rest, k: 0..1 how sensitive it is (outer rings bend more). */
function printRadius(events, phase, scale, face, r, k, m) {
  const width = (10 + 16 * k * k) * face / 720, limit = 54 * Math.pow(k, 1.3), gain = 31 * Math.pow(k, 1.5);
  let push = 0;
  for (const [at, peak] of events) { const e = (m - at) / width; push += peak / scale * gain * Math.exp(-e * e); }
  const wave = 2.2 * Math.sin(clockAngle(m, face) * 3 + phase + k * 1.4) * k;
  return r + wave - limit * (1 - Math.exp(-push / limit)); /* saturates: rings never cross the number */
}

/* One ring between two times. step: degrees. */
function printRing(events, phase, scale, face, r, k, from, to, step) {
  const n = Math.max(1, Math.ceil((to - from) / face * 360 / step));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const m = from + (to - from) * i / n, a = clockAngle(m, face), R = printRadius(events, phase, scale, face, r, k, m);
    d += (i ? "L" : "M") + (R * Math.cos(a)).toFixed(1) + " " + (R * Math.sin(a)).toFixed(1);
  }
  return d;
}

function printColor(score, k, dark) {
  if (score >= 60) {
    return dark ? `hsl(${232 - k * 14} ${48 + k * 30}% ${48 + k * 28}%)` : `hsl(${232 - k * 14} ${40 + k * 20}% ${74 - k * 36}%)`;
  }
  return dark ? `hsl(33 90% ${38 + k * 30}%)` : `hsl(28 90% ${66 - k * 32}%)`;
}

/* The obstacles: one ball per movement, resting in the hollow it made. A stronger movement is a bigger ball
   in a deeper hollow. The ball stays clear of the outer ring on every side. */
function printBalls(events, phase, scale, face) {
  const last = PRINT.first + (PRINT.rings - 1) * PRINT.step;
  let before = null;
  return events.map(([at, peak]) => {
    const size = 3.5 + 2.6 * Math.min(1.6, Math.sqrt(peak / scale));
    let R = printRadius(events, phase, scale, face, last, 1, at) + size + 3.5;
    for (let pass = 0; pass < 12; pass++) {
      const [x, y] = clockXY(at, R, face);
      let gap = Infinity;
      for (let d = -14; d <= 14; d += 2) {
        const m = at + d * face / 360, [px, py] = clockXY(m, printRadius(events, phase, scale, face, last, 1, m), face);
        gap = Math.min(gap, Math.hypot(px - x, py - y));
      }
      if (gap >= size + 3) break;
      R += 1.5;
    }
    let [x, y] = clockXY(at, R, face);
    /* Two movements a few minutes apart: the second ball leans on the first instead of covering it. */
    for (let pass = 0; before && pass < 14 && Math.hypot(x - before.x, y - before.y) < size + before.size + 1; pass++) [x, y] = clockXY(at, R += 1, face);
    return (before = { at, x, y, size });
  });
}

const clockRay = (m, r0, r1, face) => { const [x0, y0] = clockXY(m, r0, face), [x1, y1] = clockXY(m, r1, face); return `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`; };

/* Inner markup of the clock. Only numbers and formatted times get in.
   o: {rec, night_of, score, scale, start, length, face, dark, p (replay 0..1), balls (from printBalls, optional),
   center (text), fontSize} */
function printClock(o) {
  const { rec, face, start, length } = o, phase = printPhase(o.night_of), events = rec ? rec.events : [], playing = o.p < 1 && rec;
  const now = playing ? rec.a + (rec.b - rec.a) * o.p : Infinity;
  const parts = playing ? [{ a: rec.a, b: now, kind: "solid" }] : printParts(rec, start, length, face);
  let out = "";
  const hours = face / 60;
  for (let h = 0; h < hours; h++) {
    const [x, y] = clockXY(h * 60, PRINT.hours, face);
    out += h % (hours / 4) ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="var(--secondary-text-color)"/>`
      : `<text x="${x.toFixed(1)}" y="${(y + o.fontSize * .36).toFixed(1)}" text-anchor="middle" font-size="${o.fontSize.toFixed(1)}" fill="var(--secondary-text-color)">${h || (hours === 12 ? 12 : 0)}</text>`;
  }
  for (const part of parts) {
    const look = part.kind === "dots" ? ' stroke-dasharray="1 7" stroke-linecap="round" opacity=".7"' : part.kind === "faded" ? ' opacity=".3"' : "";
    out += `<g fill="none"${look}>`;
    for (let j = 0; j < PRINT.rings; j++) {
      const k = (j + 1) / PRINT.rings;
      out += `<path d="${printRing(events, phase, o.scale, face, PRINT.first + j * PRINT.step, k, part.a, part.b, 2)}" stroke="${printColor(o.score, k, o.dark)}" stroke-width="${(1.4 + k * 1.4).toFixed(1)}"/>`;
    }
    out += "</g>";
  }
  for (const m of [start, start + length]) out += `<path d="${clockRay(m, PRINT.hub, PRINT.hand, face)}" stroke="var(--pr-accent)" stroke-width="2.5" stroke-linecap="round"/>`;
  if (playing) out += `<path d="${clockRay(now, PRINT.hub, PRINT.hand, face)}" stroke="var(--pr-dot)" stroke-width="2.5" stroke-linecap="round"/>`;
  for (const q of o.balls || printBalls(events, phase, o.scale, face)) {
    if (q.at <= now) out += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${q.size.toFixed(1)}" fill="var(--pr-dot)"/>`;
  }
  const size = o.center.length > 3 ? 23 : o.center.length > 2 ? 34 : 44;
  return out + `<text y="${(size * .35).toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="500" fill="var(--primary-text-color)">${o.center}</text>`;
}

/* Inner markup of a small <svg viewBox="-130 -130 260 260">: the slice of that night, closed. */
function printSmall(rec, nightOf, score, scale, start, length, dark) {
  const a = rec ? rec.a : start, b = rec ? rec.b : start + length, face = faceFor(b - a), phase = printPhase(nightOf);
  const rings = [.35, .6, .8, 1].map((k) => printRing(rec ? rec.events : [], phase, scale, face, 30 + k * 92, k, a, b, 6)).join("");
  const sides = rec ? clockRay(a, 56, 124, face) + clockRay(b, 56, 124, face) : "";
  return `<path d="${rings}${sides}" fill="none" stroke="${printColor(score, .8, dark)}" stroke-width="7" stroke-linecap="round"${rec ? "" : ' stroke-dasharray="1 16"'}/>`;
}

/* New [start, end] after moving one cursor ("a" start, "b" end), or null when it has to stop.
   A window already outside the limits can only move towards them. */
function moveCursor(start, end, which, delta, face) {
  const len = windowLength(start, end), next = len + (which === "a" ? -delta : delta);
  if (next < Math.min(KNOB.min, len) || next > Math.max(face === 720 ? KNOB.max : KNOB.max24, len)) return null;
  const wrap = (m) => (m % 1440 + 1440) % 1440;
  return which === "a" ? [wrap(start + delta), end] : [start, wrap(end + delta)];
}

const PRINT_CSS = `
.pr{container-type:inline-size;color:var(--primary-text-color);
  --pr-dot:#ffb74d;--pr-accent:#a5aee0;--pr-soft:color-mix(in srgb,var(--primary-text-color) 7%,transparent)}
.pr.light{--pr-dot:#f57c00;--pr-accent:#3f51b5}
.pr-in{padding:15px;display:flex;flex-direction:column;gap:14px}
.pr button{font:inherit;color:inherit;cursor:pointer;border:0;margin:0;padding:0;background:none;text-align:inherit;touch-action:manipulation}
.pr button:focus-visible{outline:2px solid var(--primary-text-color);outline-offset:2px}
.pr-head{display:flex;align-items:center;gap:12px;min-height:44px}
.pr-ico{width:40px;height:40px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:var(--pr-accent);background:color-mix(in srgb,var(--indigo-color,#3f51b5) 20%,transparent)}
.pr-ttl{flex:1;min-width:0}
.pr-ttl b{display:block;font-size:14px;font-weight:500;line-height:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-ttl span{display:block;font-size:12px;line-height:16px;color:var(--secondary-text-color);font-variant-numeric:tabular-nums}
.pr .pr-play{width:44px;height:44px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:var(--pr-soft)}
.pr [hidden]{display:none!important}
.pr ha-icon{--mdc-icon-size:22px;display:flex;flex:none}
.pr .pr-ico ha-icon{--mdc-icon-size:24px}
.pr .pr-knob ha-icon{--mdc-icon-size:28px}
.pr .pr-winrow ha-icon:last-child{--mdc-icon-size:18px}
.pr-clock{position:relative}
.pr .pr-big{display:block;width:100%;border-radius:12px}
.pr-clock svg{display:block;width:100%;height:auto}
.pr-clock text{font-family:inherit}
.pr-big svg{pointer-events:none}
.pr .pr-knob{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.pr-knob span{width:32px;height:32px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--pr-accent);background:var(--ha-card-background,var(--card-background-color));border:2px solid var(--pr-accent);transition:transform .15s}
.pr-knob.on{cursor:grabbing}
.pr-knob.on span{transform:scale(1.25)}
.pr .pr-knob:focus-visible{outline:none}
.pr-knob:focus-visible span{outline:2px solid var(--primary-text-color);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pr-knob span{transition:none}}
.pr-hint{font-size:12px;line-height:16px;text-align:center;color:var(--secondary-text-color)}
.pr-stats{display:flex;gap:8px}
.pr .pr-stat{flex:1 1 0;min-width:0;min-height:44px;display:flex;align-items:center;gap:8px;border-radius:8px}
.pr-stat ha-icon{color:var(--pr-accent)}
.pr .pr-stat:disabled{cursor:default}
.pr-stat b{display:block;font-size:15px;font-weight:500;line-height:20px;white-space:nowrap}
.pr-stat span span{display:block;font-size:12px;line-height:16px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr-stat>span{min-width:0}
.pr-week{display:flex;gap:4px;padding-top:12px;border-top:1px solid var(--divider-color);overflow-x:auto;scrollbar-width:none}
.pr .pr-day{flex:1 0 44px;min-width:44px;border-radius:12px;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:3px}
.pr-day[aria-pressed=true]{background:var(--pr-soft)}
.pr-day:disabled{cursor:default}
.pr-day svg{width:44px;height:44px;display:block}
.pr-day b{font-size:13px;line-height:16px;font-weight:500}
.pr-day span{font-size:12px;line-height:14px;color:var(--secondary-text-color)}
.pr-day[aria-pressed=true] span{color:var(--primary-text-color);font-weight:700}
.pr-win{padding-top:12px;border-top:1px solid var(--divider-color)}
.pr .pr-winrow{width:100%;min-height:44px;display:flex;align-items:center;gap:12px;border-radius:8px}
.pr-winrow ha-icon{color:var(--pr-accent)}
.pr-winrow>span{flex:1;min-width:0;font-size:14px;line-height:20px}
.pr-winrow small{display:block;font-size:12px;line-height:16px;color:var(--secondary-text-color)}
.pr-winrow b{font-size:15px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.pr-edit{display:flex;flex-direction:column;gap:14px}
.pr-fields{display:flex;gap:8px}
.pr-fields label{flex:1 1 0;min-width:0;padding:8px 12px;border-radius:12px;background:var(--pr-soft);font-size:12px;line-height:16px;color:var(--secondary-text-color)}
.pr-fields input{display:block;width:100%;box-sizing:border-box;min-height:32px;padding:0;border:0;background:none;color:var(--primary-text-color);font:500 20px/28px inherit;font-family:inherit;font-variant-numeric:tabular-nums;outline:none;color-scheme:dark}
.pr.light .pr-fields input{color-scheme:light}
.pr-fields label:focus-within{outline:2px solid var(--pr-accent)}
.pr-msg{font-size:12px;line-height:16px;color:var(--secondary-text-color)}
.pr-msg.err{color:var(--error-color,#db4437)}
.pr-act{display:flex;justify-content:flex-end;gap:8px}
.pr .pr-act button{min-height:44px;padding:0 16px;border-radius:22px;font-size:14px;font-weight:500;color:var(--pr-accent)}
.pr .pr-act .pr-save{background:color-mix(in srgb,var(--indigo-color,#3f51b5) 25%,transparent);color:var(--primary-text-color)}
.pr-act button:disabled{opacity:.45;cursor:default}
@container (max-width:359px){.pr-stats{flex-direction:column;gap:0}.pr-stat b{display:inline;margin-right:6px}.pr-stat span span{display:inline}}
.pr-msg .part{white-space:nowrap}
.pr-hint{min-height:16px}
@container (max-width:259px){.pr-in{padding:12px}.pr-ico{display:none}.pr-knob span{width:26px;height:26px}.pr .pr-knob ha-icon{--mdc-icon-size:22px}.pr .pr-winrow{flex-wrap:wrap;gap:2px 12px}.pr-winrow ha-icon:first-child{display:none}.pr-winrow>span{flex:1 0 100%}.pr-winrow b{flex:1}.pr-fields{flex-direction:column}.pr .pr-act button{padding:0 12px}.pr-msg .part{white-space:normal}}
`;

/* ---------------------------------------------------------------- layout "print" */

const PRINT_HTML = `
  <ha-card><div class="pr"><div class="pr-in">
    <div class="pr-head">
      <div class="pr-ico"><ha-icon icon="mdi:sleep"></ha-icon></div>
      <div class="pr-ttl"><b id="title"></b><span id="sub" aria-live="polite"></span></div>
      <button class="pr-play" id="play" type="button" hidden><ha-icon icon="mdi:play"></ha-icon></button>
    </div>
    <div class="pr-clock" id="clock">
      <button class="pr-big" id="open" type="button"><svg id="big" viewBox="${PRINT.box.join(" ")}" role="img"></svg></button>
      <button class="pr-knob" id="knob-a" type="button" role="slider" aria-valuemin="0" aria-valuemax="1439" hidden><span><ha-icon icon="mdi:weather-night"></ha-icon></span></button>
      <button class="pr-knob" id="knob-b" type="button" role="slider" aria-valuemin="0" aria-valuemax="1439" hidden><span><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span></button>
    </div>
    <div class="pr-hint" id="hint"></div>
    <div class="pr-stats" id="stats" hidden></div>
    <div class="pr-msg" id="detail" hidden></div>
    <div class="pr-week" id="week" hidden></div>
    <div class="pr-win" id="win" hidden></div>
  </div></div></ha-card>`;

const mod = (value, size) => (value % size + size) % size;

/* DOM element with a class and, optionally, a text. */
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  if (tag === "button") el.type = "button";
  return el;
}

function makeIcon(name) {
  const el = document.createElement("ha-icon");
  el.setAttribute("icon", name);
  return el;
}

/* A night of which nothing but the score is known. */
const scoreOnly = (nightOf, score) => ({ night_of: nightOf, score, events: null });

/* "YYYY-MM-DD" moved by a number of days. */
const addDays = (key, days) => new Date(Date.parse(key + "T12:00:00Z") + days * 864e5).toISOString().slice(0, 10);

/* The nights known to the card, by date. archive: the nights of bed_sleep_score/nights. scores: what
   fetchScores returns. sensor: { night_of, score } or null. */
function mergeNights(archive, scores, sensor) {
  const out = new Map();
  for (const night of archive) {
    /* The night during which the integration was updated: some movements were counted but not stored. */
    const complete = Array.isArray(night.events) && night.events.length >= night.movements;
    out.set(night.night_of, complete ? night : scoreOnly(night.night_of, night.score));
  }
  const exact = [...out.keys(), ...Object.keys(scores.raw)].sort()[0];
  for (const [key, score] of Object.entries(scores.raw)) if (!out.has(key)) out.set(key, scoreOnly(key, score));
  /* Statistics repeat the last score on the days without a night: use them only before the exact sources. */
  for (const [key, score] of Object.entries(scores.stats)) if (!exact || key < exact) out.set(key, scoreOnly(key, score));
  if (sensor) {
    const known = out.get(sensor.night_of);
    if (!known || Math.round(known.score) !== Math.round(sensor.score)) out.set(sensor.night_of, scoreOnly(sensor.night_of, sensor.score));
  }
  return out;
}

class PrintView {
  constructor(card) {
    this.card = card;
    this.config = card._config;
    this.nights = new Map();
    this.loaded = false;
    this.scale = 1;
    this.sel = null; /* date of the chosen night; null follows the last one */
    this.win = null; /* ["HH:MM", "HH:MM"] of the time entities */
    this.draft = null; /* the hours being edited */
    this.grab = null; /* "a" or "b" while a cursor is dragged */
    this.saving = false;
    this.face = 720;
    this.p = 1;
    this.raf = 0;
    this.request = 0;
    card.shadowRoot.innerHTML = `<style>:host{display:block}ha-card{height:100%;box-sizing:border-box;overflow:hidden}${PRINT_CSS}</style>${PRINT_HTML}`;
    this.$("open").addEventListener("click", () => this.more(this.config.entity));
    this.$("play").addEventListener("click", () => this.toggle());
    this.$("clock").parentElement.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape" || !this.draft) return;
      ev.stopPropagation();
      if (!this.saving) this.closePanel();
    });
    this.cursor("a");
    this.cursor("b");
    this.onReady = () => this.load();
    this.onHidden = () => { if (document.hidden) this.settle(); };
    this.resize = new ResizeObserver(() => { if (this.hass) { this.frame(); this.showChosen(); } });
  }

  $(id) { return this.card.shadowRoot.getElementById(id); }

  t(key, vars) { return t(this.hass, key, vars); }

  /* The language of the strings: weekdays have to match them. */
  get lang() { const l = langOf(this.hass); return STRINGS[l] ? l : "en"; }

  more(entityId) {
    if (entityId) this.card.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  connect() {
    this.resize.observe(this.$("clock"));
    document.addEventListener("visibilitychange", this.onHidden);
    if (this.hass && this.detached) this.load();
    this.detached = false;
    this.listen();
  }

  disconnect() {
    this.detached = true;
    this.resize.disconnect();
    document.removeEventListener("visibilitychange", this.onHidden);
    this.listen(true);
    if (this.release) this.release();
    this.settle();
  }

  /* Follows the reconnections of the frontend. */
  listen(off) {
    const next = off || this.detached || !this.hass ? null : this.hass.connection;
    if (next === this.connection) return;
    if (this.connection && this.connection.removeEventListener) this.connection.removeEventListener("ready", this.onReady);
    if (next && next.addEventListener) next.addEventListener("ready", this.onReady);
    this.connection = next;
  }

  /* ---- data ---- */

  /* Called at every state change in Home Assistant: does nothing unless something shown here changed. */
  update(hass) {
    this.hass = hass;
    this.listen();
    const entity = this.config.entity;
    if (this.registry !== hass.entities) {
      this.registry = hass.entities;
      this.ents = this.card._ents();
    }
    const e = this.ents, state = (id) => (id && hass.states[id] ? hass.states[id].state : null);
    const score = hass.states[entity], nightOf = score && score.attributes.night_of;
    const zone = hass.config && hass.config.time_zone;
    if (this.zone !== zone || !this.parts) {
      this.zone = zone;
      const options = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
      try { this.parts = new Intl.DateTimeFormat("en-US", { ...options, timeZone: zone }); } catch (err) { this.parts = new Intl.DateTimeFormat("en-US", options); }
    }
    this.today = this.local(Date.now()).day;
    this.dark = !!(hass.themes && hass.themes.darkMode);
    const start = state(e.window_start_entity), end = state(e.window_end_entity), time = /^\d\d:\d\d/;
    this.win = time.test(start) && time.test(end) ? [start.slice(0, 5), end.slice(0, 5)] : null;
    this.active = state(e.window_entity) === "on";

    const dataKey = [entity, state(entity), nightOf].join("|");
    const viewKey = [dataKey, this.lang, this.dark, zone, this.today, start, end, this.active, ...Object.values(e)].join("|");
    const reload = dataKey !== this.dataKey;
    if (viewKey === this.viewKey) return;
    this.dataKey = dataKey;
    this.viewKey = viewKey;
    if (reload) this.load();
    this.render();
  }

  /* Date and minutes from midnight in the time zone of Home Assistant. */
  local(ms) {
    const p = {};
    for (const { type, value } of this.parts.formatToParts(ms)) p[type] = value;
    return { day: `${p.year}-${p.month}-${p.day}`, minute: +p.hour * 60 + +p.minute };
  }

  async load() {
    const entity = this.config.entity, request = ++this.request;
    if (!this.hass || !entity) return;
    const count = this.card._historyDays();
    const [reply, scores] = await Promise.all([
      this.hass.callWS({ type: INTEGRATION + "/nights", entity_id: entity, count }).catch(() => null),
      fetchScores(this.hass, entity, count, (ms) => this.local(ms).day)
    ]);
    if (request !== this.request || this.card._print !== this) return; /* a newer request, or another configuration */
    this.scale = (reply && reply.scale) || 1;
    this.nights = mergeNights((reply && reply.nights) || [], scores, this.sensorNight());
    this.loaded = true;
    if (!this.nights.has(this.sel)) this.sel = null;
    this.balls = null;
    this.settle();
    this.render();
  }

  sensorNight() {
    const state = this.hass.states[this.config.entity], score = state ? parseFloat(state.state) : NaN;
    return isNaN(score) || !state.attributes.night_of ? null : { night_of: state.attributes.night_of, score };
  }

  /* The night on show, or null. Before the first answer, the score of the sensor. */
  get night() {
    if (!this.loaded) { const s = this.sensorNight(); return s && scoreOnly(s.night_of, s.score); }
    return this.nights.get(this.sel || [...this.nights.keys()].sort().pop()) || null;
  }

  onClock(night) { return night && night.events ? nightOnClock(night, this.local(Date.parse(night.start)).minute) : null; }

  /* One entry per day. The last one is today, or yesterday until the night of today is scored. */
  days() {
    const last = this.nights.has(this.today) ? this.today : addDays(this.today, -1), count = this.card._historyDays();
    return Array.from({ length: count }, (_, i) => addDays(last, i - count + 1));
  }

  weekday(key, style) {
    return new Intl.DateTimeFormat(this.lang, { weekday: style, timeZone: "UTC" }).format(new Date(key + "T12:00:00Z"));
  }

  minutes(m) { return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`; }

  get cursors() { return !!(this.draft || this.win) && this.config.show_window !== false; }

  /* Start and length of the slice between the two hands, in minutes. */
  slice() {
    const hours = this.draft || this.win;
    if (hours) { const [a, b] = hours.map(hmToMin); return [a, windowLength(a, b)]; }
    /* No time entities: the hours of the night, or of the last recorded one, or the default window. */
    const rec = this.rec || this.onClock([...this.nights.values()].reverse().find((n) => n.events));
    return rec ? [rec.a, rec.b - rec.a] : [0, 480];
  }

  setFace() { this.face = faceFor(this.slice()[1], this.rec ? this.rec.b - this.rec.a : 0); }

  /* ---- drawing ---- */

  text(id, value) { const el = this.$(id); if (el.textContent !== value) el.textContent = value; }

  render() {
    const c = this.config, night = this.night, known = c.entity && this.hass.states[c.entity];
    this.rec = this.onClock(night);
    this.phase = printPhase(night ? night.night_of : "2026-01-01");
    if (!this.draft && !this.grab) this.setFace();
    if (this.rec && (!this.balls || this.balls.key !== night.night_of + this.face)) {
      this.balls = { key: night.night_of + this.face, list: printBalls(this.rec.events, this.phase, this.scale, this.face) };
    }
    const events = night && night.events;
    this.$("clock").closest(".pr").classList.toggle("light", !this.dark);
    this.text("title", c.name || this.t("default_title"));
    this.$("play").hidden = !(events && events.length);
    const hint = !known ? this.t("no_entity") : !this.loaded ? "" : !night ? this.t("p_none") : !events ? this.t("p_no_detail")
      : !events.length ? this.t("p_still") : this.cursors ? this.t("p_hint") : "";
    this.text("hint", hint);
    this.$("hint").hidden = !hint && this.loaded;
    this.$("knob-a").setAttribute("aria-label", this.t("start"));
    this.$("knob-b").setAttribute("aria-label", this.t("end"));
    this.renderStats(events ? night : null);
    const max = known && known.attributes.max_points;
    fillBreakdown(this.$("detail"), c.show_breakdown === true && night && night.components
      ? breakdownParts(this.hass, night.components, max, night.neutral_signal) : []);
    this.renderWeek();
    const box = this.$("win");
    box.hidden = !this.cursors;
    if (!this.draft) this.panel(); else this.syncPanel(true);
    this.frame();
  }

  /* Label with the right number: "1 movement", "2 movements". */
  count(key, n) { return this.t(n === 1 ? key + "_one" : key); }

  renderStats(night) {
    const box = this.$("stats");
    box.hidden = !night;
    if (!night) return;
    const e = this.ents;
    const stats = [
      ["mdi:timer-sand", this.minutes(night.continuity_minutes), this.t("p_longest"), e.continuity_entity],
      ["mdi:bed-clock", String(night.movements), this.count("p_movements", night.movements), e.movements_entity],
      ["mdi:run-fast", String(night.clustered_movements), this.count("p_clusters", night.clustered_movements), e.clusters_entity]
    ];
    const key = JSON.stringify(stats);
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.replaceChildren(...stats.map(([icon, value, label, entity]) => {
      const button = make("button", "pr-stat"), text = make("span");
      text.append(make("b", "", value), " ", make("span", "", label));
      button.append(makeIcon(icon), text);
      button.disabled = !entity;
      button.addEventListener("click", () => this.more(entity));
      return button;
    }));
  }

  renderWeek() {
    const box = this.$("week"), days = this.days(), night = this.night, chosen = night && night.night_of;
    box.hidden = this.config.show_history === false || !this.loaded || !days.some((d) => this.nights.has(d));
    if (box.hidden) return;
    const [a, b] = this.win ? this.win.map(hmToMin) : this.slice(), length = this.win ? windowLength(a, b) : b;
    const key = [this.request, days[0], days.length, this.lang, this.dark, a, length].join("|");
    if (box.dataset.key !== key) {
      const focused = box.contains(this.card.shadowRoot.activeElement) && this.card.shadowRoot.activeElement.dataset.day;
      box.dataset.key = key;
      box.replaceChildren(...days.map((day) => {
        const n = this.nights.get(day), score = n && String(Math.round(n.score)), button = make("button", "pr-day");
        button.dataset.day = day;
        button.disabled = !n;
        button.setAttribute("aria-label", `${this.weekday(day, "long")}, ${n ? this.t("p_score", { s: score }) : this.t("no_data").toLowerCase()}`);
        button.innerHTML = `<svg viewBox="-130 -130 260 260" aria-hidden="true">${n ? printSmall(this.onClock(n), day, n.score, this.scale, a, length, this.dark)
          : '<circle r="100" fill="none" stroke="var(--divider-color)" stroke-width="7"/>'}</svg>`;
        button.append(make("b", "", score || "--"), make("span", "", this.weekday(day, "short")));
        button.addEventListener("click", () => this.choose(day));
        return button;
      }));
      if (focused) { const el = box.querySelector(`[data-day="${focused}"]`); if (el) el.focus({ preventScroll: true }); }
    }
    for (const el of box.children) el.setAttribute("aria-pressed", String(el.dataset.day === chosen));
    this.showChosen();
  }

  /* Scrolls the row, not the page, to the chosen day. */
  showChosen() {
    const box = this.$("week"), on = box.querySelector("[aria-pressed=true]");
    if (on && this.shown !== on.dataset.day + box.clientWidth + box.dataset.key) {
      this.shown = on.dataset.day + box.clientWidth + box.dataset.key;
      box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
    }
  }

  choose(day) {
    this.stop();
    this.sel = day === [...this.nights.keys()].sort().pop() ? null : day;
    if (this.draft) { this.rec = this.onClock(this.night); this.setFace(); }
    this.render();
  }

  frame() {
    const night = this.night, playing = this.raf !== 0, rec = this.rec, [start, length] = this.slice(), end = start + length;
    const big = this.$("big"), width = big.getBoundingClientRect().width || 400;
    const held = this.grab && minToHm(this.grab === "a" ? start : end);
    big.innerHTML = printClock({
      rec, night_of: night ? night.night_of : "2026-01-01", score: night ? night.score : 100, scale: this.scale, start, length, face: this.face,
      dark: this.dark, p: this.p, balls: rec && this.balls && this.balls.key === night.night_of + this.face ? this.balls.list : null,
      center: held || (night ? String(Math.round(night.score)) : "--"), fontSize: Math.min(26, Math.max(14, 13 * PRINT.box[2] / width))
    });
    const moves = night && night.events ? `, ${night.movements} ${this.count("p_movements", night.movements)}` : "";
    big.setAttribute("aria-label", night ? this.t("p_image", { s: Math.round(night.score) }) + moves : this.t("no_data"));
    for (const [which, m] of [["a", start], ["b", end]]) {
      const el = this.$("knob-" + which), [x, y] = clockXY(m, PRINT.hand, this.face);
      el.hidden = !this.cursors;
      el.style.left = (x - PRINT.box[0]) / PRINT.box[2] * 100 + "%";
      el.style.top = (y - PRINT.box[1]) / PRINT.box[3] * 100 + "%";
      el.setAttribute("aria-valuenow", mod(m, 1440));
      el.setAttribute("aria-valuetext", minToHm(m));
    }
    this.$("sub").setAttribute("aria-live", playing || held ? "off" : "polite");
    this.text("sub", held ? `${this.t(this.grab === "a" ? "start" : "end")} ${held}, ${this.minutes(length)} ${this.t("p_a_night")}`
      : playing ? this.t("p_time", { t: minToHm(this.local(Date.parse(night.start) + this.p * (rec.b - rec.a) * 60000).minute) })
      : night ? `${night.night_of === this.today ? this.t("p_tonight") : this.t("p_night", { d: this.weekday(night.night_of, "long") })}, ${this.card._label(night.score).toLowerCase()}`
      : this.t("no_data"));
    const play = this.$("play"), label = this.t(playing ? "p_stop" : "p_play");
    if (play.getAttribute("aria-label") !== label) {
      play.setAttribute("aria-label", label);
      play.firstElementChild.setAttribute("icon", playing ? "mdi:stop" : "mdi:play");
    }
  }

  /* ---- "Relive the night" ---- */

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.p = 1; }

  /* Stops the replay and shows the whole slice. */
  settle() { if (this.raf) { this.stop(); this.frame(); } }

  toggle() {
    if (this.raf) { this.settle(); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = null;
    const tick = (now) => {
      if (first === null) first = now;
      this.p = Math.min(1, (now - first) / PRINT.replayMs);
      this.raf = this.p < 1 ? requestAnimationFrame(tick) : 0;
      this.frame();
    };
    this.raf = requestAnimationFrame(tick);
  }

  /* ---- monitoring hours ---- */

  /* Moves a cursor by some minutes, as far as the limits allow. Edits the draft: nothing is written
     until Save. Returns the minutes actually moved. */
  shift(which, minutes) {
    if (this.saving) return 0;
    const [start, length] = this.slice(), sign = which === "a" ? -1 : 1;
    const low = Math.min(KNOB.min, length), high = Math.max(this.face === 720 ? KNOB.max : KNOB.max24, length);
    const delta = sign * (Math.min(high, Math.max(low, length + sign * minutes)) - length);
    const next = delta && moveCursor(mod(start, 1440), mod(start + length, 1440), which, delta, this.face);
    if (!next) return 0;
    const opened = !this.draft;
    this.draft = next.map(minToHm);
    if (opened) this.panel(); else this.syncPanel();
    this.frame();
    return delta;
  }

  cursor(which) {
    const el = this.$("knob-" + which);
    const place = (ev) => { const m = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(this.$("big").getScreenCTM().inverse()); return clockMinutes(m.x, m.y, this.face); };
    let drag = null; /* pointer, last: position on the face, turned: minutes since the start, moved: minutes applied */
    const drop = (ev) => {
      if (!drag || (ev && ev.pointerId !== drag.id)) return;
      drag = null;
      this.grab = this.release = null;
      el.classList.remove("on");
      this.frame();
    };
    el.addEventListener("pointerdown", (ev) => {
      if (ev.button || this.grab || this.saving) return;
      this.stop();
      el.setPointerCapture(ev.pointerId);
      const [start, length] = this.slice();
      drag = { id: ev.pointerId, last: place(ev), from: which === "a" ? start : start + length, turned: 0, moved: 0 };
      this.grab = which;
      this.release = drop;
      el.classList.add("on");
      this.frame();
    });
    el.addEventListener("pointermove", (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      /* The way the finger went, not only where it is: past a limit the cursor waits for it to come back. */
      const at = place(ev), F = this.face;
      drag.turned += mod(at - drag.last + F / 2, F) - F / 2;
      drag.last = at;
      if (!drag.moved && Math.abs(drag.turned) < KNOB.step / 2) return;
      const target = Math.round((drag.from + drag.turned) / KNOB.step) * KNOB.step - drag.from;
      if (target !== drag.moved) drag.moved += this.shift(which, target - drag.moved);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(type, drop);
    el.addEventListener("keydown", (ev) => {
      const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 }[ev.key];
      if (!step) return;
      ev.preventDefault();
      this.settle();
      this.shift(which, step);
    });
  }

  closePanel() {
    if (this.release) this.release();
    this.draft = null;
    this.render();
    const row = this.$("win").querySelector(".pr-winrow");
    if (row) row.focus({ preventScroll: true });
  }

  /* The row with the hours; while editing, two fields for the exact minute with Save and Cancel. */
  panel(focus) {
    const box = this.$("win");
    if (!this.draft) {
      if (!this.win) { box.replaceChildren(); return; }
      const hours = this.win.join(" - "), length = `${this.minutes(windowLength(...this.win.map(hmToMin)))} ${this.t("p_a_night")}`;
      let row = box.querySelector(".pr-winrow");
      if (!row) {
        row = make("button", "pr-winrow");
        row.append(makeIcon("mdi:clock-outline"), make("span"), make("b"), makeIcon("mdi:pencil"));
        row.addEventListener("click", () => { this.settle(); this.draft = [...this.win]; this.panel(true); });
        box.replaceChildren(row);
      }
      row.children[1].replaceChildren(this.t("p_monitoring"), make("small", "", length));
      row.children[2].textContent = hours;
      row.setAttribute("aria-label", `${this.t("p_hours")}, ${hours}, ${length}`);
      return;
    }
    const form = make("form", "pr-edit"), fields = make("div", "pr-fields"), actions = make("div", "pr-act");
    form.noValidate = true;
    const inputs = ["start", "end"].map((name, i) => {
      const label = make("label", "", this.t(name)), input = make("input");
      input.type = "time";
      input.value = this.draft[i];
      input.addEventListener("input", () => this.typed());
      label.append(input);
      fields.append(label);
      return input;
    });
    const message = make("div", "pr-msg"), cancel = make("button", "pr-cancel", this.t("p_cancel")), save = make("button", "pr-save", this.t("p_save"));
    message.setAttribute("role", "status");
    save.type = "submit";
    cancel.addEventListener("click", () => this.closePanel());
    form.addEventListener("submit", (ev) => { ev.preventDefault(); this.save(); });
    actions.append(cancel, save);
    form.append(fields, message, actions);
    box.replaceChildren(form);
    this.form = { inputs, message, cancel, save };
    this.syncPanel();
    if (focus) inputs[0].focus({ preventScroll: true });
  }

  typed() {
    const [a, b] = this.form.inputs.map((input) => input.value.slice(0, 5));
    if (a && b && a !== b) {
      this.draft = [a, b];
      if (!this.grab) this.setFace();
      this.frame();
    }
    this.syncPanel(true);
  }

  /* keep: the fields were just typed in, do not write them. */
  syncPanel(keep) {
    const { inputs, message, cancel, save } = this.form;
    if (!keep) inputs.forEach((input, i) => { input.value = this.draft[i]; });
    if (!keep) this.failed = false;
    const [a, b] = inputs.map((input) => input.value.slice(0, 5)), full = a && b, valid = full && a !== b;
    for (const el of [...inputs, cancel]) el.disabled = this.saving;
    save.disabled = this.saving || !valid;
    const text = !full ? this.t("p_fill") : !valid ? this.t("p_same") : this.failed ? this.t("p_save_error")
      : `${this.minutes(windowLength(hmToMin(a), hmToMin(b)))} ${this.t("p_a_night")}. ${this.t(this.active ? "p_now" : "p_note")}`;
    if (message.textContent !== text) message.textContent = text;
    message.classList.toggle("err", !valid || this.failed);
  }

  /* The start first, then the end, only what changed. */
  async save() {
    if (this.saving || this.form.save.disabled) return;
    const [start, end] = this.draft, e = this.ents;
    if (this.release) this.release();
    this.saving = true;
    this.failed = false;
    this.syncPanel(true);
    try {
      for (const [i, value, entityId] of [[0, start, e.window_start_entity], [1, end, e.window_end_entity]]) {
        if (this.win && this.win[i] === value) continue;
        await this.hass.callService("time", "set_value", { time: value + ":00" }, { entity_id: entityId }, false);
      }
    } catch (err) {
      this.failed = true;
    }
    this.saving = false;
    if (this.card._print !== this) return;
    if (this.failed) this.syncPanel(true); else this.closePanel();
  }
}

/* --------------------------------------------------------------------- the card */

class BedSleepScoreCard extends HTMLElement {
  static getStubConfig(hass) {
    return { entity: findScoreEntity(hass) || "", history_days: 7 };
  }

  static async getConfigElement() {
    await ensureHaForm();
    return document.createElement(EDITOR_TAG);
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const entity = config.entity || "";
    this._config = Object.assign(
      { history_days: 7, show_window: true, show_history: true },
      layoutOf(config) === "classic" ? { show_breakdown: true } : null,
      config,
      { entity }
    );
    if (this._print) this._print.disconnect();
    this._print = null;
    this._lastHist = 0;
    this._histError = false;
    this._days = [];
    this._built = false;
    if (!this.shadowRoot || !this._hass) return;
    if (layoutOf(config) === "classic") this._render();
    else this.hass = this._hass;
  }

  connectedCallback() {
    if (this._print) this._print.connect();
  }

  disconnectedCallback() {
    if (this._print) this._print.disconnect();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (layoutOf(this._config) !== "classic") {
      if (!this._print) {
        this._print = new PrintView(this);
        if (this.isConnected) this._print.connect();
      }
      this._print.update(hass);
      return;
    }
    if (!this._built) this._render();
    this._update();
    this._fetchHistory();
  }

  getCardSize() {
    return layoutOf(this._config) === "classic" ? 6 : 13;
  }

  getGridOptions() {
    return { columns: 6, min_columns: 6, rows: "auto" };
  }

  /* Entities of the same device as the score sensor. */
  _ents() {
    const c = this._config;
    const found = c.entity ? discoverSiblings(this._hass, c.entity) : {};
    const out = {};
    for (const key of Object.values(SIBLINGS)) out[key] = found[key] || null;
    return out;
  }

  _t(key, vars) {
    return t(this._hass, key, vars);
  }

  _color(v) {
    if (v >= 80) return "var(--green-color, #4caf50)";
    if (v >= 60) return "var(--yellow-color, #fdd835)";
    if (v >= 40) return "var(--orange-color, #ff9800)";
    return "var(--red-color, #f44336)";
  }

  _label(v) {
    if (v >= 80) return this._t("excellent");
    if (v >= 60) return this._t("good");
    if (v >= 40) return this._t("fair");
    return this._t("poor");
  }

  _render() {
    const C = (2 * Math.PI * 54).toFixed(2);
    const ARC = (2 * Math.PI * 54 * 0.75).toFixed(2);
    this._built = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { padding: 12px 12px 14px; overflow: hidden; height: 100%; box-sizing: border-box; }
        .head { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; }
        .shape { width: 40px; height: 40px; min-width: 40px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--indigo-color, #3f51b5) 20%, transparent);
          color: var(--indigo-color, #3f51b5); }
        .shape ha-icon { --mdc-icon-size: 22px; }
        .title { font-size: 1rem; font-weight: 500; color: var(--primary-text-color); flex: 1;
          line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px;
          color: var(--secondary-text-color); transition: color .3s; }
        .pill .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--disabled-text-color);
          transition: background .3s; }
        .pill.on { color: var(--indigo-color, #3f51b5); }
        .pill.on .dot { background: var(--indigo-color, #3f51b5); }
        .ring-wrap { position: relative; width: 172px; margin: 4px auto -24px; cursor: pointer; }
        svg { width: 100%; height: auto; display: block; }
        .track, .prog { fill: none; stroke-width: 11; stroke-linecap: round;
          transform: rotate(135deg); transform-origin: 50% 50%; }
        .track { stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-dasharray: ${ARC} ${C}; }
        .prog { stroke-dasharray: 0 ${C}; transition: stroke-dasharray 1s cubic-bezier(.4,0,.2,1), stroke .6s; }
        .center { position: absolute; inset: 0; display: flex; flex-direction: column;
          align-items: center; justify-content: center; pointer-events: none; }
        .score { font-size: 2.2rem; font-weight: 500; line-height: 1; color: var(--primary-text-color); }
        .of { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
        .status { font-size: 13px; font-weight: 500; margin-top: 6px; transition: color .6s; }
        .chips { display: flex; gap: 8px; margin: 12px 0 4px; }
        .chip { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 4px 0; }
        .chip ha-icon { color: var(--indigo-color, #3f51b5); --mdc-icon-size: 20px; flex: 0 0 auto; }
        .chip .val { font-size: 1rem; font-weight: 500; color: var(--primary-text-color); line-height: 1.2; }
        .chip .lbl { font-size: 11px; color: var(--secondary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .chip.link { cursor: pointer; border-radius: 8px; padding: 4px 6px; margin: 0 -6px;
          transition: background .2s, transform .1s; }
        .chip.link:hover { background: color-mix(in srgb, var(--indigo-color, #3f51b5) 10%, transparent); }
        .chip.link:active { transform: scale(.98); }
        .detail { font-size: 11px; color: var(--secondary-text-color); line-height: 1.5; margin: 4px 0 0; }
        .detail .part { white-space: nowrap; }
        .wintime { margin-top: 12px; }
        .wt-head { font-size: 11px; letter-spacing: .5px; text-transform: uppercase;
          color: var(--secondary-text-color); margin-bottom: 8px; }
        .wt-row { display: flex; align-items: center; gap: 10px; }
        .wt-btn { box-sizing: border-box; flex: 1; display: flex; flex-direction: column;
          align-items: flex-start; gap: 4px; padding: 10px 14px; border-radius: 12px;
          border: none; background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
          color: var(--primary-text-color); font: inherit; text-align: left; cursor: pointer;
          transition: background .2s, transform .1s; }
        .wt-btn:hover { background: color-mix(in srgb, var(--indigo-color, #3f51b5) 16%, transparent); }
        .wt-btn:active { transform: scale(.98); }
        .wt-btn.ro { cursor: default; pointer-events: none; }
        .wt-lbl { display: inline-flex; align-items: center; gap: 6px; font-size: 11px;
          color: var(--secondary-text-color); }
        .wt-lbl ha-icon { --mdc-icon-size: 16px; color: var(--indigo-color, #3f51b5); }
        .wt-time { font-size: 1.45rem; font-weight: 600; line-height: 1.1; color: var(--primary-text-color);
          font-variant-numeric: tabular-nums; letter-spacing: .5px; }
        .wt-arrow { flex: 0 0 auto; color: var(--secondary-text-color); --mdc-icon-size: 22px; }
        .hist { margin-top: 14px; }
        .hist-title { display: flex; justify-content: space-between; font-size: 11px; letter-spacing: .5px;
          text-transform: uppercase; color: var(--secondary-text-color); margin-bottom: 6px; }
        .bars { display: flex; gap: 6px; align-items: stretch; height: 64px; }
        .col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }
        .bar-track { flex: 1; display: flex; align-items: flex-end; justify-content: center; }
        .bar { width: 100%; max-width: 40px; border-radius: 4px 4px 2px 2px; min-height: 4px;
          background: var(--divider-color); transition: height .6s cubic-bezier(.4,0,.2,1), background .4s; }
        .day { height: 16px; line-height: 16px; text-align: center; font-size: 10px;
          color: var(--secondary-text-color); }
        .empty { width: 100%; text-align: center; font-size: 12px; color: var(--secondary-text-color);
          padding: 16px 0; }
        .warn { padding: 8px 4px; font-size: 13px; color: var(--secondary-text-color); }
      </style>
      <ha-card>
        <div class="head">
          <div class="shape"><ha-icon icon="mdi:sleep"></ha-icon></div>
          <div class="title" id="title"></div>
          <div class="pill" id="win"><span class="dot"></span><span id="wintxt"></span></div>
        </div>
        <div class="warn" id="warn" style="display:none"></div>
        <div class="ring-wrap" id="ring">
          <svg viewBox="0 0 140 140" aria-hidden="true">
            <circle class="track" cx="70" cy="70" r="54"></circle>
            <circle class="prog" id="prog" cx="70" cy="70" r="54"></circle>
          </svg>
          <div class="center">
            <div class="score" id="score">--</div>
            <div class="of" id="of"></div>
            <div class="status" id="status"></div>
          </div>
        </div>
        <div class="chips" id="chips">
          <div class="chip" id="chip-cont" style="display:none">
            <ha-icon icon="mdi:timer-sand"></ha-icon>
            <div style="min-width:0"><div class="val" id="cont-val">--</div><div class="lbl" id="cont-lbl"></div></div>
          </div>
          <div class="chip" id="chip-mov" style="display:none">
            <ha-icon icon="mdi:bed-clock"></ha-icon>
            <div style="min-width:0"><div class="val" id="mov-val">--</div><div class="lbl" id="mov-lbl"></div></div>
          </div>
          <div class="chip" id="chip-clu" style="display:none">
            <ha-icon icon="mdi:run-fast"></ha-icon>
            <div style="min-width:0"><div class="val" id="clu-val">--</div><div class="lbl" id="clu-lbl"></div></div>
          </div>
        </div>
        <div class="detail" id="detail" hidden></div>
        <div class="wintime" id="wintime"></div>
        <div class="hist" id="hist">
          <div class="hist-title"><span id="hist-title"></span><span id="hist-avg"></span></div>
          <div class="bars" id="bars"></div>
        </div>
      </ha-card>`;

    const more = (entityId) => {
      if (!entityId) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId }, bubbles: true, composed: true
      }));
    };
    const moreHandler = (ev) => {
      const el = ev.target && ev.target.closest ? ev.target.closest("[data-more]") : null;
      if (el) more(el.getAttribute("data-more"));
    };
    const sr = this.shadowRoot;
    sr.getElementById("ring").addEventListener("click", () => more(this._config.entity));
    sr.getElementById("wintime").addEventListener("click", moreHandler);
    sr.getElementById("chips").addEventListener("click", moreHandler);
    this._renderBars();
  }

  _setText(id, txt) {
    const el = this.shadowRoot.getElementById(id);
    if (el && el.textContent !== txt) el.textContent = txt;
  }

  _linkChip(el, ent) {
    if (el.getAttribute("data-more") !== ent) el.setAttribute("data-more", ent);
    el.classList.add("link");
  }

  _chip(id, ent, format) {
    const el = this.shadowRoot.getElementById("chip-" + id);
    const st = ent && this._hass.states[ent];
    const num = st ? parseFloat(st.state) : NaN;
    if (!st || isNaN(num)) {
      el.style.display = "none";
      return;
    }
    el.style.display = "";
    this._linkChip(el, ent);
    this._setText(id + "-val", format(num));
  }

  _fmtMinutes(m) {
    m = Math.max(0, Math.round(m));
    return m >= 60 ? Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m" : m + " min";
  }

  _update() {
    if (!this._built || !this._hass) return;
    const h = this._hass, c = this._config, sr = this.shadowRoot;
    const ents = this._ents();

    this._setText("title", c.name || this._t("default_title"));
    this._setText("of", this._t("out_of"));
    this._setText("cont-lbl", this._t("longest"));
    this._setText("mov-lbl", this._t("movements"));
    this._setText("clu-lbl", this._t("clusters"));

    const warn = sr.getElementById("warn");
    if (!c.entity || !h.states[c.entity]) {
      warn.style.display = "";
      this._setText("warn", this._t("no_entity"));
    } else {
      warn.style.display = "none";
    }

    const st = h.states[c.entity];
    const raw = st ? parseFloat(st.state) : NaN;
    const has = !isNaN(raw);
    const v = has ? Math.max(0, Math.min(100, raw)) : 0;
    const col = this._color(v);
    const ARC = 2 * Math.PI * 54 * 0.75, C = 2 * Math.PI * 54;
    const prog = sr.getElementById("prog");
    prog.style.strokeDasharray = `${(ARC * v / 100).toFixed(2)} ${C.toFixed(2)}`;
    prog.style.stroke = col;
    this._setText("score", has ? String(Math.round(v)) : "--");
    const status = sr.getElementById("status");
    this._setText("status", has ? this._label(v) : this._t("no_data"));
    status.style.color = has ? col : "var(--secondary-text-color)";

    const pill = sr.getElementById("win");
    const ws = ents.window_entity && h.states[ents.window_entity];
    if (ws) {
      const on = ws.state === "on";
      pill.style.display = "";
      pill.classList.toggle("on", on);
      this._setText("wintxt", on ? this._t("window_active") : this._t("window_inactive"));
    } else {
      pill.style.display = "none";
    }

    this._chip("cont", ents.continuity_entity, (n) => this._fmtMinutes(n));
    this._chip("mov", ents.movements_entity, (n) => String(Math.round(n)));
    this._chip("clu", ents.clusters_entity, (n) => String(Math.round(n)));

    this._renderBreakdown(st);
    this._renderWindow(ents);

    const hist = sr.getElementById("hist");
    hist.style.display = c.show_history === false ? "none" : "";
    this._setText("hist-title", this._t("last_days", { n: this._historyDays() }));
    const avgSt = ents.average_entity && h.states[ents.average_entity];
    const avg = avgSt ? parseFloat(avgSt.state) : NaN;
    this._setText("hist-avg", isNaN(avg) ? "" : this._t("avg", { v: Math.round(avg) }));
  }

  _renderBreakdown(st) {
    const el = this.shadowRoot.getElementById("detail");
    const comps = st && st.attributes && st.attributes.components;
    if (this._config.show_breakdown === false || !comps || typeof comps !== "object") {
      el.hidden = true;
      return;
    }
    fillBreakdown(el, breakdownParts(this._hass, comps, st.attributes.max_points, st.attributes.neutral_signal));
  }

  _hhmm(v) {
    if (!v) return null;
    let m = String(v).match(/T(\d{2}:\d{2})/);
    if (m) return m[1];
    m = String(v).match(/^(\d{1,2}:\d{2})/);
    return m ? m[1].padStart(5, "0") : null;
  }

  _renderWindow(ents) {
    const el = this.shadowRoot.getElementById("wintime");
    const h = this._hass;
    const se = ents.window_start_entity, ee = ents.window_end_entity;
    const s = se && h.states[se] ? this._hhmm(h.states[se].state) : null;
    const e = ee && h.states[ee] ? this._hhmm(h.states[ee].state) : null;
    if (this._config.show_window === false || !s || !e) {
      el.style.display = "none";
      return;
    }
    el.style.display = "";
    const lang = langOf(h);
    if (el.getAttribute("data-built") !== lang) {
      el.innerHTML = `
        <div class="wt-head"></div>
        <div class="wt-row">
          <button class="wt-btn" id="wt-start" type="button">
            <span class="wt-lbl"><ha-icon icon="mdi:weather-night"></ha-icon><span id="wt-start-l"></span></span>
            <span class="wt-time" id="wt-start-t">--:--</span>
          </button>
          <ha-icon class="wt-arrow" icon="mdi:arrow-right"></ha-icon>
          <button class="wt-btn" id="wt-end" type="button">
            <span class="wt-lbl"><ha-icon icon="mdi:weather-sunny"></ha-icon><span id="wt-end-l"></span></span>
            <span class="wt-time" id="wt-end-t">--:--</span>
          </button>
        </div>`;
      el.querySelector(".wt-head").textContent = this._t("sleep_window");
      this.shadowRoot.getElementById("wt-start-l").textContent = this._t("start");
      this.shadowRoot.getElementById("wt-end-l").textContent = this._t("end");
      el.setAttribute("data-built", lang);
    }
    this.shadowRoot.getElementById("wt-start").setAttribute("data-more", se);
    this.shadowRoot.getElementById("wt-end").setAttribute("data-more", ee);
    this._setText("wt-start-t", s);
    this._setText("wt-end-t", e);
  }

  _historyDays() {
    return Math.max(3, Math.min(14, parseInt(this._config.history_days, 10) || 7));
  }

  async _fetchHistory() {
    const c = this._config;
    if (!c.entity || c.show_history === false || !this._hass || !this._hass.connection) return;
    const now = Date.now();
    const minGap = this._days && this._days.length ? 5 * 60 * 1000 : 20 * 1000;
    if (this._histBusy || now - (this._lastHist || 0) < minGap) return;
    this._histBusy = true;
    this._lastHist = now;

    const n = this._historyDays();
    const first = new Date();
    first.setHours(0, 0, 0, 0);
    first.setDate(first.getDate() - (n - 1));
    const { stats, raw, ok } = await fetchScores(this._hass, c.entity, n, (ms) => dayKey(new Date(ms)));
    const byDay = Object.assign(stats, raw);

    const firstKey = dayKey(first);
    this._days = Object.keys(byDay)
      .filter((k) => k >= firstKey)
      .sort()
      .map((k) => {
        const [y, m, d] = k.split("-").map(Number);
        return { date: new Date(y, m - 1, d, 12), value: byDay[k] };
      });
    this._histError = !ok;
    this._histBusy = false;
    this._renderBars();
  }

  _renderBars() {
    const el = this.shadowRoot && this.shadowRoot.getElementById("bars");
    if (!el) return;
    const days = this._days || [];
    el.innerHTML = "";
    if (!days.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = this._histError ? this._t("history_error") : this._t("no_history");
      el.appendChild(empty);
      return;
    }
    const TRACK = 48;
    const locale = (this._hass && ((this._hass.locale && this._hass.locale.language) || this._hass.language)) || "en";
    let wd;
    try {
      wd = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    } catch (e) {
      wd = new Intl.DateTimeFormat("en", { weekday: "narrow" });
    }
    for (const d of days) {
      const v = Math.max(0, Math.min(100, d.value));
      const col = document.createElement("div");
      col.className = "col";
      col.title = d.date.toLocaleDateString(locale, { day: "numeric", month: "numeric" }) + ": " + Math.round(d.value);
      const track = document.createElement("div");
      track.className = "bar-track";
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = Math.max(4, Math.round(v / 100 * TRACK)) + "px";
      bar.style.background = this._color(v);
      track.appendChild(bar);
      const lbl = document.createElement("div");
      lbl.className = "day";
      lbl.textContent = wd.format(d.date);
      col.appendChild(track);
      col.appendChild(lbl);
      el.appendChild(col);
    }
  }
}

function editorSchema(hass) {
  const ent = (domain) => ({ entity: { filter: [{ integration: INTEGRATION, domain }] } });
  return [
    { name: "entity", required: true, selector: ent("sensor") },
    { name: "name", selector: { text: {} } },
    {
      name: "layout",
      selector: { select: { mode: "dropdown", options: ["print", "classic"].map((value) => ({ value, label: t(hass, "e_layout_" + value) })) } }
    },
    { name: "history_days", selector: { number: { min: 3, max: 14, step: 1, mode: "slider" } } },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "show_breakdown", selector: { boolean: {} } },
        { name: "show_window", selector: { boolean: {} } },
        { name: "show_history", selector: { boolean: {} } }
      ]
    }
  ];
}

const EDITOR_KEYS = [
  "entity", "name", "layout", "history_days", "show_breakdown", "show_window", "show_history"];

class BedSleepScoreCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config);
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
  }

  async _update() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      await ensureHaForm();
      if (this._form) return;
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => (s.name ? t(this._hass, "e_" + s.name) : "");
      this._form.addEventListener("value-changed", (ev) => {
        const v = ev.detail.value || {};
        const config = Object.assign({}, this._config);
        for (const k of EDITOR_KEYS) {
          /* Only what was changed: a default written here would outlive a change of layout. */
          if (v[k] === this._form.data[k]) continue;
          if (v[k] === "" || v[k] === undefined || v[k] === null) delete config[k];
          else config[k] = v[k];
        }
        config.type = "custom:" + CARD_TAG;
        this._config = config;
        this._update();
        this.dispatchEvent(new CustomEvent("config-changed", {
          detail: { config: JSON.parse(JSON.stringify(config)) }, bubbles: true, composed: true
        }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = Object.assign(
      { layout: "print", history_days: 7, show_breakdown: layoutOf(this._config) === "classic", show_window: true, show_history: true },
      this._config
    );
    this._form.schema = editorSchema(this._hass);
  }
}

if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, BedSleepScoreCardEditor);
if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, BedSleepScoreCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD_TAG,
    name: t(null, "card_name"),
    description: t(null, "card_description"),
    preview: true,
    documentationURL: "https://github.com/artech-lab/ha-bed-sleep-score"
  });
  console.info(
    `%c BED-SLEEP-SCORE-CARD %c v${CARD_VERSION} `,
    "color:#fff;background:#3f51b5;font-weight:700;border-radius:3px 0 0 3px",
    "color:#3f51b5;background:#e8eaf6;font-weight:700;border-radius:0 3px 3px 0"
  );
}
