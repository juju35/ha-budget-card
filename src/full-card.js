// ---------------------------------------------------------------------------
// The full card
// ---------------------------------------------------------------------------
import { ICONS } from "./core.js";
import { IllustratedCard } from "./base-card.js";
import { budgetOf, monthOf, paceOf, totalOf } from "./budget-data.js";
import { esc, svgIcon } from "./helpers.js";
import { ensureStats, store } from "./store.js";

export const HIDDEN = "••••";
// The spending is said fast when it runs this much ahead of a steady pace.
export const FAST = 0.1;
export const SHOWN = 6;
const CURRENCIES = { "€": "EUR", $: "USD", "£": "GBP", "¥": "JPY", "zł": "PLN", Kč: "CZK", Ft: "HUF", lei: "RON", "₴": "UAH", "₽": "RUB", "₹": "INR" };

export class BudgetCard extends IllustratedCard {
  constructor() {
    super();
    // The amounts asked for with the eye, until the card leaves the page.
    this._shown = null;
    // The entities of the budget, looked for again only when the registry changes.
    this._known = null;
  }

  static getConfigElement() {
    return document.createElement("budget-card-editor");
  }

  getCardSize() {
    return this._isFolded() ? 3 : 6 + 3 * Math.ceil(Math.min(SHOWN, this._budget?.envelopes.length ?? 3) / 3);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shown = null;
  }

  _title() {
    return this._t("budget");
  }

  // What the render depends on: language, theme, the registries, the states of the budget's entities, the day.
  _signature() {
    const h = this._hass;
    const own = (Array.isArray(this._config.envelopes) ? this._config.envelopes : []).flatMap((e) => [e?.spent, e?.limit]);
    if (this._known?.entities !== h.entities) {
      const mine = Object.values(h.entities || {}).filter((e) => e.platform === "actualbudget" || e.platform === "firefly_iii");
      this._known = { entities: h.entities, ids: mine.map((e) => e.entity_id) };
    }
    const { ids } = this._known;
    return [h.language, h.locale, h.themes?.darkMode, h.devices, h.entities, store.rev, Math.floor(this._now() / 600000), ...[...ids, ...own, ...Object.values(this._config.limits || {})].map((id) => h.states?.[id])];
  }

  _collect() {
    this._month = monthOf(this._now(), this._hass.config?.time_zone);
    this._budget = budgetOf(this._hass, this._config);
    this._total = totalOf(this._budget.envelopes, this._month);
    this._over = this._budget.envelopes.filter((e) => e.level === "alert");
  }

  _loadData() {
    if (!this._budget || !this._onScreen() || this._isFolded() || this._config.show_pace === false) return;
    const ids = this._budget.envelopes.filter((e) => e.limit !== null).map((e) => e.id);
    if (ids.length) ensureStats(this._hass, ids, this._month.start, this._now());
  }

  _emptyText() {
    return this._budget.envelopes.length || this._budget.accounts.length ? null : this._t("no_budget");
  }

  _hidden() {
    return !(this._shown ?? this._config.hide_amounts === false);
  }

