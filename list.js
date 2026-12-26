// The waitlist. Success shows only when the save address answers 2xx with {"ok":true}. The save address answers the same for an email that is already on the list, and it decides about the trap field.
import { suggest } from './typo.js';
const form = document.querySelector('form'), email = form.elements.email, button = form.querySelector('button'), said = document.querySelector('#said');
// "Did you mean ...?": one tap takes it, one tap keeps what was typed. Without an answer nothing is sent.
const choice = (text, does) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-describedby', 'said'); b.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); }); b.addEventListener('click', does); return b; }; // a held Enter does not answer
const pick = document.createElement('div'); pick.className = 'pick'; pick.hidden = true; said.after(pick);
let meant = '', kept = '';
// After an answer the question keeps its space until the next typing, so a second tap never lands on the privacy link.
const hold = (on) => { said.style.minHeight = on ? `${said.getBoundingClientRect().height}px` : ''; form.classList.toggle('held', on); };
// Chrome gives a near miss to the closest link, so after an answer a tap on the privacy link counts only once the result has been on screen for a second. Keys (detail 0) always count.
let busy = false, settled = -Infinity;
document.querySelector('.privacy a').addEventListener('click', (e) => { if (e.detail && form.classList.contains('held') && (busy || performance.now() - settled < 1000)) e.preventDefault(); });
const answer = (address) => { hold(true); kept = email.value = address; button.focus(); form.requestSubmit(); };
pick.append(choice('Use this', () => answer(meant)), choice('Keep mine', () => answer(email.value.trim())));
const ask = (address) => { hold(false); meant = address; const name = document.createElement('span'); name.textContent = `${address}?`; say(''); said.append('Did you mean ', name); pick.hidden = false; pick.firstChild.focus(); };
const say = (text, bad = false) => { pick.hidden = true; said.textContent = text; email.setAttribute('aria-invalid', bad); };
email.addEventListener('input', () => { hold(false); if (email.getAttribute('aria-invalid') === 'true' || !pick.hidden) say(''); });
form.addEventListener('submit', async (e) => {
  e.preventDefault(); if (busy) return;
  const value = email.value.trim(); email.value = value;
  if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) { say('Please check your email address.', true); email.focus(); return; }
  const better = value === kept ? null : suggest(value); if (better) { ask(better); return; }
  busy = true; button.setAttribute('aria-disabled', 'true'); say('Sending...');
  try {
    if (!form.dataset.save) throw Error('no save address');
    const r = await fetch(form.dataset.save, { method: 'POST', body: new URLSearchParams({ email: value, website: form.elements.website.value }), credentials: 'omit', signal: AbortSignal.timeout(15000) });
    if (!r.ok || (await r.json()).ok !== true) throw Error(r.status);
    email.value = ''; say("You're on the list.");
  } catch { say("Not saved. Please try again."); }
  busy = false; settled = performance.now(); button.removeAttribute('aria-disabled');
});
