{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C = {av:'#3E8E6A', hold:'#C9962E', sold:'#B4473A'};
const LABEL = {av:'Available', hold:'Booked', sold:'Sold'};
const num = n => n.toLocaleString('en-IN');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (i, n) => String(i).padStart(n, '0');
const remember = t => { try { sessionStorage.setItem('aakivo-pick', t); } catch (x) {} };

/* ---------- scroll hero: day to night, from the 4K film ---------- */
const N = 96, frames = new Array(N);
const cv = $('#seq'), cx = cv.getContext('2d'), sec = $('.scrolly');
const px = Math.min(devicePixelRatio || 1, 2) * innerWidth;
const STEP = px > 1500 ? 1 : 2;   // phones load every other frame
let cur = -1, loaded = 0, top4k = null;
const src = i => `media/seq-hd/f${pad(i + 1, 3)}.jpg`;
if (px > 2600) { top4k = new Image(); top4k.onload = () => { cur = -1; tick(); }; top4k.src = 'media/hero-4k.jpg'; }
function size() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cx.imageSmoothingQuality = 'high'; cur = -1; tick(); }
function draw(i) {
  let k = i; while (k >= 0 && !(frames[k]?.complete && frames[k].naturalWidth)) k--;
  if (k < 0) { k = i; while (k < N && !(frames[k]?.complete && frames[k].naturalWidth)) k++; }
  let im = frames[k];
  if (i === 0 && top4k?.complete && top4k.naturalWidth) im = top4k;
  if (!im || !im.complete || !im.naturalWidth) return;
  const r = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
  cx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
}
const order = [0]; for (let s = 16; s >= STEP; s = s / 2 | 0) { for (let i = 0; i < N; i += s) if (!order.includes(i)) order.push(i); if (s === 1) break; }
const ld = $('#load');
ld.classList.add('on');
let q = 0;
function next() {
  if (q >= order.length) return;
  const i = order[q++], im = new Image();
  im.onload = im.onerror = () => { loaded++; ld.textContent = `Loading film ${Math.round(loaded / order.length * 100)}%`; if (loaded >= order.length) ld.classList.remove('on'); if (i === 0 || Math.abs(i - frameAt()) < 3) { cur = -1; tick(); } next(); };
  im.src = src(i); frames[i] = im;
}
for (let k = 0; k < 6; k++) next();
const prog = () => { const r = sec.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
const frameAt = () => Math.round(prog() * (N - 1));
const beats = [['.b1', 0, .26], ['.b2', .34, .6], ['.b3', .7, 1.01]].map(([s, a, b]) => [$(s), a, b]);
const nav = $('.nav');
function tick() {
  const p = prog(), f = Math.round(p * (N - 1));
  if (f !== cur) { cur = f; draw(f); }
  beats.forEach(([el, a, b]) => el.classList.toggle('on', p >= a && p < b));
  const m = 17 * 60 + 20 + Math.round(p * 150), hh = Math.floor(m / 60), mm = m % 60;
  $('#clk').textContent = `${hh > 12 ? hh - 12 : hh}:${pad(mm, 2)} pm`;
  $('#clkbar').style.width = (p * 100) + '%';
  $('#cue').style.opacity = p > .03 ? 0 : 1;
  nav.classList.toggle('solid', scrollY > sec.offsetHeight - innerHeight - 10);
}
addEventListener('scroll', () => requestAnimationFrame(tick), {passive:true});
const ro = new ResizeObserver(size); ro.observe(cv);

/* ---------- real project data ---------- */
const flats = AK.flats.map(([id, f, no, cfg, type, sqft, face, plan, st]) => ({id, f, no, cfg, type, sqft, face, plan, st}));
const plots = AK.plots.map(([id, sqft, sqyd, face, beach, guntha, st, pts]) => {
  const p = pts.split(' ').map(s => s.split(',').map(Number));
  let a = 0, x = 0, y = 0;
  p.forEach(([x0, y0], i) => { const [x1, y1] = p[(i + 1) % p.length], c = x0 * y1 - x1 * y0; a += c; x += (x0 + x1) * c; y += (y0 + y1) * c; });
  return {id, sqft, sqyd, face, beach, guntha, st, pts, cx: x / (3 * a), cy: y / (3 * a), type: sqft < 7000 ? 'to 7,000' : sqft < 9000 ? '7,000 to 9,000' : sqft < 11000 ? '9,000 to 11,000' : '11,000+'};
});

/* ---------- services ---------- */
const SVC = [
  {t:'Plot projects', v:'work/ru.mp4', p:'work/ru-2.jpg', cap:'Rumah, Gokarna · 29 plots on the real hillside', d:'Your approved layout laid on the actual land. Buyers see where it is, what is around it and the road in, then tap a plot for its size, facing, price and status.', b:['Every plot from your plot schedule','Roads, parks, gate and amenities','The land today, as planned and as built','Resorts and estates too']},
  {t:'Apartment projects', i:'tower-day.jpg', d:'Your towers, podium and amenities on the real site, with the real roads, neighbours, views and sun. Buyers pick a tower, a floor and a flat, then see it from inside.', b:['Massing to facade detail','The view from every floor','One furnished flat, more flat types on request','Day, dusk and night']},
  {t:'Independent homes', v:'villa.mp4', p:'villa.jpg', d:'One house or villa that buyers walk around outside and walk through inside, from the gate to the bedroom, in the finishes they choose.', b:['Outside and inside','Finishes buyers can switch','The enquiry goes from inside the house to your team']},
  {t:'Live inventory', live:1, d:'Every flat and plot colour coded as sold, booked or open. Your team updates it and every screen follows.', b:['Changed in seconds by your sales team','Same status on web, WhatsApp and the LED wall','Enquiries name the exact flat or plot']},
  {t:'Walkthroughs', v:'work/sm.mp4', p:'work/sm-1.jpg', cap:'Smrithi Heights · 3 BHK walkthrough', d:'A flat buyers move through themselves, room by room, in the finishes you are actually delivering. Films and drone flyovers come from the same model.', b:['Walk, overview and isometric views','Day, sunset and night','Builder finish or a designed interior','Launch films and stills on request']},
  {t:'Interiors for architects and designers', i:'bedroom.jpg', d:'Send your model. We turn one flat or room set into a link your client opens on a phone, walks through, and uses to switch floors, tiles and colours.', b:['From your own 3D model','Floors, tiles and colours your client can switch','360° views on any phone']},
  {t:'Land', i:'land.jpg', d:'A piece of land on the real map, with its boundary, its road access and what is nearby, for land sellers and joint-development pitches.', b:['The boundary on the actual terrain','Road access and approach','Distances to what matters nearby']},
  {t:'Sales office and VR', v:'sales.mp4', p:'sales.jpg', d:'The same project in photoreal on an LED wall or a touch table, with live availability, run by your team in the room. Or in a headset, at true size.', b:['LED wall, touch table or projection','Live availability in the room','VR on Meta Quest or Apple Vision Pro']}
];
let si = 0, liveTimer = 0;
$('#svclist').innerHTML = SVC.map((s, i) => `<button role="tab" id="svc-${i}" aria-selected="${i === 0}" data-i="${i}">${s.t}</button>`).join('');
function drawMini(svg, units) {
  const x0 = 92, w = 56, g = 4, top = 74, F = 28, fh = 22;
  let s = `<ellipse cx="210" cy="748" rx="190" ry="10" fill="#000" opacity=".35"/>
  <rect x="150" y="22" width="120" height="44" rx="3" fill="#2B3238"/><rect x="200" y="6" width="20" height="18" fill="#2B3238"/>
  <rect x="84" y="66" width="252" height="${F * fh + 12}" rx="4" fill="#1E2429" stroke="#39424A"/>
  <rect x="64" y="${top + F * fh + 4}" width="292" height="56" rx="4" fill="#262D33" stroke="#39424A"/>
  <rect x="170" y="${top + F * fh + 22}" width="80" height="38" rx="2" fill="#E8C98C" opacity=".75"/>`;
  for (let f = 5; f <= 30; f += 5) s += `<text x="74" y="${top + (30 - f) * fh + 15}" text-anchor="end" font-size="13" fill="#9EA29C">${f}</text>`;
  s += units.map(u => `<rect data-id="${u.id}" x="${x0 + (u.no - 1) * (w + g)}" y="${top + (30 - u.f) * fh}" width="${w}" height="${fh - 3}" rx="2" fill="${C[u.st]}"/>`).join('');
  svg.innerHTML = s;
}
function showSvc(i) {
  si = i; clearInterval(liveTimer);
  document.querySelectorAll('#svclist button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
  const s = SVC[i];
  const media = s.i ? `<img src="media/${s.i}" alt="${esc(s.t)}">` : s.v ? `<video src="media/${s.v}" poster="media/${s.p}" autoplay muted loop playsinline></video>` : `<svg id="mini" viewBox="0 0 420 760" aria-label="Tower with flats changing status"></svg>`;
  $('#svcview').innerHTML = `<div class="svcmedia">${media}${s.cap ? `<span class="cap">${esc(s.cap)}</span>` : ''}</div>
    <div class="svcbody"><p>${s.d}</p><ul>${s.b.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="svcfoot"><a class="btn" href="start.html#contact">Request a quote</a><a class="btn line" href="start.html#prices">See prices</a></div>`;
  if (still) $('#svcview video')?.pause();
  if (s.live) {
    const u = flats.filter(x => x.f <= 30).map(x => ({...x}));
    drawMini($('#mini'), u);
    if (!still) liveTimer = setInterval(() => { const x = u[Math.random() * u.length | 0]; x.st = x.st === 'av' ? (Math.random() < .5 ? 'hold' : 'sold') : x.st === 'hold' ? 'sold' : 'av'; const r = $('#mini')?.querySelector(`[data-id="${x.id}"]`); if (r) r.setAttribute('fill', C[x.st]); else clearInterval(liveTimer); }, 450);
  }
}
$('#svclist').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showSvc(+b.dataset.i); });
$('#svclist').addEventListener('keydown', e => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); showSvc((si + d + SVC.length) % SVC.length); $('#svc-' + si).focus(); } });
showSvc(0);

