// Every capture of screenshots/: the stills (stills.mjs) and the GIFs (animations.mjs), each with its dark twin. The
// screenshots test reads it to flag a file of screenshots/ that no script produces any more.
// A light shot and its dark twin, both in English.
const pair = (file, extra = {}) => [
  { file, theme: "light", ...extra },
  { file: `${file}-dark`, theme: "dark", ...extra },
];

export const FULL = 480;
export const MINI = 400;
const EYE = ['[data-action="eye"]'];
export const SHOTS = [
  // The full card, an envelope overspent, the amounts asked for.
  ...pair("card", { tag: "budget-card", config: {}, clicks: EYE }),
  // As it opens: the amounts hidden.
  ...pair("card-hidden", { tag: "budget-card", config: {} }),
  // Every envelope within its limit.
  ...pair("card-ok", { tag: "budget-card", config: { hide_amounts: false }, hass: { state: "ok" } }),
  // Without the illustration.
  ...pair("card-classic", { tag: "budget-card", config: { hide_amounts: false, illustration: false } }),
  // The mini card: the amounts shown, hidden, and unfolded by its detail button.
  ...pair("mini-card", { tag: "budget-mini-card", config: { hide_amounts: false }, width: MINI }),
  ...pair("mini-card-hidden", { tag: "budget-mini-card", config: {}, width: MINI }),
  ...pair("mini-card-zoom", { tag: "budget-mini-card", config: { hide_amounts: false }, clicks: ['[data-action="zoom"]'] }),
];

export const GIFS = [
  // Within the budget: a coin falls into the piggy bank.
  { name: "banner", tag: "budget-card", width: 480, banner: true, config: {}, hass: { state: "ok" } },
  // An envelope overspent: it is empty, and the piggy bank worries.
  { name: "banner-over", tag: "budget-card", width: 480, banner: true, config: {} },
];
