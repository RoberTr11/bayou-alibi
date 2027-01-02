// The animated manual. Uses the game's own data, painters and sounds, so it cannot drift from the game.
import { $, $$, use, paint, people, faceInto, whoRow, track, playOn } from './stage.js';
import { spoilers } from './spoilers.js';
import { town, building } from './town.js';
import { CARDS } from '../public/js/art/cards.js';

const D = window.MANUAL_DATA;
use(D);

// Cover
const cover = paint($('#cover'), (k, t) => CARDS.pier_runner(k, t % 9));
track($('#coverTrack'), D.game.taps.pier);
$('#hear').onclick = () => { cover.restart(); playOn($('#coverTrack'), D.game.taps.pier); };

// Reads
{
  const st = D.talks.sheriff.nodes.story.statements;
  let i = 1;
  let who = 'remy';
  const NOTHING = 'You notice nothing about this one. Somebody else does.';
  const draw = () => {
    faceInto($('#shFace'), 'sheriff_mouton', st[i].mood ?? 'calm');
    $('#shLine').textContent = st[i].text;
    const r = st[i].reads[who];
    $('#shRead').replaceChildren(Object.assign(document.createElement('b'), { textContent: r ? 'Only you notice: ' : '' }), r ? r.text : NOTHING);
  };
  const row = whoRow($('#whoRead'), (id) => { who = id; draw(); });
  row('remy');
  $('#shNext').onclick = () => { i = (i + 1) % st.length; draw(); };
}

// Corkboard
{
  const ids = ['dry_wallet', 'red_bead', 'open_wagon', 'josie_flyer', 'josie_echo', 'planks'];
  let picked = [];
  const cork = $('#cork');
  const note = (id) => {
    const b = document.createElement('button');
    b.className = 'note';
    b.setAttribute('aria-pressed', 'false');
    b.append(Object.assign(document.createElement('b'), { textContent: D.clues[id].title }), D.clues[id].text);
    b.onclick = () => {
      picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2);
      [...cork.querySelectorAll('.note:not(.new)')].forEach((n, k) => n.setAttribute('aria-pressed', String(picked.includes(ids[k]))));
      $('#tie').disabled = picked.length !== 2;
    };
    return b;
  };
  cork.append(...ids.map(note));
  const done = new Set();
  $('#tie').onclick = () => {
    const hit = Object.entries(D.deductions).find(([, d]) => picked.every((p) => (d.links ?? d.linksAny).includes(p)));
    if (!hit) { $('#tieSay').textContent = `The string snaps. ${D.game.defaults.string[picked[0].length % 4]}`; return; }
    const [id, d] = hit;
    if (!done.has(id)) {
      done.add(id);
      const n = document.createElement('div');
      n.className = 'note new';
      n.append(Object.assign(document.createElement('b'), { textContent: d.title }), d.text);
      cork.append(n);
    }
    $('#tieSay').textContent = done.size === 2 ? 'It holds. That is both of them.' : 'It holds. There is one more pair up there.';
  };
}

// Holding the phone
{
  let hold = false;
  let looked = false;
  const at = { trey: 210, remy: 170 };
  const want = { trey: 210, remy: 170 };
  paint($('#jail'), (k, t, ctx) => {
    for (const id of ['trey', 'remy']) at[id] += Math.sign(want[id] - at[id]) * Math.min(2.6, Math.abs(want[id] - at[id]));
    const busy = hold && Math.abs(at.trey - 92) < 4;
    people(ctx, t, [
      { id: 'sheriff_mouton', x: 384, y: 300, left: !busy },
      { id: 'gideon', x: 560, y: 312, left: true },
      { id: 'trey', x: at.trey, y: 318, left: want.trey < at.trey, walk: Math.abs(want.trey - at.trey) > 3 },
      { id: 'remy', x: at.remy, y: 330, left: want.remy < at.remy, walk: Math.abs(want.remy - at.remy) > 3 },
    ]);
    if (busy && Math.sin(t * 9) > 0) k.text('RING', 300, 206, 13, '#fff4d6', 'center');
  }, 'parish_jail');
  // Found by name, and by what they say, because the order of both lists changes.
  const uses = (id) => D.locations.parish_jail.hotspots.find((h) => h.id === id).use;
  const ring = uses('payphone').find((u) => u.say?.trey).say.trey;
  const peek = uses('evidence_tray').find((u) => u.say?.remy).say.remy;
  const caught = uses('evidence_tray').find((u) => u.who === 'sheriff_mouton').say;
  const say = (s) => { $('#hSay').textContent = s; };
  $('#hPhone').onclick = () => { hold = true; want.trey = 92; say(ring); };
  $('#hWalk').onclick = () => { hold = false; want.trey = 230; say('Trey hangs up and wanders off. The sheriff turns round again.'); };
  $('#hTray').onclick = () => {
    want.remy = 262;
    if (hold) { looked = true; say(`Remy: "${peek}" Only Remy knows this now. He had better tell somebody.`); } else say(`Sheriff Mouton: ${caught}${looked ? '' : ' Somebody has to keep him busy.'}`);
  };
}

// Two screens
{
  let me = 'delphine';
  const node = D.talks.green_ghost.nodes.hello;
  paint($('#grave'), (k, t, ctx) => people(ctx, t, [
    ...(me === 'delphine' ? [{ id: 'green_ghost', x: 372, y: 292 + Math.sin(t * 2.4) * 4, left: true, alpha: 0.85 }] : []),
    { id: 'delphine', x: 316, y: 306 }, { id: 'trey', x: 232, y: 318 },
  ]), 'cemetery', 90);
  const draw = () => {
    faceInto($('#gFace'), me === 'delphine' ? 'green_ghost' : 'delphine');
    $('#gLine').textContent = me === 'delphine' ? node.text : node.outside;
    $$('#gTabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === me)));
  };
  $$('#gTabs button').forEach((b) => { b.onclick = () => { me = b.dataset.g; draw(); }; });
  draw();
}

$('#reveal').onclick = () => {
  $('#gate').hidden = true;
  $('#secret').hidden = false;
  $('#after').hidden = false;
  spoilers(D);
};
$$('nav a').forEach((a) => a.addEventListener('click', () => { if (['#offers', '#josie', '#river'].includes(a.hash) && $('#after').hidden) { a.href = '#case'; setTimeout(() => { a.href = a.dataset.h; }, 0); } }));
$$('nav a').forEach((a) => { a.dataset.h = a.hash; });
{
  // Fades whichever end of the chapter bar has more behind it.
  const bar = $('nav div');
  const ends = () => {
    bar.classList.toggle('before', bar.scrollLeft > 2);
    bar.classList.toggle('after', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 2);
  };
  bar.addEventListener('scroll', ends, { passive: true });
  new ResizeObserver(ends).observe(bar);
  document.fonts.ready.then(ends);
  ends();
}
town();
building();
