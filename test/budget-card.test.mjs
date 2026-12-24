import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { mockHass, NOW } from "../scripts/screenshots/mock.mjs";
import { load } from "./load.mjs";

const mc = load(["monthOf", "budgetOf", "totalOf", "paceOf", "pictureOf", "ensureStats", "store", "STRINGS", "ICONS", "sceneSvg", "sceneStyle", "nightColour", "HIDDEN", "BudgetCard", "BudgetMiniCard", "BudgetMiniCardEditor"]);
const TZ = "Europe/Paris";
const plain = (x) => JSON.parse(JSON.stringify(x));
beforeEach(() => mc.store.data.clear());

const card = (Cls, config = {}, hass = mockHass()) => {
  const el = new Cls();
  el._now = () => NOW;
  el._config = { type: "custom:x", ...config };
  el._hass = hass;
  el._update = () => {};
  return el;
};
const render = (el) => {
  el._collect();
  return el._render();
};
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const click = (el, action, arg = "") => el._click({ composedPath: () => [{ dataset: { action, arg } }], detail: 1 });
const shown = { hide_amounts: false };

test("the month in Home Assistant's time zone, today counted in the days left", () => {
  assert.deepEqual(plain(mc.monthOf(NOW, TZ)), { start: Date.parse("2026-06-01T00:00:00+02:00"), length: 30, today: 23, left: 8 });
  // Still the last evening of February in New York, a leap year.
  assert.deepEqual(plain(mc.monthOf(Date.parse("2028-03-01T02:00:00Z"), "America/New_York")), { start: Date.parse("2028-02-01T00:00:00-05:00"), length: 29, today: 29, left: 1 });
});

test("Actual Budget: what is left holds what was carried over; closed accounts and old categories are left out", () => {
  const hass = mockHass();
  const a = hass.states["sensor.budget_groceries"];
  hass.states["sensor.budget_groceries"] = { ...a, state: "198" };
  const add = (id, state, attributes) => {
    hass.states[id] = { state, attributes };
    hass.entities[id] = { entity_id: id, platform: "actualbudget" };
  };
  add("sensor.budget_old", "0", { friendly_name: "budget_Old", current_month: "202606", current_budgeted: null, current_spent: 0 });
  add("sensor.old_account", "0", { friendly_name: "Old account", off_budget: false, closed: true });
  const b = mc.budgetOf(hass, {});
  assert.deepEqual(plain(b.envelopes.map((e) => e.name)), ["Leisure", "Home", "Groceries", "Car", "School", "Health"]);
  assert.deepEqual(plain(b.accounts.map((x) => [x.name, x.kind])), [["Holiday savings", "piggy"], ["Joint account", "bank"]]);
  const g = b.envelopes.find((e) => e.name === "Groceries");
  assert.deepEqual([g.limit, g.spent, g.left], [670, 472, 198]);
  assert.deepEqual(plain(b.envelopes.map((e) => e.level)).slice(0, 3), ["alert", "warn", "ok"]);
});

test("Firefly III: what was spent, and the limits of the options", () => {
  const hass = mockHass({ source: "firefly" });
  const none = mc.budgetOf(hass, {});
  assert.ok(none.envelopes.every((e) => e.limit === null && e.level === "info"));
  assert.equal(mc.totalOf(none.envelopes, mc.monthOf(NOW, TZ)), null);
  hass.states["input_number.car"] = { state: "180", attributes: {} };
  const b = mc.budgetOf(hass, { limits: { leisure: 150, Car: "input_number.car" } });
  assert.deepEqual(plain(b.envelopes.slice(0, 2).map((e) => [e.name, e.left])), [["Leisure", -32], ["Car", 96]]);
  assert.deepEqual(plain(b.accounts.map((x) => x.kind)), ["piggy", "bank"]);
});

test("envelopes from any sensor", () => {
  const hass = { ...mockHass(), entities: {} };
  hass.states["sensor.fuel"] = { state: "40", attributes: { unit_of_measurement: "€", friendly_name: "Fuel" } };
  const b = mc.budgetOf(hass, { envelopes: [{ spent: "sensor.fuel", limit: 100, icon: "mdi:gas-station" }, { spent: "sensor.none", limit: 5 }] });
  assert.equal(b.envelopes.length, 1);
  assert.deepEqual([b.envelopes[0].name, b.envelopes[0].left, b.envelopes[0].icon.mdi], ["Fuel", 60, "mdi:gas-station"]);
});

