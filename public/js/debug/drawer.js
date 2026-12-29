// public/js/debug/drawer.js: collapsible floating debug drawer for jump presets, mutators, and live inspector.
import { EV } from '/shared/protocol.js';
import { el } from '../ui/dom.js';
import { DEBUG_PRESETS } from './presets.js';

export function createDebugDrawer(app) {
  if (!new URLSearchParams(location.search).has('debug')) return { mount: () => {} };

  let isOpen = false;
  let activeTab = 'jump';

  const drawer = el('div.debug-drawer', {
    style: 'position: fixed; bottom: 10px; right: 10px; z-index: 9999; background: #1a1a1a; color: #eee; border: 1px solid #444; font-family: monospace; font-size: 12px; padding: 8px; border-radius: 4px; max-width: 320px; box-shadow: 0 4px 12px rgba(0,0,0,0.5);'
  });

  const toggleBtn = el('button', { onclick: () => { isOpen = !isOpen; render(); }, style: 'background: #333; color: #eee; border: none; cursor: pointer; padding: 2px 6px;' }, '[+]');
  const header = el('div', { style: 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; border-bottom: 1px solid #444; padding-bottom: 4px;' },
    el('b', {}, 'Debug Drawer'),
    toggleBtn
  );

  function renderJumpTree() {
    const box = el('div', {});
    const grouped = {};
    for (const p of DEBUG_PRESETS) {
      grouped[p.episode] ??= {};
      grouped[p.episode][p.act] ??= {};
      grouped[p.episode][p.act][p.chapter] ??= [];
      grouped[p.episode][p.act][p.chapter].push(p);
    }
    for (const [ep, acts] of Object.entries(grouped)) {
      box.append(el('div', {}, el('b', {}, `Episode ${ep}`)));
      for (const [actNum, chapters] of Object.entries(acts)) {
        for (const [chapName, presets] of Object.entries(chapters)) {
          box.append(el('div', { style: 'margin-left: 8px;' }, el('i', {}, `Act ${actNum} - ${chapName}`)));
          for (const preset of presets) {
            const btn = el('button', {
              style: 'display: block; margin: 2px 0 2px 16px; background: #2a2a2a; color: #fff; border: 1px solid #555; cursor: pointer; padding: 2px 6px; text-align: left;',
              onclick: () => app.send(EV.DEBUG_JUMP, preset.payload)
            }, preset.name);
            box.append(btn);
          }
        }
      }
    }
    return box;
  }

  function renderMutators() {
    const box = el('div', { style: 'display: flex; flex-direction: column; gap: 6px;' });

    const locSelect = el('select', { style: 'background: #222; color: #eee; border: 1px solid #555; padding: 2px;' },
      Object.keys(app.content?.locations || {}).map((id) => el('option', { value: id }, id))
    );
    const jumpBtn = el('button', {
      style: 'background: #333; color: #eee; border: 1px solid #555; cursor: pointer; padding: 2px;',
      onclick: () => app.send(EV.DEBUG_JUMP, { locationId: locSelect.value })
    }, 'Jump to Location');
    box.append(el('div', {}, el('span', {}, 'Location: '), locSelect, jumpBtn));

    const flagInput = el('input', { placeholder: 'flag_name', style: 'background: #222; color: #eee; border: 1px solid #555; width: 100px;' });
    const flagValInput = el('input', { value: 'true', style: 'background: #222; color: #eee; border: 1px solid #555; width: 50px;' });
    const flagBtn = el('button', {
      style: 'background: #333; color: #eee; border: 1px solid #555; cursor: pointer; padding: 2px;',
      onclick: () => {
        const val = flagValInput.value === 'true' ? true : flagValInput.value === 'false' ? false : flagValInput.value;
        app.send(EV.DEBUG_JUMP, { flag: flagInput.value.trim(), value: val });
      }
    }, 'Set Flag');
    box.append(el('div', {}, el('span', {}, 'Flag: '), flagInput, flagValInput, flagBtn));

    const itemSelect = el('select', { style: 'background: #222; color: #eee; border: 1px solid #555; padding: 2px;' },
      Object.keys(app.content?.items || {}).map((id) => el('option', { value: id }, id))
    );
    const itemBtn = el('button', {
      style: 'background: #333; color: #eee; border: 1px solid #555; cursor: pointer; padding: 2px;',
      onclick: () => app.send(EV.DEBUG_JUMP, { itemId: itemSelect.value })
    }, 'Grant Item');
    box.append(el('div', {}, el('span', {}, 'Item: '), itemSelect, itemBtn));

    return box;
  }

  function renderInspector() {
    const v = app.view;
    const box = el('div', { style: 'display: flex; flex-direction: column; gap: 4px;' });
    if (!v) {
      box.append(el('div', {}, 'No active view/party yet.'));
      return box;
    }
    box.append(el('div', {}, `Act: ${v.act}`));
    box.append(el('div', {}, `Location: ${v.locationId ?? 'none'}`));
    
    box.append(el('b', {}, 'Objectives:'));
    const objBox = el('div', { style: 'max-height: 80px; overflow-y: auto; border: 1px solid #444; padding: 2px;' });
    if (v.objectives) {
      for (const o of v.objectives) {
        objBox.append(el('div', { style: o.done ? 'color: #8f8;' : 'color: #ccc;' }, `${o.done ? '[x]' : '[ ]'} ${o.text}`));
      }
    }
    box.append(objBox);

    box.append(el('b', {}, 'Active Flags:'));
    const flagBox = el('div', { style: 'max-height: 80px; overflow-y: auto; border: 1px solid #444; padding: 2px;' });
    if (v.flags) {
      for (const [k, val] of Object.entries(v.flags)) {
        flagBox.append(el('div', {}, `${k}: ${val}`));
      }
    }
    box.append(flagBox);

    return box;
  }

  function renderInspectorScene() {
    return el('div', {}, 'Scene Coordinate / Part Inspection placeholder.');
  }

  function render() {
    toggleBtn.textContent = isOpen ? '[-]' : '[+]';
    drawer.replaceChildren(header);
    if (!isOpen) {
      document.body.append(drawer);
      return;
    }

    const nav = el('div', { style: 'display: flex; gap: 4px; margin-bottom: 6px;' },
      el('button', { onclick: () => { activeTab = 'jump'; render(); }, style: activeTab === 'jump' ? 'background: #555; color: #fff;' : 'background: #333; color: #aaa;' }, 'Jump'),
      el('button', { onclick: () => { activeTab = 'mutators'; render(); }, style: activeTab === 'mutators' ? 'background: #555; color: #fff;' : 'background: #333; color: #aaa;' }, 'Mutators'),
      el('button', { onclick: () => { activeTab = 'inspector'; render(); }, style: activeTab === 'inspector' ? 'background: #555; color: #fff;' : 'background: #333; color: #aaa;' }, 'Inspector'),
      el('button', { onclick: () => { activeTab = 'inspector-scene'; render(); }, style: activeTab === 'inspector-scene' ? 'background: #555; color: #fff;' : 'background: #333; color: #aaa;' }, 'Scene')
    );

    const body = el('div', { style: 'max-height: 250px; overflow-y: auto;' });
    if (activeTab === 'jump') body.append(renderJumpTree());
    else if (activeTab === 'mutators') body.append(renderMutators());
    else if (activeTab === 'inspector') body.append(renderInspector());
    else if (activeTab === 'inspector-scene') body.append(renderInspectorScene());

    drawer.append(nav, body);
    document.body.append(drawer);
  }

  return {
    mount() {
      render();
    }
  };
}
