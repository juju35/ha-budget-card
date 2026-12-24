// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

export const COMMON_STYLE = `
  :host([hide-title]) .titles .name, :host([hide-subtitle]) .titles > .stats { display: none; }
  :host { --cc-ok: var(--success-color, #43a047); --cc-warn: var(--warning-color, #ffa600); --cc-alert: var(--error-color, #db4437);
          --cc-info: var(--info-color, #1e88e5); --cc-sleep: #8e44ad; --cc-idle: var(--disabled-color, #9e9e9e);
          --cc-tile: var(--secondary-background-color, #f1f1f1); --cc-line: color-mix(in srgb, var(--divider-color, rgba(127,127,127,.2)) 80%, transparent);
          display: block; min-width: 0; }
  ha-card { overflow: hidden; position: relative; container-type: inline-size; }
  /* A size container has no width of its own content: in a parent sized by its content the card would fall to a
     few pixels. This empty grid gives it a natural width of 400 px without any minimum. */
  :host::before { content: ""; display: grid; grid-template-columns: minmax(0, 400px); height: 0; }
  .icon { width: 20px; height: 20px; fill: currentColor; flex: none; display: block; }
  ha-icon { --mdc-icon-size: 20px; flex: none; }
  button { all: unset; box-sizing: border-box; cursor: pointer; }
  button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
  /* --c is a state's colour, --ct the same made readable as a text. */
  .s-ok { --c: var(--cc-ok); } .s-warn { --c: var(--cc-warn); } .s-alert { --c: var(--cc-alert); } .s-info { --c: var(--cc-info); }
  .s-sleep { --c: var(--cc-sleep); } .s-na { --c: var(--cc-idle); }
  .s-ok, .s-warn, .s-alert, .s-info, .s-sleep, .s-na { --ct: color-mix(in srgb, var(--c) 55%, var(--primary-text-color, #212121)); }
  .ctx { color: var(--ct); }
  .warning { padding: 16px; --c: var(--cc-warn); color: color-mix(in srgb, var(--c) 40%, var(--primary-text-color, #212121)); }
`;

// The width of an element's whole text in its own font, in fractional pixels (scrollWidth is rounded).
export let textCtx;
export const textWidth = (el) => {
  const cs = getComputedStyle(el);
  textCtx ??= document.createElement("canvas").getContext?.("2d");
  if (!textCtx) return el.scrollWidth;
  textCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  return Math.max(el.scrollWidth, textCtx.measureText(el.textContent.trim()).width + pad);
};

// The status pill (a dot and its label), beside the title or under the subtitle (see _fitPill).
export const PILL_STYLE = `
  .bst { flex: none; display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500;
         line-height: 16px; white-space: nowrap; box-sizing: border-box; max-width: 100%; overflow: hidden;
         background: color-mix(in srgb, var(--c) 15%, transparent); color: color-mix(in srgb, var(--c) 40%, var(--primary-text-color, #212121)); }
  .banner .bst { background: rgba(255,255,255,.82); color: #10273b; }
  .banner.night .bst { background: rgba(8,18,38,.6); color: #ffffff; }
  .bst .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
  .bst .txt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  @container (max-width: 200px) { .bst { padding: 4px; } .bst .txt { display: none; } }
`;