test("the total, what is left a day, and the pace of the month", async () => {
  const month = mc.monthOf(NOW, TZ);
  for (const source of ["actual", "firefly"]) {
    const hass = mockHass({ source });
    const { envelopes } = mc.budgetOf(hass, { limits: { Groceries: 620, Car: 180, Leisure: 150, Home: 240, School: 90, Health: 60 } });
    const t = mc.totalOf(envelopes, month);
    assert.deepEqual([t.limit, t.spent, t.left, t.perDay], [1340, 1002, 338, 42.25]);
    assert.equal(mc.paceOf(envelopes, month).length, 0);
    await mc.ensureStats(hass, envelopes.map((e) => e.id), month.start, NOW);
    const points = mc.paceOf(envelopes, month);
    assert.equal(points.length, 23);
    assert.deepEqual([points[0][0], Math.round(points[0][1])], [1, 0]);
    assert.deepEqual([points[21][0], Math.round(points[21][1])], [22, 942]);
    assert.deepEqual(plain(points.at(-1)), [23, 1002]);
    mc.store.data.clear();
  }
});

test("the statistics are asked once for several cards, again for another month; no recorder is no error", async () => {
  const hass = mockHass();
  let asked = 0;
  const { callWS } = hass;
  hass.callWS = (m) => {
    asked++;
    return callWS(m);
  };
  const ids = ["sensor.budget_car"];
  await Promise.all([mc.ensureStats(hass, ids, 1, NOW), mc.ensureStats(hass, ids, 1, NOW)]);
  assert.equal(asked, 1);
  await mc.ensureStats(hass, ids, 2, NOW);
  assert.equal(asked, 2);
  hass.callWS = () => Promise.reject(new Error("unknown_command"));
  await mc.ensureStats(hass, ["sensor.budget_home"], 1, NOW);
  assert.match(text(render(card(mc.BudgetCard, shown, hass))), /€338/);
});

test("no amount shows until it is asked for, in the text or anywhere in the page", () => {
  const el = card(mc.BudgetCard);
  const hidden = render(el);
  assert.match(text(hidden), /Leisure overspent.*June.*8 days left.*•••• a day.*75% spent.*121%/);
  assert.doesNotMatch(hidden.replace(/<(style|svg)[^>]*>[\s\S]*?<\/\1>/g, ""), /€|338|1,?340|1,?002|1,?846/);
  assert.match(hidden, /Show the amounts/);
  click(el, "eye");
  assert.match(text(render(el)), /€338 €42 a day.*€1,002 spent of €1,340.*Leisure 121% −€32 over €150.*Home 91% €21 left of €240.*Holiday savings €2,310/);
  click(el, "eye");
  assert.doesNotMatch(text(render(el)), /€/);
  // Left and shown again: hidden again.
  click(el, "eye");
  el.disconnectedCallback();
  assert.doesNotMatch(text(render(el)), /€/);
});

test("the registry is looked through again only when it changes", () => {
  const el = card(mc.BudgetCard);
  const { entities } = el._hass;
  let read = 0;
  const watched = () => new Proxy(entities, { ownKeys: (t) => {
        read++;
        return Reflect.ownKeys(t);
      } });
  el._hass = { ...el._hass, entities: watched() };
  const first = el._signature();
  el._hass = { ...el._hass, states: { ...el._hass.states, "light.x": { state: "on" } } };
  assert.deepEqual(el._signature(), first);
  assert.equal(read, 1);
  const [id] = el._known.ids;
  el._hass = { ...el._hass, states: { ...el._hass.states, [id]: { state: "new" } } };
  assert.notDeepEqual(el._signature(), first);
  el._hass = { ...el._hass, entities: watched() };
  el._signature();
  assert.equal(read, 2);
});

test("amounts: the currency of the language, the cents as an option, an unknown unit after the number", () => {
  const el = card(mc.BudgetCard, { ...shown, decimals: true });
  assert.match(text(render(el)), /€42\.25 a day/);
  el._config = { type: "custom:x", ...shown, language: "de" };
  assert.match(text(render(el)).replace(/\u00a0/g, " "), /338 €/);
  assert.equal(el._money(5, "pts"), "5 pts");
  assert.equal(el._money(-0.2, "€").replace(/\u00a0/g, " "), "0 €");
});

test("the state: overspent, fast, on track", () => {
  assert.match(text(render(card(mc.BudgetCard, {}, mockHass({ state: "ok" })))), /On track/);
  const el = card(mc.BudgetCard, {}, mockHass({ state: "ok" }));
  el._now = () => NOW - 6 * 86400000;
  assert.match(text(render(el)), /Spending fast/);
  const two = mockHass();
  two.states["sensor.budget_home"].state = "-5";
  assert.match(text(render(card(mc.BudgetCard, {}, two))), /2 overspent/);
});