/* ---------- projects ---------- */
const PROJ = [
  {k:'hc', t:'Harbour Crest', tag:'Apartment project', place:'Bendoorwell, Mangalore',
   facts:[['33', 'storeys'], ['114', 'homes'], ['2 to 4', 'BHK and two duplex penthouses']],
   d:'A pick-your-home explorer for a 33-storey tower, set in the real streets of Bendoorwell. Buyers turn the tower, pick a floor, pick a home and walk inside it.',
   b:['Every floor opens as a furnished 3D plan', 'A floor plan for every home', 'Walk inside, or stand on the balcony at that height', 'A sunlight slider from 6:30 am to 6 pm', 'The tower coloured by available, booked and sold'],
   note:'A demo built from public RERA and listing information. Sold and booked homes are made up.',
   m:[['v', 'hc.mp4', 'hc-1.jpg', 'Tour'], ['i', 'hc-1.jpg', 'The tower'], ['i', 'hc-2.jpg', '20th floor'], ['i', 'hc-3.jpg', 'Home 2001'], ['i', 'hc-4.jpg', 'Inside']]},
  {k:'sm', t:'Smrithi Heights', tag:'Flat walkthrough', place:'Nidhi Land · Mangaluru',
   facts:[['3 BHK', 'flat 3'], ['1,585', 'sq ft'], ['15', 'rooms and balconies']],
   d:'One flat that buyers walk through themselves, from the foyer to the three balconies, exactly to its plan.',
   b:['Walk, overview and isometric views', 'Day, sunset and night light', 'Builder finish or a designed interior, on one switch', 'Customise any wall, floor or piece of furniture', 'A floor plan you tap to move between rooms'],
   m:[['v', 'sm.mp4', 'sm-1.jpg', 'Tour'], ['i', 'sm-1.jpg', 'Living and dining'], ['i', 'sm-2.jpg', 'Isometric'], ['i', 'sm-3.jpg', 'Overview'], ['i', 'sm-4.jpg', 'Builder finish']]},
  {k:'ru', t:'Rumah', tag:'Plot project', place:'Vaibhav Habitats · above Kudle Beach, Gokarna',
   facts:[['29', 'plots'], ['6.38', 'acres'], ['0.46 km', 'to Kudle Beach']],
   d:'A hillside of red earth and palms above the sea, built from a drone survey so buyers can see the land as it is, as planned and as it will be.',
   b:['Today: the land from the drone survey', 'Planned: every plot and the 9 m and 12 m roads', 'Future: the layout as built, with an illustrative resort', 'Find a plot by number, size, facing or nearness to the beach', 'Sunset light, five beaches and the temple on the map'],
   m:[['v', 'ru.mp4', 'ru-1.jpg', 'Tour'], ['i', 'ru-1.jpg', 'From the sea'], ['i', 'ru-2.jpg', 'Planned'], ['i', 'ru-3.jpg', 'Future'], ['i', 'ru-4.jpg', 'Sunset']]},
  {k:'dv', t:'Devanahalli Greens', tag:'Concept study', place:'Devanahalli, Bengaluru',
   facts:[['3', 'towers'], ['100+', 'plots'], ['1', 'villa, inside and out']],
   d:'Our own study of a full township: a plotted layout, three apartment towers with a clubhouse and pool, and an independent villa, all on real mapped land.',
   b:['Plots buyers tap for size, facing and status', 'Towers A, B and C with the clubhouse, pool and entrance', 'A villa buyers walk around and through'],
   note:'A concept study. The land, roads and surroundings are real mapped data; the layout, apartments and name are invented. Nothing is for sale.',
   m:[['i', 'dv-1.jpg', 'Plotted layout'], ['i', 'dv-2.jpg', 'Towers'], ['i', 'dv-3.jpg', 'Villa']]}
];
let pi = 0, pm = 0;
function showProj() {
  const P = PROJ[pi], [kind, file, poster, cap] = P.m[pm];
  $('#projTabs').innerHTML = PROJ.map((p, i) => `<button role="tab" aria-selected="${i === pi}" aria-pressed="${i === pi}" data-i="${i}">${p.t}</button>`).join('');
  const main = kind === 'v' ? `<video src="media/work/${file}" poster="media/work/${poster}" ${still ? 'controls' : 'autoplay'} muted loop playsinline></video>` : `<img src="media/work/${file}" alt="${esc(P.t + ': ' + (cap || poster))}">`;
  $('#proj').innerHTML = `<div class="projmedia"><div class="projmain">${main}<span class="cap">${esc(P.t)} · ${esc(kind === 'v' ? 'recorded from the live 3D' : P.m[pm][2])}</span></div>
    <div class="thumbs">${P.m.map((x, i) => `<button aria-pressed="${i === pm}" data-m="${i}" aria-label="${esc(x[0] === 'v' ? 'Play the tour' : x[2])}"><img src="media/work/${x[0] === 'v' ? x[2] : x[1]}" alt="" loading="lazy">${x[0] === 'v' ? '<i>▶</i>' : ''}</button>`).join('')}</div></div>
    <div class="projbody"><span class="tag">${esc(P.tag)} · ${esc(P.place)}</span><h3>${esc(P.t)}</h3>
    <div class="facts3">${P.facts.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <p>${P.d}</p><ul>${P.b.map(x => `<li>${x}</li>`).join('')}</ul>${P.note ? `<small>${P.note}</small>` : ''}
    <a class="btn" id="projAsk" href="start.html#contact">Ask for the live demo</a></div>`;
  $('#projAsk').addEventListener('click', () => remember(`the ${P.t} live demo`));
}
$('#projTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pi = +b.dataset.i; pm = 0; showProj(); });
$('#proj').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (!b) return; pm = +b.dataset.m; showProj(); });
showProj();

