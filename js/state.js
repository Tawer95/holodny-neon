/* ============================================================
   ДАННЫЕ КВЕСТА: состояние, помощники, узлы
   ============================================================ */
function freshState(){
  return {
    cr:15, hp:100, charges:0,
    clues:[], mem:[], items:[],
    f:{}, tick:0, node:'n_start',
    forceGo:null, _fx:[]
  };
}
let S = freshState();

/* --- помощники (чистые от DOM) --- */
function cr(n){ S.cr += n; if(S.cr<0) S.cr=0; S._fx.push('cr'); }
function hp(n){
  S.hp += n; S._fx.push('hp');
  if(S.hp>100) S.hp=100;
  if(S.hp<=0){ S.hp=0; S.forceGo='end_bleed'; }
}
function clue(t){ if(!S.clues.includes(t)){ S.clues.push(t); S._fx.push('cl'); } }
function mem(t){ if(!S.mem.includes(t)){ S.mem.push(t); S._fx.push('mm'); } }
function give(t){ if(!S.items.includes(t)){ S.items.push(t); S._fx.push('inv'); } }
function drop(t){ const i=S.items.indexOf(t); if(i>=0){ S.items.splice(i,1); S._fx.push('inv'); } }
function has(t){ return S.items.includes(t); }
function hasClue(t){ return S.clues.includes(t); }
function nClues(){ return S.clues.length; }
function nMem(){ return S.mem.length; }
/* всего собираемых улик в игре (для счётчика в endStats):
   badge, note, archivist, fired, lana_seen, blood, pmc, scrub (брокер),
   purge (глобус/ниша), vault_hint (шифр-датапад) */
const CLUE_TOTAL = 10;
function tickUp(){ S.tick++; }
/* монотонный «пол» часов: время только вперёд, идемпотентно под петлями-«вернуться» */
function atClock(idx){ if(S.tick<idx) S.tick=idx; }

/* бюджет фазы расследования: спайсы хаба доступны при tick<DEADLINE_TICK (6 ходов),
   на 7-м — рассвет форсит в ангар (см. n_hub.enter / n_dawn) */
const DEADLINE_TICK = 7;

/* единый монотонный счётчик ночи: хаб 0..7 (21:47→03:20), доки/финал 8..24 (03:30→05:45).
   индексы 8+ выставляются enter-флорами atClock() узлов доков/финала */
const TICK_TIMES = ['21:47','22:30','23:15','00:05','00:55','01:45','02:35','03:20',
  '03:30','03:40','03:55','04:05','04:15','04:20','04:30','04:35','04:45',
  '04:50','04:58','05:05','05:10','05:15','05:20','05:30','05:45'];
function timeNow(){
  const i = Math.min(S.tick, TICK_TIMES.length-1);
  return (i>=3?'Д2':'Д1')+' · '+TICK_TIMES[i];
}

const ITEM_LABELS = {
  blaster: s => 'Бластер «Бизон» ('+s.charges+')',
  whisky: 'Бутылка виски',
  photo:  'Фото Артура',
  note:   'Записка Артура',
  iris:   'Чип-визитка Ирис',
  keycard:'Ключ-карта «Гелиос»',
  token:  'Жетон-маяк СБ',
  chip:   'Чип «ЛЕТА»',
  datapad:'Датапад Артура'
};

/* --- тултипы предметов: нуар-описание + неон-иконка-портрет (в тон сцен) --- */
const ITEM_DESC = {
  blaster: 'Табельный «Бизон» — тяжёлый, честный, с царапиной поперёк ствола. Оружие задаёт вопросы раньше тебя. Заряды считаны.',
  whisky:  'Початая бутылка с Проциона. Настоящий дистиллят, не станционный синтетик из топливных остатков. Отвечает на вопросы, которые ты себе не задавал.',
  photo:   'Снимок Артура Вейла из дела. Инженер данных «Гелиоса» — лицо человека, которого станция вычеркнула за сутки.',
  note:    'Лист настоящей бумаги: дорого и почти невозможно для перехвата. Почерк Артура: «Не верь серебру. Ищи там, где мы виделись в последний раз».',
  iris:    'Чип-визитка Ирис Танг, «Голос Эребуса». Внутри — закладка тихого канала: воткни в терминал, и архив уйдёт анонимно, мимо фильтров «Гелиоса».',
  keycard: 'Служебная ключ-карта «Гелиос-Щит», снятая с частника. Открывает то, что заперли её хозяева, — есть в этом своя поэзия.',
  token:   'Жетон-маяк СБ от Рэя Дюкана. Сожмёшь — он узнает, где ты, и придёт. Не как служба. Как есть.',
  chip:    'Архив проекта «ЛЕТА»: 214 судеб, Кассандра-IV и одна твоя подпись. Десять граммов пластика, за которые на «Эребусе» убивают.',
  datapad: 'Плоский датапад из-под плитки в каюте Артура. Замок на три кольца — открывается числом, которое называют вслух. Артур запер тут не доказательство, а расчёт. На самый крайний случай.'
};