test("envelopes past the first ones are folded, those overspent never", () => {
  const el = card(mc.BudgetCard, { max: 1 });
  const out = render(el);
  assert.equal(out.match(/data-key="e-/g).length, 1);
  assert.match(text(out), /5 more envelopes/);
  click(el, "fold", "more");
  assert.equal(render(el).match(/data-key="e-/g).length, 6);
});

test("an envelope opens its entity", () => {
  const el = card(mc.BudgetCard);
  render(el);
  click(el, "more", "sensor.budget_car");
  assert.equal(el.events[0].type, "hass-more-info");
  assert.equal(el.events[0].detail.entityId, "sensor.budget_car");
});

test("the mini card", () => {
  assert.match(text(render(card(mc.BudgetMiniCard, shown))), /€338 left €42 a day/);
  assert.match(text(render(card(mc.BudgetMiniCard))), /•••• left 75% spent/);
  assert.match(text(render(card(mc.BudgetMiniCard, {}, { ...mockHass(), entities: {} }))), /No budget found/);
});

test("pictures from the name, in several languages", () => {
  const pic = { Courses: "cart", Lebensmittel: "cart", Restaurants: "food", Voiture: "car", Loyer: "home", Santé: "health", École: "school", Продукты: "cart", Vacances: "travel", Whatever: "badge" };
  // A short word is looked for whole: neither the « eau » of a « cadeau » nor the « auto » of « automne ».
  Object.assign(pic, { Cadeau: "gift", Bureau: "badge", Parents: "badge", Training: "sport", Automne: "badge", Climat: "badge", Eau: "energy", Train: "bus" });
  for (const [name, icon] of Object.entries(pic)) assert.equal(mc.pictureOf(name), mc.ICONS[icon], name);
});

test("names are escaped", () => {
  const hass = mockHass();
  hass.states["sensor.budget_car"].attributes.friendly_name = 'budget_<img src=x onerror="1">';
  hass.states["sensor.joint_account"].attributes.friendly_name = "<script>";
  assert.doesNotMatch(render(card(mc.BudgetCard, { ...shown, title: "<b>x" }, hass)), /<img|<script>|<b>x/);
});

test("the scene: two states by day and by night, no id, no text to translate", () => {
  const all = ["over", "ok"].flatMap((s) => [mc.sceneSvg(s, false), mc.sceneSvg(s, true)]);
  assert.equal(new Set(all).size, 4);
  for (const s of all) {
    assert.doesNotMatch(s, / id="|NaN|undefined/);
    assert.deepEqual([...s.matchAll(/<text[^>]*>([^<]+)/g)].map((m) => m[1]).filter((x) => !/^(\d+|!)$/.test(x)), []);
  }
});

test("the scene never gives an amount while the amounts are hidden", () => {
  const figures = (config) => {
    const c = card(mc.BudgetCard, config, mockHass());
    render(c);
    return c._sceneInfo();
  };
  assert.deepEqual([figures({}).amount, figures({}).number], ["•••", "•••"]);
  assert.match(figures({ hide_amounts: false }).amount, /\d/);
});

test("the images of the scene: well-formed, darker by night, with the gradients they use", () => {
  for (const s of ["over", "ok"])
    for (const night of [false, true]) {
      const images = [...mc.sceneStyle(s, night).matchAll(/url\("data:image\/svg\+xml,([^"]+)"\)/g)].map((m) => decodeURIComponent(m[1]));
      assert.equal(images.length, 3);
      for (const svg of images) {
        assert.doesNotMatch(svg, /undefined|NaN|\[object/);
        const ids = new Set([...svg.matchAll(/ id='(\w+)'/g)].map((m) => m[1]));
        for (const [, id] of svg.matchAll(/url\(#(\w+)\)/g)) assert.ok(ids.has(id), id);
        assert.equal((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length);
      }
    }
  assert.notEqual(mc.sceneStyle("over", false), mc.sceneStyle("over", true));
  assert.equal(mc.nightColour("#ffffff", true), "#363b4a");
});

test("every language has every text, with the same placeholders", () => {
  const en = mc.STRINGS.en;
  const base = (k) => k.replace(/_(zero|one|two|few|many|other)$/, "");
  const vars = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
  assert.equal(Object.keys(mc.STRINGS).length, 22);
  for (const [l, table] of Object.entries(mc.STRINGS)) {
    for (const k of Object.keys(en)) assert.ok(k in table, `${l}.${k}`);
    for (const [k, v] of Object.entries(table)) assert.equal(vars(v), vars(en[k] ?? en[`${base(k)}_other`]), `${l}.${k}`);
  }
});

test("the editor names every field", () => {
  const ed = new mc.BudgetMiniCardEditor();
  ed.appendChild = () => {};
  ed._hass = mockHass();
  ed._config = { type: "custom:budget-mini-card" };
  ed._render();
  const fields = ed._form.schema.flatMap((x) => x.schema ?? [x]);
  assert.ok(fields.some((s) => s.name === "zoom"));
  for (const s of fields) assert.notEqual(ed._form.computeLabel(s), s.name);
});
