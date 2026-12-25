import { room } from './room.js';
const button = document.querySelector('.sound'), LEVEL = .6;
let on = false, chosen = false, ctx, out;
function set(next) {
  on = next; chosen = true; button.setAttribute('aria-checked', on); button.lastElementChild.textContent = on ? 'on' : 'off';
  if (on && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = room(ctx); out.gain.value = 0; out.connect(ctx.destination); }
  if (!ctx) return;
  play(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(on ? LEVEL : 0, ctx.currentTime, on ? .8 : .08);
  if (!on) setTimeout(() => on || ctx.suspend(), 500);
}
const play = () => { if (on && !document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {}); };
button.addEventListener('click', () => set(!on));
// Browsers allow sound only after a tap: the first one anywhere starts it. The button speaks for itself.
for (const type of ['click', 'touchend']) document.addEventListener(type, (e) => { if (button.contains(e.target)) return; if (chosen) play(); else set(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend(); else play(); });
addEventListener('pagehide', () => ctx?.suspend());
