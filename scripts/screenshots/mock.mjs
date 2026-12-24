// Mock budgets for the screenshots and the tests: a fictional family's month, on a fixed clock (NOW), as Actual Budget
// or Firefly III give it, with its daily values from the statistics.
export const NOW = Date.parse("2026-06-23T18:30:00+02:00");
const DAY = 86400000;
const MONTH = Date.parse("2026-06-01T00:00:00+02:00");
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, "_");

// [name, limit, spent]
const ENVELOPES = [["Groceries", 620, 472], ["Car", 180, 84], ["Leisure", 150, 182], ["Home", 240, 219], ["School", 90, 30], ["Health", 60, 15]];
// [name, balance, off budget]
const ACCOUNTS = [["Joint account", 1846, false], ["Holiday savings", 2310, true]];
// The share of the month's spending already made at the end of each day.
const PACE = [0, 0.03, 0.07, 0.12, 0.2, 0.22, 0.25, 0.27, 0.36, 0.38, 0.41, 0.5, 0.53, 0.56, 0.65, 0.68, 0.71, 0.73, 0.8, 0.83, 0.87, 0.94, 1];

// `state`: "over" (an envelope overspent) or "ok". `source`: "actual" or "firefly" (what was spent alone).
export const mockHass = ({ dark = false, state = "over", source = "actual", calls = [] } = {}) => {
  const states = {};
  const entities = {};
  const devices = {};
  const rows = {};
  const add = (entity_id, value, attributes, entity) => {
    states[entity_id] = { entity_id, state: String(value), attributes, last_changed: new Date(NOW - 3600000).toISOString(), last_updated: new Date(NOW - 3600000).toISOString() };
    entities[entity_id] = { entity_id, labels: [], ...entity };
  };
  const money = { device_class: "monetary", state_class: "total" };
  const daily = (id, value) => {
    rows[id] = PACE.slice(0, -1).map((p, i) => ({ start: MONTH + i * DAY, state: value(p) }));
  };
  for (const [name, limit, amount] of ENVELOPES) {
    const spent = state === "ok" && name === "Leisure" ? 132 : amount;
    if (source === "actual") {
      const id = `sensor.budget_${slug(name)}`;
      add(id, limit - spent, { ...money, friendly_name: `budget_${name}`, unit_of_measurement: "€", current_month: "202606", current_budgeted: limit, current_spent: -spent }, { platform: "actualbudget" });
      daily(id, (p) => limit - spent * p);
    } else {
      const id = `sensor.${slug(name)}_budget`;
      devices[slug(name)] = { id: slug(name), name };
      add(id, -spent, { ...money, friendly_name: `${name} Budget`, unit_of_measurement: "EUR" }, { platform: "firefly_iii", device_id: slug(name), translation_key: "budget" });
      daily(id, (p) => -spent * p);
    }
  }
  for (const [name, value, off] of ACCOUNTS) {
    const id = `sensor.${slug(name)}`;
    if (source === "actual") add(id, value, { ...money, friendly_name: name, unit_of_measurement: "€", off_budget: off, closed: false }, { platform: "actualbudget" });
    else {
      devices[slug(name)] = { id: slug(name), name };
      add(id, value, { ...money, unit_of_measurement: "EUR" }, { platform: "firefly_iii", device_id: slug(name), translation_key: "account_balance" });
      add(`${id}_type`, "asset", {}, { platform: "firefly_iii", device_id: slug(name), translation_key: "account_type" });
      add(`${id}_role`, off ? "saving_asset" : "default_asset", {}, { platform: "firefly_iii", device_id: slug(name), translation_key: "account_role" });
    }
  }
  return {
    language: "en",
    locale: { language: "en", number_format: "language", time_format: "24" },
    themes: { darkMode: dark },
    user: { is_admin: true, name: "Admin" },
    config: { components: ["actualbudget"], time_zone: "Europe/Paris" },
    states,
    entities,
    devices,
    calls,
    callService: async (...args) => {
      calls.push(args);
    },
    callWS: async (msg) => {
      if (msg.type === "recorder/statistics_during_period") return Object.fromEntries(msg.statistic_ids.filter((id) => rows[id]).map((id) => [id, rows[id]]));
      throw { code: "unknown_command", message: `${msg.type} unknown` };
    },
  };
};
