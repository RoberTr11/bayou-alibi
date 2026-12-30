// Your private notes, the shared corkboard, and the secret ballot.
import { EV } from '/shared/protocol.js';
import { el, sheet, toast, clearToasts } from './dom.js';
import { face } from '../art/faces.js';
import { playTaps } from '../audio/synth.js';

export function notebook(app) {
  let open = null; // 'notes' | 'board'
  let node = null;
  let picked = [];
  let voteNode = null;
  let compared = null; // { key, node }: kept between redraws, so a friend's click does not stop the playback
  const first = (id) => app.content.townies[id]?.name.split(' ')[0] ?? id;
  const listen = (c) => c.taps && el('button.small.play', { onclick: (e) => { e.stopPropagation(); playTaps(c.taps); pulse(e.target, c.taps); } }, 'Listen');

  // The rhythm is also shown, so nobody needs sound to solve it.
  function pulse(btn, taps) {
    btn.textContent = '';
    const dots = el('span.beats', {}, taps.map(() => el('i')));
    btn.append(dots);
    taps.forEach((ms, i) => setTimeout(() => dots.children[i]?.classList.add('on'), ms));
    setTimeout(() => { btn.textContent = 'Listen'; }, taps[taps.length - 1] + 900);
  }

  // Two rhythms, one time line. The page never says what the difference is.
  function compare(pair) {
    if (pair.length !== 2 || !pair.every((c) => c?.taps)) { compared = null; return null; }
    const key = pair.map((c) => c.id).join('+');
    if (compared?.key === key) return compared.node;
    const end = Math.max(...pair.flatMap((c) => c.taps));
    const rows = pair.map((c) => ({ c, dots: c.taps.map((ms) => { const i = el('i'); i.style.left = `${(ms / end) * 100}%`; return i; }) }));
    const play = el('button.small', { onclick: () => {
      play.disabled = true;
      for (const { c, dots } of rows) {
        playTaps(c.taps);
        dots.forEach((d, i) => { d.classList.remove('on'); setTimeout(() => d.classList.add('on'), c.taps[i]); });
      }
      setTimeout(() => { play.disabled = false; rows.forEach((r) => r.dots.forEach((d) => d.classList.remove('on'))); }, end + 900);
    } }, 'Play both');
    const node = el('.compare', {}, rows.map(({ c, dots }) => [el('b', {}, c.title),
      el('.track', { role: 'img', 'aria-label': `Taps at ${c.taps.map((ms) => (ms / 1000).toFixed(1)).join(', ')} seconds` }, el('span', {}, dots))]), play);
    compared = { key, node };
    return node;
  }

  function close() { node?.remove(); node = null; open = null; picked = []; }

  const tabs = () => el('.row', {}, ['notes', 'board'].map((t) => el('button', { class: open === t ? 'on' : '', 'aria-pressed': String(open === t), onclick: () => { open = t; draw(); } }, t === 'notes' ? 'My notes' : 'The board')));

  function notes(v) {
    const home = v.locationId === app.content.boardLocation;
    const list = v.notes.filter((n) => !n.pinned);
    return [
      el('p.dim', {}, list.length ? `Only ${list.some((n) => n.by !== v.you.townieId) ? 'you and whoever tags along know' : `${first(v.you.townieId)} knows`} these. Tell your friends, then get them on the board.` : 'Nothing private right now. Look at things. Different townies see different things.'),
      list.length > 0 && !home && el('p.dim', {}, 'The board is at the Drive-In. You can read a note over the CB from here, but channel 19 is not private.'),
      el('.cards.notes', {}, list.map((n) => el('.note', {}, el('b', {}, n.title), el('span', {}, n.text), n.by !== v.you.townieId && el('small', {}, `${first(n.by)} knows this`), listen(n),
        el('button.small.play', { onclick: () => app.send(EV.CLUE_PIN, { clueId: n.id, via: home ? 'hand' : 'cb' }) }, home ? 'Pin it to the board' : 'Read it over the CB')))),
    ];
  }

  function board(v) {
    const { pins, deductions, proposal, coldPid } = v.board;
    const title = (id) => [...pins, ...deductions].find((c) => c.id === id)?.title ?? id;
    const home = v.locationId === app.content.boardLocation;
    const toggle = (id) => { picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-2); draw(); };
    const card = (c, cls) => el('.note', { class: `${cls} ${picked.includes(c.id) ? 'on' : ''}`, role: 'button', tabIndex: 0, 'aria-pressed': String(picked.includes(c.id)), onclick: () => toggle(c.id), onkeydown: (e) => { if (e.key === 'Enter') toggle(c.id); } },
      el('b', {}, c.title), el('span', {}, c.text), c.by && el('small', {}, `Pinned by ${first(c.by)}${c.cb ? ', over the CB' : ''}`), listen(c));
    const cold = coldPid === v.you.pid;
    return [
      proposal && el('.read', {}, el('b', {}, `${first(proposal.by)} wants to tie `), `"${title(proposal.a)}" to "${title(proposal.b)}". `,
        proposal.pid === v.you.pid ? 'Somebody has to agree.' : el('.row', {}, el('button.main.small', { onclick: () => app.send(EV.BOARD_SECOND) }, 'Agree'), el('button.small', { onclick: () => app.send(EV.BOARD_DROP) }, 'No'))),
      el('p.dim', {}, pins.length < 2 ? 'Pin at least two notes, then pick two that belong together.' : 'Pick two notes that contradict, explain or prove each other.'),
      el('.cork', {}, el('.cards', {}, deductions.map((d) => card(d, 'deduced')), pins.map((p) => card(p, '')))),
      compare(picked.map((id) => pins.find((p) => p.id === id))),
      el('.row', {}, el('button.main', { disabled: picked.length !== 2 || cold || !home, onclick: async () => { const [a, b] = picked; picked = []; await app.send(EV.BOARD_LINK, { a, b }); draw(); } }, 'Tie them together'),
        !home && el('span.dim', {}, 'You have to be at the Drive-In to tie string.'), cold && el('span.dim', {}, 'You snapped the last string. Let somebody else tie one.')),
    ];
  }

  function draw() {
    if (!open) return;
    const v = app.view;
    const top = node?.firstChild.scrollTop ?? 0;
    const next = sheet(open === 'notes' ? 'Notebook' : 'The corkboard', close, tabs(), open === 'notes' ? notes(v) : board(v));
    if (node) node.replaceWith(next); else document.body.append(next);
    node = next;
    node.firstChild.scrollTop = top;
  }

  function drawVote(v) {
    voteNode?.remove();
    voteNode = null;
    if (!v.vote || v.film?.mine) return;
    close();
    const { vote } = v;
    const label = (id) => vote.options.find((o) => o.id === id).label;
    voteNode = sheet(vote.question, null, vote.result
      ? [el('.people', {}, Object.entries(vote.result.casts).map(([pid, o]) => { const p = v.players.find((x) => x.pid === pid); return el('.held', {}, face(p.townieId), el('br'), el('b', {}, p.name), ` wrote "${label(o)}"`); })),
        el('h3', {}, `${label(vote.result.winner)} it is.`), vote.result.tie && el('p', {}, 'It was a tie. Maisie breaks it, because it is her byline.'), el('button.main', { onclick: () => app.send(EV.VOTE_CLOSE) }, 'Print it')]
      : [el('p', {}, vote.note), vote.options.map((o) => el('button', { class: vote.mine === o.id ? 'on' : '', onclick: () => app.send(EV.VOTE_CAST, { option: o.id }) }, el('b', {}, o.label), el('br'), el('span.dim', {}, o.sub))),
        el('p.dim', {}, `${vote.castBy.length} of ${v.players.filter((p) => p.connected).length} papers folded.`)]);
    document.body.append(voteNode);
  }

  // Solving something is a moment, not a pop-up.
  function solved(n) {
    clearToasts();
    const v = app.view;
    const pin = (id) => { const c = [...v.board.pins, ...v.board.deductions].find((x) => x.id === id); return el('.note', {}, el('b', {}, c?.title ?? '')); };
    const shut = () => s.remove();
    const s = sheet('It holds.', shut, el('.cork', {}, el('.cards.pair', {}, n.links.map(pin)), el('.string', { 'aria-hidden': 'true' })), el('h3', {}, n.title), el('p', {}, n.text), el('button.main', { onclick: shut }, 'Go on'));
    s.style.zIndex = 26;
    document.body.append(s);
    s.querySelector('button.main').focus();
  }

  function finale(e) {
    const shut = () => s.remove();
    const over = app.view.act >= 3; // an Episode 2 save still has places to go
    const rest = over ? "You don't need the rest. But the corkboard's right there, if you'd like to stay up a while." : 'The rest are still out there: other eyes, other places, other pairs of notes. You can keep looking around.';
    const s = sheet(e.title, shut, el('p', {}, e.text), el('p', {}, el('b', {}, `You tied ${e.found} of ${e.total} strings. `), e.found < e.total ? rest : 'That is all of them. Maisie would like a word about a job.'), el('button.main', { onclick: shut }, over ? 'Stay a while' : 'Keep looking around'));
    document.body.append(s);
  }

  return {
    solved, finale,
    open(which) { clearToasts(); open = which; draw(); },
    close,
    sync(v, before) {
      draw();
      drawVote(v);
      const p = v.board.proposal;
      if (p && p.pid !== v.you.pid && open !== 'board' && !before?.board?.proposal) {
        toast(`${first(p.by)} wants to tie two notes`, 'Do you see it too?', { ms: 9000, action: el('button.small', { onclick: () => { open = 'board'; draw(); } }, 'Look at the board') });
      }
    },
  };
}
