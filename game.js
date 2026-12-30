// The page: saving, drawing the map, and handling clicks. Uses the functions in logic.js.
(function(){
'use strict';

/* ---------- state ---------- */
const MAX_GUESSES=6, HINT_AFTER=3, STORE_KEY='midpoint:v1';
// Shared results link back to wherever the game is hosted.
const SITE_URL = location.protocol.startsWith('http') ? location.origin+location.pathname : '';
const TIER_EMOJI=['','🟩','🟨','🟧','🟥','⬛'];
const ARROW_EMOJI=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'];
const COMPASS=['north','north-east','east','south-east','south','south-west','west','north-west'];
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function readStore(){ try { const raw=localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : null; } catch(e){ return null; } }
const store = Object.assign({ units:'km', days:{}, stats:{ played:0, won:0, streak:0, max:0, lastWon:0, dist:[0,0,0,0,0,0,0] } }, readStore()||{});
function save(){ try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch(e){} }

const game = { mode:'daily', n:1, puzzle:null, guesses:[], done:false, won:false };

/* ---------- formatting ---------- */
function fmtDist(km){
  const v = store.units==='mi' ? km*0.621371 : km;
  return Math.round(v).toLocaleString('en-US') + (store.units==='mi' ? ' mi' : ' km');
}
function fmtCoord(c){
  return `${Math.abs(c.lat).toFixed(2)}°${c.lat>=0?'N':'S'} ${Math.abs(c.lon).toFixed(2)}°${c.lon>=0?'E':'W'}`;
}
const octant = deg => Math.round(deg/45)%8;
const misses = () => game.guesses.filter(c => c!==game.puzzle.answer).length;
const routeShown = () => game.done || misses()>=HINT_AFTER;

/* ---------- game flow ---------- */
function startDaily(){
  const n=dayNumber(new Date());
  game.mode='daily'; game.n=n; game.puzzle=dailyPuzzle(n);
  const saved=store.days[n];
  game.guesses = saved ? saved.g.map(name => BY_NAME.get(name)).filter(Boolean) : [];
  game.done=!!(saved && saved.done); game.won=!!(saved && saved.won);
  renderAll({ fresh:true });
}
function startPractice(seed, names){
  let p=null, s=seed;
  for (let k=0; !p && k<20; k++){ if (s==null || k>0) s=(Math.random()*4294967296)>>>0; p=makePuzzle(s); }
  game.mode='practice'; game.n=s; game.puzzle=p;
  game.guesses=(names||[]).map(nm => BY_NAME.get(nm)).filter(Boolean);
  game.won=game.guesses.includes(p.answer); game.done=game.won || game.guesses.length>=MAX_GUESSES;
  renderAll({ fresh:true });
}
function submitGuess(c){
  if (game.done) return;
  if (game.guesses.includes(c)){ toast(`You already tried ${c.name}.`); return; }
  game.guesses.push(c);
  const won = c===game.puzzle.answer;
  let finished=false;
  if (won || game.guesses.length>=MAX_GUESSES){ game.done=true; game.won=won; finished=true; if (game.mode==='daily') recordResult(); }
  if (game.mode==='daily'){
    store.days[game.n]={ g:game.guesses.map(x => x.name), done:game.done, won:game.won };
    const keys=Object.keys(store.days).map(Number).sort((a,b) => a-b);
    while (keys.length>60) delete store.days[keys.shift()];
    save();
  }
  renderAll({ fly:finished, newRow:game.guesses.length-1 });
  if (!finished && misses()===HINT_AFTER && !won) toast('Flight path unlocked on the map.');
}
function recordResult(){
  const s=store.stats;
  s.played++;
  if (game.won){
    s.won++; s.streak = s.lastWon===game.n-1 ? s.streak+1 : 1; s.lastWon=game.n; s.max=Math.max(s.max,s.streak);
    s.dist[game.guesses.length-1]++;
  } else { s.streak=0; s.dist[6]++; }
}
function currentStreak(){ const s=store.stats; return s.lastWon>=dayNumber(new Date())-1 ? s.streak : 0; }

/* ---------- rendering ---------- */
function renderAll(opts={}){
  renderHeader(); renderBoard(!!opts.fresh); renderLog(opts.newRow); renderHint(); renderForm(); renderResult();
  MapView.update(opts);
}
function renderHeader(){
  const ed=$('#edition');
  if (game.mode==='daily'){
    const day=new Intl.DateTimeFormat('en-GB',{ weekday:'short', day:'numeric', month:'short' }).format(new Date());
    ed.textContent=`Daily flight #${game.n} · ${day}`;
  } else ed.textContent='Practice flight';
  $('#practice').hidden = game.mode!=='practice';
  $('#practice-text').textContent = "Practice flight. It doesn't count toward your streak.";
  $('#u-km').setAttribute('aria-pressed', store.units==='km');
  $('#u-mi').setAttribute('aria-pressed', store.units==='mi');
}
function renderBoard(animate){
  const p=game.puzzle;
  $('#flight').textContent = game.mode==='daily' ? `MP ${String(game.n).padStart(3,'0')}` : `PX ${String(game.n%1000).padStart(3,'0')}`;
  $('#route-dist').textContent=fmtDist(p.route);
  $('#half-dist').textContent=fmtDist(p.route/2);
  const A=p.a.name.toUpperCase(), B=p.b.name.toUpperCase(), n=Math.max(A.length,B.length,8);
  setFlaps($('#from'),A,n,animate); setFlaps($('#to'),B,n,animate);
  $('#from-sub').textContent=`${p.a.country} · ${fmtCoord(p.a)}`;
  $('#to-sub').textContent=`${p.b.country} · ${fmtCoord(p.b)}`;
}
function setFlaps(el,text,n,animate){
  if (!animate && el.dataset.text===text && el.style.getPropertyValue('--n')==String(n)) return;
  el.dataset.text=text; el.style.setProperty('--n',n); el.setAttribute('aria-label',text);
  el.replaceChildren();
  const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  [...text.padEnd(n,' ')].forEach((ch,i) => {
    const t=document.createElement('span');
    t.className='flap'+(ch===' '?' blank':''); t.setAttribute('aria-hidden','true');
    t.textContent=ch===' '?'':ch; el.append(t);
    if (animate && !reduceMotion && ch!==' '){
      let steps=5+i+Math.floor(Math.random()*5);
      t.textContent=ABC[Math.floor(Math.random()*26)];
      const iv=setInterval(() => { if (--steps<=0){ clearInterval(iv); t.textContent=ch; } else t.textContent=ABC[Math.floor(Math.random()*26)]; }, 55);
    }
  });
}
const ARROW_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l6.5 9h-4.3V21.5H9.8V11.5H5.5z" fill="currentColor"/></svg>';
const TARGET_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>';
function renderLog(newRow){
  const ol=$('#log'), p=game.puzzle; ol.replaceChildren();
  for (let i=0; i<MAX_GUESSES; i++){
    const c=game.guesses[i], li=document.createElement('li');
    if (!c){
      li.className='empty';
      const label = !game.done && i===game.guesses.length ? (i===0 ? 'Your first guess goes here' : 'Next guess') : '';
      li.innerHTML=`<span class="badge">${i+1}</span><span>${label}</span>`;
      ol.append(li); continue;
    }
    const d=distKm(c,p.mid), r=p.rank.get(c.name), t=tierOf(r), hit=c===p.answer, brg=bearingDeg(c,p.mid);
    li.style.setProperty('--tier',`var(--r${t})`);
    if (i===newRow) li.classList.add('fresh');
    const dirLabel = hit ? 'This is the closest capital' : `The halfway point is ${COMPASS[octant(brg)]} of here (${Math.round(brg)}°)`;
    li.innerHTML=`<span class="badge">${i+1}</span>`+
      `<span class="place"><b>${esc(c.name)}</b><small>${esc(c.country)}</small></span>`+
      `<span class="dist">${fmtDist(d)}</span>`+
      `<span class="dir${hit?' hit':''}" style="--deg:${Math.round(brg)}deg" title="${esc(dirLabel)}" role="img" aria-label="${esc(dirLabel)}">${hit?TARGET_SVG:ARROW_SVG}</span>`+
      `<span class="rank" title="Rank among all 196 capitals by distance to the halfway point">#${r}</span>`;
    ol.append(li);
  }
}
function renderHint(){
  const el=$('#hint'), txt=$('#hint-text');
  if (game.done){ el.hidden=true; return; }
  el.hidden=false;
  const m=misses();
  if (m>=HINT_AFTER){ el.classList.add('on'); txt.textContent='Flight path unlocked. The halfway point is in the middle of the magenta line.'; }
  else { el.classList.remove('on'); const left=HINT_AFTER-m; txt.textContent = m===0 ? 'Miss 3 times and the flight path appears on the map.' : `${left} more ${left===1?'miss':'misses'} and the flight path appears on the map.`; }
}
function renderForm(){
  const f=$('#guess-form'); f.hidden=game.done;
  $('#guess').disabled=game.done; $('#guess-btn').disabled=game.done;
}
function renderResult(){
  const box=$('#result');
  if (!game.done){ box.hidden=true; return; }
  box.hidden=false;
  const p=game.puzzle, ans=p.answer;
  $('#result-title').textContent = game.won ? `Touchdown in ${game.guesses.length}/${MAX_GUESSES}` : 'Out of fuel';
  $('#result-answer').innerHTML = game.won
    ? `<b>${esc(ans.name)}</b>, ${esc(ans.country)} is the closest capital to the halfway point, ${fmtDist(p.answerDist)} away.`
    : `The answer was <b>${esc(ans.name)}</b>, ${esc(ans.country)}, ${fmtDist(p.answerDist)} from the halfway point.`;
  const flat=flatMidpoint(p.a,p.b), off=distKm(flat,p.mid);
  const way = p.mid.lat>flat.lat ? 'north' : 'south';
  $('#result-aha').textContent = off>150
    ? `The grey ring is where the middle looks on a flat map. The real halfway point is ${fmtDist(off)} further ${way}, because the shortest route over the globe bends toward the ${way==='north'?'North':'South'} Pole.`
    : `This route is close to north–south or near the equator, so the flat-map middle is almost right this time.`;
  $('#btn-practice').textContent = game.mode==='practice' ? 'Another practice flight' : 'Practice flight';
  $('#share-fallback').hidden=true;
  tick();
}
function shareText(){
  const p=game.puzzle;
  const head = game.mode==='daily' ? `Midpoint #${game.n}` : 'Midpoint (practice)';
  const score = game.won ? `${game.guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const rows = game.guesses.map(c => {
    if (c===p.answer) return `${TIER_EMOJI[1]}🎯`;
    const r=p.rank.get(c.name);
    return `${TIER_EMOJI[tierOf(r)]}${ARROW_EMOJI[octant(bearingDeg(c,p.mid))]} #${r}`;
  });
  return [`${head} ✈️ ${score}`, `${p.a.name} → ${p.b.name}`, ...rows, SITE_URL].filter(Boolean).join('\n');
}
function tick(){
  const now=new Date(), next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  const s=Math.max(0,Math.floor((next-now)/1000));
  const hms=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(v => String(v).padStart(2,'0')).join(':');
  $('#next').textContent=`NEXT DAILY FLIGHT IN ${hms}`;
  if (game.mode==='daily' && game.puzzle && dayNumber(now)!==game.n) startDaily();
}

