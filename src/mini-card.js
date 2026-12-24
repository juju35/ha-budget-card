// ---------------------------------------------------------------------------
// The mini card: the header and what is left on one line; its detail button unfolds the full card
// ---------------------------------------------------------------------------
import { BudgetCard } from "./full-card.js";
import { esc } from "./helpers.js";

export class BudgetMiniCard extends BudgetCard {
  static get mini() {
    return true;
  }

  static getConfigElement() {
    return document.createElement("budget-mini-card-editor");
  }

  _miniLine() {
    const t = this._total;
    if (!t) return "";
    const level = t.left < 0 ? "alert" : t.ahead > 0.1 ? "warn" : "ok";
    const right = this._hidden() || t.left <= 0 ? this._t("spent_pct", { pct: this._pct(t.share) }) : this._t("per_day", { v: this._money(t.perDay) });
    return `<div class="row one s-${level}"><span class="nm">${esc(this._t(t.left < 0 ? "over_short" : "left_short", { v: this._money(Math.abs(t.left)) }))}</span>${this._bar(t.share)}<span class="sm">${esc(right)}</span></div>`;
  }
}