  // An amount in its currency, or dots while the amounts are hidden.
  _money(v, unit = this._budget.unit) {
    if (this._hidden()) return HIDDEN;
    const digits = this._config.decimals === true ? 2 : 0;
    const value = Math.abs(v) < 0.5 && !digits ? 0 : v;
    const currency = CURRENCIES[unit] || (/^[A-Z]{3}$/.test(unit) ? unit : null);
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits };
    if (currency) return this._num(value, { ...options, style: "currency", currency, currencyDisplay: "narrowSymbol" });
    return [this._num(value, options), unit].filter(Boolean).join(" ");
  }

  _level() {
    if (this._over.length) return "alert";
    if (!this._total) return "info";
    return this._total.ahead > FAST ? "warn" : "ok";
  }

  _pillText() {
    if (this._over.length === 1) return this._t("over_name", { name: this._over[0].name });
    if (this._over.length) return this._p("over", this._over.length);
    if (!this._total) return this._t("no_limit");
    return this._t(this._total.ahead > FAST ? "fast" : "on_track");
  }

  _statsText() {
    const name = this._date(this._now(), { month: "long" });
    return [name.charAt(0).toLocaleUpperCase(this._loc()) + name.slice(1), this._p("days_left", this._month.left)];
  }

  _scene() {
    return this._over.length ? "over" : "ok";
  }

  // The month of the calendar, and what is left on the receipt and the calculator, dots while the amounts are hidden.
  _sceneInfo() {
    const { today, length } = this._month;
    const month = this._date(this._now(), { month: "short" }).replace(/\./g, "").toLocaleUpperCase(this._loc());
    const left = this._total?.left;
    if (left === undefined) return { month, today, days: length };
    const hidden = this._hidden();
    return { month, today, days: length, amount: hidden ? "•••" : this._money(left), number: hidden ? "•••" : this._num(Math.round(left), { useGrouping: false }), short: left < 0 };
  }

  _headButtons() {
    const hidden = this._hidden();
    return this._tool("eye", hidden ? ICONS.eye : ICONS.eyeOff, this._t(hidden ? "show_them" : "hide_them"), ` aria-pressed="${!hidden}"`);
  }

  // What was spent day after day, beside a steady pace (dotted). It tells nothing of the amounts while they are hidden.
  _chart() {
    const t = this._total;
    const points = paceOf(this._budget.envelopes, this._month);
    if (this._config.show_pace === false || points.length < 2) return "";
    const { length, today } = this._month;
    const top = Math.max(t.limit, t.spent, 1);
    const x = (d) => (d / length) * 100;
    const y = (v) => 40 - (v / top) * 40;
    const line = `0,40 ${points.map(([d, v]) => `${x(d).toFixed(2)},${y(v).toFixed(2)}`).join(" ")}`;
    return `<div class="pace" role="img" aria-label="${esc(this._t("pace"))}">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="ax" d="M0 ${y(t.limit).toFixed(2)}H100M0 40H100"/><path class="steady" d="M0 40L100 ${y(t.limit).toFixed(2)}"/>
        <polygon points="${line} ${x(today).toFixed(2)},40"/><polyline points="${line}"/></svg>
      <i class="now" style="left:${x(today).toFixed(2)}%;top:${((y(t.spent) / 40) * 100).toFixed(1)}%"></i></div>
      <div class="axis"><span>1</span><span class="at" style="left:${Math.min(88, Math.max(12, x(today))).toFixed(2)}%">${esc(this._t("today"))}</span><span>${esc(this._num(length))}</span></div>`;
  }

  _summary() {
    const t = this._total;
    if (!t) return "";
    const level = t.left < 0 ? "alert" : t.ahead > FAST ? "warn" : "ok";
    const days = this._p("for_days", this._month.left);
    const chart = this._chart();
    return `<div class="tile sum s-${level}"><span class="sm">${esc(this._t(t.left < 0 ? "overspent_month" : "left_month"))}</span>
      <div class="sumrow"><span class="xl">${esc(this._money(Math.abs(t.left)))}</span>${
        t.left > 0 ? `<span class="day"><span class="nm">${esc(this._t("per_day", { v: this._money(t.perDay) }))}</span><span class="sm">${esc(days)}</span></span>` : ""
      }</div>
      ${chart || this._bar(t.share)}
      <div class="foot"><span class="sm">${esc(this._hidden() ? this._t("spent_pct", { pct: this._pct(t.share) }) : this._t("spent_of", { spent: this._money(t.spent), limit: this._money(t.limit) }))}</span>${chart ? `<span class="sm">${esc(this._t("dotted"))}</span>` : ""}</div></div>`;
  }

  _bar(share) {
    const pct = Math.min(100, Math.max(0, share * 100));
    return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><b style="width:${pct.toFixed(1)}%"></b></div>`;
  }

  // An envelope: the note in it goes down with what is left; empty and red once overspent.
  _envelope(e) {
    const over = e.level === "alert";
    const left = e.limit === null ? 0.5 : Math.max(0, 1 - e.share);
    const y = 46 - 42 * left;
    const note = over ? "" : `<rect x="22" y="${y.toFixed(1)}" width="96" height="${(66 - y).toFixed(1)}" rx="2" fill="#7fb98b"/><path d="M29 ${(y + 5).toFixed(1)}h82" stroke="#4f8f5e" stroke-width="2"/>`;
    const amount = e.limit === null ? e.spent : e.left;
    const text = e.limit === null ? this._t("spent") : this._t(over ? "over_of" : "left_of", { limit: this._money(e.limit, e.unit) });
    return `<button class="tile env s-${e.level}${over ? " hot" : ""}" data-key="e-${esc(e.id)}" data-action="more" data-arg="${esc(e.id)}">
      <span class="art"><svg viewBox="0 0 140 78" aria-hidden="true"><path class="inside" d="M8 20L70 2l62 18v50q0 6-6 6H14q-6 0-6-6z"/>${note}<path class="front" d="M8 22l62 32 62-32v48q0 6-6 6H14q-6 0-6-6z"/><path d="M10 74l46-26M130 74L84 48" stroke="#a17f45" stroke-width="1.2" opacity=".6"/></svg>
        <span class="stamp">${this._icon(e.icon)}</span></span>
      <span class="envhd"><span class="nm">${esc(e.name)}</span>${e.limit === null || !Number.isFinite(e.share) ? "" : `<span class="sm">${esc(this._pct(e.share))}</span>`}</span>
      <span class="big ctx">${esc(this._money(amount, e.unit))}</span>${e.limit === null ? "" : this._bar(e.share)}<span class="sm">${esc(text)}</span></button>`;
  }

  _envelopes() {
    const list = this._budget.envelopes;
    if (!list.length) return "";
    // The first ones, those overspent always among them; the others folded.
    const n = Math.max(this._config.max > 0 ? Math.round(this._config.max) : SHOWN, this._over.length);
    const more = list.slice(n);
    return `<div class="g3">${list.slice(0, n).map((e) => this._envelope(e)).join("")}</div>${
      more.length ? this._fold("more", this._p("others", more.length), "", `<div class="g3 inner">${more.map((e) => this._envelope(e)).join("")}</div>`) : ""
    }`;
  }

  _accounts() {
    const list = this._budget.accounts;
    if (this._config.show_accounts === false || !list.length) return "";
    return `<div class="g2">${list
      .map(
        (a) => `<button class="tile acc s-${a.value < 0 ? "alert" : a.kind === "piggy" ? "sleep" : "info"}" data-key="a-${esc(a.id)}" data-action="more" data-arg="${esc(a.id)}"><span class="ci">${svgIcon(ICONS[a.kind])}</span>
        <span class="col"><span class="sm">${esc(a.name)}</span><span class="nm">${esc(this._money(a.value, a.unit))}</span></span></button>`,
      )
      .join("")}</div>`;
  }

  _body() {
    return `${this._summary()}${this._envelopes()}${this._accounts()}`;
  }

  _action(name, arg) {
    if (name === "eye") {
      this._shown = this._hidden();
      this._redraw();
    } else if (name === "more") this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: arg }, bubbles: true, composed: true }));
  }
}
