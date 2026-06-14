/* ================= СЦЕНЫ (картинка локации, одна гамма на сцену) ================= */
const SCENES = {};
const SVGDEFS = `
<defs>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="2.6" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="glow2" x="-80%" y="-80%" width="260%" height="260%">
    <feGaussianBlur stdDeviation="5" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <linearGradient id="fadeup" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="var(--sc2)" stop-opacity=".55"/>
    <stop offset="1" stop-color="var(--sc2)" stop-opacity="0"/>
  </linearGradient>
</defs>`;

/* офис: купол-иллюминатор с дождём, неон «НЕОН» и ярусы вдали, кабинет частного сыщика — лампа, стол, бумаги, терминал, кресло, вешалка, вентилятор */
SCENES.office = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: купол-иллюминатор, ярусы, неон за стеклом (тускло, --sc2) -->
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".7">
  <path d="M58 150 V70 a112 80 0 0 1 224 0 V150"/>
  <path d="M86 150 V72 a84 60 0 0 1 168 0 V150" opacity=".5"/>
  <line x1="170" y1="28" x2="170" y2="150"/>
  <line x1="58" y1="92" x2="282" y2="92"/>
</g>
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".5">
  <path d="M70 150 V126 h16 V104 h14 V150 M104 150 V112 h18 V150"/>
  <path d="M236 150 V100 h16 V134 h14 V150 M210 150 V120 h16 V150"/>
  <rect x="74" y="116" width="5" height="6" fill="var(--sc2)" stroke="none"/>
  <rect x="240" y="110" width="5" height="6" fill="var(--sc2)" stroke="none"/>
  <rect x="246" y="124" width="5" height="6" fill="var(--sc2)" stroke="none"/>
</g>
<g filter="url(#glow2)" opacity=".6">
  <text x="196" y="58" font-family="Verdana" font-size="14" letter-spacing="4" fill="var(--sc1)">НЕОН</text>
  <rect x="190" y="44" width="62" height="22" fill="none" stroke="var(--sc1)" stroke-width="1" opacity=".5"/>
</g>

<!-- конденсат на стекле: дождь (анимируется CSS) -->
<g stroke="var(--sc1)" stroke-width="1" opacity=".5">
  <g class="rain">
    <line x1="90" y1="40" x2="86" y2="68"/><line x1="130" y1="56" x2="126" y2="84"/>
    <line x1="168" y1="34" x2="164" y2="62"/><line x1="208" y1="58" x2="204" y2="86"/>
    <line x1="246" y1="42" x2="242" y2="70"/><line x1="110" y1="98" x2="106" y2="126"/>
    <line x1="186" y1="104" x2="182" y2="132"/><line x1="262" y1="96" x2="258" y2="124"/>
  </g>
</g>

<!-- СРЕДНИЙ ПЛАН: рама окна, пол, дверь с матовым стеклом, вешалка с плащом и шляпой -->
<rect x="44" y="60" width="252" height="92" fill="none" stroke="var(--sc2)" stroke-width="3" opacity=".9"/>
<rect x="0" y="150" width="360" height="90" fill="var(--sc2)" opacity=".22"/>
<line x1="0" y1="150" x2="360" y2="150" stroke="var(--sc2)" stroke-width="2"/>

<g stroke="var(--sc2)" stroke-width="2.5" fill="none" opacity=".9">
  <rect x="18" y="86" width="44" height="120"/>
  <rect x="24" y="94" width="32" height="58" fill="var(--sc1)" opacity=".1" stroke="none"/>
  <line x1="24" y1="124" x2="56" y2="124" opacity=".5"/>
</g>
<g filter="url(#glow)" opacity=".55">
  <text x="22" y="118" font-family="Verdana" font-size="8" letter-spacing="1" fill="var(--sc1)">КОРВИН</text>
  <text x="22" y="138" font-family="Verdana" font-size="7" letter-spacing="1" fill="var(--sc1)">·СЫСК·</text>
</g>

<!-- вешалка с плащом и шляпой (силуэт, --sc2) -->
<g stroke="var(--sc2)" stroke-width="2.2" fill="none" opacity=".85">
  <line x1="318" y1="86" x2="318" y2="206"/>
  <path d="M318 86 l-12 6 M318 86 l12 6"/>
  <path d="M306 96 q-10 26 -4 64 q4 18 16 18 q12 0 16 -18 q6 -38 -4 -64"/>
  <ellipse cx="318" cy="86" rx="14" ry="4"/>
  <path d="M309 86 q9 -12 18 0"/>
</g>

