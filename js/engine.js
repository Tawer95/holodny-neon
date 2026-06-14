/* ============================================================
   ДВИЖОК: рендер, выборы, параметры, сохранение, клавиатура
   ============================================================ */
const $ = q => document.querySelector(q);
const elText = $('#textBox'), elChoices = $('#choiceBox'),
      elScene = $('#sceneSvg'), elWrap = $('#sceneWrap'), elCap = $('#sceneCap'),
      elLoc = $('#hdrLoc'), elTime = $('#hdrTime'),
      elCr = $('#vCr'), elHp = $('#vHp'), elCl = $('#vCl'), elMm = $('#vMm'),
      rowMm = $('#srMm'), elInv = $('#invBox'), elTag = $('#nodeTag');

elTag.textContent = '«ЭРЕБУС» · 3316';

let animOn = true;

function flash(key){
  const map = { cr:'#srCr', hp:'#srHp', cl:'#srCl', mm:'#srMm' };
  if(key==='inv'){
    elInv.querySelectorAll('.inv-item').forEach(x=>{ x.classList.remove('flash'); void x.offsetWidth; x.classList.add('flash'); });
    return;
  }
  const row = $(map[key]); if(!row) return;
  row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
}

function updateStats(){
  elCr.textContent = S.cr;
  elHp.textContent = S.hp;
  elHp.classList.toggle('hp-low', S.hp<=35);
  elCl.textContent = nClues()+'/'+CLUE_TOTAL;
  if(nMem()>0){ rowMm.style.display='flex'; elMm.textContent = nMem()+'/4'; }
  else rowMm.style.display='none';
  // инвентарь
  elInv.innerHTML='';
  if(S.items.length===0){
    elInv.innerHTML = '<div class="inv-empty">пусто — только плащ и упрямство</div>';
  } else {
    for(const it of S.items){
      const lab = ITEM_LABELS[it];
      const div = document.createElement('div');
      div.className='inv-item';
      div.dataset.item = it;
      div.textContent = (typeof lab==='function') ? lab(S) : (lab||it);
      elInv.appendChild(div);
    }
  }
  const fx=[...new Set(S._fx)]; S._fx.length=0;
  fx.forEach(flash);
}

function setScene(key, capText){
  elWrap.className = 'scene-wrap sc-'+key;
  elScene.innerHTML = SCENES[key] || SCENES.end;
  elCap.textContent = capText || '';
}

function renderText(html){
  elText.classList.toggle('anim', animOn);
  elText.innerHTML = html;
  if(animOn){
    let i=0;
    elText.querySelectorAll('p, .sysline, .endcap').forEach(ch=>{
      ch.style.animationDelay = (i*0.12)+'s'; i++;
    });
  }
  elText.scrollTop = 0;
}

function choiceLabel(c){ return (typeof c.t==='function') ? c.t(S) : c.t; }

function renderChoices(node){
  elChoices.innerHTML='';
  let list;
  if(node.ending){
    list = [
      { t:'Начать заново', go:'__restart' },
      { t:'На титульный экран', go:'__title' }
    ];
  } else {
    list = node.choices.filter(c => !c.if || c.if(S));
  }
  let num=1;
  for(const c of list){
    const div=document.createElement('div');
    const locked = c.need && !c.need(S);
    div.className='choice'+(locked?' locked':'');
    const n=document.createElement('span'); n.className='num'; n.textContent=num+'.';
    const m=document.createElement('span'); m.className='mark'; m.textContent='▸';
    const t=document.createElement('span'); t.innerHTML=choiceLabel(c);
    div.append(n,m,t);
    if(locked && c.hint){
      const h=document.createElement('span'); h.className='hint'; h.textContent=' — '+c.hint;
      div.appendChild(h);
    }
    if(!locked){
      div.addEventListener('click', ()=>pick(c));
      div.dataset.key = num;
    }
    elChoices.appendChild(div);
    num++;
  }
}

function pick(c){
  if(c.go==='__restart'){ restart(); return; }
  if(c.go==='__title'){ S=freshState(); $('#ovStart').classList.remove('hidden'); return; }
  if(c.act) c.act(S);
  let target = (typeof c.go==='function') ? c.go(S) : c.go;
  if(S.forceGo){ target=S.forceGo; S.forceGo=null; }
  render(target);
}

function render(id){
  const node = N[id];
  if(!node){ console.error('нет узла', id); return; }
  S.node=id;
  if(node.enter) node.enter(S);
  if(S.forceGo){ const t=S.forceGo; S.forceGo=null; return render(t); }
  setScene(node.scene||'end', node.loc||'');
  elLoc.textContent = node.loc || 'СТАНЦИЯ «ЭРЕБУС»';
  elTime.textContent = node.time || timeNow();
  let html='';
  if(node.ending && node.cap){
    html += `<div class="endcap ${node.cap.cls}"><span class="verdict">— ${node.cap.verdict} —</span><span class="etitle">${node.cap.title}</span></div>`;
  }
  const body = (typeof node.text==='function') ? node.text(S) : node.text;
  html += body||'';
  renderText(html);
  markRaces(elText);
  renderChoices(node);
  updateStats();
  if(node.puzzle) startPuzzle(node); else endPuzzle();
}

function restart(){
  S=freshState();
  $('#ovStart').classList.add('hidden');
  render('n_start');
}

