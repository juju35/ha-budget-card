// ---------------------------------------------------------------------------
// The header's scene: a kitchen on budget evening, a box of envelopes and a piggy bank under the lamp, a jar of
// savings, a receipt and a calculator
// ---------------------------------------------------------------------------
import { COIN, GRADIENTS, GROUND_TILE, OBJECTS, WALL_TILE } from "./scene-art.js";

// Drawn by day in a 520 × 90 box, whose right half holds the scene and whose 10 px ground is at its bottom. What never
// moves (scene-art.js) ships as images set in the style sheet: the wall and the ground repeat over any width, the
// objects are anchored to the right edge. What moves or tells the state is drawn over them in a light inline SVG, without
// ids: several cards share a page safely. Every animation lasts a divisor of 6 s, so that a 6 s recording loops.
export const SCENE_W = 520;

// A colour by night: the wall (`back`) and the skies go deep blue, the objects are only dimmed, their whites a bit more.
export const nightColour = (hex, back) => {
  const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const light = (rgb[0] + rgb[1] + rgb[2]) / 3;
  const sky = rgb[2] - rgb[0] > 22 && light > 172;
  const [keep, to, mix] = back || sky ? [0.3, [22, 36, 70], 0.42] : [light > 205 ? 0.62 : 0.7, [26, 36, 62], 0.13];
  return `#${rgb.map((v, i) => Math.round(v * keep * (1 - mix) + to[i] * mix).toString(16).padStart(2, "0")).join("")}`;
};
const tone = (svg, night, back = false) => (night ? svg.replace(/#[0-9a-f]{6}\b/gi, (hex) => nightColour(hex, back)) : svg);

// The text and line settings every drawing shares.
const PEN = 'stroke-linecap="round" stroke-linejoin="round" font-family="Roboto,Arial,sans-serif" font-weight="700" text-anchor="middle"';
const image = (width, height, body) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g ${PEN}>${body}</g></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[%#<>]/g, encodeURIComponent)}")`;
};
const tile = ({ width, back, front }, height, night) => `${image(width, height, tone(back, night, true) + tone(front, night))} right 0 top 0 / ${width}px ${height}px repeat-x`;

const sheets = new Map();
// The style rules of the images, set apart from the header: they are long and change only with the state and the night.
export const sceneStyle = (state, night) => {
  const key = `${state} ${night}`;
  if (!sheets.has(key)) {
    const objects = `<defs>${GRADIENTS}</defs>${OBJECTS.map((part) => part[state] ?? part).join("")}`;
    sheets.set(
      key,
      `  .banner { background: ${tile(WALL_TILE, 80, night)}; }
  .scene-art { background: ${image(SCENE_W, 80, tone(objects, night))} 0 0 / ${SCENE_W}px 80px no-repeat; }
  .strip { background: ${tile(GROUND_TILE, 10, night)}; }`,
    );
  }
  return sheets.get(key);
};

const line = (d, stroke, w, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${extra}/>`;
const label = (x, y, size, fill, text) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${text}</text>`;

// The calendar's month: the days gone are crossed out, today is circled.
const calendar = ({ month, today, days }) => {
  const at = (d) => [272 + 3.9 * (d % 7), 14 + 3.9 * Math.floor(d / 7)].map((v) => v.toFixed(1));
  const each = (from, to, f) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => f(...at(from + i), from + i)).join("");
  const crosses = each(1, today - 1, (x, y) => `M${(x - 1.2).toFixed(1)} ${(y - 2).toFixed(1)}l2.4 2.2`);
  const [x, y] = at(today);
  return `${label(283.5, 7.9, Math.min(5.2, 34 / Math.max(1, month.length)).toFixed(1), "#ffffff", month)}<g font-weight="500">${each(29, days, (dx, dy, d) => label(dx, dy, 2.6, "#5d6872", d))}</g>
    ${crosses ? line(crosses, "#d5705f", 0.4) : ""}<circle cx="${x}" cy="${(y - 0.9).toFixed(1)}" r="2" fill="none" stroke="#f59b00" stroke-width=".8"/>`;
};

// `state`: "over" (an envelope overspent) or "ok"; `amount` and `number`: what is left, on the receipt with its currency
// and on the calculator, dots while the amounts are hidden; `short`: less than nothing is left.
export const sceneSvg = (state, night, { month = "", today = 1, days = 31, amount = "", number = "", short = false } = {}) => {
  const over = state === "over";
  const fit = (text, size, width) => Math.min(size, width / (0.58 * Math.max(1, text.length))).toFixed(1);
  const total = short ? (night ? "#a01f16" : "#d23b2e") : night ? "#0f5c24" : "#2e8b45";
  const figures = `<g transform="translate(484 55) rotate(2)">${label(0, 15.4, fit(amount, 6.6, 18), total, amount)}</g><g transform="translate(507.5 63) rotate(4)" text-anchor="end">${label(5, -8.8, fit(number, 5, 11.5), "#23402a", number)}</g>`;
  const light = `<path class="light" d="M379 17L352 80H437L409 17Z" fill="#ffe6a0" opacity="${night ? 0.16 : 0.13}"/><ellipse cx="394" cy="17.2" rx="7" ry="1.8" fill="#fff3c4"/>`;
  const mark = `<circle cx="322" cy="31.5" r="5.4" fill="#e53935" stroke="#ffffff" stroke-width="1.2"/>${label(322, 34.7, 8.6, "#ffffff", "!")}`;
  const body = `${tone(calendar({ month, today, days }), night)}${figures}${light}${over ? mark : `<g class="coin">${COIN}</g>`}`;
  return `<svg class="scene" viewBox="0 0 ${SCENE_W} 80" aria-hidden="true" focusable="false"><g ${PEN}>${body}</g></svg>`;
};