const ITEM_ICONS = {
  blaster: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2" stroke-linejoin="round"><path d="M6 14 H30 V20 H18 L14 30 H8 L10 20 H6 Z"/><line x1="30" y1="17" x2="35" y2="17"/><circle cx="11" cy="24" r="1.4" fill="#5ef0d6" stroke="none"/></g></svg>`,
  whisky:  `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><path d="M17 6 h6 v6 l3 5 v15 a2 2 0 0 1 -2 2 h-8 a2 2 0 0 1 -2 -2 V17 l3 -5 z"/><rect x="15" y="23" width="10" height="9" fill="#5ef0d6" opacity=".2" stroke="none"/></g></svg>`,
  photo:   `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><rect x="7" y="8" width="26" height="24"/><circle cx="20" cy="17" r="4"/><path d="M12 30 q8 -10 16 0"/></g></svg>`,
  note:    `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><path d="M11 6 h14 l7 7 v21 h-21 z"/><path d="M25 6 v7 h7"/><line x1="15" y1="20" x2="28" y2="20"/><line x1="15" y1="25" x2="28" y2="25"/><line x1="15" y1="30" x2="23" y2="30"/></g></svg>`,
  iris:    `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><rect x="5" y="12" width="20" height="16" rx="2"/><rect x="9" y="16" width="6" height="8" fill="#5ef0d6" opacity=".25" stroke="none"/><path d="M29 14 q4 6 0 12 M33 11 q7 9 0 18"/></g></svg>`,
  keycard: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><rect x="5" y="10" width="30" height="20" rx="2"/><rect x="9" y="15" width="7" height="6"/><circle cx="27" cy="20" r="3"/><g stroke-width="1.2"><line x1="27" y1="14" x2="27" y2="16"/><line x1="27" y1="24" x2="27" y2="26"/><line x1="21" y1="20" x2="23" y2="20"/><line x1="31" y1="20" x2="33" y2="20"/></g></g></svg>`,
  token:   `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><circle cx="20" cy="20" r="11"/><circle cx="20" cy="20" r="2.6" fill="#5ef0d6" stroke="none"/><path d="M20 5 v3 M20 32 v3 M5 20 h3 M32 20 h3"/></g></svg>`,
  chip:    `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><rect x="11" y="11" width="18" height="18" rx="1"/><rect x="16" y="16" width="8" height="8" fill="#5ef0d6" opacity=".25" stroke="none"/><g stroke-width="1.5"><line x1="15" y1="8" x2="15" y2="11"/><line x1="20" y1="8" x2="20" y2="11"/><line x1="25" y1="8" x2="25" y2="11"/><line x1="15" y1="29" x2="15" y2="32"/><line x1="20" y1="29" x2="20" y2="32"/><line x1="25" y1="29" x2="25" y2="32"/><line x1="8" y1="15" x2="11" y2="15"/><line x1="8" y1="20" x2="11" y2="20"/><line x1="8" y1="25" x2="11" y2="25"/><line x1="29" y1="15" x2="32" y2="15"/><line x1="29" y1="20" x2="32" y2="20"/><line x1="29" y1="25" x2="32" y2="25"/></g></g></svg>`,
  datapad: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="2"><rect x="8" y="6" width="24" height="28" rx="2"/><rect x="11" y="10" width="18" height="11" fill="#5ef0d6" opacity=".18" stroke="none"/><circle cx="15" cy="28" r="2.6"/><circle cx="20" cy="28" r="2.6"/><circle cx="25" cy="28" r="2.6"/></g></svg>`
};

