// The waitlist. Success shows only when the save address answers 2xx with {"ok":true}. The save address answers the same for an email that is already on the list, and it decides about the trap field.
const form = document.querySelector('form'), email = form.elements.email, button = form.querySelector('button'), said = document.querySelector('#said');
const say = (text, bad = false) => { said.textContent = text; email.setAttribute('aria-invalid', bad); };
email.addEventListener('input', () => { if (email.getAttribute('aria-invalid') === 'true') say(''); });
let busy = false;
form.addEventListener('submit', async (e) => {
  e.preventDefault(); if (busy) return;
  const value = email.value.trim(); email.value = value;
  if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) { say('Please check your email address.', true); email.focus(); return; }
  busy = true; button.setAttribute('aria-disabled', 'true'); say('Sending...');
  try {
    if (!form.dataset.save) throw Error('no save address');
    const r = await fetch(form.dataset.save, { method: 'POST', body: new URLSearchParams({ email: value, website: form.elements.website.value }), credentials: 'omit', signal: AbortSignal.timeout(15000) });
    if (!r.ok || (await r.json()).ok !== true) throw Error(r.status);
    email.value = ''; say("You're on the list.");
  } catch { say("Not saved. Please try again."); }
  busy = false; button.removeAttribute('aria-disabled');
});