/* ---------- map ---------- */
$('#mapZoom').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#mapZoom button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#mapWide').hidden = b.dataset.z !== 'wide'; $('#mapClose').hidden = b.dataset.z !== 'close';
});

/* ---------- inventory: the real tower, turned by drag ---------- */
const TN = 36, TF = new Array(TN), turn = $('#turn'), tc = $('#turnC'), tx = tc.getContext('2d');
let ti = 0, tAuto = !still, tVis = false, tLoaded = 0, tStarted = false;
function tdraw() {
  const i = ((Math.round(ti) % TN) + TN) % TN;
  let im = TF[i];
  for (let d = 1; d < TN && !(im?.complete && im.naturalWidth); d++) im = TF[(i + d) % TN];
  if (im?.complete && im.naturalWidth) tx.drawImage(im, 0, 0, tc.width, tc.height);
}
function tload(i) { const im = new Image(); im.onload = () => { tLoaded++; if (i === 0 || tLoaded === TN) tdraw(); }; im.src = `media/turn/t${pad(i, 2)}.jpg`; TF[i] = im; }
tload(0);
new IntersectionObserver(es => { tVis = es[0].isIntersecting; if (tVis && !tStarted) { tStarted = true; for (let i = 1; i < TN; i++) tload(i); } }, {rootMargin: '600px'}).observe(turn);
setInterval(() => { if (tAuto && tVis && tLoaded === TN && !turn.closest('[hidden]')) { ti++; tdraw(); } }, 170);
let tdrag = null;
const tStop = () => { tAuto = false; $('#turnHint').style.opacity = 0; };
turn.addEventListener('pointerdown', e => { tdrag = {x: e.clientX, ti}; turn.setPointerCapture(e.pointerId); });
turn.addEventListener('pointermove', e => { if (!tdrag) return; const dx = e.clientX - tdrag.x; if (Math.abs(dx) > 4) tStop(); ti = tdrag.ti - dx / 11; tdraw(); });
turn.addEventListener('pointerup', () => tdrag = null);
turn.addEventListener('pointercancel', () => tdrag = null);
turn.addEventListener('keydown', e => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); tStop(); ti += d; tdraw(); } });