<!-- вентилятор «Ветерок-3М» под потолком, центр-слева (прочь от вывески), 3 лопасти -->
<g stroke="var(--sc1)" stroke-width="1.5" fill="none" filter="url(#glow)" opacity=".48">
  <line x1="138" y1="16" x2="138" y2="40"/>
  <circle cx="138" cy="44" r="3.5"/>
  <g stroke-width="1.3">
    <g transform="rotate(0 138 44)"><ellipse cx="156" cy="44" rx="16" ry="4.5"/></g>
    <g transform="rotate(120 138 44)"><ellipse cx="156" cy="44" rx="16" ry="4.5"/></g>
    <g transform="rotate(240 138 44)"><ellipse cx="156" cy="44" rx="16" ry="4.5"/></g>
  </g>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: стол детектива, лампа+конус, стакан, бумаги, терминал, комм, кресло (ярко, --sc1+glow) -->
<g stroke="var(--sc1)" stroke-width="2.4" fill="none" filter="url(#glow)">
  <path d="M150 240 V178 h190 V240"/>
  <line x1="150" y1="178" x2="340" y2="178"/>
</g>

<!-- конус света лампы -->
<path d="M196 162 L162 240 L236 240 Z" fill="var(--sc1)" opacity=".1"/>
<g stroke="var(--sc1)" stroke-width="2" fill="none" filter="url(#glow)">
  <path d="M190 178 V154 l-6 -6 l18 0 l-6 6 V178"/>
  <path d="M184 148 a14 14 0 0 1 28 0 Z" fill="var(--sc1)" opacity=".18"/>
  <circle cx="198" cy="150" r="2.5" fill="var(--sc1)" stroke="none" filter="url(#glow2)"/>
</g>

<!-- стопка квитанций -->
<g stroke="var(--sc1)" stroke-width="1.4" fill="none" filter="url(#glow)" opacity=".9">
  <path d="M226 178 l4 -22 l30 4 l-2 22"/>
  <line x1="230" y1="162" x2="256" y2="166"/>
  <line x1="229" y1="168" x2="255" y2="172"/>
  <path d="M262 178 l2 -16 l24 2 l-1 16" opacity=".7"/>
</g>

<!-- стакан -->
<g stroke="var(--sc1)" stroke-width="1.6" fill="none" filter="url(#glow)" opacity=".9">
  <path d="M300 178 l2 -22 l16 0 l2 22"/>
  <path d="M302 168 l16 0" opacity=".5"/>
  <rect x="302" y="168" width="16" height="10" fill="var(--sc1)" opacity=".15" stroke="none"/>
</g>

<!-- терминал на столе -->
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)" opacity=".9">
  <rect x="156" y="158" width="30" height="20"/>
  <rect x="159" y="161" width="24" height="14" fill="var(--sc1)" opacity=".15" stroke="none"/>
  <line x1="161" y1="166" x2="178" y2="166" opacity=".6"/>
  <line x1="161" y1="170" x2="173" y2="170" opacity=".6"/>
</g>

<!-- комм/телефон -->
<g stroke="var(--sc1)" stroke-width="1.6" fill="none" filter="url(#glow)" opacity=".85">
  <rect x="324" y="170" width="14" height="8"/>
  <path d="M326 170 q7 -10 14 -2" />
</g>

<!-- кресло (силуэт за столом, средняя яркость) -->
<g stroke="var(--sc2)" stroke-width="2.4" fill="none" opacity=".9">
  <path d="M70 240 V214 h64 V240"/>
  <path d="M74 214 V168 q0 -8 8 -8 h40 q8 0 8 8 V214"/>
  <line x1="82" y1="200" x2="126" y2="200" opacity=".5"/>
