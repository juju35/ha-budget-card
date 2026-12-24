// ---------------------------------------------------------------------------
// What the cards of a page share: the month's daily values of the budget sensors
// ---------------------------------------------------------------------------

// Asked again after half an hour, or when the month changes.
export const STATS_TTL = 30 * 60000;

export const store = {
  cards: new Set(),
  rev: 0,
  // entity id → { at, from, rows, pending }
  data: new Map(),
};

// The state of each sensor at the end of each day since `from`, from the long-term statistics, in one request for those
// not known yet.
export const ensureStats = async (hass, ids, from, now) => {
  const missing = ids.filter((id) => {
    const d = store.data.get(id);
    return !d || (!d.pending && (d.from !== from || now - d.at >= STATS_TTL));
  });
  if (!missing.length) return;
  const keep = (id) => (store.data.get(id)?.from === from ? store.data.get(id).rows : null);
  for (const id of missing) store.data.set(id, { at: now, from, rows: keep(id), pending: true });
  let answer = null;
  try {
    answer = await hass.callWS({ type: "recorder/statistics_during_period", start_time: new Date(from).toISOString(), statistic_ids: missing, period: "day", types: ["state"] });
  } catch (_e) {
    // No recorder: the card goes on without the curve.
  }
  for (const id of missing) store.data.set(id, { at: now, from, rows: answer?.[id] ?? keep(id), pending: false });
  store.rev++;
  for (const card of store.cards) card._dataChanged();
};

export const statsOf = (id, from) => {
  const d = store.data.get(id);
  return d?.from === from ? d.rows : null;
};