const svgP = $('#plots');
svgP.innerHTML = `<rect x="60" y="40" width="2300" height="1290" rx="28" fill="#F1EADC"/><image href="media/work/ru-masterplan.svg" x="0" y="0" width="2400" height="1369"/>`
  + plots.map(p => `<polygon class="u" data-id="${p.id}" points="${p.pts}" fill="${C[p.st]}" fill-opacity=".86" stroke="#F1EADC" stroke-width="3" tabindex="0" role="button" aria-label="Plot ${p.id}, ${num(p.sqft)} square feet, ${LABEL[p.st]}"/><text x="${p.cx.toFixed(0)}" y="${(p.cy + 9).toFixed(0)}" text-anchor="middle" font-size="${p.sqft < 6000 ? 21 : 26}" font-weight="600" fill="#fff" pointer-events="none">${p.id}</text>`).join('');

let mode = 'tower', filter = 'All', onlyAv = false, sel = flats.find(u => u.id === '2001');
const list = () => mode === 'tower' ? flats : plots;
const types = () => mode === 'tower' ? ['All', '2 BHK', '3 BHK', '4 BHK', 'Penthouse'] : ['All', 'to 7,000', '7,000 to 9,000', '9,000 to 11,000', '11,000+'];
const dim = u => (filter !== 'All' && u.type !== filter) || (onlyAv && u.st !== 'av');
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const floorsDesc = [...new Set(flats.map(u => u.f))].sort((a, b) => b - a);
function render() {
  const L = list(), flat = mode === 'tower', u = sel;
  const n = k => L.filter(x => x.st === k).length;
  $('#counts').innerHTML = ['av', 'hold', 'sold'].map(k => `<div><b>${n(k)}</b><span><i class="dot ${k}"></i>${LABEL[k]}</span></div>`).join('');
  $('#filters').innerHTML = types().map(t => `<button aria-pressed="${t === filter}" data-f="${t}">${t === 'All' ? (flat ? 'All homes' : 'All plots') : flat ? t : t + ' sq ft'}</button>`).join('') + `<button aria-pressed="${onlyAv}" data-av="1">Available only</button>`;
  if (flat) {
    $('#rail').innerHTML = floorsDesc.map(f => `<li class="${u.f === f ? 'on' : ''}"><span class="n">${f > 30 ? 'PH' : f}</span><span class="units">${flats.filter(x => x.f === f).map(x => `<button class="hb ${x.st}${dim(x) ? ' dim' : ''}${x === u ? ' sel' : ''}" data-id="${x.id}" aria-label="Home ${x.id}, ${x.cfg}, ${LABEL[x.st]}" aria-pressed="${x === u}">${x.no}</button>`).join('')}</span><span class="free">${flats.filter(x => x.f === f && x.st === 'av').length} open</span></li>`).join('');
    $('#mark').style.top = ((.84 - (u.f + (u.f > 30 ? 1 : .5)) * .0192) * 100) + '%';
    $('#markT').textContent = u.f > 30 ? 'Penthouse floors' : ord(u.f) + ' floor';
  } else svgP.querySelectorAll('.u').forEach(r => { const x = plots.find(p => p.id === r.dataset.id); r.classList.toggle('dim', dim(x)); r.classList.toggle('sel', x === u); });
  const title = flat ? `Home ${u.id}` : `Plot ${u.id}`, where = flat ? 'Harbour Crest' : 'Rumah';
  const rows = flat ? [['Floor', u.f > 30 ? '31st and 32nd, duplex' : ord(u.f)], ['Type', u.cfg], ['Area', num(u.sqft) + ' sq ft'], ['Faces', u.face], ['Height', Math.round(u.f * 3.3) + ' m up']]
    : [['Area', num(u.sqft) + ' sq ft'], ['', num(u.sqyd) + ' sq yd · ' + u.guntha.toFixed(2) + ' guntha'], ['Faces', u.face], ['Kudle Beach', u.beach + ' m']];
  $('#detail').innerHTML = `<span class="st"><i class="dot ${u.st}"></i>${LABEL[u.st]}</span><h3>${esc(title)}</h3><span class="where">${where}</span><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
    ${flat ? `<button class="planbtn" id="planBtn"><img src="media/plans/${u.plan}" alt="Floor plan of home ${u.id}" loading="lazy"><span>Floor plan. Tap to enlarge.</span></button>` : ''}
    ${u.st === 'sold' ? '<p class="soldnote">Sold. The buyer sees it at once and moves to the next open one.</p>' : `<a class="btn" id="enq" href="start.html#contact">Enquire about this ${flat ? 'home' : 'plot'}</a>`}`;
  $('#enq')?.addEventListener('click', () => remember(`more about ${title} at ${where}`));
  $('#planBtn')?.addEventListener('click', () => { $('#planImg').src = `media/plans/${u.plan}`; $('#planImg').alt = `Floor plan of home ${u.id}`; $('#planCap').textContent = `Home ${u.id} · ${u.cfg} · ${num(u.sqft)} sq ft`; $('#planDlg').showModal?.(); });
  $('#invNote').textContent = flat ? 'Harbour Crest, Mangalore. A demo from public RERA and listing information; sold and booked homes are made up.' : 'Rumah by Vaibhav Habitats, Gokarna. Plot sizes and facings are approximate, read from the layout map.';
}
const pick = id => { sel = list().find(x => x.id === id) || sel; render(); if (innerWidth < 860) $('#detail').scrollIntoView({behavior: still ? 'auto' : 'smooth', block: 'nearest'}); };
$('#rail').addEventListener('click', e => { const b = e.target.closest('.hb'); if (!b) return; pick(b.dataset.id); $(`#rail .hb[data-id="${b.dataset.id}"]`)?.focus(); });
svgP.addEventListener('click', e => { const r = e.target.closest('.u'); if (r) pick(r.dataset.id); });
svgP.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const r = e.target.closest('.u'); if (r) { e.preventDefault(); pick(r.dataset.id); } } });
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.av) onlyAv = !onlyAv; else filter = b.dataset.f; render(); });
const setMode = m => {
  mode = m; filter = 'All';
  $('#tab-tower').setAttribute('aria-selected', m === 'tower'); $('#tab-plots').setAttribute('aria-selected', m === 'plots');
  $('#towerView').hidden = m !== 'tower'; $('#plotView').hidden = m !== 'plots';
  sel = m === 'tower' ? flats.find(u => u.id === '2001') : plots.find(p => p.id === '7');
  render();
};
$('#tab-tower').addEventListener('click', () => setMode('tower'));
$('#tab-plots').addEventListener('click', () => setMode('plots'));
render();
requestAnimationFrame(() => { const on = $('#rail li.on'); if (on) $('#rail').scrollTop = on.offsetTop - $('#rail').clientHeight / 2; });