/* ---------- stats ---------- */
function renderStats(){
  const s=store.stats;
  $('#st-played').textContent=s.played;
  $('#st-win').textContent=s.played ? Math.round(100*s.won/s.played) : 0;
  $('#st-streak').textContent=currentStreak();
  $('#st-max').textContent=s.max;
  const max=Math.max(1,...s.dist), box=$('#st-dist'); box.replaceChildren();
  const todayIdx = game.mode==='daily' && game.done ? (game.won ? game.guesses.length-1 : 6) : -1;
  s.dist.forEach((v,i) => {
    const row=document.createElement('div');
    row.innerHTML=`<span>${i<6?i+1:'X'}</span><span class="bar${i===todayIdx?' today':''}" style="width:${Math.max(8,Math.round(100*v/max))}%">${v}</span>`;
    box.append(row);
  });
}

/* ---------- map ---------- */
const MapView = (() => {
  const wrap=$('#chart'), svgEl=$('#map'), status=$('#chart-status');
  if (!(window.d3 && window.topojson)){
    status.textContent='The map didn’t load, but the game still works.';
    svgEl.setAttribute('viewBox','0 0 100 8');
    ['zoom-in','zoom-out','zoom-reset'].forEach(id => { $('#'+id).hidden=true; });
    return { update(){} };
  }
  const svg=d3.select(svgEl);
  const world=svg.append('g');
  const pSea=world.append('path').attr('class','sea');
  const pGrat=world.append('path').attr('class','grat');
  const pLand=world.append('path').attr('class','land');
  const pBorders=world.append('path').attr('class','borders');
  const pRoute=world.append('path').attr('class','route').attr('display','none');
  const pEdge=world.append('path').attr('class','edge');
  const marks=svg.append('g');
  const planeLayer=svg.append('g');
  const grat=d3.geoGraticule10();
  let W=0, H=0, proj=null, path=null, t=d3.zoomIdentity, land=null, borders=null, centerLon=0, flying=false, pulseNext=false;

  const zoom=d3.zoom().scaleExtent([1,12])
    .filter(ev => {
      if (ev.type==='wheel') return ev.ctrlKey || ev.metaKey;
      if (ev.type.startsWith('touch')) return t.k>1.01 || (ev.touches && ev.touches.length>1);
      return !ev.button;
    })
    .on('zoom', ev => {
      t=ev.transform; world.attr('transform',t);
      svgEl.style.touchAction = t.k>1.01 ? 'none' : 'pan-y';
      drawMarks();
    });
  svg.call(zoom);
  $('#zoom-in').addEventListener('click', () => svg.transition().duration(250).call(zoom.scaleBy,1.8));
  $('#zoom-out').addEventListener('click', () => svg.transition().duration(250).call(zoom.scaleBy,1/1.8));
  $('#zoom-reset').addEventListener('click', () => svg.transition().duration(300).call(zoom.transform,d3.zoomIdentity));
  if (matchMedia('(pointer: coarse)').matches) $('#zoom-tip').textContent='Tap + to zoom, then drag to pan';

  function layout(){
    const oldW=W;
    W=Math.max(280,Math.round(wrap.clientWidth)); H=Math.round(W*0.515);
    svg.attr('viewBox',`0 0 ${W} ${H}`);
    proj=d3.geoNaturalEarth1().rotate([-centerLon,0]).fitExtent([[4,4],[W-4,H-4]],{type:'Sphere'});
    path=d3.geoPath(proj);
    zoom.extent([[0,0],[W,H]]).translateExtent([[0,0],[W,H]]);
    drawBase(); drawRoute();
    // The chart changed width: keep looking at the same place instead of drifting.
    if (oldW && oldW!==W && (t.k!==1 || t.x || t.y)){ const r=W/oldW; svg.call(zoom.transform,d3.zoomIdentity.translate(t.x*r,t.y*r).scale(t.k)); }
    else drawMarks();
  }
  function drawBase(){
    if (!path) return;
    pSea.attr('d',path({type:'Sphere'})); pEdge.attr('d',path({type:'Sphere'})); pGrat.attr('d',path(grat));
    if (land){ pLand.attr('d',path(land)); pBorders.attr('d',path(borders)); }
  }
  const ll = c => [c.lon,c.lat];
  function drawRoute(){
    const p=game.puzzle;
    if (!path || !p || flying) return;
    if (!routeShown()){ pRoute.attr('display','none'); return; }
    pRoute.attr('display',null).classed('hint',!game.done).attr('d',path({type:'LineString',coordinates:[ll(p.a),ll(p.b)]}));
  }
  const xy = c => t.apply(proj(ll(c)));
  function label(g,text,pt,cls,dy,preferLeft){
    const right = preferLeft ? pt[0] < 120 : pt[0] < W-110;
    g.append('text').attr('class','m-label'+(cls?' '+cls:'')).attr('x',right?9:-9).attr('y',dy).attr('text-anchor',right?'start':'end').text(text);
  }
  function drawMarks(){
    marks.selectAll('*').remove();
    const p=game.puzzle; if (!proj || !p) return;
    const reveal = game.done && !flying;
    const answerSouth = p.answer.lat < p.mid.lat;   // put the answer label and the HALFWAY label on opposite sides
    if (reveal){
      const flat=flatMidpoint(p.a,p.b);
      if (distKm(flat,p.mid)>150){
        const pt=xy(flat), g=marks.append('g').attr('class','m-flat').attr('transform',`translate(${pt})`);
        g.append('circle').attr('r',7);
        const mp=xy(p.mid);
        if (Math.hypot(pt[0]-mp[0],pt[1]-mp[1])>46) label(g,'FLAT-MAP MIDDLE',pt,'small',4,true);
        else g.append('title').text('Flat-map middle');
      }
    }
    game.guesses.forEach((c,i) => {
      const pt=xy(c), g=marks.append('g').attr('class','m-guess').attr('transform',`translate(${pt})`);
      g.append('circle').attr('r',8.5).style('fill',`var(--r${tierOf(p.rank.get(c.name))})`);
      g.append('text').text(i+1);
      g.append('title').text(`${i+1}. ${c.name}: ${fmtDist(distKm(c,p.mid))} from halfway`);
    });
    if (reveal){
      const apt=xy(p.answer), ga=marks.append('g').attr('class','m-answer').attr('transform',`translate(${apt})`);
      ga.append('circle').attr('r',13);
      if (!game.won) ga.append('circle').attr('class','core').attr('r',5);
      label(ga,p.answer.name.toUpperCase(),apt,'accent',answerSouth ? 26 : -16);
      const mpt=xy(p.mid), gm=marks.append('g').attr('class','m-mid').attr('transform',`translate(${mpt})`);
      if (pulseNext && !reduceMotion) gm.append('circle').attr('class','pulse').attr('r',9);
      gm.append('circle').attr('class','dot').attr('r',2.6);
      gm.append('path').attr('d','M-11,0H-5M5,0H11M0,-11V-5M0,5V11');
      label(gm,'HALFWAY',mpt,'accent small',answerSouth ? -12 : 20);
      pulseNext=false;
    }
    [p.a,p.b].forEach(c => {
      const pt=xy(c), g=marks.append('g').attr('class','m-end').attr('transform',`translate(${pt})`);
      g.append('circle').attr('r',5.5);
      label(g,c.name.toUpperCase(),pt,'',-8);
    });
  }
  function crossesAntimeridian(p){
    const f=d3.geoInterpolate(ll(p.a),ll(p.b)); let prev=f(0)[0];
    for (let s=1; s<=64; s++){ const lon=f(s/64)[0]; if (Math.abs(lon-prev)>180) return true; prev=lon; }
    return false;
  }
  const PLANE='M0,-9C1,-9 1.6,-7.6 1.6,-6L1.6,-2.2L9,2L9,4L1.6,1.8L1.2,6L3.6,7.8L3.6,9L0,8L-3.6,9L-3.6,7.8L-1.2,6L-1.6,1.8L-9,4L-9,2L-1.6,-2.2L-1.6,-6C-1.6,-7.6 -1,-9 0,-9Z';
  // Zoom so the two capitals, the halfway point and the answer fill the chart.
  function fitReveal(animate){
    const p=game.puzzle, flat=flatMidpoint(p.a,p.b);
    const pts=[p.a,p.b,p.mid,p.answer].concat(distKm(flat,p.mid)>150 ? [flat] : []).map(c => proj(ll(c)));
    const xs=pts.map(q => q[0]), ys=pts.map(q => q[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys), pad=Math.min(80,W*0.12);
    const k=Math.max(1,Math.min(6,(W-2*pad)/Math.max(1,x1-x0),(H-2*pad)/Math.max(1,y1-y0)));
    const raw=d3.zoomIdentity.translate(W/2-k*(x0+x1)/2,H/2-k*(y0+y1)/2).scale(k);
    const target=zoom.constrain()(raw,[[0,0],[W,H]],[[0,0],[W,H]]);
    (animate ? svg.transition().duration(750) : svg).call(zoom.transform,target);
  }
  function fly(){
    const p=game.puzzle;
    if (reduceMotion){ flying=false; pulseNext=true; drawRoute(); drawMarks(); return; }
    flying=true; drawMarks();
    const f=d3.geoInterpolate(ll(p.a),ll(p.b)), dur=1900, t0=performance.now();
    pRoute.attr('display',null).classed('hint',false);
    const plane=planeLayer.append('g').attr('class','plane'); plane.append('path').attr('d',PLANE);
    const ease=d3.easeCubicInOut;
    function frame(now){
      const k=Math.min(1,(now-t0)/dur), s=0.5*ease(k);
      const here=f(s), ahead=f(Math.min(1,s+0.004));
      pRoute.attr('d',path({type:'LineString',coordinates:[ll(p.a),here]}));
      const p1=t.apply(proj(here)), p2=t.apply(proj(ahead));
      const ang=Math.atan2(p2[0]-p1[0],-(p2[1]-p1[1]))*180/Math.PI;
      plane.attr('transform',`translate(${p1}) rotate(${ang})`);
      if (k<1) requestAnimationFrame(frame);
      else { plane.remove(); flying=false; pulseNext=true; drawRoute(); drawMarks(); }
    }
    requestAnimationFrame(frame);
  }
  function update(opts={}){
    const p=game.puzzle; if (!p) return;
    if (opts.fresh){
      centerLon = crossesAntimeridian(p) ? 180 : 0;
      flying=false; planeLayer.selectAll('*').remove();
      layout(); svg.call(zoom.transform,d3.zoomIdentity);
      if (game.done) fitReveal(false);
    } else if (opts.fly){
      // Hold the reveal: zoom to the route first, then fly the plane to the halfway point.
      flying=true; pRoute.attr('display','none'); drawMarks();
      fitReveal(!reduceMotion);
      setTimeout(fly, reduceMotion ? 0 : 780);
    } else { drawRoute(); drawMarks(); }
  }

  let lastW=0;
  new ResizeObserver(() => { const w=Math.round(wrap.clientWidth); if (w && w!==lastW){ lastW=w; layout(); } }).observe(wrap);

  import('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json/+esm')
    .then(mod => {
      const topo=mod.default;
      land=topojson.feature(topo,topo.objects.land);
      // Draw Israel and Palestine as one country, Palestine: no border line between the two shapes.
      const PALESTINE=new Set(['376','275']);
      borders=topojson.mesh(topo,topo.objects.countries,(a,b) => a!==b && !(PALESTINE.has(String(a.id)) && PALESTINE.has(String(b.id))));
      status.textContent=''; drawBase();
    })
    .catch(() => { status.textContent='Coastlines didn’t load, but the game still works.'; });

  return { update };
})();

/* ---------- input & suggestions ---------- */
const input=$('#guess'), list=$('#suggest');
let matches=[], active=-1;
function search(q){
  const k=norm(q); if (!k) return [];
  const out=[];
  for (const c of CAPS){
    let s=9;
    if (c.nk.startsWith(k)) s=0;
    else if (c.ck.startsWith(k) || c.ak.some(a => a.startsWith(k))) s=1;
    else if (c.nk.split(' ').some(w => w.startsWith(k)) || c.ck.split(' ').some(w => w.startsWith(k))) s=2;
    else if (k.length>=3 && (c.nk.includes(k) || c.ck.includes(k))) s=3;
    if (s<9) out.push([s,c]);
  }
  out.sort((x,y) => x[0]-y[0] || x[1].name.localeCompare(y[1].name));
  return out.slice(0,7).map(x => x[1]);
}
function renderSuggest(){
  list.replaceChildren();
  if (!matches.length){ list.hidden=true; input.setAttribute('aria-expanded','false'); input.removeAttribute('aria-activedescendant'); return; }
  matches.forEach((c,i) => {
    const li=document.createElement('li');
    li.id='opt-'+i; li.setAttribute('role','option'); li.setAttribute('aria-selected', i===active ? 'true' : 'false');
    if (game.guesses.includes(c)) li.classList.add('used');
    li.innerHTML=`<span>${esc(c.name)}</span><small>${esc(c.country)}</small>`;
    li.addEventListener('mousedown', e => e.preventDefault());
    li.addEventListener('click', () => choose(c));
    list.append(li);
  });
  list.hidden=false; input.setAttribute('aria-expanded','true');
  if (active>=0) input.setAttribute('aria-activedescendant','opt-'+active);
}
function choose(c){
  input.value=''; matches=[]; active=-1; renderSuggest();
  submitGuess(c);
  if (!game.done) input.focus();
}
input.addEventListener('input', () => { matches=search(input.value); active=matches.length ? 0 : -1; renderSuggest(); });
input.addEventListener('keydown', e => {
  if (e.key==='ArrowDown' && matches.length){ e.preventDefault(); active=(active+1)%matches.length; renderSuggest(); }
  else if (e.key==='ArrowUp' && matches.length){ e.preventDefault(); active=(active-1+matches.length)%matches.length; renderSuggest(); }
  else if (e.key==='Escape'){ matches=[]; active=-1; renderSuggest(); }
});
input.addEventListener('blur', () => setTimeout(() => { matches=[]; active=-1; renderSuggest(); }, 120));
$('#guess-form').addEventListener('submit', e => {
  e.preventDefault();
  if (!input.value.trim()) return;
  const k=norm(input.value);
  const c = matches[active] || CAPS.find(x => x.nk===k || x.ck===k || x.ak.includes(k));
  if (!c){ toast('Pick a capital from the list.'); return; }
  choose(c);
});

/* ---------- buttons & dialogs ---------- */
let toastTimer=null;
function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(() => el.classList.remove('show'),2200); }
$('#btn-share').addEventListener('click', () => {
  const text=shareText();
  const fallback = () => { const ta=$('#share-fallback'); ta.value=text; ta.hidden=false; ta.focus(); ta.select(); toast('Copy is blocked here, so the text is selected for you.'); };
  try { navigator.clipboard.writeText(text).then(() => toast('Result copied. Paste it anywhere.'), fallback); } catch(e){ fallback(); }
});
$('#btn-practice').addEventListener('click', goPractice);

function goPractice(){ startPractice(); window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' }); }
$('#back-daily').addEventListener('click', startDaily);
function setUnits(u){ store.units=u; save(); renderAll({}); }
$('#u-km').addEventListener('click', () => setUnits('km'));
$('#u-mi').addEventListener('click', () => setUnits('mi'));
function openDialog(id){ const d=$(id); if (id==='#dlg-stats') renderStats(); if (d.showModal) d.showModal(); else d.setAttribute('open',''); }
$('#btn-help').addEventListener('click', () => openDialog('#dlg-help'));
$('#btn-stats').addEventListener('click', () => openDialog('#dlg-stats'));
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target===d || e.target.closest('[data-close]')) d.close ? d.close() : d.removeAttribute('open'); });
});
setInterval(tick,1000);

/* ---------- start ---------- */
startDaily();
})();