</g>`;

/* хаб: перекрёсток-концур станции, перспективный коридор, неоновые указатели районов, фигура */
SCENES.hub = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: коридор в перспективе, точка схода ~180,108 -->
<g stroke="var(--sc2)" stroke-width="1.6" fill="none" opacity=".7">
  <path d="M0 240 L150 120 M360 240 L210 120"/>
  <path d="M44 240 L158 120 M316 240 L202 120"/>
  <path d="M0 16 L150 100 M360 16 L210 100"/>
  <line x1="150" y1="100" x2="210" y2="100"/><line x1="150" y1="120" x2="210" y2="120"/>
  <path d="M30 196 L330 196" opacity=".5"/>
  <path d="M64 166 L296 166" opacity=".4"/>
  <path d="M96 142 L264 142" opacity=".3"/>
</g>
<!-- дальний проём со светом -->
<rect x="150" y="100" width="60" height="20" fill="var(--sc1)" opacity=".12"/>
<rect x="150" y="100" width="60" height="20" fill="none" stroke="var(--sc1)" stroke-width="1.2" filter="url(#glow)" opacity=".6"/>

<!-- СРЕДНИЙ ПЛАН: боковые пилоны, кабель-канал под потолком -->
<g stroke="var(--sc2)" stroke-width="2.4" fill="none" opacity=".85">
  <rect x="34" y="64" width="28" height="160"/>
  <rect x="298" y="64" width="28" height="160"/>
  <line x1="34" y1="118" x2="62" y2="118"/><line x1="298" y1="118" x2="326" y2="118"/>
  <line x1="34" y1="172" x2="62" y2="172"/><line x1="298" y1="172" x2="326" y2="172"/>
</g>
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".5">
  <line x1="0" y1="26" x2="360" y2="26"/>
  <circle cx="96" cy="26" r="3"/><circle cx="264" cy="26" r="3"/>
</g>

<!-- одинокая фигура в глубине (силуэт) -->
<g fill="var(--sc2)" opacity=".9">
  <circle cx="182" cy="150" r="6"/>
  <path d="M176 158 q6 -4 12 0 l3 28 h-5 l-4 -16 -4 16 h-5 z"/>
</g>

<!-- НЕОН: указатели четырёх районов -->
<g filter="url(#glow2)">
  <g stroke="var(--sc1)" stroke-width="1" fill="none" opacity=".45">
    <rect x="16" y="40" width="96" height="18"/><rect x="244" y="40" width="100" height="18"/>
    <rect x="14" y="200" width="132" height="18"/><rect x="232" y="200" width="96" height="18"/>
  </g>
  <text x="22" y="54" font-family="Verdana" font-size="9" letter-spacing="2" fill="var(--sc1)">◀ ЯРУС·12</text>
  <text x="250" y="54" font-family="Verdana" font-size="9" letter-spacing="2" fill="var(--sc1)">ГЕЛИОС ▲</text>
  <text x="20" y="214" font-family="Verdana" font-size="9" letter-spacing="2" fill="var(--sc1)">БАР «КР. ГИГАНТ»</text>
  <text x="238" y="214" font-family="Verdana" font-size="9" letter-spacing="2" fill="var(--sc1)">ДОКИ ▼</text>
</g>
<rect x="0" y="0" width="360" height="240" fill="url(#fadeup)"/>`;

/* каюта Артура: тесная жилая каюта, вскрытая дверь, обысканный локер, разбросанные вещи */
SCENES.apt = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: стены каюты, иллюминатор, вентрешётка -->
<g stroke="var(--sc2)" stroke-width="1.6" fill="none" opacity=".6">
  <rect x="40" y="28" width="300" height="184"/>
  <line x1="40" y1="54" x2="340" y2="54"/>
  <circle cx="294" cy="82" r="20"/>
  <line x1="274" y1="82" x2="314" y2="82"/><line x1="294" y1="62" x2="294" y2="102"/>
  <rect x="58" y="68" width="32" height="22"/>
  <line x1="58" y1="74" x2="90" y2="74"/><line x1="58" y1="80" x2="90" y2="80"/><line x1="58" y1="86" x2="90" y2="86"/>
</g>
<line x1="40" y1="180" x2="340" y2="180" stroke="var(--sc2)" stroke-width="2" opacity=".7"/>
<rect x="40" y="180" width="300" height="32" fill="var(--sc2)" opacity=".18"/>

<!-- дверь приоткрыта (слева) + свет из коридора, замок взломан -->
<path d="M14 28 L40 28 L40 212 L14 212 Z" fill="var(--sc1)" opacity=".05"/>
<path d="M40 118 L150 92 L150 172 Z" fill="var(--sc1)" opacity=".07"/>
<g stroke="var(--sc1)" stroke-width="2" fill="none" filter="url(#glow)" opacity=".85">
  <path d="M40 34 L18 28 L18 206 L40 200"/>
  <circle cx="25" cy="118" r="3"/>
</g>

<!-- СРЕДНИЙ ПЛАН: койка у стены, смятая постель -->
<g stroke="var(--sc2)" stroke-width="2.4" fill="none" opacity=".9">
  <rect x="58" y="148" width="104" height="32"/>
  <line x1="58" y1="157" x2="162" y2="157"/>
  <path d="M64 148 q14 -10 30 0"/>
</g>
<!-- открытый локер-шкаф, обыскан (распахнутая дверца) -->
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)" opacity=".85">
  <rect x="244" y="108" width="58" height="72"/>
  <path d="M244 108 L222 100 L222 174 L244 180"/>
  <line x1="252" y1="132" x2="294" y2="132" opacity=".5"/>
  <line x1="252" y1="156" x2="294" y2="156" opacity=".4"/>