/* --- код сохранения --- */
function saveCode(){
  const pack={v:1, node:S.node, cr:S.cr, hp:S.hp, ch:S.charges,
              c:S.clues, m:S.mem, i:S.items, f:S.f, t:S.tick};
  return btoa(unescape(encodeURIComponent(JSON.stringify(pack))));
}
function loadCode(str){
  const pack = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
  if(!pack || pack.v!==1 || !N[pack.node]) throw new Error('bad');
  S=freshState();
  S.node=pack.node; S.cr=pack.cr|0; S.hp=pack.hp|0; S.charges=pack.ch|0;
  S.clues=Array.isArray(pack.c)?pack.c:[]; S.mem=Array.isArray(pack.m)?pack.m:[];
  S.items=Array.isArray(pack.i)?pack.i:[]; S.f=pack.f||{}; S.tick=pack.t|0;
  $('#ovStart').classList.add('hidden');
  $('#ovCode').classList.add('hidden');
  render(S.node);
}

/* --- кнопки --- */
$('#btnStart').addEventListener('click', restart);
$('#btnLoadFromStart').addEventListener('click', ()=>{ openCode(); });
$('#btnExit').addEventListener('click', ()=>{ $('#ovStart').classList.remove('hidden'); });
$('#btnAnim').addEventListener('click', e=>{
  animOn=!animOn;
  e.target.textContent = animOn ? 'Текст: плавно' : 'Текст: мгновенно';
  elText.classList.toggle('anim', animOn);
});
const THEMES=['','th-green','th-amber']; let themeIdx=0;
$('#btnTheme').addEventListener('click', ()=>{
  themeIdx=(themeIdx+1)%THEMES.length;
  document.body.className=THEMES[themeIdx];
});
$('#btnSound').addEventListener('click', e=>{
  soundOn=!soundOn;
  e.target.textContent = soundOn ? 'Звук: вкл' : 'Звук: выкл';
});
function openCode(){
  $('#codeOut').value = saveCode();
  $('#codeErr').textContent='';
  $('#codeIn').value='';
  $('#ovCode').classList.remove('hidden');
}
$('#btnCode').addEventListener('click', openCode);
$('#btnCodeClose').addEventListener('click', ()=>$('#ovCode').classList.add('hidden'));
$('#btnCodeLoad').addEventListener('click', ()=>{
  try{ loadCode($('#codeIn').value); }
  catch(e){ $('#codeErr').textContent='Код не читается. Проверьте, что скопировали целиком.'; }
});

/* --- рестарт по R с подтверждением --- */
let armT=null;
function armRestart(){
  const b=$('#btnRestart');
  if(b.classList.contains('armed')){ clearTimeout(armT); b.classList.remove('armed'); b.textContent='Заново [R]'; restart(); return; }
  b.classList.add('armed'); b.textContent='Точно? Ещё раз [R]';
  armT=setTimeout(()=>{ b.classList.remove('armed'); b.textContent='Заново [R]'; }, 2600);
}
$('#btnRestart').addEventListener('click', armRestart);

/* --- клавиатура --- */
document.addEventListener('keydown', e=>{
  if(!$('#ovCode').classList.contains('hidden')){
    if(e.key==='Escape') $('#ovCode').classList.add('hidden');
    return;
  }
  if(!$('#ovStart').classList.contains('hidden')){
    if(e.key==='Enter') restart();
    return;
  }
  if(puzzleActive){
    if(e.key==='ArrowLeft'){  pzMove('left');  e.preventDefault(); return; }
    if(e.key==='ArrowRight'){ pzMove('right'); e.preventDefault(); return; }
    if(e.key==='ArrowUp'){    pzMove('up');    e.preventDefault(); return; }
    if(e.key==='ArrowDown'){  pzMove('down');  e.preventDefault(); return; }
    if(e.key===' ' || e.code==='Space'){ if(pz && pz.def.axis3) pzMove('phase'); else if(pz && pz.def.probe) pzMove('probe'); e.preventDefault(); return; }
    if(e.key==='Enter'){      pzSubmit();      e.preventDefault(); return; }
    /* R и цифры (escape-выбор «Отступить») проваливаются ниже */
  }
  if(e.key==='r' || e.key==='R' || e.key==='к' || e.key==='К'){ armRestart(); return; }
  if(/^[1-9]$/.test(e.key)){
    const el=elChoices.querySelector('.choice[data-key="'+e.key+'"]');
    if(el){ el.classList.add('kb'); setTimeout(()=>el.click(),90); }
    return;
  }
  if(e.key==='Enter'){
    const opts=elChoices.querySelectorAll('.choice[data-key]');
    if(opts.length===1) opts[0].click();
  }
});

/* ============================================================
   МИНИ-ИГРЫ: стрелки двигают, Enter сверяет с target.
   Верно → render(go); неверно → вся сцена краснеет + бип «неверно» (без послотовой подсказки).
   Решается по подсказке в тексте узла. Состояние транзиентное (не в S), решение → флаг в S.f.
   ============================================================ */
