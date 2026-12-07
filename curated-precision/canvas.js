/* taste canvas — renders every <template data-name> in the page as a piece on a pannable, zoomable board.
   Copied into each taste/<slug>/ folder; never edited there. */
(() => {
  const fns = {};
  window.taste = { setup(id, fn) { fns[id] = fn; } };

  const css = `
  :root{--canvas:#ececea;--canvas-ink:#8a8a86;--canvas-ink-strong:#1e1e1e;--canvas-panel:rgba(255,255,255,.94);--canvas-line:rgba(0,0,0,.08)}
  html,body{margin:0;height:100%;overflow:hidden;background:var(--canvas)}
  .tc-vp{position:fixed;inset:0;overflow:hidden;cursor:default;touch-action:none}
  .tc-vp.pan{cursor:grabbing}
  .tc-world{position:absolute;left:0;top:0;transform-origin:0 0}
  .tc-piece{position:absolute}
  .tc-name{position:absolute;left:0;bottom:100%;margin-bottom:8px;display:flex;gap:8px;align-items:center;white-space:nowrap;
    font:500 13px/1.2 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--canvas-ink)}
  .tc-name button{all:unset;cursor:pointer;color:inherit}
  .tc-name button:hover,.tc-name button:focus-visible{color:var(--canvas-ink-strong);text-decoration:underline}
  .tc-grip{all:unset;cursor:grab;width:14px;height:14px;border-radius:3px;display:inline-grid;place-items:center;opacity:.55}
  .tc-grip:hover,.tc-grip:focus-visible{opacity:1;outline:1px solid var(--canvas-ink)}
  .tc-grip::before{content:"";width:8px;height:8px;background:radial-gradient(circle,var(--canvas-ink) 1px,transparent 1.5px) 0 0/4px 4px}
  .tc-host{display:block;box-sizing:border-box;overflow:hidden;box-shadow:0 0 0 1px var(--canvas-line)}
  .tc-bar{position:fixed;right:16px;bottom:16px;display:flex;gap:4px;padding:4px;border-radius:10px;background:var(--canvas-panel);
    box-shadow:0 0 0 1px var(--canvas-line),0 6px 20px rgba(0,0,0,.08);font:500 12px/1 ui-sans-serif,system-ui,sans-serif;color:var(--canvas-ink-strong);z-index:5}
  .tc-bar button{all:unset;cursor:pointer;padding:8px 10px;border-radius:7px}
  .tc-bar button:hover,.tc-bar button:focus-visible{background:var(--canvas-line)}
  .tc-bar span{padding:8px 6px;min-width:40px;text-align:center;color:var(--canvas-ink)}
  .tc-rules{position:fixed;left:16px;top:76px;max-width:min(760px,calc(100vw - 32px));max-height:calc(100vh - 100px);overflow:auto;z-index:5;
    background:var(--canvas-panel);border-radius:12px;box-shadow:0 0 0 1px var(--canvas-line),0 6px 20px rgba(0,0,0,.08);padding:16px 18px;
    font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--canvas-ink-strong);white-space:pre-wrap}
  .tc-rules[hidden]{display:none}
  .tc-solo .tc-name{display:none}`;

  function init() {
    const style = document.createElement('style'); style.textContent = css; document.head.prepend(style);
    const tpls = [...document.querySelectorAll('template[data-name]')];
    const q = new URLSearchParams(location.search).get('solo') || (location.hash.startsWith('#solo-') ? location.hash.slice(6) : null);
    const vp = document.createElement('div'); vp.className = 'tc-vp';
    const world = document.createElement('div'); world.className = 'tc-world'; vp.append(world); document.body.append(vp);

    const key = 'taste-layout:' + location.pathname;
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) {}
    const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {} };

    const pieces = [];
    const list = q ? tpls.filter(t => t.id === q) : tpls;
    if (q) document.body.classList.add('tc-solo');
    for (const t of list) {
      const el = document.createElement('div'); el.className = 'tc-piece'; el.dataset.id = t.id;
      const name = document.createElement('div'); name.className = 'tc-name';
      const grip = document.createElement('button'); grip.className = 'tc-grip'; grip.type = 'button'; grip.setAttribute('aria-label', 'Move ' + t.dataset.name);
      const label = document.createElement('button'); label.type = 'button'; label.textContent = t.dataset.name; label.title = 'Copy name';
      label.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(t.dataset.name).catch(() => {}); };
      name.append(grip, label);
      const host = document.createElement('div'); host.className = 'tc-host'; host.id = 'piece-' + t.id;
      host.style.width = (t.dataset.w || 480) + 'px'; if (t.dataset.h) host.style.height = t.dataset.h + 'px';
      const root = host.attachShadow({ mode: 'open' }); root.append(t.content.cloneNode(true));
      el.append(name, host); world.append(el);
      pieces.push({ t, el, host, root, grip });
    }

    // pack: rows no wider than ~2400px, unless the piece names a position
    const GAP = 64, MAXW = q ? 1e9 : 2400; let x = 0, y = 0, rowH = 0;
    for (const p of pieces) {
      const w = p.host.offsetWidth, h = p.host.offsetHeight;
      let px, py;
      if (saved[p.t.id]) [px, py] = saved[p.t.id];
      else if (p.t.dataset.x) { px = +p.t.dataset.x; py = +p.t.dataset.y; }
      else { if (x > 0 && x + w > MAXW) { x = 0; y += rowH + GAP + 28; rowH = 0; } px = x; py = y; x += w + GAP; rowH = Math.max(rowH, h); }
      p.el.style.left = px + 'px'; p.el.style.top = py + 'px';
      // piece drag
      const move = (dx, dy) => { const nx = parseFloat(p.el.style.left) + dx, ny = parseFloat(p.el.style.top) + dy; p.el.style.left = nx + 'px'; p.el.style.top = ny + 'px'; saved[p.t.id] = [nx, ny]; save(); };
      p.grip.addEventListener('pointerdown', e => { e.stopPropagation(); p.grip.setPointerCapture(e.pointerId); let lx = e.clientX, ly = e.clientY;
        const mv = ev => { move((ev.clientX - lx) / view.z, (ev.clientY - ly) / view.z); lx = ev.clientX; ly = ev.clientY; };
        const up = () => { p.grip.removeEventListener('pointermove', mv); p.grip.removeEventListener('pointerup', up); };
        p.grip.addEventListener('pointermove', mv); p.grip.addEventListener('pointerup', up); });
      p.grip.addEventListener('keydown', e => { const s = e.shiftKey ? 40 : 8; const m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { e.preventDefault(); move(...m); } });
    }
    for (const p of pieces) { const fn = fns[p.t.id]; if (fn) { try { fn(p.root, p.host); } catch (err) { console.error(err); } } }

    // view
    const view = { x: 40, y: 80, z: 1 };
    const zl = document.createElement('span');
    const apply = () => { world.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; zl.textContent = Math.round(view.z * 100) + '%'; };
    const bounds = () => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pieces) { const l = parseFloat(p.el.style.left), t = parseFloat(p.el.style.top); a = Math.min(a, l); b = Math.min(b, t - 30); c = Math.max(c, l + p.host.offsetWidth); d = Math.max(d, t + p.host.offsetHeight); } return [a, b, c, d]; };
    const fit = () => { const [a, b, c, d] = bounds(); const W = innerWidth - 80, H = innerHeight - 140; view.z = Math.min(1, W / (c - a), H / (d - b)); view.x = 40 - a * view.z + (W - (c - a) * view.z) / 2; view.y = 80 - b * view.z; apply(); };
    const zoomAt = (f, cx = innerWidth / 2, cy = innerHeight / 2) => { const nz = Math.min(4, Math.max(.05, view.z * f)); view.x = cx - (cx - view.x) * nz / view.z; view.y = cy - (cy - view.y) * nz / view.z; view.z = nz; apply(); };
    vp.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * .01), e.clientX, e.clientY); else { view.x -= e.deltaX; view.y -= e.deltaY; apply(); } }, { passive: false });
    let space = false;
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return; if (e.code === 'Space') space = true;
      if (e.key === '+' || e.key === '=') zoomAt(1.2); if (e.key === '-') zoomAt(1 / 1.2); if (e.key === '1') fit(); if (e.key === '0') { view.z = 1; view.x = 40; view.y = 80; apply(); } });
    addEventListener('keyup', e => { if (e.code === 'Space') space = false; });
    vp.addEventListener('pointerdown', e => { const onBg = e.target === vp || e.target === world; if (!(onBg || space || e.button === 1)) return; e.preventDefault(); vp.setPointerCapture(e.pointerId); vp.classList.add('pan'); let lx = e.clientX, ly = e.clientY;
      const mv = ev => { view.x += ev.clientX - lx; view.y += ev.clientY - ly; lx = ev.clientX; ly = ev.clientY; apply(); };
      const up = () => { vp.classList.remove('pan'); vp.removeEventListener('pointermove', mv); vp.removeEventListener('pointerup', up); };
      vp.addEventListener('pointermove', mv); vp.addEventListener('pointerup', up); });

    // toolbar + rules panel
    const bar = document.createElement('div'); bar.className = 'tc-bar';
    const b = (t, f, l) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = f; if (l) x.setAttribute('aria-label', l); return x; };
    const rules = document.getElementById('taste-rules');
    let panel = null;
    if (rules && !q) { panel = document.createElement('div'); panel.className = 'tc-rules'; panel.textContent = rules.textContent.trim(); panel.hidden = true; document.body.append(panel); }
    bar.append(b('−', () => zoomAt(1 / 1.2), 'Zoom out'), zl, b('+', () => zoomAt(1.2), 'Zoom in'), b('Fit', fit));
    if (panel) bar.append(b('Rules', () => { panel.hidden = !panel.hidden; }));
    if (q) bar.append(b('All pieces', () => { location.href = location.pathname; }));
    document.body.append(bar);
    requestAnimationFrame(() => { if (q) { view.z = 1; view.x = 40; view.y = 60; apply(); } else fit(); });
    document.fonts && document.fonts.ready.then(() => { if (!q) fit(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
