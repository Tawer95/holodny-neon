/* ============================================================
   ФОНОВАЯ МУЗЫКА — оригинальный процедурный эмбиент (WebAudio, офлайн).
   Медленные тёплые пэды (Am→F→C→G, низкая октава) + редкие меланхоличные
   ноты-капли из натурального минора. Ненавязчиво, низкая громкость.
   Старт после первого жеста игрока (политика autoplay). Тоггл «Музыка».
   Самодостаточен: сам монтирует кнопку в футер, ничего не требует от движка.
   Никаких файлов/сети — всё синтез.
   ============================================================ */
(function(){
  let musicOn = true;                 // дефолт вкл (стартует после первого клика/клавиши)
  let ac=null, master=null, started=false, timers=[], ducked=false;
  const VOL=0.22, DUCK=0.06;          // обычная громкость / приглушение на время мини-игры
  const ROOT = 110;                   // A2 ≈ 110 Гц — низко и тепло
  // меланхоличная прогрессия низкими трезвучиями: Am · F · C · G
  const CHORDS = [[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]];
  // натуральный минор (эолийский) — для редких нот-капель
  const SCALE = [0,2,3,5,7,8,10];
  let chordIdx=0, padVoices=[];

  const hz = semi => ROOT * Math.pow(2, semi/12);

  function ensure(){
    if(ac) return;
    try{
      const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      // лёгкая «комната»: фидбэк-дилей для воздуха
      const delay = ac.createDelay(1.0); delay.delayTime.value = 0.38;
      const fb = ac.createGain(); fb.gain.value = 0.30;
      const wet = ac.createGain(); wet.gain.value = 0.32;
      delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
      master._delay = delay;
    }catch(e){ ac=null; }
  }

  function padChord(){
    if(!ac) return;
    const now = ac.currentTime;
    padVoices.forEach(v=>{ try{
      v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, 2.0);
      v.o1.stop(now+5); v.o2.stop(now+5); v.lfo.stop(now+5);
    }catch(e){} });
    padVoices = [];
    CHORDS[chordIdx % CHORDS.length].forEach(semi=>{
      try{
        const f=hz(semi);
        const o1=ac.createOscillator(), o2=ac.createOscillator(), g=ac.createGain(), lp=ac.createBiquadFilter();
        o1.type='sine'; o2.type='triangle';
        o1.frequency.value=f; o2.frequency.value=f*1.006;        // лёгкий детюн = тепло
        lp.type='lowpass'; lp.frequency.value=620; lp.Q.value=0.5;
        const lfo=ac.createOscillator(), lg=ac.createGain();      // медленное «дыхание» фильтра
        lfo.type='sine'; lfo.frequency.value=0.05+Math.random()*0.04; lg.gain.value=170;
        lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
        g.gain.value=0;
        o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master); if(master._delay) g.connect(master._delay);
        o1.start(); o2.start();
        g.gain.setTargetAtTime(0.06, now, 3.5);                  // плавный вход
        padVoices.push({o1,o2,g,lfo});
      }catch(e){}
    });
    chordIdx++;
  }

  function dropNote(){
    if(!ac || !started) return;
    try{
      const semi = SCALE[Math.floor(Math.random()*SCALE.length)] + 12*(2+Math.floor(Math.random()*2));
      const o=ac.createOscillator(), g=ac.createGain();
      o.type='sine'; o.frequency.value=hz(semi); g.gain.value=0;
      o.connect(g); g.connect(master); if(master._delay) g.connect(master._delay);
      const t=ac.currentTime;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.06, t+0.7); g.gain.setTargetAtTime(0, t+0.9, 1.6);
      o.start(t); o.stop(t+5);
    }catch(e){}
  }

  function scheduleChords(){ timers.push(setTimeout(()=>{ if(started){ padChord(); scheduleChords(); } }, 18000+Math.random()*9000)); }
  function scheduleNotes(){  timers.push(setTimeout(()=>{ if(started){ dropNote();  scheduleNotes();  } },  9000+Math.random()*9000)); }

  function startMusic(){
    if(!musicOn || started) return;
    ensure(); if(!ac) return;
    try{ if(ac.state==='suspended') ac.resume(); }catch(e){}
    started=true;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(ducked?DUCK:VOL, ac.currentTime, 2.5);   // низкая громкость, плавный фейд-ин
    padChord(); scheduleChords(); scheduleNotes();
  }
  // приглушить на время мини-игры, чтобы не мешать аудио-подсказкам (щелчок/сонар/прозвонка)
  function duck(on){
    ducked = !!on;
    if(!ac || !started) return;
    try{ master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(ducked?DUCK:VOL, ac.currentTime, ducked?0.12:1.4); }catch(e){}
  }
  function stopMusic(){
    started=false;
    timers.forEach(clearTimeout); timers=[];
    if(!ac) return;
    const now=ac.currentTime;
    try{ master.gain.cancelScheduledValues(now); master.gain.setTargetAtTime(0, now, 1.2); }catch(e){}
    padVoices.forEach(v=>{ try{ v.o1.stop(now+2.5); v.o2.stop(now+2.5); v.lfo.stop(now+2.5); }catch(e){} });
    padVoices=[];
  }
  function toggleMusic(){ musicOn=!musicOn; if(musicOn) startMusic(); else stopMusic(); syncBtn(); }

  /* --- кнопка-тоггл в футере --- */
  let btn=null;
  function syncBtn(){ if(btn) btn.textContent = 'Музыка: '+(musicOn?'вкл':'выкл'); }
  function mountBtn(){
    const foot=document.querySelector('footer .body'); if(!foot || foot.querySelector('#btnMusic')) return;
    btn=document.createElement('button'); btn.className='fbtn'; btn.id='btnMusic';
    const snd=foot.querySelector('#btnSound');
    if(snd && snd.nextSibling) foot.insertBefore(btn, snd.nextSibling); else if(snd) foot.appendChild(btn); else foot.appendChild(btn);
    btn.addEventListener('click', toggleMusic); syncBtn();
  }

  /* --- старт после первого жеста (autoplay-политика браузера) --- */
  function firstGesture(){
    document.removeEventListener('click', firstGesture); document.removeEventListener('keydown', firstGesture);
    if(musicOn) startMusic();
  }
  function init(){
    mountBtn();
    document.addEventListener('click', firstGesture, {once:false});
    document.addEventListener('keydown', firstGesture, {once:false});
  }
  init();                                                                       // скрипт в конце body — футер уже в DOM
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);  // подстраховка (idempotent)

  window.MUSIC = { start:startMusic, stop:stopMusic, toggle:toggleMusic, duck:duck, isOn:()=>musicOn };
})();