let soundOn = true;
function beep(ok, level, tone){
  if(!soundOn) return;
  try{
    const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
    const ac = beep.ac || (beep.ac = new AC());
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g); g.connect(ac.destination);
    const lv = Math.max(0, Math.min(1, level||0));
    o.type = tone || (ok ? 'sine' : 'square');
    o.frequency.value = ok ? (560 + lv*360) : (110 + lv*120);   // щелчок растёт по прогрессу, провал — по тревоге
    g.gain.setValueAtTime(0.06, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (ok?0.18:0.26));
    o.start(); o.stop(ac.currentTime + (ok?0.20:0.28));
  }catch(e){}
}

let puzzleActive = false, pz = null;   // pz = { def, vals:[...], cur, done:[], heat }

const PZ = {
  /* ЗАМОК — взлом по слуху: прозвонка (Space) находит закушенный штифт; ставим только его */
  lock(vals, cur, p){
    const done = p ? p.done : [], pr = (p && p.probe) || null;
    const bindNext = p && p.def.target[done.length] ? p.def.target[done.length][0] : -1;
    let s = `<rect width="360" height="240" fill="var(--sc-bg)"/>`;
    s += `<text x="180" y="30" text-anchor="middle" font-family="Verdana" font-size="10" letter-spacing="3" fill="var(--sc2)">ЛИЧИНКА · ПРОБЕЛ — ПРОСЛУШАТЬ · ${done.length}/${vals.length}</text>`;
    s += `<rect x="56" y="48" width="248" height="150" fill="none" stroke="var(--sc2)" stroke-width="2"/>`;
    const x0 = 360/2 - (vals.length-1)*28;
    for(let i=0;i<vals.length;i++){
      const x = x0 + i*56, v = vals[i], active = (i===cur), set = done.includes(i);
      const probed = pr && pr.slot===i;
      const col = set ? '#86e09a' : (active ? 'var(--sc1)' : 'var(--sc2)');
      s += `<line x1="${x}" y1="58" x2="${x}" y2="186" stroke="${col}" stroke-width="1.4" opacity=".45"/>`;
      const topY = 174 - v*32;
      let anim = '';
      if(probed && pr.type==='bind') anim = `<animate attributeName="x" values="${x-13};${x-11};${x-13}" dur="0.28s" repeatCount="3"/>`;
      s += `<g filter="${active||set||probed?'url(#glow)':''}"><rect x="${x-12}" y="${topY}" width="24" height="${186-topY}" rx="2" fill="none" stroke="${probed&&pr.type==='bind'?'#ffe08a':col}" stroke-width="2.4">${anim}</rect></g>`;
      if(set) s += `<path d="M${x-6} 180 l4 5 l7 -10" fill="none" stroke="#86e09a" stroke-width="2"/>`;
      if(active && !set) s += `<path d="M${x-7} 42 L${x+7} 42 L${x} 52 Z" fill="var(--sc1)"/>`;
      if(probed){
        const FEEL=['ЕДВА','В МЕРУ','ТУГО','ДО ЗВОНА'];
        const lab = pr.type==='bind' ? ('ЗАКУШЕН · '+FEEL[pr.depth]) : 'свободен';
        const lc = pr.type==='bind'?'#ffe08a':'var(--sc2)';
        s += `<text x="${x}" y="206" text-anchor="middle" font-family="Verdana" font-size="7" fill="${lc}">${lab}</text>`;
      }
    }
    return s;
  },
  /* ПРОВОДА — мультиметр: прозвонка (Space) читает состояние; рез реле гасит зависимые */
  wires(vals, cur, p){
    const cols = ['#ff5e57','#6fc3ff','#86e09a','#ffc25e','#c89bff'];
    const names = ['КРАСНЫЙ','СИНИЙ','ЗЕЛЁНЫЙ','ЖЁЛТЫЙ','ФИОЛЕТ.'];
    const done = p ? p.done : [], wire = (p && p.wire) || [], pr = (p && p.probe) || null;
    const PL = {live:'ПОД ТОКОМ',dead:'ОБЕСТОЧЕНА',relay:'РЕЛЕ',trap:'ОБЩИЙ — НЕ ТРОГАЙ',dummy:'ПУСТЫШКА'};
    let s = `<rect width="360" height="240" fill="var(--sc-bg)"/>`;
    s += `<text x="180" y="24" text-anchor="middle" font-family="Verdana" font-size="9" letter-spacing="2" fill="var(--sc2)">ЖГУТ ТУРЕЛИ · ПРОБЕЛ — ТЕСТЕР · ENTER ⏎ — РЕЗАТЬ</text>`;
    s += `<rect x="30" y="34" width="300" height="170" fill="none" stroke="var(--sc2)" stroke-width="2"/>`;
    for(let i=0;i<vals.length;i++){
      const y = 56 + i*28, cut = vals[i]===1, active = (i===cur), set = done.includes(i), w = active?5:3;
      const st = wire[i], probed = pr && pr.slot===i;
      const ord = done.indexOf(i);
      const liveAnim = (probed && (st==='live'||st==='trap')) ? `<animate attributeName="opacity" values="1;0.35;1" dur="0.4s" repeatCount="3"/>` : '';
      if(cut){
        s += `<line x1="40" y1="${y}" x2="150" y2="${y}" stroke="${cols[i]}" stroke-width="${w}"/>`;
        s += `<line x1="210" y1="${y}" x2="320" y2="${y}" stroke="${cols[i]}" stroke-width="${w}"/>`;
        s += `<path d="M152 ${y-6} l8 12 M162 ${y-6} l-8 12" stroke="${set?'#86e09a':'var(--sc1)'}" stroke-width="1.4"/>`;
      } else {
        s += `<line x1="40" y1="${y}" x2="320" y2="${y}" stroke="${cols[i]}" stroke-width="${w}" opacity="${st==='dead'?0.4:1}">${liveAnim}</line>`;
      }
      if(set) s += `<text x="180" y="${y-2}" text-anchor="middle" font-family="Verdana" font-size="8" fill="#86e09a">${ord+1}</text>`;
      s += `<text x="324" y="${y+3}" font-family="Verdana" font-size="7" fill="${active?'var(--sc1)':'var(--sc2)'}">${names[i]}</text>`;
      if(active) s += `<path d="M26 ${y-6} l-9 6 l9 6 z" fill="var(--sc1)"/>`;
      if(probed && st){
        const pc = st==='dead'?'#86e09a':st==='relay'?'#ffe08a':(st==='live'||st==='trap')?'#ff8a85':'var(--sc2)';
        s += `<text x="46" y="${y-5}" font-family="Verdana" font-size="7" fill="${pc}">${PL[st]||''}</text>`;
      }
    }
    return s;
  },
  /* ГЛОБУС — тепло-сонар: яркость колонии растёт по близости; реперы-созвездия как опора */
  globe(vals, cur, p){
    const LON=8, LAT=6, lon=vals[0], lat=vals[1];
    const ax3 = (p && p.def.axis3) ? p.def.axis3 : 0;
    const phase = ax3 ? (vals[2]||0) : 0;
    const t = p.def.target;
    const PHN = ['РАССВЕТ','ДЕНЬ','ЗАКАТ'];
    const cx=176, cy=118, R=76;
    const proj = (sec,rin)=>{ const a=(sec/LON)*Math.PI*2, b=((rin/(LAT-1))-0.5)*Math.PI*0.85; return { x:cx+R*Math.cos(b)*Math.sin(a), y:cy+R*Math.sin(b), front:Math.cos(a)>0 }; };
    const ds=Math.min(Math.abs(lon-t[0]),LON-Math.abs(lon-t[0])), dr=Math.abs(lat-t[1]), dp=ax3?Math.abs(phase-t[2]):0;
    const warm = 1 - Math.min(1,(ds+dr+dp)/(LON/2+LAT+(ax3||1)));
    let s = `<rect width="360" height="240" fill="var(--sc-bg)"/>`;
    s += `<text x="176" y="20" text-anchor="middle" font-family="Verdana" font-size="9" letter-spacing="1" fill="var(--sc2)">ГЛОБУС КАССАНДРЫ · ←→ СЕКТОР ↑↓ КОЛЬЦО${ax3?' · ПРОБЕЛ ФАЗА':''}</text>`;
    if(ax3){
      const sunX = cx - 92 + phase*92, sunY = 40 + (phase===1?-6:6), pOk = phase===t[2];
      s += `<path d="M${cx-92} 46 Q${cx} 24 ${cx+92} 46" fill="none" stroke="var(--sc2)" stroke-width="1" opacity=".4"/>`;
      s += `<g filter="${pOk?'url(#glow)':''}"><circle cx="${sunX}" cy="${sunY}" r="5" fill="${pOk?'#ffe08a':'none'}" stroke="#ffe08a" stroke-width="1.4"/></g>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--sc2)" stroke-width="2"/>`;
    for(let j=1;j<LAT;j++){ const yy=cy-R+2*R*j/LAT, w=Math.sqrt(Math.max(0,R*R-(yy-cy)*(yy-cy))); s+=`<line x1="${cx-w}" y1="${yy.toFixed(1)}" x2="${cx+w}" y2="${yy.toFixed(1)}" stroke="var(--sc2)" stroke-width="1" opacity=".3"/>`; }
    for(let k=0;k<LON;k++){ const ph=(k/LON)*Math.PI*2 + (lon/LON)*Math.PI*2; const rx=Math.abs(R*Math.cos(ph)); s+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${R}" fill="none" stroke="var(--sc2)" stroke-width="1" opacity="${Math.cos(ph)>0?0.35:0.1}"/>`; }
    // реперы-созвездия (видны всегда; на обороте — тусклее)
    (p.def.refs||[]).forEach(rf=>{ const q=proj(rf.sector,rf.ring), op=q.front?1:0.3; s+=`<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="2.4" fill="#bcd2e0" opacity="${op}"/><text x="${q.x.toFixed(1)}" y="${(q.y-6).toFixed(1)}" text-anchor="middle" font-family="Verdana" font-size="7" fill="#bcd2e0" opacity="${op}">${rf.name}</text>`; });
    // прицел
    s += `<circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="var(--sc1)" stroke-width="1.2" opacity=".6"/><line x1="${cx-15}" y1="${cy}" x2="${cx+15}" y2="${cy}" stroke="var(--sc1)" stroke-width="1" opacity=".45"/><line x1="${cx}" y1="${cy-15}" x2="${cx}" y2="${cy+15}" stroke="var(--sc1)" stroke-width="1" opacity=".45"/>`;
    // маркер-колония — разгорается по теплу
    const m=proj(lon,lat), exact = warm>=1;
    if(warm>0.55){ const rr=(3+warm*4).toFixed(1); s += `<g filter="url(#glow)"><circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="${rr}" fill="var(--sc1)" opacity="${(0.4+warm*0.6).toFixed(2)}"/></g>`; if(exact) s+=`<circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="9" fill="none" stroke="#ffe08a" stroke-width="1.5"><animate attributeName="r" values="7;11;7" dur="0.7s" repeatCount="indefinite"/></circle>`; }
    else s += `<circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="4" fill="none" stroke="var(--sc1)" stroke-width="1.2" opacity="0.25" stroke-dasharray="2 2"/>`;
    s += `<text x="176" y="214" text-anchor="middle" font-family="Verdana" font-size="9" letter-spacing="1" fill="var(--sc2)">СЕКТОР ${lon+1} · КОЛЬЦО ${lat+1}${ax3?' · '+PHN[phase]:''}</text>`;
    s += `<text x="176" y="230" text-anchor="middle" font-family="Verdana" font-size="7" letter-spacing="2" fill="${warm>0.8?'#ffe08a':'var(--sc2)'}">СОНАР ${'▮'.repeat(Math.round(warm*8)).padEnd(8,'▯')}</text>`;
    return s;
  },
  /* ШИФР — сейфовый набор: один диск, смена руки + проскок, щелчок на верной цифре */
  cipher(vals, cur, p){
    const cx=130, cy=112, R=74;
    const pos = p ? (p.dialPos||0) : 0, done = p ? p.done : [];
    const target = p ? p.def.target : [[0,'R']];
    const stepN = done.length, step = target[stepN] || null;
    const dir = p && p.dialDir;
    const full = stepN===0 || (p && p.stepRot>=10);
    let s = `<rect width="360" height="240" fill="var(--sc-bg)"/>`;
    s += `<text x="180" y="22" text-anchor="middle" font-family="Verdana" font-size="9" letter-spacing="1" fill="var(--sc2)">СЕЙФ-ЗАМОК · ←→ КРУТИТЬ · ENTER ⏎ — ПОЙМАТЬ ЦИФРУ</text>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--sc2)" stroke-width="2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R-10}" fill="none" stroke="var(--sc2)" stroke-width="1" opacity=".4"/>`;
    for(let n=0;n<10;n++){
      const a=((n-pos)/10)*Math.PI*2 - Math.PI/2;
      const x=cx+(R-22)*Math.cos(a), y=cy+(R-22)*Math.sin(a);
      const top = (n===pos);
      s += `<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-family="Consolas, monospace" font-size="${top?20:13}" fill="${top?'var(--sc1)':'var(--sc2)'}" filter="${top?'url(#glow)':''}">${n}</text>`;
    }
    // указатель сверху
    s += `<path d="M${cx-7} ${cy-R-2} L${cx+7} ${cy-R-2} L${cx} ${cy-R+10} Z" fill="var(--sc1)"/>`;
    // требуемое направление + индикатор оборота
    if(step){
      const arc = step[1]==='R' ? 'M-13 -4 A13 13 0 1 1 -4 13' : 'M13 -4 A13 13 0 1 0 4 13';
      const head = step[1]==='R' ? '<path d="M-4 13 l-6 -1 l4 5 z" fill="#ffe08a"/>' : '<path d="M4 13 l6 -1 l-4 5 z" fill="#ffe08a"/>';
      s += `<g transform="translate(${cx},${cy})" stroke="#ffe08a" stroke-width="2" fill="none"><path d="${arc}"/>${head}</g>`;
      s += `<text x="${cx}" y="${cy+40}" text-anchor="middle" font-family="Verdana" font-size="7" fill="${full?'#86e09a':'var(--sc2)'}">${stepN===0?'НАБОР':(full?'ОБОРОТ СДЕЛАН':'КРУТИ ОБОРОТ')}</text>`;
    }
    // окна набранного
    s += `<text x="278" y="56" text-anchor="middle" font-family="Verdana" font-size="8" letter-spacing="2" fill="var(--sc2)">КОД</text>`;
    for(let i=0;i<target.length;i++){
      const bx=248+i*30, on=i<done.length, curw=i===done.length;
      s += `<rect x="${bx}" y="66" width="24" height="30" fill="none" stroke="${curw?'var(--sc1)':'var(--sc2)'}" stroke-width="${curw?2:1}"/>`;
      s += `<text x="${bx+12}" y="88" text-anchor="middle" font-family="Consolas, monospace" font-size="18" fill="${on?'#86e09a':'var(--sc2)'}">${on?done[i]:(curw?pos:'·')}</text>`;
    }
    s += `<text x="278" y="120" text-anchor="middle" font-family="Verdana" font-size="7" fill="var(--sc2)">рука: ${dir==='R'?'⟳':dir==='L'?'⟲':'—'}</text>`;
    return s;
  }
};

function pzHeatOverlay(){
  if(!pz.def.heatMax) return '';
  const h = pz.heat, max = pz.def.heatMax;
  let s = '';
  const op = (h/max)*0.42;
  if(op>0) s += `<rect width="360" height="240" fill="#ff2a2a" opacity="${op.toFixed(3)}" pointer-events="none"/>`;
  s += `<text x="14" y="232" font-family="Verdana" font-size="7" letter-spacing="1" fill="#ff8a85">ТРЕВОГА</text>`;
  for(let i=0;i<max;i++){
    s += `<rect x="${58+i*13}" y="225" width="10" height="8" fill="${i<h?'#ff5e57':'none'}" stroke="#ff5e5788" stroke-width="1"/>`;
  }
  return s;
}
function pzStart(){ return pz.def.start ? pz.def.start.slice() : pz.def.slots.map(()=>0); }
function drawPuzzle(){ elScene.innerHTML = SVGDEFS + PZ[pz.def.kind](pz.vals, pz.cur, pz) + pzHeatOverlay(); }

function startPuzzle(node){
  const def = node.puzzle;
  pz = { def, vals: def.start ? def.start.slice() : def.slots.map(()=>0), cur:0, done:[], heat:0, probe:null };
  if(def.axis3) pz.vals.push(0);                 // 3-я шкала (фаза) для globe
  if(def.live) pz.wire = def.live.slice();        // динамические состояния жил (провода)
  if(def.dial){ pz.dialPos=0; pz.dialDir=null; pz.stepRot=0; }   // сейф-диск (шифр)
  puzzleActive = true;
  if(window.MUSIC) MUSIC.duck(true);             // приглушить фон, чтобы не мешать аудио-подсказкам игры
  syncPad();
  drawPuzzle();
  pzPad.classList.remove('hidden');
}
function endPuzzle(){ puzzleActive=false; pz=null; if(pzPad) pzPad.classList.add('hidden'); if(window.MUSIC) MUSIC.duck(false); }

/* прозвонка (Space): замок — закушенный штифт; провода — состояние жилы */
function pzProbe(){
  const def = pz.def;
  if(def.live){
    const st = pz.wire[pz.cur]; pz.probe = {slot:pz.cur, type:st};
    if(st==='relay'){ beep(true,0.9,'triangle'); setTimeout(()=>beep(true,0.95,'triangle'),90); }
    else if(st==='dead') beep(true,0.65,'sine');
    else beep(false,0.2,'square');                // под током / общий
  } else {
    const bind = def.target[pz.done.length];
    const isBind = bind && pz.cur===bind[0];
    pz.probe = {slot:pz.cur, type: isBind ? 'bind' : 'free', depth: isBind ? bind[1] : -1};
    if(isBind) beep(true, bind[1]/3, 'triangle');     // тон растёт с глубиной закуса
    else beep(false,0.15,'square');
  }
}
/* сонар (globe): бип тем выше, чем ближе наводка к цели */
function pzSonar(){
  const t=pz.def.target, mod=pz.def.slots;
  const ds=Math.min(Math.abs(pz.vals[0]-t[0]),mod[0]-Math.abs(pz.vals[0]-t[0]));
  const dr=Math.abs(pz.vals[1]-t[1]), dp=pz.def.axis3?Math.abs((pz.vals[2]||0)-t[2]):0;
  const warm=1-Math.min(1,(ds+dr+dp)/(mod[0]/2+mod[1]+(pz.def.axis3||1)));
  beep(true, warm, 'sine');
}
/* сейф-диск (cipher): крутим, ловим щелчок на верной цифре в верную сторону */
function pzDial(dir){
  if(dir!=='left' && dir!=='right') return;
  pz.dialPos = (pz.dialPos + (dir==='right'?1:9))%10;
  pz.dialDir = dir==='right'?'R':'L';
  pz.stepRot = (pz.stepRot||0)+1;
  const step = pz.def.target[pz.done.length];
  const full = pz.done.length===0 || pz.stepRot>=10;
  if(step && pz.dialPos===step[0] && pz.dialDir===step[1]){
    if(full) beep(true,0.85,'sine');      // звонкий — оборот сделан, готов к Enter
    else beep(true,0.3,'triangle');       // дразнит — рано, крути оборот
  } else beep(true,0.1,'triangle');       // сухой тик
}

function pzMove(dir){
  if(!puzzleActive) return;
  const def = pz.def, mod = def.slots;
  if(def.dial){ pzDial(dir); drawPuzzle(); return; }
  if(dir==='probe'){ if(def.probe) pzProbe(); drawPuzzle(); return; }
  if(def.controls==='axes'){
    if(dir==='left')  pz.vals[0]=(pz.vals[0]+mod[0]-1)%mod[0];
    if(dir==='right') pz.vals[0]=(pz.vals[0]+1)%mod[0];
    if(dir==='up')    pz.vals[1]=(pz.vals[1]+1)%mod[1];
    if(dir==='down')  pz.vals[1]=(pz.vals[1]+mod[1]-1)%mod[1];
    if(dir==='phase' && def.axis3) pz.vals[2]=(pz.vals[2]+1)%def.axis3;
    if(def.warm) pzSonar();
  } else {
    if(dir==='left')  pz.cur=(pz.cur+mod.length-1)%mod.length;
    if(dir==='right') pz.cur=(pz.cur+1)%mod.length;
    if(!def.live){                                 // замок: высота штифта (провода режутся по Enter)
      const locked = def.seq && pz.done.includes(pz.cur);
      if(dir==='up'   && !locked) pz.vals[pz.cur]=(pz.vals[pz.cur]+1)%mod[pz.cur];
      if(dir==='down' && !locked) pz.vals[pz.cur]=(pz.vals[pz.cur]+mod[pz.cur]-1)%mod[pz.cur];
    }
    if((dir==='left'||dir==='right') && def.probe) pz.probe=null;   // ушёл со слота — прозвон стух
  }
  drawPuzzle();
}

function pzWin(){
  beep(true, 1);
  const go = pz.def.go, flag = pz.def.solvedFlag;
  if(flag) S.f[flag]=1;
  endPuzzle();
  render(go);
}
function pzFail(){
  if(pz.def.heatMax) pz.heat = Math.min(pz.def.heatMax, pz.heat+1);
  beep(false, pz.def.heatMax ? pz.heat/pz.def.heatMax : 0);
  if(pz.def.dial){ pz.done=[]; pz.stepRot=0; }
  else if(pz.def.live){ pz.done=[]; pz.vals=pzStart(); pz.wire=pz.def.live.slice(); }
  else if(pz.def.seq){ pz.done=[]; pz.vals=pzStart(); pz.cur=0; }
  pz.probe=null;
  drawPuzzle();
  elWrap.classList.add('pz-wrong');
  setTimeout(()=>elWrap.classList.remove('pz-wrong'), 440);
}
function pzSubmit(){
  if(!puzzleActive || !pz) return;
  const def = pz.def;
  if(def.dial){                                    // ШИФР: поймать цифру в верную сторону + проскок
    const step = def.target[pz.done.length];
    const full = pz.done.length===0 || pz.stepRot>=10;
    if(step && pz.dialPos===step[0] && pz.dialDir===step[1] && full){
      pz.done.push(pz.dialPos); pz.stepRot=0;
      beep(true, pz.done.length/def.target.length, 'sine');
      if(pz.done.length===def.target.length){ pzWin(); return; }
      drawPuzzle();
    } else { pzFail(); }
    return;
  }
  if(def.live){                                    // ПРОВОДА: режем реле/обесточенное; среди мёртвых порядок свободен
    const remaining = def.target.map(t=>t[0]).filter(i=>!pz.done.includes(i));
    const st = pz.wire[pz.cur];
    if(remaining.includes(pz.cur) && (st==='dead' || st==='relay')){
      pz.vals[pz.cur]=1; pz.done.push(pz.cur);
      if(def.relayFrees && def.relayFrees[pz.cur]) def.relayFrees[pz.cur].forEach(i=>{ if(pz.wire[i]==='live') pz.wire[i]='dead'; });
      pz.probe=null;
      beep(true, pz.done.length/def.target.length, 'sine');
      if(pz.done.length===def.target.length){ pzWin(); return; }
      drawPuzzle();
    } else { pzFail(); }   // живую/ловушку/пустышку или не вовремя — срыв
    return;
  }
  if(def.seq){                                     // ЗАМОК: посадить закушенный штифт
    if(pz.done.includes(pz.cur)) return;
    const step = def.target[pz.done.length];
    if(step && pz.cur===step[0] && pz.vals[pz.cur]===step[1]){
      pz.done.push(pz.cur); pz.probe=null;
      beep(true, pz.done.length/def.target.length, 'triangle');
      if(pz.done.length===def.target.length){ pzWin(); return; }
      drawPuzzle();
    } else { pzFail(); }
    return;
  }
  const t = def.target;                            // ГЛОБУС: цельная сверка
  const ok = pz.vals.length===t.length && pz.vals.every((v,i)=>v===t[i]);
  if(ok) pzWin(); else pzFail();
}

/* экранный пад (тач + мышь) */
const pzPad = document.createElement('div');
pzPad.className = 'pz-pad hidden';
pzPad.innerHTML = `
  <div class="pz-hint" id="pzHint"></div>
  <button class="pz-b" data-d="up">▲</button>
  <div class="pz-row">
    <button class="pz-b" data-d="left">◀</button>
    <button class="pz-b pz-ok" data-d="ok" id="pzOk">ПРОВЕРИТЬ ⏎</button>
    <button class="pz-b" data-d="right">▶</button>
  </div>
  <div class="pz-row">
    <button class="pz-b" data-d="down">▼</button>
    <button class="pz-b pz-phase" data-d="phase" id="pzCtx">ФАЗА</button>
  </div>`;
document.body.appendChild(pzPad);
const pzHint = pzPad.querySelector('#pzHint'), pzOk = pzPad.querySelector('#pzOk'), pzCtx = pzPad.querySelector('#pzCtx');
function syncPad(){
  const def = pz && pz.def;
  let hint, ok='ПРОВЕРИТЬ ⏎', ctx=null;   // ctx = {label, d} или null (скрыта)
  if(def && def.dial){
    hint = 'СЕЙФ · ←→ КРУТИТЬ ДИСК · ENTER ⏎ — ПОЙМАТЬ ЦИФРУ'; ok='ПОЙМАТЬ ⏎';
  } else if(def && def.live){
    hint = 'ТЕСТЕР · ПРОБЕЛ — ПРОЗВОН · ←→ ЖИЛА · ENTER ⏎ — РЕЗАТЬ'; ok='РЕЗАТЬ ⏎'; ctx={label:'ПРОЗВОН',d:'probe'};
  } else if(def && def.probe){
    hint = 'ВЗЛОМ ПО СЛУХУ · ПРОБЕЛ — ПРОСЛУШАТЬ · ←→ ШТИФТ · ↑↓ ГЛУБИНА · ENTER ⏎ — ПОСАДИТЬ'; ok='ПОСАДИТЬ ⏎'; ctx={label:'ПРОЗВОН',d:'probe'};
  } else if(def && def.axis3){
    hint = 'СОНАР · ←→ СЕКТОР · ↑↓ КОЛЬЦО · ФАЗА · ENTER ⏎ — ПРОВЕРИТЬ'; ctx={label:'ФАЗА',d:'phase'};
  } else {
    hint = 'МИНИ-ИГРА · СТРЕЛКИ ←↑↓→ · ENTER ⏎ — ПРОВЕРИТЬ';
  }
  pzHint.textContent = hint;
  pzOk.textContent = ok;
  if(ctx){ pzCtx.style.display=''; pzCtx.textContent=ctx.label; pzCtx.dataset.d=ctx.d; }
  else pzCtx.style.display='none';
}
pzPad.addEventListener('click', e=>{
  const b = e.target.closest('[data-d]'); if(!b) return;
  const d = b.dataset.d;
  if(d==='ok') pzSubmit(); else pzMove(d);
});

/* ---------- тултипы предметов (наведение в тексте / инвентаре, в духе Dota 2) ---------- */
const elTip = document.createElement('div');
elTip.className = 'item-tip hidden';
document.body.appendChild(elTip);
let tipPinned = null;

function tipFrom(el){
  if('item' in el.dataset){ const k=el.dataset.item, lab=ITEM_LABELS[k];
    return { name:(typeof lab==='function')?lab(S):(lab||k), desc:ITEM_DESC[k]||'', icon:ITEM_ICONS[k]||'' }; }
  if('race' in el.dataset){ const k=el.dataset.race;
    return { name:RACE_LABEL[k]||k, desc:RACE_DESC[k]||'', icon:RACE_ICONS[k]||'' }; }
  return null;
}
function showTip(el, x, y){
  const d = tipFrom(el); if(!d) return;
  elTip.innerHTML = `<div class="tip-head"><span class="tip-ico">${d.icon}</span><span class="tip-name">${d.name}</span></div><div class="tip-desc">${d.desc}</div>`;
  elTip.classList.remove('hidden');
  moveTip(x, y);
}

/* авто-обёртка названий рас в тексте → тултип-портрет (как у предметов) */
const RACE_RX = /(?<![А-Яа-яёЁA-Za-z])(пеленг[а-яё]*|малок[а-яё]*|фэян[а-яё]*|феэян[а-яё]*|гаал[а-яё]*)/i;
function raceKey(w){ w=w.toLowerCase();
  if(w.startsWith('пеленг')) return 'peleng';
  if(w.startsWith('малок'))  return 'maloq';
  if(w.startsWith('фэян')||w.startsWith('феэян')) return 'faeyan';
  if(w.startsWith('гаал'))   return 'gaal';
  return null;
}
function markRaces(root){
  if(!root) return;
  const rx = new RegExp(RACE_RX.source, 'gi');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const todo=[]; let n;
  while(n=walker.nextNode()){
    const p=n.parentNode;
    if(p && p.closest && p.closest('[data-race],[data-item]')) continue;
    rx.lastIndex=0; if(rx.test(n.nodeValue)) todo.push(n);
  }
  todo.forEach(node=>{
    const s=node.nodeValue, frag=document.createDocumentFragment(); let last=0, m; rx.lastIndex=0;
    while(m=rx.exec(s)){
      const key=raceKey(m[0]); if(!key) continue;
      if(m.index>last) frag.appendChild(document.createTextNode(s.slice(last,m.index)));
      const span=document.createElement('span'); span.className='race'; span.dataset.race=key; span.textContent=m[0];
      frag.appendChild(span); last=m.index+m[0].length;
    }
    if(last<s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    if(last>0) node.parentNode.replaceChild(frag, node);
  });
}
function moveTip(x, y){
  const w = elTip.offsetWidth, h = elTip.offsetHeight, pad = 12;
  let nx = x + 16, ny = y + 18;
  if(nx + w + pad > innerWidth) nx = x - w - 16;
  if(ny + h + pad > innerHeight) ny = innerHeight - h - pad;
  if(nx < pad) nx = pad;
  if(ny < pad) ny = pad;
  elTip.style.left = nx + 'px';
  elTip.style.top  = ny + 'px';
}
function hideTip(){ elTip.classList.add('hidden'); tipPinned = null; }

const TIP_SEL = '[data-item],[data-race]';
document.addEventListener('mouseover', e=>{
  const el = e.target.closest(TIP_SEL);
  if(el) showTip(el, e.clientX, e.clientY);
});
document.addEventListener('mousemove', e=>{
  if(tipPinned || elTip.classList.contains('hidden')) return;
  const el = e.target.closest(TIP_SEL);
  if(el) moveTip(e.clientX, e.clientY);
});
document.addEventListener('mouseout', e=>{
  if(tipPinned) return;
  if(e.target.closest(TIP_SEL)) hideTip();
});
/* тач: тап по предмету/расе фиксирует тултип, тап мимо — закрывает */
document.addEventListener('click', e=>{
  const el = e.target.closest(TIP_SEL);
  if(el){
    if(tipPinned === el){ hideTip(); return; }
    const r = el.getBoundingClientRect();
    showTip(el, r.left, r.bottom);
    tipPinned = el;
  } else if(tipPinned){ hideTip(); }
});