</g>
<!-- стол с терминалом -->
<g stroke="var(--sc1)" stroke-width="1.6" fill="none" filter="url(#glow)" opacity=".8">
  <path d="M178 180 V150 h44 v30"/>
  <rect x="186" y="132" width="28" height="18"/>
  <line x1="190" y1="139" x2="208" y2="139" opacity=".6"/>
  <line x1="190" y1="144" x2="204" y2="144" opacity=".5"/>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: разбросанные вещи на полу (следы обыска) -->
<g stroke="var(--sc1)" stroke-width="1.4" fill="none" filter="url(#glow)" opacity=".8">
  <rect x="118" y="190" width="24" height="15" transform="rotate(-12 130 197)"/>
  <path d="M168 202 l16 -5 l4 9 l-16 5 z"/>
  <path d="M212 200 q9 -7 18 0"/>
  <line x1="92" y1="206" x2="110" y2="199"/>
</g>
<g filter="url(#glow2)" opacity=".7">
  <text x="48" y="22" font-family="Verdana" font-size="10" letter-spacing="3" fill="var(--sc1)">КАЮТА 12-Б/44</text>
</g>`;

/* «Гелиос Биотек»: холодная корп-башня, сетка окон, логотип-солнце, лобби, охранник */
SCENES.helios = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: фланкирующие корп-блоки + плаза -->
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".7">
  <rect x="12" y="148" width="88" height="92"/><rect x="260" y="138" width="88" height="102"/>
  <line x1="12" y1="176" x2="100" y2="176" opacity=".5"/><line x1="260" y1="168" x2="348" y2="168" opacity=".5"/>
</g>
<g fill="var(--sc2)" opacity=".5">
  <rect x="24" y="158" width="10" height="12"/><rect x="42" y="158" width="10" height="12"/><rect x="60" y="158" width="10" height="12"/>
  <rect x="276" y="148" width="10" height="12"/><rect x="296" y="148" width="10" height="12"/><rect x="316" y="148" width="10" height="12"/>
</g>

<!-- СРЕДНИЙ ПЛАН: башня «Гелиос» с сеткой окон -->
<g stroke="var(--sc2)" stroke-width="2.4" fill="none" opacity=".9">
  <path d="M118 240 L130 58 L230 58 L242 240"/>
</g>
<g stroke="var(--sc2)" stroke-width="1" opacity=".55">
  <line x1="134" y1="84" x2="226" y2="84"/><line x1="136" y1="112" x2="224" y2="112"/>
  <line x1="138" y1="140" x2="222" y2="140"/><line x1="140" y1="168" x2="220" y2="168"/>
  <line x1="152" y1="62" x2="152" y2="232"/><line x1="180" y1="60" x2="180" y2="236"/><line x1="208" y1="62" x2="208" y2="232"/>
</g>
<g fill="var(--sc1)" opacity=".4">
  <rect x="156" y="90" width="18" height="16"/><rect x="186" y="118" width="18" height="16"/>
  <rect x="156" y="146" width="18" height="16"/>
</g>

<!-- логотип-солнце (glow) -->
<g filter="url(#glow2)">
  <circle cx="180" cy="34" r="12" fill="none" stroke="var(--sc1)" stroke-width="2.5"/>
  <g stroke="var(--sc1)" stroke-width="2">
    <line x1="180" y1="13" x2="180" y2="18"/><line x1="180" y1="50" x2="180" y2="55"/>
    <line x1="159" y1="34" x2="164" y2="34"/><line x1="196" y1="34" x2="201" y2="34"/>
    <line x1="165" y1="19" x2="168" y2="22"/><line x1="192" y1="46" x2="195" y2="49"/>
    <line x1="195" y1="19" x2="192" y2="22"/><line x1="168" y1="46" x2="165" y2="49"/>
  </g>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: лобби-портал с колоннами + вывеска + охранник -->
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)" opacity=".85">
  <rect x="146" y="198" width="68" height="42"/>
  <line x1="164" y1="198" x2="164" y2="240"/><line x1="196" y1="198" x2="196" y2="240"/>
  <line x1="146" y1="208" x2="214" y2="208"/>
</g>
<g filter="url(#glow)" opacity=".9">
  <text x="142" y="190" font-family="Verdana" font-size="12" letter-spacing="5" fill="var(--sc1)">ГЕЛИОС</text>
</g>
<g fill="var(--sc2)" opacity=".85">
  <circle cx="232" cy="210" r="6"/><path d="M226 218 q6 -4 12 0 l2 22 h-16 z"/>
</g>
<line x1="0" y1="240" x2="360" y2="240" stroke="var(--sc2)" stroke-width="2" opacity=".6"/>`;

