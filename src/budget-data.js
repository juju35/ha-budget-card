// ---------------------------------------------------------------------------
// The envelopes and the accounts, whatever they come from, and the month
// ---------------------------------------------------------------------------
import { ICONS } from "./core.js";
import { num } from "./helpers.js";
import { statsOf } from "./store.js";

const DAY = 86400000;

// The month in Home Assistant's time zone: its first instant, its length, today, and the days left, today included.
export const monthOf = (now, timeZone) => {
  const parts = (ms) => {
    const p = {};
    const f = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23", ...(timeZone ? { timeZone } : {}) });
    for (const { type, value } of f.formatToParts(new Date(ms))) p[type] = Number(value);
    return p;
  };
  const p = parts(now);
  const length = new Date(Date.UTC(p.year, p.month, 0)).getUTCDate();
  // Midnight of the 1st as if in UTC, then moved by the zone's own offset at that time.
  const utc = Date.UTC(p.year, p.month - 1, 1);
  const q = parts(utc);
  const start = utc - (Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute, q.second) - utc);
  return { start, length, today: p.day, left: length - p.day + 1, key: `${p.year}${String(p.month).padStart(2, "0")}` };
};

// The picture of an envelope, from its name in the languages of the card: the first rule that knows a word of it.
const WORDS = [
  ["food", /restaurant|dining|eating|cantine|canteen|ristorant|essen gehen|takeaway|ресторан|εστιατ|étterem/],
  ["cart", /course|grocer|food|supermar|aliment|lebensmittel|einkauf|spesa|boodschap|mat\b|jedzenie|zakupy|продукт|хран|potravin|hrana|hrană|élelmiszer|pārtik|τρόφιμα/],
  ["bus", /transport|bus\b|metro|train|bahn|tåg|tog\b|транспорт|vlak/],
  ["car", /voiture|car\b|auto|fuel|essence|carburant|gas\b|benzin|coche|gasolina|carro|bil\b|samoch|машин|кола|autó|αυτοκίν/],
  ["energy", /électric|electric|energy|énergie|energie|strom|gaz\b|water|eau\b|utilit|luz\b|bollett|prąd|электр|ρεύμα/],
  ["phone", /phone|mobile|télépho|internet|handy|telefon|teléfono|интернет|телефон|τηλέφ/],
  ["home", /maison|home|house|rent|loyer|mortgage|logement|haus|miete|casa|huis|huur|hus\b|dom\b|дом|жиль|lakás|σπίτι/],
  ["health", /sant|health|doctor|pharma|médec|gesundheit|salud|salute|saúde|gezond|sundhed|hälsa|zdrow|здоров|egészség|υγεία/],
  ["school", /école|school|études|education|schule|bildung|escuela|scuola|skole|skola|szkoł|школ|iskola|σχολ/],
  ["child", /enfant|child|kids|bébé|baby|kinder|niños|bambin|børn|barn|dzieci|дет|gyerek|παιδ/],
  ["travel", /vacance|travel|holiday|voyage|urlaub|reise|vacacion|viaj|viagg|vakantie|ferie|semester|wakacj|podróż|путеше|отпуск|nyaral|ταξίδ/],
  ["clothes", /vêtement|cloth|kleidung|ropa|vestit|roupa|kleding|tøj|kläder|ubran|одежд|ruha|ρούχα/],
  ["insurance", /assurance|insurance|versicher|seguro|assicur|verzeker|forsik|försäk|ubezp|страхов|biztos|ασφάλ/],
  ["pet", /animal|animaux|pets?\b|haustier|mascota|huisdier|kæledyr|husdjur|zwierz|питом|állat|κατοικ/],
  ["sport", /sport|gym|fitness|спорт|γυμν/],
  ["tv", /abonnement|subscri|streaming|abo\b|suscrip|abbona|assinat|prenumer|подпис|előfiz|συνδρ/],
  ["repair", /travaux|repair|bricol|repara|garten|jardin|garden|remont|ремонт|felújít|επισκευ/],
  ["gift", /loisir|leisure|fun\b|cadeau|gift|freizeit|geschenk|ocio|regal|tempo libero|lazer|vrije tijd|fritid|gave|rozryw|prezent|развлеч|подар|szabadidő|ajándék|ψυχαγ|δώρ/],
  ["piggy", /épargne|saving|sparen|ahorro|risparm|poupan|opspar|spar\b|oszczęd|сбереж|megtakar|αποταμ/],
];
export const pictureOf = (name) => ICONS[WORDS.find(([, re]) => re.test(String(name).toLowerCase()))?.[0] ?? "badge"];

const listed = (list, ...names) => (Array.isArray(list) ? list : []).some((x) => names.some((n) => String(n).toLowerCase() === String(x).trim().toLowerCase()));
const pick = (map, ...names) => Object.entries(map || {}).find(([k]) => names.some((n) => String(n).toLowerCase() === k.trim().toLowerCase()))?.[1];

// A number set in the options, or the state of an entity named there.
const amountOf = (hass, v) => (typeof v === "string" && v.includes(".") && hass.states[v] ? num(hass.states[v].state) : num(v));