/* ---------- 360 view ---------- */
const pano = $('#pano'), pc = $('#panoC'), pl = $('#panoLoad');
const panoFallback = () => { pano.style.background = 'url(media/pano.jpg) center/cover'; pl.textContent = 'Drag view needs a newer browser'; };
try { if (!window.THREE) throw 0;
  const r3 = new THREE.WebGLRenderer({canvas: pc, antialias: true});
  r3.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(72, 16 / 9, 1, 1100);
  const geo = new THREE.SphereGeometry(500, 64, 40); geo.scale(-1, 1, 1);
  let lon = 200, lat = 0, drag = null, auto = !still, vis = false;
  new THREE.TextureLoader().load('media/pano.jpg', tex => {
    scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map: tex}))); pl.classList.remove('on'); paint();
  }, undefined, () => { pl.textContent = '360° view could not load'; });
  const fit = () => { const w = pano.clientWidth, h = pano.clientHeight; r3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); paint(); };
  function paint() {
    lat = Math.max(-40, Math.min(40, lat));
    const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon);
    cam.lookAt(500 * Math.sin(phi) * Math.cos(th), 500 * Math.cos(phi), 500 * Math.sin(phi) * Math.sin(th));
    r3.render(scene, cam);
  }
  const loop = () => { if (vis && auto) { lon += .04; paint(); } requestAnimationFrame(loop); };
  loop();
  pano.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = {x: e.clientX, y: e.clientY, lon, lat}; auto = false; pano.setPointerCapture(e.pointerId); });
  pano.addEventListener('pointermove', e => { if (!drag) return; lon = drag.lon - (e.clientX - drag.x) * .12; lat = drag.lat + (e.clientY - drag.y) * .12; paint(); });
  pano.addEventListener('pointerup', () => drag = null);
  pano.addEventListener('keydown', e => { const k = {ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5]}[e.key]; if (k) { e.preventDefault(); auto = false; lon += k[0]; lat += k[1]; paint(); } });
  pano.tabIndex = 0;
  const ro2 = new ResizeObserver(fit); ro2.observe(pano);
  const io = new IntersectionObserver(es => vis = es[0].isIntersecting); io.observe(pano);
} catch (e) { panoFallback(); }
$('#panoFs').addEventListener('click', () => { (pano.requestFullscreen ? pano.requestFullscreen() : Promise.reject()).catch(() => {}); });

/* ---------- films ---------- */
const FILMS = [['living', 'Sample flat', 'Sample flat · living room to balcony'], ['tower', 'Tower, day to night', 'Tower · late afternoon to night'], ['plots', 'Plotted layout', 'Plotted layout · drone flyover'], ['villa', 'Villa', 'Villa · by the pool at dusk'], ['sales', 'Sales gallery', 'Sales gallery · live inventory wall']];
let fi = 0;
const film = $('#film');
const drawFilms = () => $('#filmTabs').innerHTML = FILMS.map((f, i) => `<button aria-pressed="${i === fi}" data-i="${i}">${f[1]}</button>`).join('');
drawFilms();
$('#filmTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  fi = +b.dataset.i; const [k, , cap] = FILMS[fi];
  film.poster = `media/${k === 'tower' ? 'tower-day' : k}.jpg`; film.src = `media/${k}.mp4`; film.play().catch(() => {});
  $('#filmCap').textContent = cap; drawFilms();
});
if (still) document.querySelectorAll('video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
}