/* бар «Красный гигант»: неон-вывеска, backbar с бутылками, бармен, стойка, посетители на табуретах */
SCENES.bar = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- неон-вывеска: красный гигант-звезда -->
<g filter="url(#glow2)">
  <circle cx="74" cy="50" r="26" fill="none" stroke="var(--sc1)" stroke-width="3"/>
  <circle cx="74" cy="50" r="16" fill="var(--sc1)" opacity=".16"/>
  <text x="112" y="44" font-family="Verdana" font-size="12" letter-spacing="3" fill="var(--sc1)">КРАСНЫЙ</text>
  <text x="112" y="62" font-family="Verdana" font-size="12" letter-spacing="3" fill="var(--sc1)">ГИГАНТ</text>
</g>

<!-- ДАЛЬНИЙ ПЛАН: backbar — полки с бутылками -->
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".7">
  <rect x="34" y="90" width="292" height="58"/>
  <line x1="34" y1="119" x2="326" y2="119"/>
</g>
<g stroke="var(--sc2)" stroke-width="1.5" fill="none" opacity=".75">
  <path d="M48 117 v-13 h6 v13 M60 117 v-17 q0 -3 3 -3 q3 0 3 3 v17 M74 117 v-11 h6 v11 M88 117 v-15 h5 v15 M100 117 v-12 h6 v12"/>
  <path d="M124 117 v-13 h6 v13 M138 117 v-18 h5 v18 M152 117 v-11 h6 v11"/>
  <path d="M214 117 v-15 h6 v15 M228 117 v-11 h6 v11 M242 117 v-18 h5 v18 M256 117 v-13 h6 v13 M270 117 v-12 h6 v12"/>
  <path d="M50 145 v-15 h7 v15 M68 145 v-17 h6 v17 M214 145 v-13 h7 v13 M236 145 v-18 h6 v18 M292 145 v-14 h7 v14"/>
</g>

<!-- висячие лампы над стойкой -->
<g stroke="var(--sc1)" stroke-width="1.2" fill="none" filter="url(#glow)" opacity=".7">
  <line x1="160" y1="78" x2="160" y2="90" stroke-dasharray="2 3"/><path d="M154 90 h12 l-3 7 h-6 z"/>
  <line x1="256" y1="78" x2="256" y2="90" stroke-dasharray="2 3"/><path d="M250 90 h12 l-3 7 h-6 z"/>
</g>

<!-- бармен за стойкой (силуэт) -->
<g fill="var(--sc2)" opacity=".9">
  <circle cx="296" cy="120" r="8"/>
  <path d="M287 130 q9 -6 18 0 l2 28 h-22 z"/>
</g>

<!-- СТОЙКА (передний край, ярко) -->
<rect x="0" y="158" width="360" height="82" fill="var(--sc2)" opacity=".28"/>
<g stroke="var(--sc1)" stroke-width="2.4" fill="none" filter="url(#glow)">
  <line x1="0" y1="158" x2="360" y2="158"/>
  <line x1="0" y1="167" x2="360" y2="167" opacity=".45"/>
</g>
<g stroke="var(--sc1)" stroke-width="1.4" fill="none" filter="url(#glow)" opacity=".85">
  <path d="M64 158 l1 -12 h10 l1 12 M66 150 h8"/>
  <path d="M300 158 l1 -10 h9 l1 10"/>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: посетители на табуретах -->
<g fill="var(--sc1)" opacity=".7" filter="url(#glow)">
  <circle cx="124" cy="184" r="8"/><path d="M114 194 q10 -6 20 0 l2 30 q-12 4 -24 0 z"/>
  <circle cx="206" cy="180" r="8"/><path d="M196 190 q10 -6 20 0 l3 32 q-13 4 -26 0 z"/>
</g>
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".55">
  <line x1="124" y1="224" x2="124" y2="240"/><line x1="206" y1="226" x2="206" y2="240"/>
