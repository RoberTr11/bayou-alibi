// Everything after the spoiler gate: the alibi, the offers, Josie, the river.
import { $, $$, paint, people, whoRow, track, playOn } from './stage.js';
import { lady } from '../public/js/art/scenesDark.js';

const NIGHT = [
  [0, 'Supper break. Ma serves gumbo in the galley. "Those stairs are too much for my hip," says Tolliver, and stays up on the top deck.'],
  [5, 'Lyle Pruitt starts to walk the top deck with a second cane. Below, everyone hears it. Tolliver goes over the river side on a rope and rows himself.'],
  [10, 'Wendell leaves a plate outside the door upstairs. Nobody answers. He can hear the cane.'],
  [15, 'The pier. One cane is tapping over the supper table. The other is tapping behind Percy.'],
  [20, 'It is over. On the boat Doc says, "That poor man. Listen to him."'],
  [40, 'Tolliver is back over the rail. Pruitt stops walking.'],
  [45, 'Everyone comes up. Tolliver is in his chair with wet cuffs. "The rain blew in." The gravy on the plate has gone cold.'],
];

export function spoilers(D) {
  // the clock
  const clock = $('#clock');
  const upd = () => {
    const m = +clock.value;
    const total = 8 * 60 + 45 + m;
    $('#clockT').textContent = `Sunday, ${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')} PM`;
    $('#clockSay').textContent = NIGHT.filter(([at]) => at <= m).pop()[1];
  };
  clock.oninput = upd;
  upd();
  paint($('#split'), (k, t, ctx) => {
    const m = +clock.value;
    k.fade(0, 0, 640, 360, '#0b1214', '#1d2a4a').box(0, 172, 640, 6, '#8a6c27');
    // top deck, seen from the side, with supper underneath
    k.box(60, 88, 520, 8, '#d8d2c4').box(60, 96, 520, 72, '#4a3020').box(70, 102, 500, 60, '#6e4a2e');
    k.glow(320, 110, 120, '#f2dfaa', 0.5).box(230, 134, 180, 5, '#c08e56').text('SUPPER, BELOW', 320, 158, 11, '#f2dfaa', 'center');
    for (const [x, c] of [[250, '#93b5d1'], [290, '#6b6a68'], [350, '#8f2f27'], [390, '#3f6b4f']]) k.oval(x, 118, 7, 8, '#e0b97e').box(x - 8, 125, 16, 10, c);
    k.text('THE TOP DECK', 74, 30, 12, '#f2dfaa');
    const away = m >= 5 && m < 40;
    const x = 320 + Math.sin(t * 0.5) * 170;
    if (away) people(ctx, t, [{ id: 'pruitt', x, y: 90, walk: true, left: Math.cos(t * 0.5) < 0 }]);
    else people(ctx, t, [{ id: 'tolliver', x: 150, y: 90 }]);
    if (away && Math.sin(t * 6) > 0.3) k.text('tap', x + 24, 76, 12, '#e0527a');
    // the water and the pier
    k.fade(0, 178, 640, 110, '#1d2a4a', '#14232a').planks(330, 296, 310, 64, '#4a3020', '#2a1c14', 6).box(330, 292, 310, 5, '#6e4a2e');
    lady(k, 6, 226, 0.36);
    k.text('THE PIER', 560, 200, 12, '#f2dfaa');
    const row = m < 5 ? 0 : m < 15 ? (m - 5) / 10 : m < 22 ? 1 : m < 40 ? 1 - (m - 22) / 18 : 0;
    if (away && (m < 15 || m >= 22)) k.poly('#6e4a2e', [110 + row * 210, 282], [170 + row * 210, 282], [160 + row * 210, 294], [120 + row * 210, 294]).box(134 + row * 210, 264, 12, 18, '#fff4d6').box(130 + row * 210, 261, 20, 3, '#fff4d6');
    if (m >= 8 && m < 20) { const run = m >= 15; people(ctx, t, [{ id: 'green_ghost', x: 470 + (run ? (m - 15) * 24 : 0), y: 340, walk: run }]); }
    if (m >= 15 && m < 20) { people(ctx, t, [{ id: 'tolliver', x: 380 + (m - 15) * 26, y: 344, walk: true }]); if (Math.sin(t * 11) > 0) k.text('tap', 384 + (m - 15) * 26, 246, 12, '#e0527a'); }
  });

  // rhythms
  const boat = [0, 240, 960, 1500, 1740, 2460, 3000, 3240, 3960, 4500, 4740, 5460];
  const rows = [['Tolliver, Tuesday', D.game.taps.limp], ['The pier, Sunday', D.game.taps.pier], ['The boat, Sunday', boat]];
  for (const [label, taps] of rows) {
    const r = document.createElement('div');
    r.className = 'rhythm';
    const b = Object.assign(document.createElement('button'), { textContent: label });
    const tr = Object.assign(document.createElement('div'), { className: 'track' });
    track(tr, taps, 6000);
    b.onclick = () => playOn(tr, taps);
    r.append(b, tr);
    $('#rhythms').append(r);
  }

  // offers
  const letters = D.scripts.headline.beats[1].cmds.find((c) => c.op === 'letter').text;
  const COST = { remy: 'the tarp comes off his mother\'s roof', maisie: 'the paper\'s back page goes blank', trey: 'there is a new lock on the bait shop', delphine: 'two women cross the street' };
  let who = 'remy';
  const pick = whoRow($('#whoOffer'), (id) => { who = id; $('#offer').textContent = letters[id]; $('#offerSay').textContent = 'What would you do? Your friends will not be told.'; });
  pick('remy');
  const SAY = {
    take: () => 'You get it, and people can see that you got it. One of your notes will not go on the board, and you are the only one who knows why. If you still have not said anything by Saturday, he reads your letter out loud at the trial.',
    refuse: () => `He is very nice about it. By Thursday ${COST[who]}.`,
    tell: () => 'You stand at the corkboard and say it. That is the hard part. Then it goes up as evidence, because four bribes in one night is a pattern, and your friends have a new and better reason to hate him.',
  };
  $$('[data-o]').forEach((b) => { b.onclick = () => { $('#offerSay').textContent = SAY[b.dataset.o](); }; });

  // Josie
  const L = [
    ['She was seventeen', 'Bored to the bone. "If I stay I\'ll turn into the furniture."', 'Delphine, an echo at row nine'],
    ['She was tired', 'Her mother was dead. Thirty-one hours a week in the Plant cafeteria, and a little brother to raise.', 'Remy, the old time cards'],
    ['It was the house', 'Her father drank and shouted. The whole street turned its radios up.', 'Trey, what people will finally say'],
    ['Somebody said no', 'She got into nursing school. She needed a signature. She asked her uncle. He told her to be grateful.', 'Maisie, the sheriff\'s own drawer'],
    ['Somebody said yes', 'A young palm-reader asked what she could do, listened to the answer, and paid her on Friday.', 'Zelda\'s route book'],
  ];
  const seen = new Set();
  L.forEach(([title, text, src], i) => {
    const b = document.createElement('button');
    b.className = 'note';
    b.append(Object.assign(document.createElement('b'), { textContent: title }), '?');
    b.onclick = () => {
      b.lastChild.textContent = `${text} (${src})`;
      seen.add(i);
      $('#josieSay').textContent = seen.size < 5 ? ['One reason.', 'Two. They are both true.', 'Three. Nobody is lying.', 'Four. He has had that form in his drawer for thirteen years.'][seen.size - 1]
        : 'Josie, on the phone from Tulsa: "Everybody always wants the one reason. It wasn\'t one. I was seventeen, and I was tired, and I asked you, and a truck was leaving."';
    };
    $('#layers').append(b);
  });

  river();
}

