// The map, the evening loop and "what happens when you tap".
import { $ } from './stage.js';

const P = [
  ['Dixie Drive-In', 16, 40, 1, 'Home. A busted screen, a snack bar, a CB radio stuck on channel 19, and the corkboard.'],
  ['Town Square', 46, 38, 1, 'The General, the oak with the sanded plaque, the bank window, the reviewing stand. Tolliver holds court here.'],
  ['Parish Jail', 46, 17, 1, 'Gideon, on the floor, because the bunk is a joke. The sheriff. A photograph he keeps looking at.'],
  ['Cemetery', 76, 36, 1, 'A cheerful green ghost, a locked crypt, and a plot outside the wall that says 1867.'],
  ['Old Landing', 58, 60, 1, 'The pier. Sarge lives under the trestle. The riverboat is two hundred yards off, and sound carries.'],
  ['Lucky Delta Lady', 82, 68, 0, 'Act 2. A card table, galley stairs, a top deck, and a winch with a counter on it. Then the heist.'],
  ['Magnolia Rest', 19, 15, 0, 'Act 2. Tad, a peeling mansion, and a diary in a cipher that takes two people to read.'],
  ['Plant Row', 15, 60, 0, 'Acts 2 and 3. Company houses, the clinic, the old time cards, a plate of cold gravy on a man\'s conscience.'],
  ['Carnival lot', 16, 86, 0, 'Acts 2 and 3. Zelda\'s trailer and the route book.'],
  ['Indian Village', 78, 12, 0, 'Act 2. A fiberglass chief out front. Out back, the family that fed Gideon supper.'],
  ['Free Hope', 36, 70, 0, 'Act 3. The church, the register, and tax notices on the doors.'],
  ['Botanica', 84, 90, 0, 'Acts 2 and 3. Mama Odalie sells to both sides, and owns a jeweller\'s loupe.'],
  ['Freedmen\'s Bar', 52, 88, 0, 'The finale. A sandbar on every chart from 1870 to 1950, and on none since.'],
];

export function town() {
  const map = $('#map');
  const show = (p, b) => {
    [...map.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#place').replaceChildren(Object.assign(document.createElement('b'), { textContent: `${p[0]}${p[3] ? ', playable now' : ''}. ` }), p[4]);
  };
  for (const p of P) {
    const b = Object.assign(document.createElement('button'), { textContent: p[0], className: p[3] ? '' : 'todo' });
    b.style.left = `${p[1]}%`;
    b.style.top = `${p[2]}%`;
    b.onclick = () => show(p, b);
    map.append(b);
  }
  show(P[0], map.firstChild);
}

export function building() {
  const LOOP = [['Pick a card', 'Read it yourself.'], ['go E1.4', 'A new Kilo task.'], ['Look at the diff', 'Only the files on the card.'], ['npm run check', 'Green, or stop.'], ['Play it', 'On your phone, or four tabs.'], ['git push', 'It is live.']];
  $('#loop').replaceChildren(...LOOP.map(([a, b]) => { const d = document.createElement('div'); d.className = 'card'; d.append(Object.assign(document.createElement('b'), { textContent: a }), document.createElement('br'), b); return d; }));
  const T = [
    '1. You tap the evidence tray. Your browser sends one small message: "act, evidence tray, use". It does not decide anything.',
    '2. The server walks Remy over. It sends his path and a start time once, and every screen animates the same walk by itself.',
    '3. He arrives. The server looks at the tray\'s rules, top to bottom. Is somebody holding the phone? Then the first one wins.',
    '4. The clue goes into Remy\'s notes. Nobody else\'s.',
    '5. Every player gets a fresh, complete picture of what they are allowed to know. Remy\'s has the wallet in it. Trey\'s does not.',
    '6. So if a phone locks, a tab dies or the server falls over, coming back is just asking for that picture again.',
  ];
  let i = 0;
  const draw = () => { $('#tapSay').textContent = T[i]; };
  $('#tapNext').onclick = () => { i = (i + 1) % T.length; draw(); };
  draw();
}