</g>`;

/* доки · сектор Д: козловой кран поднимает контейнер, проём в космос, ворота ангара 9, контейнеры */
SCENES.docks = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: проём дока в космос (звёзды) -->
<rect x="58" y="22" width="170" height="58" fill="none" stroke="var(--sc2)" stroke-width="1.6" opacity=".45"/>
<g fill="var(--sc1)" opacity=".45">
  <circle cx="86" cy="40" r="1.2"/><circle cx="132" cy="56" r="1"/><circle cx="178" cy="36" r="1.3"/><circle cx="206" cy="62" r="1"/><circle cx="108" cy="66" r="1"/>
</g>

<!-- ГЕРОЙ: козловой кран, портал, поднимает контейнер на тросе -->
<g stroke="var(--sc2)" stroke-width="2.6" fill="none" opacity=".9">
  <path d="M64 240 L84 72 M118 240 L98 72"/>
  <path d="M150 240 L170 72 M204 240 L184 72"/>
  <line x1="80" y1="76" x2="188" y2="76"/><line x1="80" y1="84" x2="188" y2="84" opacity=".5"/>
  <line x1="74" y1="156" x2="110" y2="156"/><line x1="158" y1="156" x2="194" y2="156"/>
</g>
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)">
  <rect x="123" y="66" width="22" height="10"/>
  <line x1="134" y1="76" x2="134" y2="118"/>
  <rect x="110" y="118" width="48" height="32"/>
  <line x1="110" y1="134" x2="158" y2="134" opacity=".5"/>
  <line x1="134" y1="118" x2="134" y2="150" opacity=".4"/>
</g>

<!-- СРЕДНИЙ ПЛАН: ворота ангара 9 (справа) + табло -->
<g stroke="var(--sc2)" stroke-width="2.5" fill="none" opacity=".85">
  <rect x="250" y="108" width="98" height="132"/>
  <g stroke-width="1.6" opacity=".6">
    <line x1="270" y1="108" x2="270" y2="240"/><line x1="290" y1="108" x2="290" y2="240"/>
    <line x1="310" y1="108" x2="310" y2="240"/><line x1="330" y1="108" x2="330" y2="240"/>
  </g>
  <line x1="250" y1="128" x2="348" y2="128" opacity=".5"/>
</g>
<g filter="url(#glow2)">
  <rect x="274" y="76" width="40" height="28" fill="none" stroke="var(--sc1)" stroke-width="2"/>
  <text x="284" y="99" font-family="Verdana" font-size="22" letter-spacing="2" fill="var(--sc1)">9</text>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: контейнеры на земле (гофрированные) -->
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)" opacity=".7">
  <rect x="18" y="190" width="88" height="42"/>
  <g stroke-width="1" opacity=".5"><line x1="34" y1="190" x2="34" y2="232"/><line x1="50" y1="190" x2="50" y2="232"/><line x1="66" y1="190" x2="66" y2="232"/><line x1="82" y1="190" x2="82" y2="232"/><line x1="98" y1="190" x2="98" y2="232"/></g>
</g>
<g stroke="var(--sc2)" stroke-width="1.8" fill="none" opacity=".65">
  <rect x="198" y="202" width="62" height="30"/>
  <g stroke-width="1" opacity=".4"><line x1="212" y1="202" x2="212" y2="232"/><line x1="228" y1="202" x2="228" y2="232"/><line x1="244" y1="202" x2="244" y2="232"/></g>
</g>

<!-- пол: предупреждающая разметка-шеврон + фигура для масштаба -->
<line x1="0" y1="232" x2="360" y2="232" stroke="var(--sc2)" stroke-width="2" opacity=".55"/>
<g stroke="var(--sc1)" stroke-width="2" opacity=".28" fill="none"><path d="M118 240 l9 -7 l9 7 M140 240 l9 -7 l9 7 M162 240 l9 -7 l9 7"/></g>
<g fill="var(--sc2)" opacity=".8"><circle cx="124" cy="206" r="5"/><path d="M119 212 q5 -3 10 0 l2 20 h-14 z"/></g>

<g filter="url(#glow2)" opacity=".65">
  <text x="20" y="178" font-family="Verdana" font-size="10" letter-spacing="3" fill="var(--sc1)">ДОКИ · СЕКТОР Д</text>
</g>`;

/* ангар 9 изнутри: своды, ворота, пристыкованный шаттл, обжитой угол с обогревателем и фигурой */
SCENES.hangar = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- ДАЛЬНИЙ ПЛАН: своды, фермы, створки ворот в глубине -->
<g stroke="var(--sc2)" stroke-width="2" fill="none" opacity=".6">
  <path d="M0 44 L180 12 L360 44"/>
  <line x1="0" y1="44" x2="0" y2="240"/><line x1="360" y1="44" x2="360" y2="240"/>
  <path d="M44 30 L180 12 L316 30"/>
  <line x1="104" y1="22" x2="104" y2="116"/><line x1="256" y1="22" x2="256" y2="116"/>
  <rect x="122" y="58" width="116" height="122"/>
  <line x1="180" y1="58" x2="180" y2="180"/>
  <line x1="150" y1="58" x2="150" y2="180" opacity=".5"/><line x1="210" y1="58" x2="210" y2="180" opacity=".5"/>
</g>
<line x1="0" y1="180" x2="360" y2="180" stroke="var(--sc2)" stroke-width="2" opacity=".6"/>
<rect x="0" y="180" width="360" height="60" fill="var(--sc2)" opacity=".15"/>