// The illustrated header, the same on both cards: 90 px, the title on the wall at its left, the scene at its right down to
// a 10 px ground edge to edge. The scene is anchored to the right edge: a narrower card shows less of it.
export const BANNER_STYLE = `
  .banner { position: relative; height: 90px; overflow: hidden; --strip-h: 10px; --scene-w: 258px; --shift: 0px;
            --sky-text: #10273b; --sky-muted: #33495c; background: var(--wall); }
  .banner.night { --sky-text: #ffffff; --sky-muted: #d5dde6; }
  .banner .scene-box { position: absolute; right: 0; top: 0; height: 80px; width: var(--scene-w); overflow: hidden;
                       -webkit-mask-image: linear-gradient(90deg, transparent, #000 var(--fade, 0px)); mask-image: linear-gradient(90deg, transparent, #000 var(--fade, 0px)); }
  .banner .scene { position: absolute; right: calc(-1 * var(--shift)); top: 0; width: 520px; height: 80px; font-family: Roboto, Arial, sans-serif; }
  .strip { position: absolute; left: 0; right: 0; bottom: 0; height: var(--strip-h); background: var(--ground) right 0 top 0 / 20px 10px repeat-x; }
  .head { position: absolute; z-index: 1; left: 0; top: 0; bottom: var(--strip-h); box-sizing: border-box; right: calc(var(--scene-w) + 2px);
          display: flex; align-items: center; gap: 10px; padding: 6px 0 6px 12px; min-width: 0; color: var(--sky-text); }
  .badge { width: 40px; height: 40px; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--c); background: rgba(255,255,255,.8); }
  .night .badge { background: rgba(8,18,38,.6); }
  .badge .icon { width: 24px; height: 24px; }
  .titles { flex: 1 1 0; min-width: 0; overflow: hidden; display: flex; flex-direction: column; }
  /* The title row: the name, then the status pill right after it, when the whole name and the pill's whole label
     fit there (measured, see _fitPill); otherwise the pill takes a line of its own under the subtitle, which keeps
     one line, and when that does not fit above the strip (or on the narrowest cards) only its dot stays. */
  .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .trow > .name { flex: 0 1 auto; min-width: 2ch; }
${PILL_STYLE}  .titles.below .trow { display: contents; }
  .titles.below .bst { order: 2; align-self: flex-start; margin-top: 2px; }
  .titles.below .stats { order: 1; max-height: 16px; }
  .titles.dot-only .bst { padding: 4px; } .titles.dot-only .bst .txt { display: none; }
  .name { font-size: 16px; font-weight: 500; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* The statistics on two lines at most: a part that does not fit goes to a third line, clipped away; the "·" that
     starts a line sits in the negative margin, clipped too. */
  .stats { display: flex; flex-wrap: wrap; max-height: 32px; overflow: hidden; margin-left: -10px; font-size: 12px; line-height: 16px; color: var(--sky-muted); }
  .stats span { white-space: nowrap; }
  .stats span::before { content: "·"; display: inline-block; width: 10px; text-align: center; }
  /* The piggy bank stays in sight: the envelopes go first, then the receipt. */
  @container (max-width: 459px) { .banner { --scene-w: 196px; --fade: 14px; } }
  @container (max-width: 399px) { .banner { --scene-w: 150px; } }
  @container (max-width: 339px) { .banner { --scene-w: 98px; --shift: 50px; } }
  @container (max-width: 279px) { .banner .scene-box { display: none; } .banner { --scene-w: 0px; } .banner:has(> .t1) { --scene-w: 32px; } .banner:has(> .t2) { --scene-w: 64px; } }

  /* Two buttons stacked rather than a title of two letters. */
  @container (max-width: 209px) { .tools { flex-direction: column; } .banner:has(> .t2) { --scene-w: 32px; } }

  /* ── Animations (each one a divisor of 6 s) ── */
  .scene .light { animation: cc-light 3s ease-in-out infinite; }
  .scene .coin { animation: cc-coin 3s ease-in infinite; }
  @keyframes cc-light { 50% { fill-opacity: .7; } }
  @keyframes cc-coin { 0% { transform: translateY(-14px); opacity: 0; } 15% { opacity: 1; } 55% { transform: translateY(8px); opacity: 1; } 65%, 100% { transform: translateY(12px); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .scene * { animation: none !important; } }

  /* ── Classic header (illustration: false) ── */
  .header { display: flex; align-items: center; gap: 10px; padding: 12px 14px 0; }
  .header .stats { color: var(--secondary-text-color); }
  .header .badge { background: color-mix(in srgb, var(--c) 16%, transparent); }

  /* ── Round buttons, at the header's top right corner, frosted over the scene ── */
  .tools { position: absolute; z-index: 2; top: 6px; right: 6px; display: flex; gap: 6px; }
  .tool { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; color: #33506b; background: rgba(255,255,255,.6);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .tool:hover { background: rgba(255,255,255,.8); }
  .night .tool { color: #ffffff; background: rgba(8,18,38,.45); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .night .tool:hover { background: rgba(8,18,38,.65); }
  .tool .icon { width: 16px; height: 16px; }
  .header > .tools { position: static; align-self: flex-start; }
  .header .tool { color: var(--secondary-text-color); background: none; box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127,127,127,.3)); backdrop-filter: none; }
`;

