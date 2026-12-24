// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { VERSION } from "./core.js";
import { BudgetCard } from "./full-card.js";
import { BudgetMiniCard } from "./mini-card.js";
import { BudgetCardEditor, BudgetMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};
define("budget-card", BudgetCard);
define("budget-mini-card", BudgetMiniCard);
define("budget-card-editor", BudgetCardEditor);
define("budget-mini-card-editor", BudgetMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "budget-card",
    name: "Budget Card",
    description: "What is left to spend this month and per day, an envelope per category and the accounts, from Actual Budget, Firefly III or any sensor. The amounts are hidden until asked for.",
  },
  {
    type: "budget-mini-card",
    name: "Budget Mini Card",
    description: "What is left to spend this month on one line, with a detail button to the full card.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type))
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-budget-card" });
}

console.info(
  `%c BUDGET-CARD %c v${VERSION} `,
  "color: white; background: #2e7d46; font-weight: 700;",
  "color: #2e7d46; background: white; font-weight: 700;",
);
