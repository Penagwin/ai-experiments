export const state = {
  time: 0.44,           // fraction of day (0.44 ~ late morning, sun well up)
  dayLength: 180,       // seconds per full day cycle
  speed: 1,             // 0 paused via paused flag; 1, 2, 4
  paused: false,
  weather: 'clear',     // clear | overcast | rain | storm
  quality: 'high',
  showLabels: true,
  showPaths: false,
  selectedDistrict: null,
  cargoStats: { delivered: 0, shipped: 0, inTransit: 0, byType: {} },
  trainsActive: 0,
  shipsActive: 0,
  fps: 0,
  startedAt: performance.now(),
};
const listeners = new Map();
export const bus = {
  on(evt, fn) { if (!listeners.has(evt)) listeners.set(evt, []); listeners.get(evt).push(fn); return () => bus.off(evt, fn); },
  off(evt, fn) { const l = listeners.get(evt); if (l) listeners.set(evt, l.filter(f => f !== fn)); },
  emit(evt, payload) { const l = listeners.get(evt); if (l) for (const fn of [...l]) { try { fn(payload); } catch (e) { console.warn('[bus]', evt, e); } } },
};
export function formatClock(timeFrac) {
  const mins = Math.floor(((timeFrac % 1) + 1) % 1 * 24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}
export default state;