// Rows, tiles, buttons, folding sections and popups.
export const BASE_STYLE = `
  .row { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .row > .icon, .row > ha-icon { color: var(--ct); }
  .nm { flex: 1 1 auto; min-width: 0; font-size: 14px; font-weight: 500; line-height: 18px; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; }
  .sm { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .big.ctx, .sm.ctx { color: var(--ct); }
  .right { flex: 0 1 auto; min-width: 0; text-align: right; font-variant-numeric: tabular-nums; }
  .bar { height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--primary-text-color, #212121) 16%, transparent); overflow: hidden; }
  .bar > b { display: block; height: 100%; border-radius: 3px; background: var(--c); transition: width .4s; }
  .bar.wait > b { width: 34%; animation: cc-wait 2s ease-in-out infinite alternate; }
  @keyframes cc-wait { to { transform: translateX(194%); } }
  @media (prefers-reduced-motion: reduce) { .bar.wait > b { width: 100%; opacity: .5; animation: none; } }
  .content { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
  .one { box-sizing: border-box; padding: 10px 12px; }
  .tile { display: flex; flex-direction: column; min-width: 0; width: 100%; box-sizing: border-box; padding: 12px; border-radius: 10px; background: var(--cc-tile); }
  button.tile:hover { background: color-mix(in srgb, var(--c) 10%, var(--cc-tile)); }
  /* What matters now is outlined. */
  .tile.hot { box-shadow: inset 0 0 0 1.5px var(--c); background: color-mix(in srgb, var(--c) 9%, var(--cc-tile)); }
  .ci { flex: none; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--ct); background: color-mix(in srgb, var(--c) 17%, transparent); }
  .col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }
  .col .nm { flex: none; overflow-wrap: anywhere; }
  .big { font-size: 22px; font-weight: 700; line-height: 26px; font-variant-numeric: tabular-nums; }
  .grow { flex: 1 1 auto; }
  .fold { border-top: 1px solid var(--cc-line); padding: 10px 4px 2px; }
  .foldhd { display: flex; align-items: center; gap: 8px; width: 100%; }
  .foldhd .nm { flex: 1 0 auto; } .foldhd .sm { min-width: 0; text-align: right; }
  .foldhd .icon { color: var(--secondary-text-color); transition: transform .2s ease; }
  .foldhd[aria-expanded="false"] .icon { transform: rotate(-90deg); }
  .note { font-size: 12px; line-height: 1.35; color: var(--ct); overflow-wrap: anywhere; }

  /* ── Buttons: no filled button (ha-* charter) ── */
  .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
  .btn { flex: none; display: inline-flex; align-items: center; gap: 6px; border-radius: 18px; padding: 7px 13px; font-size: 13px; font-weight: 500; line-height: 16px;
         max-width: 100%; background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); color: var(--primary-text-color); }
  .btn:hover { background: color-mix(in srgb, var(--c, var(--cc-info)) 8%, transparent); }
  .btn.primary { border-color: color-mix(in srgb, var(--c) 60%, transparent); color: var(--ct); }
  .btn .icon { width: 16px; height: 16px; }
  /* ── Popup, at the top of the card ── */
  .backdrop { position: absolute; inset: 0; background: rgba(0,0,0,.4); display: flex; align-items: flex-start; justify-content: center;
              padding-top: 10px; box-sizing: border-box; z-index: 9; border-radius: inherit; }
  .modal { background: var(--card-background-color, #fff); color: var(--primary-text-color); width: min(94%, 400px); max-height: calc(100% - 20px);
           overflow: auto; box-sizing: border-box; border-radius: 14px; padding: 14px; box-shadow: 0 8px 30px rgba(0,0,0,.35);
           display: flex; flex-direction: column; gap: 12px; }
  /* A folded mini card or a card with little to show would cut the popup: it grows while the popup is open. */
  ha-card.pop { min-height: 440px; }
  .mhead { display: flex; align-items: center; gap: 12px; }
  .mhead > div { flex: 1 1 auto; min-width: 0; }
  .mhead h3 { margin: 0; font-size: 16px; font-weight: 500; line-height: 1.3; overflow-wrap: anywhere; }
  .close { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; align-self: flex-start;
           color: var(--secondary-text-color); box-shadow: inset 0 0 0 1px var(--divider-color, rgba(127,127,127,.3)); }
  .close:hover { color: var(--primary-text-color); background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent); }
  .close .icon { width: 16px; height: 16px; }
`;

