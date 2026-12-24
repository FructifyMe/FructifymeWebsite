{
  const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // First screen: scraps slide under the glass, each one lights a row, Booked last.
  // The finished picture is already in the page. If anything is slow or fails, it simply shows.
  const SET = { d: { n: 20, un: [.34, 1, .28, 1], box: [.20, .50, .50, .90] }, m: { n: 14, un: [0, 1, .5, 1], box: [0, .36, .62, .92] } };
  const shot = $('shot'), show = () => root.classList.remove('wait');
  const place = (e, [a, b, c, d]) => Object.assign(e.style, { left: a * 100 + '%', width: (b - a) * 100 + '%', top: c * 100 + '%', height: (d - c) * 100 + '%' });
  const load = src => { const m = new Image(); m.src = src; return m.decode().then(() => m); };
  const play = async () => {
    const k = innerWidth <= 600 ? 'm' : 'd', { n, un, box } = SET[k], full = shot.querySelector('img');
    const late = new Promise((_, no) => setTimeout(no, 2600));
    const [dark, , ...f] = await Promise.race([late, Promise.all([load(`img/${k}0.webp`), full.decode(), ...Array.from({ length: n }, (_, i) => load(`img/${k}/${String(i).padStart(2, '0')}.webp`))])]);
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = f[0].naturalWidth; c.height = f[0].naturalHeight;
    dark.className = c.className = 'un'; place(dark, un); place(c, box); dark.alt = '';
    const rows = ROWS[k].map(p => { const m = new Image(); m.src = full.currentSrc; m.alt = ''; m.className = 'row'; 'abcd'.split('').forEach((v, i) => m.style.setProperty('--' + v, p[i].map(x => (x * 100).toFixed(2) + '%').join(' '))); return m; });
    shot.append(dark, c, ...rows);
    const draw = i => { g.clearRect(0, 0, c.width, c.height); g.drawImage(f[i], 0, 0); };
    draw(0); show();
    const T = 1900; let t0;
    const run = t => { t0 ??= t; const p = Math.min(1, (t - t0) / T); draw(Math.round(p * (n - 1)));
      rows.forEach((r, i) => p >= .27 + i * .115 + (i === 4 ? .16 : 0) && r.classList.add('on'));
      if (p < 1) return requestAnimationFrame(run); shot.classList.add('done'); setTimeout(() => $$('.un,.row', shot).forEach(e => e.remove()), 1300); };
    setTimeout(() => requestAnimationFrame(run), 420);
  };
  if (!still) play().catch(show);

  // The ugly spreadsheet: every useful cell flies to its place on the screen.
  const demo = $('demo'), floor = $('floor'), fly = $('fly'), tidy = $('tidy'), ugly = floor.querySelector('.ugly'); let busy = false;
  $$('#xl [data-k="kitchen:est"]').forEach(e => e.classList.add('act'));
  const label = on => { tidy.textContent = on ? 'Put the mess back' : 'Clean it up'; $('file').textContent = on ? 'Jobs' : 'JOBS_2027_FINAL_v7 (use this one)'; };
  tidy.onclick = async () => {
    if (busy) return; const on = !demo.classList.contains('is'); label(on);
    if (still || !on) { demo.classList.toggle('is', on); if (!still) ugly.animate([{ opacity: 0 }, { opacity: 1 }], 260); return; }
    busy = true; demo.classList.add('moving'); const o = floor.getBoundingClientRect(), wait = [], ease = 'cubic-bezier(.5,0,.12,1)';
    const xl = $$('#xl [data-k]'), rows = $$('#clean tbody tr');
    xl.forEach(td => {
      const [id, k] = td.dataset.k.split(':'), to = floor.querySelector(`[data-c="${id}:${k}"]`), a = td.getBoundingClientRect(); if (!td.textContent || a.left > o.right || a.top > o.bottom) return;
      const s = getComputedStyle(td), e = document.createElement('div'); e.textContent = td.textContent;
      Object.assign(e.style, { width: a.width + 'px', height: a.height + 'px', background: s.backgroundColor, font: s.font, color: s.color, textAlign: s.textAlign, padding: '3px 4px 0' }); fly.append(e);
      const from = `translate(${a.left - o.left}px,${a.top - o.top}px)`, b = to && to.getClientRects().length && to.getBoundingClientRect();
      if (!b) { wait.push(e.animate([{ transform: from, opacity: 1 }, { transform: from + ' translateY(60px) rotate(6deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'both' }).finished); return; }
      const r = rows.indexOf(to.closest('tr')), d = 120 + r * 48 + 'job cust start block est stat'.split(' ').indexOf(k) * 38, at = `translate(${b.left - o.left - 4}px,${b.top - o.top - 2}px)`;
      wait.push(e.animate([{ transform: from, opacity: 1, offset: 0 }, { opacity: 1, offset: .72 }, { transform: at, opacity: 0, offset: 1 }], { duration: 760, delay: d, easing: ease, fill: 'both' }).finished);
      to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: d + 560, fill: 'both' });
    });
    $$('#clean [data-c]').forEach(t => { if (!t.getAnimations().length) t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 700 + rows.indexOf(t.closest('tr')) * 48, fill: 'both' }); });
    ugly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, fill: 'both' });
    await Promise.all(wait); await new Promise(r => setTimeout(r, 160));
    fly.textContent = ''; demo.classList.add('is'); demo.classList.remove('moving'); [ugly, ...$$('#clean [data-c]')].forEach(e => e.getAnimations().forEach(a => a.cancel())); busy = false;
  };

  // Find the wrong line.
  const mail = $('mail'), ask = $('ask');
  mail.onclick = e => {
    const b = e.target.closest('button'); if (!b || mail.dataset.done) return;
    if ('bad' in b.dataset) { mail.dataset.done = 1; b.classList.add('got'); ask.textContent = 'That’s the one. The notes say the gate isn’t in the price. AI threw it in for free, and sounded sure about it.'; }
    else { b.classList.add('ok'); ask.textContent = b.dataset.ok; }
  };
}
{
  const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const nap = ms => new Promise(r => setTimeout(r, ms));
  const seen = (el, f, th = .6) => { const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); f(); }, { threshold: th }); io.observe(el); };

  // Boards lean a little toward the pointer.
  if (!still && matchMedia('(hover:hover)').matches) document.querySelectorAll('.stage3').forEach(s => {
    const b = s.firstElementChild;
    s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); b.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 5).toFixed(2)); b.style.setProperty('--my', ((.5 - (e.clientY - r.top) / r.height) * 4).toFixed(2)); });
    s.addEventListener('pointerleave', () => { b.style.setProperty('--mx', 0); b.style.setProperty('--my', 0); });
  });

  // Three crews, one week: rain on Tuesday pushes the linked jobs back a day.
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], crews = ['Milling', 'Paving', 'Striping'], phone = matchMedia('(max-width:760px)');
  const jobs = [[0, 'Oak St', 0, 0], [0, 'Elm St', 1, 1], [0, 'Bay Rd', 3, 0], [1, 'Pine St', 0, 0], [1, 'Oak St', 1, 1], [1, 'Elm St', 2, 1], [1, 'Bay Rd', 4, 0], [2, 'Pine St', 1, 1], [2, 'Oak St', 2, 1], [2, 'Elm St', 3, 1]];
  const boards = [...document.querySelectorAll('.casc')].map(box => {
    const week = box.querySelector('.week'), btn = box.querySelector('.rain'), say = box.querySelector('.wsay'); let wet = false, touched = false;
    const move = () => { const w = week.querySelector('.slot').offsetWidth; if (w) week.querySelectorAll('.job.mv').forEach(j => { j.style.transform = wet ? `translateX(${w}px)` : ''; }); };
    const draw = () => {
      const s = phone.matches, c0 = s ? 1 : 2, row = i => s ? i * 2 + 3 : i + 2;
      week.innerHTML = days.map((d, i) => `<div class="d" style="grid-column:${i + c0}">${d}${i === 1 ? '<b aria-hidden="true">Rain</b>' : ''}</div>`).join('')
        + crews.map((c, i) => `<div class="n c${i}" style="grid-row:${s ? row(i) - 1 : row(i)}"><i></i>${c}</div>` + days.map((d, j) => `<div class="slot${j === 1 ? ' tu' : ''}" style="grid-row:${row(i)};grid-column:${j + c0}"></div>`).join('')).join('')
        + `<div class="pour" aria-hidden="true" style="grid-row:2/span ${s ? 6 : 3};grid-column:${1 + c0}">${Array.from({ length: 34 }, () => `<i style="left:${(Math.random() * 112).toFixed(1)}%;height:${22 + Math.random() * 40 | 0}px;opacity:${(.35 + Math.random() * .65).toFixed(2)};--s:${(.5 + Math.random() * .45).toFixed(2)}s;--w:-${Math.random().toFixed(2)}s"></i>`).join('')}</div>`
        + jobs.map(([r, n, d, m]) => `<div class="job c${r}${m ? ' mv' : ''}" style="grid-row:${row(r)};grid-column:${d + c0};--d:${((4 - d) * .13 + r * .1).toFixed(2)}s"><div class="tb">${n}</div></div>`).join('');
      move();
    };
    const flip = () => {
      wet = !wet; box.classList.toggle('wet', wet); btn.setAttribute('aria-pressed', wet); btn.textContent = wet ? 'Undo the rain' : 'Make it rain Tuesday';
      say.textContent = wet ? 'Rained out. Elm, Oak and Pine moved one day later. Bay Rd had room, so it stayed.' : 'Three crews, one week';
      week.querySelectorAll('.job.mv').forEach(j => { j.classList.remove('hop'); void j.offsetWidth; if (!still) j.classList.add('hop'); }); move();
    };
    btn.onclick = () => { touched = true; flip(); };
    draw(); phone.addEventListener('change', draw);
    if (!still) seen(week, () => setTimeout(() => { if (!touched) flip(); }, 900));
    return move;
  });
  const move = () => boards.forEach(f => f());
  addEventListener('resize', move);

  // The employee's phone and the manager's page share one week of hours.
  document.querySelectorAll('.punch').forEach(box => {
    const q = s => box.querySelector(s), all = s => [...box.querySelectorAll(s)], big = q('.cbig'), keys = all('.key'), dots = all('.dots i');
    let n = 0, mine = false, state = 'off', wed = false, mon = false, wh = 7.25;
    const fill = v => { n = v; dots.forEach((d, i) => d.classList.toggle('on', i < v)); };
    const page = p => all('.pg').forEach(e => e.classList.toggle('on', e.dataset.p === p));
    const put = (who, col, text) => { const c = q(`[data-r=${who}]`).children[col]; if (c.textContent === text) return; c.textContent = text; c.classList.remove('got2'); void c.offsetWidth; c.classList.add('got2'); };
    const draw = () => {
      const today = state === 'out' ? 7.03 : 0, h = (20 + (wed ? wh : 0) + today).toFixed(2), left = 2 - wed - mon;
      all('.hr').forEach(e => { e.textContent = h; }); q('.hw').textContent = wed ? wh.toFixed(2) : 'No clock-out'; q('.ht').textContent = state === 'in' ? 'On the clock' : today.toFixed(2);
      q('.st').textContent = { off: 'You’re not clocked in yet.', in: 'You’re on the clock.', out: 'You’re done for today.' }[state];
      big.innerHTML = { off: 'Clock in<span>7:02 AM</span>', in: 'Clock out<span>In at 7:02 AM</span>', out: 'Clock in<span>Out at 2:04 PM</span>' }[state]; big.classList.toggle('out', state === 'in');
      put('jordan', 1, { off: 'Not in yet', in: 'In at 7:02', out: 'Out at 2:04' }[state]); put('jordan', 2, h); put('casey', 2, mon ? '40.00' : '36.00'); put('casey', 3, mon ? '7.50' : '0.00');
      q('.exp').disabled = left > 0; q('.xs').textContent = left ? `Clear the ${left === 1 ? 'item' : '2 items'} above first.` : 'All clear.';
    };
    const press = () => { if (state === 'out') { state = 'off'; fill(0); page('pin'); } else state = state === 'off' ? 'in' : 'out'; draw(); };
    const own = f => () => { mine = true; f(); };
    keys.forEach(k => { k.onclick = async () => { if (!mine) { mine = true; fill(0); } if (n > 3) return; fill(n + 1); if (n === 4) { await nap(320); page('home'); fill(0); } }; });
    big.onclick = own(press); all('.pill').forEach(b => { b.onclick = own(() => page(b.dataset.to)); }); all('.back').forEach(b => { b.onclick = own(() => page('home')); });
    const settle = (l, text) => { l.classList.add('ok'); l.innerHTML = text; draw(); };
    const [lw, lm] = all('.look'), when = lw.querySelector('input');
    lw.querySelector('.ap').onclick = () => { wed = true; settle(lw, '<p><b>Jordan P.</b> Wednesday, out at 3:15 PM. Approved.</p>'); };
    lw.querySelector('.alt').onclick = () => {
      const [h, m] = when.value.split(':').map(Number), t = h + m / 60 - 8; if (!(t > 0)) return when.focus();
      wh = t; wed = true; settle(lw, `<p><b>Jordan P.</b> Wednesday, out at ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}. Fixed.</p>`);
    };
    lm.querySelector('button').onclick = () => { mon = true; settle(lm, '<p><b>Casey R.</b> Monday, 11.50 hours. Approved.</p>'); };
    q('.exp').onclick = () => { q('.xs').textContent = 'One sheet, ready for the accountant.'; };
    if (still) return;
    const act = async (el, f, after) => { if (mine) return; el.classList.add('dn'); await nap(200); el.classList.remove('dn'); if (mine) return; f(); await nap(after); };
    seen(q('.scr'), async () => {
      await nap(700); for (const d of '4071') { const k = keys.find(x => x.textContent === d); await act(k, () => fill(n + 1), 170); }
      if (mine) return; await nap(300); if (mine) return; page('home'); fill(0); await nap(1300);
      await act(big, press, 1900); await act(q('[data-to=week]'), () => page('week'), 2300); await act(q('[data-p=week] .back'), () => page('home'), 900);
      await act(q('[data-to=hours]'), () => page('hours'), 2300); await act(q('[data-p=hours] .back'), () => page('home'), 0);
    }, .5);
  });

  // One job in, four calendars out.
  const cals = [...document.querySelectorAll('.cal')]; let t = [];
  $('add').onclick = () => {
    const on = cals[0].classList.contains('on'); t.forEach(clearTimeout);
    if (on) cals.forEach(c => c.classList.remove('on')); else t = cals.map((c, i) => setTimeout(async () => {
      if (!still) { const a = document.querySelector('.slip dd').getBoundingClientRect(), b = c.querySelector('.new').getBoundingClientRect(), e = document.createElement('div'); e.className = 'chip'; e.textContent = 'Boiler check'; document.body.append(e);
        await e.animate([{ transform: `translate(${a.left}px,${a.top}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(a.left + b.left) / 2}px,${Math.min(a.top, b.top) - 46}px) scale(1.08)`, offset: .5 }, { transform: `translate(${b.left}px,${b.top}px)`, opacity: 1 }], { duration: 720, easing: 'cubic-bezier(.5,0,.2,1)' }).finished; e.remove(); }
      c.classList.add('on'); }, still ? 0 : i * 240));
    $('add').textContent = on ? 'Add the job' : 'Start over'; $('add').classList.toggle('quiet', !on); $('osay').textContent = on ? '' : 'Boiler check is now on all four.';
  };

  if (!still) { const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); if (!cals[0].classList.contains('on')) $('add').click(); }, { threshold: .75 }); io.observe($('once')); }
  document.querySelectorAll('.menu').forEach(m => m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false; }));

  // Same request, two answers.
  const picks = [...document.querySelectorAll('.pick button')], pairs = [...document.querySelectorAll('.pair')];
  picks.forEach((b, i) => b.onclick = () => { picks.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); pairs.forEach((p, j) => { p.hidden = i !== j; }); });

  // Four pages in one file: the address picks which one shows.
  const views = [...document.querySelectorAll('.view')];
  const go = first => {
    const el = document.getElementById(location.hash.slice(1)), v = el?.closest('.view') || views[0], was = views.find(x => !x.hidden);
    views.forEach(x => { x.hidden = x !== v; }); if (v.id === 'solutions') move();
    if (v !== was || !el || el === v || el.id === 'top') { if (!first || v !== views[0]) scrollTo({ top: el && el !== v && el.id !== 'top' ? el.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' }); }
  };
  addEventListener('hashchange', () => go()); go(true);
}