<!-- висячая рабочая лампа + конус -->
<g stroke="var(--sc1)" stroke-width="1.4" fill="none" filter="url(#glow)" opacity=".8">
  <line x1="180" y1="20" x2="180" y2="56" stroke-dasharray="2 4"/>
  <path d="M170 56 h20 l-4 10 h-12 z"/>
  <circle cx="180" cy="64" r="2.5" fill="var(--sc1)" stroke="none" filter="url(#glow2)"/>
</g>
<path d="M180 66 L152 180 L208 180 Z" fill="var(--sc1)" opacity=".06"/>

<!-- СРЕДНИЙ ПЛАН: пристыкованный шаттл (силуэт) слева -->
<g stroke="var(--sc2)" stroke-width="2.4" fill="none" opacity=".85">
  <path d="M18 170 q0 -42 70 -42 q52 0 66 24 l-6 18 q-62 8 -130 0 z"/>
  <path d="M58 130 q12 -16 32 -13"/>
  <line x1="46" y1="170" x2="42" y2="188"/><line x1="112" y1="170" x2="116" y2="188"/>
  <ellipse cx="42" cy="190" rx="8" ry="2.5"/><ellipse cx="116" cy="190" rx="8" ry="2.5"/>
  <circle cx="78" cy="140" r="5" stroke="var(--sc1)" stroke-width="1.2" opacity=".5"/>
</g>

<!-- стопка контейнеров справа -->
<g stroke="var(--sc2)" stroke-width="2.2" fill="none" opacity=".85">
  <rect x="272" y="130" width="74" height="46"/><rect x="286" y="98" width="60" height="32"/>
  <line x1="272" y1="153" x2="346" y2="153" opacity=".4"/>
</g>

<!-- ПЕРЕДНИЙ ПЛАН: обогреватель (огонь) + фигура, греется -->
<g filter="url(#glow)">
  <ellipse cx="224" cy="198" rx="16" ry="5" fill="none" stroke="var(--sc1)" stroke-width="1.6"/>
  <path d="M218 194 q4 -14 7 -18 q3 10 -1 18 M226 196 q5 -9 9 -11 q-1 9 -5 13" stroke="var(--sc1)" stroke-width="1.4" fill="none"/>
</g>
<rect x="250" y="206" width="30" height="18" fill="none" stroke="var(--sc2)" stroke-width="2" opacity=".7"/>
<g fill="var(--sc1)" opacity=".85" filter="url(#glow)">
  <circle cx="266" cy="170" r="7"/>
  <path d="M259 178 q7 -5 14 0 l3 28 h-6 l-4 -16 -4 16 h-6 z"/>
</g>

<g filter="url(#glow2)" opacity=".6">
  <text x="20" y="36" font-family="Verdana" font-size="10" letter-spacing="3" fill="var(--sc1)">АНГАР 9</text>
</g>`;

/* память: кресло мнемохирурга, лица, помехи */
SCENES.mem = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>
<g stroke="var(--sc1)" stroke-width="1" opacity=".25">
  <line x1="0" y1="34" x2="360" y2="34"/><line x1="0" y1="92" x2="360" y2="92"/>
  <line x1="0" y1="158" x2="360" y2="158"/><line x1="0" y1="206" x2="360" y2="206"/>
</g>
<g stroke="var(--sc1)" stroke-width="2.4" fill="none" filter="url(#glow)">
  <path d="M120 200 L130 130 q4 -26 30 -26 h40 q26 0 30 26 L230 200"/>
  <path d="M150 104 v-20 q0 -14 14 -14 h32 q14 0 14 14 v20"/>
  <circle cx="180" cy="52" r="16"/>
</g>
<g stroke="var(--sc1)" stroke-width="1.4" fill="none" opacity=".8" filter="url(#glow)">
  <path d="M148 36 q-12 -18 6 -28 M212 36 q12 -18 -6 -28"/>
</g>
<g opacity=".5" filter="url(#glow2)">
  <circle cx="60" cy="140" r="17" fill="none" stroke="var(--sc1)" stroke-width="1.4"/>
  <circle cx="300" cy="120" r="14" fill="none" stroke="var(--sc1)" stroke-width="1.4"/>
  <circle cx="318" cy="186" r="10" fill="none" stroke="var(--sc1)" stroke-width="1.2"/>
</g>
<g fill="var(--sc1)" opacity=".5">
  <rect x="40" y="33" width="60" height="2"/><rect x="220" y="91" width="90" height="2"/>
  <rect x="90" y="157" width="50" height="2"/><rect x="150" y="205" width="120" height="2"/>
</g>`;

/* финал в офисе: тёмный кабинет, яркий дверной проём с backlit-силуэтом, стол, лампа, час волка */
SCENES.finale = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>