// What the integrations give. `spentAt(state)`: what a past state of the sensor says was spent.
const found = (hass) => {
  const envelopes = [];
  const accounts = [];
  for (const e of Object.values(hass.entities || {})) {
    const st = hass.states[e.entity_id];
    if (!st || (e.platform !== "actualbudget" && e.platform !== "firefly_iii")) continue;
    const a = st.attributes || {};
    const value = num(st.state);
    const unit = a.unit_of_measurement || "";
    if (e.platform === "actualbudget") {
      const name = String(a.friendly_name || e.entity_id);
      if ("current_spent" in a || "current_budgeted" in a) {
        // The state is what is left, what was carried over included; an expense is negative.
        const spent = Math.max(0, -(num(a.current_spent) ?? 0));
        const limit = value === null ? null : value + spent;
        envelopes.push({ id: e.entity_id, name: name.replace(/^.*?budget_/i, ""), spent, limit, unit, month: String(a.current_month || ""), spentAt: (s) => limit - s });
      } else if ("off_budget" in a && !a.closed && value !== null) accounts.push({ id: e.entity_id, name, value, unit, kind: a.off_budget ? "piggy" : "bank" });
      continue;
    }
    const name = hass.devices?.[e.device_id]?.name_by_user || hass.devices?.[e.device_id]?.name || a.friendly_name || e.entity_id;
    // What was spent alone: the limit comes from the `limits` option.
    if (e.translation_key === "budget") envelopes.push({ id: e.entity_id, name, spent: value === null ? null : Math.abs(value), limit: null, unit, spentAt: Math.abs });
    if (e.translation_key === "account_balance" && value !== null) {
      const sibling = (key) => Object.values(hass.entities).find((x) => x.device_id === e.device_id && x.translation_key === key);
      const type = hass.states[sibling("account_type")?.entity_id]?.state;
      const role = hass.states[sibling("account_role")?.entity_id]?.state;
      if (!type || type === "asset") accounts.push({ id: e.entity_id, name, value, unit, kind: role === "saving_asset" ? "piggy" : role === "cc_asset" ? "card" : role === "cash_wallet_asset" ? "cash" : "bank" });
    }
  }
  return { envelopes, accounts };
};

// The envelopes of the options: { name, spent (a sensor), limit (a number or an entity), icon }.
const written = (hass, list) =>
  (Array.isArray(list) ? list : [])
    .filter((x) => x?.spent)
    .map((x) => {
      const st = hass.states[x.spent];
      const value = num(st?.state);
      return { id: x.spent, name: x.name || st?.attributes?.friendly_name || x.spent, spent: value === null ? null : Math.abs(value), limit: amountOf(hass, x.limit), unit: st?.attributes?.unit_of_measurement || "", mdi: x.icon, spentAt: Math.abs };
    });

export const NEARLY = 0.85;

// The envelopes, the most spent first, and the accounts. An envelope without a limit only says what was spent.
export const budgetOf = (hass, config) => {
  const auto = found(hass);
  const own = written(hass, config.envelopes);
  const envelopes = (own.length ? own : auto.envelopes)
    .filter((e) => e.spent !== null && !listed(config.exclude, e.name, e.id))
    .map((e) => {
      const limit = amountOf(hass, pick(config.limits, e.name, e.id)) ?? e.limit;
      const icon = pick(config.icons, e.name, e.id) || e.mdi;
      const share = limit > 0 ? e.spent / limit : e.spent > 0 && limit !== null ? Number.POSITIVE_INFINITY : 0;
      const level = limit === null ? "info" : e.spent > limit ? "alert" : share >= NEARLY ? "warn" : "ok";
      return { ...e, limit, left: limit === null ? null : limit - e.spent, share, level, icon: icon ? { mdi: icon } : { path: pictureOf(e.name) } };
    })
    // Neither money nor spending this month: an old category.
    .filter((e) => e.limit || e.spent)
    .sort((a, b) => b.share - a.share || b.spent - a.spent || a.name.localeCompare(b.name));
  const accounts = auto.accounts.filter((a) => !listed(config.exclude, a.name, a.id)).sort((a, b) => b.value - a.value);
  return { envelopes, accounts, unit: envelopes[0]?.unit || accounts[0]?.unit || "" };
};

// The month's total over the envelopes that have a limit.
export const totalOf = (envelopes, month) => {
  const list = envelopes.filter((e) => e.limit !== null);
  if (!list.length) return null;
  const limit = list.reduce((s, e) => s + e.limit, 0);
  const spent = list.reduce((s, e) => s + e.spent, 0);
  const left = limit - spent;
  const share = limit > 0 ? spent / limit : 0;
  return { limit, spent, left, share, perDay: Math.max(0, left) / month.left, ahead: share - month.today / month.length };
};

// What was spent at the end of each day of the month ([day, amount]), today's last. An envelope without a value yet has
// spent nothing.
export const paceOf = (envelopes, month) => {
  const list = envelopes.filter((e) => e.limit !== null);
  const days = [];
  for (let d = 1; d < month.today; d++) days.push([d, 0, 0]);
  for (const e of list) {
    const rows = statsOf(e.id, month.start) || [];
    const byDay = new Map(rows.map((r) => [Math.floor(((typeof r.start === "number" ? r.start : Date.parse(r.start)) - month.start + DAY / 12) / DAY) + 1, num(r.state)]));
    let last = null;
    for (const p of days) {
      const v = byDay.get(p[0]);
      if (v !== null && v !== undefined) last = Math.max(0, e.spentAt(v));
      if (last !== null) {
        p[1] += last;
        p[2]++;
      }
    }
  }
  const known = days.filter((p) => p[2]).map(([d, v]) => [d, v]);
  return known.length ? [...known, [month.today, list.reduce((s, e) => s + e.spent, 0)]] : [];
};