function river() {
  const Q = [
    ['Vermont was its own country. For how many years?', 14], ['How many years between St. Jude\'s Bend and Free Hope? 1841 and 1867.', 26], ['How many legs on a crawfish, claws not included?', 8],
    ['How many stripes on the flag?', 13], ['How many years has the sheriff been wrong about Josie?', 13], ['How many people at that supper table actually saw him?', 0],
  ];
  let i = 0;
  let paintLeft = 10;
  let sway = 0;
  let bump = 0;
  const ask = () => { $('#riddle').textContent = i < Q.length ? `Percy: "Fun fact! ${Q[i][0]}"` : `Freedmen's Bar. The steamer is up on the sand and going nowhere. Captain Fontaine looks at his tug for a while. "${paintLeft === 10 ? 'Huh. That is cleaner than I gave it to you.' : paintLeft > 7 ? 'I can live with that.' : 'That was a red boat.'}"`; $('#paint').textContent = `Paint: ${paintLeft} of 10`; $('#port').disabled = $('#star').disabled = i >= Q.length; };
  const go = (even) => {
    const right = Q[i][1] % 2 === 0;
    const ok = right === even;
    if (!ok) { paintLeft -= 2; bump = 1; }
    sway = even ? -1 : 1;
    const a = Q[i][1];
    i += 1;
    ask();
    if (i < Q.length) $('#riddle').textContent = `${ok ? `${a}. ${right ? 'Even, port.' : 'Odd, starboard.'}` : `${a}, which is ${right ? 'even' : 'odd'}. That was a stump.`} ${$('#riddle').textContent}`;
  };
  $('#port').onclick = () => go(true);
  $('#star').onclick = () => go(false);
  ask();
  let x = 320;
  paint($('#tug'), (k, t, ctx) => {
    k.fade(0, 0, 640, 120, '#14232a', '#2b4a45').trees(0, 640, 118, 40, '#1f3a3f', 6).fade(0, 112, 640, 188, '#1d2a4a', '#14232a');
    for (let n = 0; n < 46; n++) { const y = 116 + ((n * 37 + t * 60) % 184); k.box((n * 97) % 640, y, 12 + (y - 110) * 0.25, 1, n % 6 ? '#5a7fae' : '#e0527a'); }
    lady(k, 250 + Math.sin(t * 0.4) * 20, 82, 0.4);
    people(ctx, t, [{ id: 'green_ghost', x: 320 + Math.sin(t * 0.7) * 50, y: 188 + Math.sin(t * 3) * 2, walk: true, alpha: 0.8 }]);
    x += (320 + sway * 110 - x) * 0.06;
    sway *= 0.985;
    bump *= 0.86;
    const y = 262 + Math.sin(t * 2) * 3 + Math.sin(t * 50) * bump * 8;
    k.poly('#8f2f27', [x - 62, y], [x + 62, y], [x + 48, y + 30], [x - 48, y + 30]).box(x - 24, y - 34, 48, 34, '#d8d2c4').box(x - 18, y - 28, 36, 13, '#f2dfaa').box(x + 10, y - 56, 10, 22, '#14232a').box(x - 62, y - 3, 124, 4, paintLeft < 8 ? '#6b6a68' : '#c9a24b');
    for (let n = 0; n < 5; n++) k.glow(((n * 170 + t * 14) % 800) - 80, 130 + n * 22, 90, '#a39f96', 0.15);
  });
}
