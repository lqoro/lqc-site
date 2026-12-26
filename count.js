// Counts an opening of this page, as a total only: one of five source names, nothing else. No cookie, no ID, and the page never waits for it.
addEventListener('load', () => {
  const tag = new URLSearchParams(location.search).get('from')?.toLowerCase();
  const site = document.referrer ? new URL(document.referrer).hostname : '';
  const is = (...names) => names.some((n) => site === n || site.endsWith(`.${n}`));
  const source = tag ? (['tiktok', 'instagram', 'x', 'test'].includes(tag) ? tag : 'other') : !site ? 'direct' : is('tiktok.com') ? 'tiktok' : is('instagram.com') ? 'instagram' : is('x.com', 'twitter.com', 't.co') ? 'x' : 'other';
  // Not counted: test visits, copies of the page, obvious bots, reload and back.
  if (location.hostname !== 'lqc.lqoro.com' || source === 'test' || navigator.webdriver || /bot|crawl|spider|headless/i.test(navigator.userAgent) || performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return;
  fetch(document.querySelector('form').dataset.save, { method: 'POST', body: new URLSearchParams({ hit: source }), mode: 'no-cors', credentials: 'omit', keepalive: true }).catch(() => {});
});