<!-- тёмная комната -->
<g stroke="var(--sc2)" stroke-width="1.6" fill="none" opacity=".5">
  <rect x="20" y="28" width="320" height="188"/>
  <line x1="20" y1="54" x2="340" y2="54"/>
</g>
<line x1="0" y1="216" x2="360" y2="216" stroke="var(--sc2)" stroke-width="2" opacity=".6"/>
<rect x="0" y="216" width="360" height="24" fill="var(--sc2)" opacity=".2"/>

<!-- окно с дождём слева (тускло) -->
<g stroke="var(--sc1)" stroke-width="1" opacity=".3" filter="url(#glow)">
  <g class="rain">
    <line x1="52" y1="68" x2="48" y2="92"/><line x1="80" y1="82" x2="76" y2="106"/><line x1="64" y1="108" x2="60" y2="132"/>
  </g>
</g>

<!-- ЯРКИЙ дверной проём + backlit-силуэт (фокус) -->
<rect x="138" y="38" width="84" height="178" fill="var(--sc1)" opacity=".13"/>
<rect x="138" y="38" width="84" height="178" fill="none" stroke="var(--sc1)" stroke-width="2.4" filter="url(#glow)"/>
<g fill="var(--sc-bg)">
  <circle cx="180" cy="88" r="14"/>
  <path d="M158 216 V138 q0 -36 22 -36 q22 0 22 36 V216 Z"/>
</g>
<g stroke="var(--sc1)" stroke-width="1" fill="none" opacity=".5" filter="url(#glow)">
  <circle cx="180" cy="88" r="14"/>
  <path d="M158 216 V138 q0 -36 22 -36 q22 0 22 36 V216"/>
</g>

<!-- передний план: край стола (тускло) + лампа -->
<g stroke="var(--sc1)" stroke-width="1.8" fill="none" filter="url(#glow)" opacity=".5">
  <path d="M236 240 V198 h104 V240"/>
  <line x1="236" y1="198" x2="340" y2="198"/>
</g>
<g stroke="var(--sc1)" stroke-width="1.6" fill="none" filter="url(#glow)" opacity=".7">
  <path d="M282 198 v-16 l-5 -5 h14 l-5 5 v16"/>
  <circle cx="284" cy="176" r="2" fill="var(--sc1)" stroke="none" filter="url(#glow2)"/>
</g>
<path d="M236 196 L300 178 L300 196 Z" fill="var(--sc1)" opacity=".08"/>

<g filter="url(#glow2)" opacity=".75">
  <text x="20" y="38" font-family="Verdana" font-size="10" letter-spacing="3" fill="var(--sc1)">05:20 · ЧАС ВОЛКА</text>
</g>`;

/* концовка: станция снаружи, газовый гигант, уходящий корабль */
SCENES.end = SVGDEFS + `
<rect width="360" height="240" fill="var(--sc-bg)"/>
<g fill="var(--sc1)" opacity=".8">
  <circle cx="30" cy="30" r="1.2"/><circle cx="90" cy="60" r="1"/><circle cx="140" cy="24" r="1.4"/>
  <circle cx="210" cy="50" r="1"/><circle cx="280" cy="30" r="1.3"/><circle cx="330" cy="70" r="1"/>
  <circle cx="60" cy="110" r="1"/><circle cx="320" cy="140" r="1.2"/><circle cx="40" cy="190" r="1"/>
</g>
<circle cx="290" cy="250" r="120" fill="none" stroke="var(--sc2)" stroke-width="3"/>
<circle cx="290" cy="250" r="100" fill="var(--sc2)" opacity=".2"/>
<path d="M170 250 a120 120 0 0 1 24 -74" stroke="var(--sc1)" stroke-width="1.4" fill="none" opacity=".5"/>
<g stroke="var(--sc2)" stroke-width="2.4" fill="none">
  <ellipse cx="120" cy="120" rx="64" ry="18"/>
  <line x1="120" y1="84" x2="120" y2="156"/>
  <circle cx="120" cy="120" r="22"/>
</g>
<g filter="url(#glow)" stroke="var(--sc1)" stroke-width="1.4" fill="none" opacity=".9">
  <circle cx="120" cy="120" r="22"/>
  <circle cx="84" cy="114" r="2" fill="var(--sc1)"/><circle cx="156" cy="126" r="2" fill="var(--sc1)"/>
</g>
<g filter="url(#glow)">
  <path d="M236 86 l16 6 l-16 6 z" fill="var(--sc1)"/>
  <line x1="214" y1="92" x2="234" y2="92" stroke="var(--sc1)" stroke-width="1.4" stroke-dasharray="3 4"/>
</g>`;