export const CARD_STYLE = `
  ha-card { --env: #f3e3c3; --env-in: #e2cb9d; --env-over: #f0bfb4; }
  ha-card:has(.night) { --env: #7a6847; --env-in: #5f5035; --env-over: #8d5247; }
  .sum { gap: 4px; padding: 14px 14px 10px; }
  .sumrow { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 2px 12px; }
  .xl { font-size: 38px; font-weight: 700; line-height: 42px; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .day { display: flex; flex-direction: column; text-align: right; } .day .nm { font-size: 16px; line-height: 20px; }
  .pace { position: relative; margin-top: 8px; }
  .pace svg { display: block; width: 100%; height: 80px; overflow: visible; }
  .pace .ax { fill: none; stroke: var(--cc-line); vector-effect: non-scaling-stroke; }
  .pace .steady { fill: none; stroke: var(--secondary-text-color); stroke-width: 1.5; stroke-dasharray: 4 5; vector-effect: non-scaling-stroke; }
  .pace polygon { fill: var(--c); opacity: .16; }
  .pace polyline { fill: none; stroke: var(--c); stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .now { position: absolute; width: 11px; height: 11px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 2px var(--cc-tile); }
  .axis { position: relative; display: flex; justify-content: space-between; margin-top: 4px; font-size: 11px; line-height: 14px; color: var(--secondary-text-color); }
  .axis .at { position: absolute; transform: translateX(-50%); white-space: nowrap; }
  .foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; }
  .sum > .bar { margin: 8px 0 2px; }
  .g3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .g3.inner { margin-top: 10px; }
  .g2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .env { gap: 5px; }
  .art { position: relative; display: block; margin-bottom: 2px; }
  .art svg:not(.icon) { display: block; width: 100%; max-width: 160px; margin: 0 auto; }
  .inside { fill: var(--env-in); } .front { fill: var(--env); } .hot .front { fill: var(--env-over); }
  .stamp { position: absolute; right: 9%; bottom: 7%; width: 23px; height: 23px; display: grid; place-items: center; background: #ffffff; border: 1px dashed #c9b48a; box-sizing: border-box; color: color-mix(in srgb, var(--c) 70%, #212121); }
  .stamp .icon { width: 16px; height: 16px; } .stamp ha-icon { --mdc-icon-size: 16px; }
  .envhd { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; } .envhd .nm { overflow-wrap: anywhere; } .envhd .sm { flex: none; }
  .env .big { white-space: nowrap; font-size: 20px; }
  .env .bar { display: block; }
  .acc { flex-direction: row; align-items: center; gap: 10px; padding: 10px; } .acc .nm { font-size: 16px; line-height: 20px; }
  .one { gap: 12px; } .one .nm { flex: 0 1 auto; white-space: nowrap; } .one .bar { flex: 1 1 40px; min-width: 24px; } .one .sm { flex: none; }
  @container (max-width: 419px) { .g3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @container (max-width: 319px) { .g2 { grid-template-columns: minmax(0, 1fr); } .xl { font-size: 30px; line-height: 34px; } .one { flex-wrap: wrap; gap: 4px 10px; } .one .bar { order: 3; flex-basis: 100%; } .one .nm { flex: 1 1 auto; } }
  @container (max-width: 249px) { .g3 { grid-template-columns: minmax(0, 1fr); } .art svg:not(.icon) { max-width: 120px; } .stamp { right: calc(50% - 50px); } }
`;
