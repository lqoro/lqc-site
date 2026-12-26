// Finds clear typos in the part after the @. It only offers an address: list.js asks first and never changes one by itself. Nothing leaves the page.
const HOME = { gmail: 'com', yahoo: 'com', hotmail: 'com', outlook: 'com', icloud: 'com', aol: 'com', live: 'com', msn: 'com', protonmail: 'com', comcast: 'net', verizon: 'net', sbcglobal: 'net', att: 'net' };
const ONLY_COM = ['gmail', 'icloud']; // these have one ending; yahoo.fr or hotmail.co.uk are real
const REAL = ['ymail', 'email', 'mail', 'gmx']; // real names that look like a typo of another
// Endings nobody can own, so an address with one never gets mail.
const ENDINGS = { com: 'con cmo ocm comm coom vom xom cpm clm cok c0m cim copm comn conm ccom comk coml como cmom'.split(' '), net: 'nte ent met nett nrt neet'.split(' '), org: 'ogr rog orgg ofg prg orq'.split(' '), edu: 'deu eud edi eduu'.split(' ') };
const FIX = Object.fromEntries(Object.entries(ENDINGS).flatMap(([right, wrong]) => wrong.map((w) => [w, right])));
const NEAR_COM = ['co', 'cm', 'om']; // real endings, but not of the big mail services

/** One letter too many, too few or wrong, or two letters swapped. */
function oneOff(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}
function provider(name) {
  if (Object.hasOwn(HOME, name) || REAL.includes(name)) return name;
  return Object.keys(HOME).find((p) => p.length > 4 && (p[0] === name[0] || (p[0] === name[1] && p[1] === name[0])) && oneOff(name, p)) ?? name;
}
/** The address that was probably meant, or null when nothing looks wrong. */
export function suggest(address) {
  const at = address.lastIndexOf('@'), typed = address.slice(at + 1), parts = typed.toLowerCase().split('.'), last = parts.pop(), ending = Object.hasOwn(FIX, last) ? FIX[last] : last;
  let domain = [...parts, ending];
  if (parts.length === 1 || (parts.length === 2 && parts[1] === 'co')) { // name.com or name.co.uk, not a part of a longer address
    const name = provider(parts[0]), home = Object.hasOwn(HOME, name) ? HOME[name] : null;
    domain = home && (ONLY_COM.includes(name) || (parts.length === 1 && NEAR_COM.includes(ending))) ? [name, home] : [name, ...parts.slice(1), ending];
  }
  const right = domain.join('.'); return right === typed.toLowerCase() ? null : address.slice(0, at + 1) + right;
}