/* --- расы КР: тултип-портрет (неон) + описание, в духе предметов --- */
const RACE_LABEL = { peleng:'Пеленг', maloq:'Малок', faeyan:'Фэянин', gaal:'Гаалец' };
const RACE_DESC = {
  peleng: 'Четырёхрукие земноводные-лепрасы: маслянистая чешуя, надменный прищур, врождённый инстинкт барыги. Пираты, саботажники и крючкотворы Коалиции — пеленг продаст тебе твою же тень и возьмёт комиссию за доставку.',
  maloq:  'Два метра мышц, обиды и культа грубой силы. Малоки — ветераны-десантники и громилы: над приказом не думают, его исполняют; помнят все старые войны и ни одного прощёного долга. Громкие, простые и опасно прямые.',
  faeyan: '«Яйцеголовые» — бледная раса инженеров и счетоводов с фасеточными глазами и холодным расчётом вместо нервов. Лучшие клерки, финансисты и шулеры станции; бледнеют до цвета снятого молока при любом риске.',
  gaal:   'Дети Гаала — гуманоиды, тысячелетиями лепившие себя генами под идеал. Меценаты, мотиваторы и проповедники космоса: веруют, что память — это вода, а душа — товар. Половина пророки, половина мошенники, и сами не всегда различают.'
};
const RACE_ICONS = {
  peleng: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M8 20 q-1-10 9-12 q5-1 8 1 q6 1 8 6 q1 3-3 5"/><path d="M10 12 q2-3 4-2 M14 9 q2-3 4-2 M18 8 q2-2 4-1"/><path d="M27 20 q5 0 7 4 q1 2-2 3 l-4 1"/><path d="M33 24 l-1 2 M30 26 l0 2 M32 26 l0 2"/><path d="M32 19 l2-1"/><ellipse cx="18" cy="15" rx="2.4" ry="1.4" transform="rotate(-12 18 15)" fill="#5ef0d6" stroke="none"/><path d="M15.5 13.5 q2.5-2 5 0" stroke-width="1"/><path d="M8 20 q-1 6 5 9"/><path d="M13 25 l3 1 M12 28 l3 1 M14 31 l3 1" stroke-width="1" opacity=".7"/><path d="M17 18 q2 1 4 0 M20 21 q2 1 4 0" stroke-width="0.9" opacity=".55"/><g stroke-width="1.5"><path d="M12 32 q-4 1-6 4 M13 33 q-3 3-3 6 M22 33 q3 2 3 6 M25 32 q4 1 6 4"/></g></g></svg>`,
  maloq:  `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M11 15 q0-6 9-6 q9 0 9 6 l0 5 q0 4-4 6 q-5 2-10 0 q-4-2-4-6 z"/><path d="M12 13 q3-2 6 0 M28 13 q-3-2-6 0"/><ellipse cx="16" cy="17" rx="1.5" ry="1" fill="#5ef0d6" stroke="none"/><ellipse cx="24" cy="17" rx="1.5" ry="1" fill="#5ef0d6" stroke="none"/><path d="M20 18 l0 3 M17 22 q3 1.5 6 0"/><path d="M15 23 l-1.5 4 M25 23 l1.5 4"/><path d="M22 11 l3 3" stroke-width="1" opacity=".7"/><path d="M5 37 q3-8 9-9 M35 37 q-3-8-9-9"/><path d="M14 28 q6 3 12 0"/><path d="M16 31 l8 0" stroke-width="1" opacity=".55"/><circle cx="11" cy="35" r="0.9" fill="#5ef0d6" stroke="none"/><circle cx="29" cy="35" r="0.9" fill="#5ef0d6" stroke="none"/></g></svg>`,
  faeyan: `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="1.7" stroke-linejoin="round"><path d="M20 4 q10 0 10 14 q0 8-5 12 M20 4 q-10 0-10 14 q0 8 5 12"/><path d="M20 5 q0 9 0 20" stroke-width="0.8" opacity=".45"/><path d="M15 30 q5 3 10 0"/><path d="M13 16 q4-3 7 1 q-2 4-7 2 z" fill="#5ef0d6" stroke="none"/><path d="M27 16 q-4-3-7 1 q2 4 7 2 z" fill="#5ef0d6" stroke="none"/><path d="M14 16.5 l5 2.2 M26 16.5 l-5 2.2 M15 18.6 l4 0.4 M25 18.6 l-4 0.4" stroke="#06101c" stroke-width="0.7"/><path d="M19.3 22 l1.4 0 M18 25 q2 1 4 0" stroke-width="1"/><path d="M15 31 l-2 6 M25 31 l2 6"/><path d="M13 33 l-1 4 M27 33 l1 4" stroke-width="1" opacity=".55"/><path d="M12 37 q8 2.5 16 0"/></g></svg>`,
  gaal:   `<svg viewBox="0 0 40 40"><g fill="none" stroke="#5ef0d6" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M20 4 q-11 2-11 15 l-1 19 l24 0 l-1-19 q0-13-11-15 z"/><path d="M13 14 q7-6 14 0"/><path d="M11 21 q-1 8 0 15 M29 21 q1 8 0 15" stroke-width="1" opacity=".5"/><path d="M15 16 q5-3 10 0 l-1 8 q-4 2-8 0 z"/><ellipse cx="17.5" cy="19" rx="1" ry="1.4" fill="#5ef0d6" stroke="none"/><ellipse cx="22.5" cy="19" rx="1" ry="1.4" fill="#5ef0d6" stroke="none"/><path d="M18 23 q2 1 4 0"/><path d="M15 29 q5 3 10 0" opacity=".7"/><path d="M16 38 q0-4 4-5 q4 1 4 5" stroke-width="1.3"/><path d="M20 31 q-2.4 3.2 0 5.6 q2.4-2.4 0-5.6 z" fill="#5ef0d6" stroke="none"/></g></svg>`
};

/* --- узлы --- */
const N = {};
