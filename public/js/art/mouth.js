// Which mouth a talking face wears while its line types out. Pure, so it can be tested without a browser.
// A face with a "talk" entry in data/assets.json is a strip of 72x72 pictures, named in talk.frames.
const EVERY = 8; // letters between mouth changes, about a tenth of a second
const SHAPES = [[/[mbp]/, 'M'], [/[fv]/, 'F'], [/[ouw]/, 'O'], [/a/, 'A'], [/[eiy]/, 'E']];

const bare = (word) => word.replace(/\.$/, ''); // "says Maisie." ends a sentence, and B.J. ends in a dot of his own

/**
 * For each letter of a line, whether this person is saying it. Lines mix speech in quotes with plain telling,
 * and sometimes quote somebody else: "Check," says B.J. Tolliver. plain: this person's lines have no quotes.
 */
export function spoken(text, name, plain = false) {
  const said = new Array(text.length).fill(false);
  const quotes = [...text.matchAll(/"[^"]*"?/g)];
  if (quotes.length === 0) return said.fill(plain);
  let theirs = true;
  quotes.forEach((q, i) => {
    const end = q.index + q[0].length;
    const after = text.slice(end, quotes[i + 1]?.index ?? text.length);
    const by = after.match(/^\s*says ((?:an? |the )?[\w.]+)/)?.[1];
    if (by) theirs = bare(by) === bare(name.split(' ')[0]);
    if (theirs) said.fill(true, q.index, end);
  });
  return said;
}

/** The picture to show when `shown` letters are on the page, or null to leave it as it is. */
export function mouthAt(text, said, shown) {
  if (shown >= text.length) return 'rest';
  if (shown % EVERY !== 0) return null;
  if (!said[shown]) return (shown / EVERY) % 11 === 5 ? 'blink' : 'rest';
  const bit = text.slice(shown, shown + EVERY).toLowerCase();
  const hits = SHAPES.map(([re, shape]) => ({ shape, at: bit.search(re) })).filter((h) => h.at >= 0);
  return hits.sort((a, b) => a.at - b.at)[0]?.shape ?? 'rest';
}
