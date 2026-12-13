// The six original character avatars, drawn as vector art.
// Each one is a self-contained SVG, turned into a data URL so it can be
// used as an <img> any number of times without id clashes.

const frame = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
<defs>
  <radialGradient id="bg" cx="50%" cy="38%" r="70%">${bg}</radialGradient>
  <filter id="grit" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.18" result="g"/>
    <feComposite in="g" in2="SourceGraphic" operator="in"/>
  </filter>
  <radialGradient id="vig" cx="50%" cy="45%" r="62%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.75"/></radialGradient>
  <linearGradient id="glowO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff5a00"/></linearGradient>
</defs>
<rect width="120" height="120" fill="url(#bg)"/>
${body}
<rect width="120" height="120" fill="url(#vig)"/>
<rect width="120" height="120" fill="#000" filter="url(#grit)"/>
</svg>`;

const ASH_HEXER = frame(
  `<stop offset="0" stop-color="#5a2a12"/><stop offset="0.55" stop-color="#22120c"/><stop offset="1" stop-color="#0a0605"/>`,
  `
  <!-- burnt staff -->
  <path d="M96 118 L88 30" stroke="#1b120c" stroke-width="5" stroke-linecap="round"/>
  <path d="M96 118 L88 30" stroke="#3b2618" stroke-width="2" stroke-linecap="round"/>
  <path d="M84 32 q4 -10 8 -4 q3 -9 6 0 q-3 6 -7 6 z" fill="#2a1a10"/>
  <circle cx="89" cy="26" r="7" fill="#ff7a1a" opacity="0.35"/>
  <circle cx="89" cy="27" r="3.2" fill="url(#glowO)"/>
  <!-- robe shoulders -->
  <path d="M10 120 Q14 88 36 80 L84 80 Q106 88 110 120 Z" fill="#1d1613"/>
  <path d="M36 80 L60 118 L84 80" fill="none" stroke="#2e231d" stroke-width="2"/>
  <!-- hood -->
  <path d="M60 14 C34 14 24 42 26 64 C28 80 34 88 40 92 L80 92 C86 88 92 80 94 64 C96 42 86 14 60 14 Z" fill="#2a1f1a"/>
  <path d="M60 14 C40 16 32 40 34 62 L60 70 L86 62 C88 40 80 16 60 14 Z" fill="#352820"/>
  <!-- face void -->
  <path d="M60 34 C46 34 40 48 41 62 C42 74 50 82 60 84 C70 82 78 74 79 62 C80 48 74 34 60 34 Z" fill="#070404"/>
  <!-- glowing eyes -->
  <ellipse cx="52" cy="58" rx="4.5" ry="2" fill="#ff7a1a" opacity="0.5"/>
  <ellipse cx="68" cy="58" rx="4.5" ry="2" fill="#ff7a1a" opacity="0.5"/>
  <ellipse cx="52" cy="58" rx="2.4" ry="1.1" fill="#ffd27a"/>
  <ellipse cx="68" cy="58" rx="2.4" ry="1.1" fill="#ffd27a"/>
  <!-- runes along the hood rim -->
  <g stroke="#ff8a2a" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.9">
    <path d="M36 70 l3 -5 l3 5"/><path d="M38 58 l4 0 m-2 -3 l0 6"/>
    <path d="M42 46 l3 3 l3 -3"/><path d="M58 30 l4 0 l-2 4 z"/>
    <path d="M76 46 l-3 3 l-3 -3"/><path d="M82 58 l-4 0 m2 -3 l0 6"/>
    <path d="M84 70 l-3 -5 l-3 5"/>
  </g>
  <!-- ash flecks -->
  <g fill="#ffb066" opacity="0.7"><circle cx="20" cy="30" r="0.9"/><circle cx="102" cy="48" r="0.8"/><circle cx="16" cy="70" r="0.7"/><circle cx="100" cy="14" r="1"/></g>
  <!-- hand on staff -->
  <path d="M84 84 q6 -4 10 0 q1 5 -4 7 q-6 0 -6 -7 z" fill="#4a3a30"/>
  `
);

const BONE_ORACLE = frame(
  `<stop offset="0" stop-color="#3a2a4a"/><stop offset="0.55" stop-color="#17101e"/><stop offset="1" stop-color="#07050a"/>`,
  `
  <!-- robe -->
  <path d="M8 120 Q12 86 38 78 L82 78 Q108 86 112 120 Z" fill="#1c1424"/>
  <!-- hood -->
  <path d="M60 10 C30 12 22 44 26 70 C28 82 34 90 42 94 L78 94 C86 90 92 82 94 70 C98 44 90 12 60 10 Z" fill="#241a2e"/>
  <!-- skull mask -->
  <path d="M60 28 C44 28 38 40 38 54 C38 64 42 70 46 73 L46 82 L74 82 L74 73 C78 70 82 64 82 54 C82 40 76 28 60 28 Z" fill="#d9ccb0"/>
  <path d="M60 28 C50 28 44 34 42 42 C48 36 54 34 60 34 C66 34 72 36 78 42 C76 34 70 28 60 28 Z" fill="#efe4cc"/>
  <!-- cracks -->
  <path d="M60 30 l-3 8 l4 5 l-2 6" stroke="#6b5a44" stroke-width="1" fill="none"/>
  <path d="M77 46 l-5 3 l1 5" stroke="#6b5a44" stroke-width="0.9" fill="none"/>
  <!-- eye sockets -->
  <path d="M43 52 q7 -7 14 0 q-1 8 -7 8 q-6 0 -7 -8 z" fill="#120a16"/>
  <path d="M63 52 q7 -7 14 0 q-1 8 -7 8 q-6 0 -7 -8 z" fill="#120a16"/>
  <circle cx="50" cy="55" r="3.5" fill="#7ef0d8" opacity="0.35"/>
  <circle cx="70" cy="55" r="3.5" fill="#7ef0d8" opacity="0.35"/>
  <circle cx="50" cy="55" r="1.4" fill="#c8fff2"/>
  <circle cx="70" cy="55" r="1.4" fill="#c8fff2"/>
  <!-- nose and teeth -->
  <path d="M60 60 l-3 6 l6 0 z" fill="#2a1e22"/>
  <path d="M47 73 L73 73 L73 81 L47 81 Z" fill="#bfb093"/>
  <g stroke="#3a2c2a" stroke-width="1"><path d="M51 73 v8"/><path d="M55 73 v8"/><path d="M60 73 v8"/><path d="M65 73 v8"/><path d="M69 73 v8"/><path d="M47 77 h26"/></g>
  <!-- rattling charms -->
  <g stroke="#8a7a60" stroke-width="0.8">
    <path d="M30 70 L30 96"/><path d="M38 84 L38 104"/><path d="M82 84 L82 104"/><path d="M90 70 L90 96"/>
  </g>
  <g fill="#e6dac0">
    <rect x="27.5" y="96" width="5" height="9" rx="2"/>
    <circle cx="38" cy="106" r="3"/>
    <path d="M79 104 h6 l-3 7 z"/>
    <rect x="87.5" y="96" width="5" height="9" rx="2"/>
  </g>
  <g fill="#7ef0d8" opacity="0.8"><circle cx="38" cy="106" r="1"/></g>
  <!-- hood shadow on brow -->
  <path d="M34 36 C42 22 78 22 86 36 C76 30 44 30 34 36 Z" fill="#120c18"/>
  `
);

const GRAVE_KNIGHT = frame(
  `<stop offset="0" stop-color="#4a3a2a"/><stop offset="0.55" stop-color="#1a1512"/><stop offset="1" stop-color="#080706"/>`,
  `
  <!-- notched greatsword behind -->
  <path d="M100 6 L106 10 L60 112 L54 108 Z" fill="#6d6a66"/>
  <path d="M100 6 L103 8 L57 110 L54 108 Z" fill="#9b968e"/>
  <path d="M104 14 l-4 1 l1 4 z M94 34 l-4 0 l1 4 z M86 52 l-4 1 l2 3 z" fill="#1a1512"/>
  <path d="M40 96 L78 112" stroke="#3b2a1a" stroke-width="5" stroke-linecap="round"/>
  <!-- pauldrons -->
  <path d="M4 120 Q6 90 30 84 Q44 82 48 96 L48 120 Z" fill="#5a3e28"/>
  <path d="M116 120 Q114 90 90 84 Q76 82 72 96 L72 120 Z" fill="#5a3e28"/>
  <path d="M8 104 Q20 90 44 92" stroke="#8a5a32" stroke-width="2" fill="none"/>
  <path d="M112 104 Q100 90 76 92" stroke="#8a5a32" stroke-width="2" fill="none"/>
  <path d="M40 120 L42 92 L78 92 L80 120 Z" fill="#3d2e22"/>
  <!-- great helm -->
  <path d="M60 14 C40 14 32 28 32 48 L32 78 C32 86 40 92 60 94 C80 92 88 86 88 78 L88 48 C88 28 80 14 60 14 Z" fill="#6b4a30"/>
  <path d="M60 14 C46 14 38 24 36 40 L84 40 C82 24 74 14 60 14 Z" fill="#8a5e3a"/>
  <path d="M58 14 L62 14 L62 92 L58 92 Z" fill="#4a3020"/>
  <!-- rust streaks -->
  <g fill="#a8562a" opacity="0.7">
    <path d="M40 46 q2 12 -1 22 q4 -8 3 -22 z"/><path d="M78 50 q3 10 0 24 q5 -10 2 -24 z"/>
    <circle cx="70" cy="30" r="2"/><circle cx="46" cy="28" r="1.5"/><circle cx="72" cy="80" r="2.4"/>
  </g>
  <!-- visor slit -->
  <path d="M36 52 L84 52 L84 58 L36 58 Z" fill="#0b0806"/>
  <path d="M60 58 L60 74" stroke="#0b0806" stroke-width="3"/>
  <ellipse cx="48" cy="55" rx="4" ry="1.6" fill="#ff3020" opacity="0.6"/>
  <ellipse cx="72" cy="55" rx="4" ry="1.6" fill="#ff3020" opacity="0.6"/>
  <circle cx="48" cy="55" r="1" fill="#ffb0a0"/><circle cx="72" cy="55" r="1" fill="#ffb0a0"/>
  <!-- breathing holes -->
  <g fill="#0b0806"><circle cx="46" cy="70" r="1.3"/><circle cx="50" cy="75" r="1.3"/><circle cx="46" cy="80" r="1.3"/><circle cx="74" cy="70" r="1.3"/><circle cx="70" cy="75" r="1.3"/><circle cx="74" cy="80" r="1.3"/></g>
  <!-- dents -->
  <path d="M76 26 l6 6" stroke="#3a2618" stroke-width="1.5"/>
  `
);

const PIT_REAVER = frame(
  `<stop offset="0" stop-color="#5a1c14"/><stop offset="0.55" stop-color="#20100c"/><stop offset="1" stop-color="#090404"/>`,
  `
  <!-- twin axes crossed behind -->
  <g>
    <path d="M18 112 L92 14" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
    <path d="M102 112 L28 14" stroke="#3b2618" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 8 C100 6 110 18 106 34 L90 24 Z" fill="#7a7670"/>
    <path d="M36 8 C20 6 10 18 14 34 L30 24 Z" fill="#7a7670"/>
    <path d="M100 12 l-3 4 l4 2 z M20 12 l3 4 l-4 2 z" fill="#20100c"/>
  </g>
  <!-- shoulders, bare and scarred -->
  <path d="M6 120 Q10 92 36 86 L84 86 Q110 92 114 120 Z" fill="#7a4a36"/>
  <path d="M6 120 Q10 92 36 86 L44 86 Q22 96 18 120 Z" fill="#5e3626"/>
  <path d="M30 100 l14 6 M88 98 l-10 10" stroke="#3a1a12" stroke-width="1.5"/>
  <!-- leather strap -->
  <path d="M30 88 L86 120 L76 120 L24 92 Z" fill="#2a1810"/>
  <circle cx="54" cy="104" r="3" fill="#8a7a60"/>
  <!-- neck and head -->
  <path d="M46 76 L74 76 L76 90 L44 90 Z" fill="#6a3e2c"/>
  <path d="M60 18 C42 18 36 32 36 50 C36 66 44 80 60 84 C76 80 84 66 84 50 C84 32 78 18 60 18 Z" fill="#8a5440"/>
  <path d="M60 18 C48 18 42 26 40 36 C48 28 72 28 80 36 C78 26 72 18 60 18 Z" fill="#9e6450"/>
  <!-- scars -->
  <path d="M46 26 L56 48" stroke="#4a201a" stroke-width="2"/><path d="M48 32 l4 -1 M50 38 l4 -1 M52 44 l4 -1" stroke="#4a201a" stroke-width="1"/>
  <path d="M74 60 L80 70" stroke="#4a201a" stroke-width="1.6"/>
  <!-- brow and eyes -->
  <path d="M42 48 L56 52 L56 55 L42 51 Z" fill="#3a1a12"/>
  <path d="M78 48 L64 52 L64 55 L78 51 Z" fill="#3a1a12"/>
  <path d="M46 55 q4 -2 8 0 q-4 3 -8 0 z" fill="#f0e0c0"/><circle cx="50" cy="55" r="1.3" fill="#200"/>
  <path d="M66 55 q4 -2 8 0 q-4 3 -8 0 z" fill="#f0e0c0"/><circle cx="70" cy="55" r="1.3" fill="#200"/>
  <!-- nose -->
  <path d="M60 54 L56 66 L64 66 Z" fill="#6e3e2e"/>
  <!-- war paint stripe -->
  <path d="M40 58 L80 58 L80 61 L40 61 Z" fill="#a01818" opacity="0.6"/>
  <!-- braided beard -->
  <path d="M44 66 C46 80 54 86 60 92 C66 86 74 80 76 66 C70 72 50 72 44 66 Z" fill="#3a2214"/>
  <path d="M56 86 L58 104 L62 104 L64 86 Z" fill="#3a2214"/>
  <circle cx="60" cy="98" r="2.5" fill="#8a7a60"/>
  <!-- snarl -->
  <path d="M52 70 L68 70 L66 74 L54 74 Z" fill="#1a0806"/>
  <path d="M54 70 l2 3 l2 -3 l2 3 l2 -3 l2 3 l2 -3" stroke="#e8dcc0" stroke-width="1" fill="none"/>
  <!-- blood spatter -->
  <g fill="#8a0c0c"><circle cx="72" cy="40" r="1.6"/><circle cx="75" cy="44" r="1"/><circle cx="69" cy="45" r="0.8"/></g>
  `
);

const ROTTING_THRALL = frame(
  `<stop offset="0" stop-color="#2e3a22"/><stop offset="0.55" stop-color="#141a10"/><stop offset="1" stop-color="#060805"/>`,
  `
  <!-- torn rags -->
  <path d="M8 120 Q12 92 36 84 L84 84 Q108 92 112 120 Z" fill="#3a3326"/>
  <path d="M8 120 L16 104 L22 120 L30 100 L36 120 Z M84 120 L90 102 L96 120 L104 106 L112 120 Z" fill="#141a10"/>
  <path d="M36 84 L48 110 L56 92 L64 112 L72 92 L84 84" fill="#2a251c"/>
  <!-- neck -->
  <path d="M48 74 L72 74 L70 90 L50 90 Z" fill="#5a6a48"/>
  <path d="M54 78 L56 90 M64 76 L62 88" stroke="#2a3020" stroke-width="1.5"/>
  <!-- head -->
  <path d="M58 16 C40 18 34 32 35 48 C36 60 40 68 46 72 L74 72 C80 66 84 58 84 46 C84 28 76 14 58 16 Z" fill="#6e7e58"/>
  <path d="M58 16 C46 17 40 24 38 34 C46 26 70 24 80 32 C76 22 70 15 58 16 Z" fill="#7f9066"/>
  <!-- patchy hair -->
  <path d="M42 26 l-4 -8 l6 5 l0 -9 l4 9 M70 18 l4 -6 l1 8 l5 -4 l-3 8" stroke="#1c1a14" stroke-width="1.6" fill="none"/>
  <!-- rot patches -->
  <g fill="#3e4a2c"><path d="M70 36 q8 2 6 10 q-6 2 -8 -4 z"/><path d="M40 52 q5 -2 6 4 q-4 4 -7 0 z"/></g>
  <circle cx="74" cy="41" r="2" fill="#2a1818"/>
  <!-- eyes: one dead white, one sunken -->
  <path d="M43 46 q7 -6 13 0 q-6 6 -13 0 z" fill="#1a1a12"/>
  <circle cx="49.5" cy="46" r="3.6" fill="#d8dcc4"/><circle cx="49.5" cy="46" r="3.6" fill="none" stroke="#8a9070" stroke-width="0.6"/>
  <path d="M63 45 q7 -6 13 0 q-6 7 -13 0 z" fill="#0e0e08"/>
  <circle cx="69" cy="46" r="1.5" fill="#c8e070"/>
  <!-- nose cavity -->
  <path d="M58 52 l-3 7 l7 0 z" fill="#1c140e"/>
  <!-- broken jaw hanging askew -->
  <path d="M44 62 L78 60 L80 66 L46 70 Z" fill="#3a1414"/>
  <g fill="#d6cfae"><path d="M48 62 l2 4 l2 -4 z"/><path d="M54 62 l2 4 l2 -4 z"/><path d="M62 61 l2 4 l2 -4 z"/><path d="M70 61 l2 4 l2 -4 z"/></g>
  <path d="M46 68 L82 70 L76 86 C70 90 54 90 50 84 Z" fill="#5c6a48" transform="rotate(8 64 76)"/>
  <g fill="#c4bc98" transform="rotate(8 64 76)"><path d="M52 70 l2 -4 l2 4 z"/><path d="M60 70 l2 -4 l2 4 z"/><path d="M70 71 l2 -4 l2 4 z"/></g>
  <path d="M50 84 l-2 8 M58 88 l0 6" stroke="#5a1a14" stroke-width="1.4"/>
  <!-- flies -->
  <g fill="#000"><circle cx="24" cy="32" r="1"/><circle cx="96" cy="26" r="1"/><circle cx="100" cy="60" r="0.9"/></g>
  `
);

const DROWNED_BRIDE = frame(
  `<stop offset="0" stop-color="#1e3a44"/><stop offset="0.55" stop-color="#0c1a20"/><stop offset="1" stop-color="#04090b"/>`,
  `
  <!-- soaked veil behind -->
  <path d="M60 8 C28 10 16 46 14 86 C12 104 16 116 20 120 L100 120 C104 116 108 104 106 86 C104 46 92 10 60 8 Z" fill="#b8c4c4" opacity="0.35"/>
  <path d="M60 8 C34 10 26 40 24 76 L32 120 M60 8 C86 10 94 40 96 76 L88 120" stroke="#dfe8e6" stroke-width="1" fill="none" opacity="0.5"/>
  <!-- gown -->
  <path d="M20 120 Q26 92 44 86 L76 86 Q94 92 100 120 Z" fill="#8a9a9a"/>
  <path d="M44 86 L60 104 L76 86" fill="none" stroke="#5a6a6c" stroke-width="2"/>
  <path d="M30 104 q6 6 2 16 M90 104 q-6 6 -2 16" stroke="#4a5a5c" stroke-width="1.5" fill="none"/>
  <!-- neck -->
  <path d="M52 72 L68 72 L68 88 L52 88 Z" fill="#9ab0b2"/>
  <!-- face -->
  <path d="M60 22 C46 22 40 34 40 48 C40 62 48 74 60 78 C72 74 80 62 80 48 C80 34 74 22 60 22 Z" fill="#a9bfc0"/>
  <path d="M60 22 C50 22 44 28 42 38 C48 30 72 30 78 38 C76 28 70 22 60 22 Z" fill="#c2d6d6"/>
  <!-- wet hair strands -->
  <path d="M44 30 C38 44 40 64 36 84 M48 26 C44 40 46 58 42 76 M76 30 C82 44 80 64 84 84 M72 26 C76 40 74 58 78 76" stroke="#0a1418" stroke-width="3" fill="none" stroke-linecap="round"/>
  <!-- hollow eyes -->
  <ellipse cx="52" cy="48" rx="5" ry="6" fill="#06100f"/>
  <ellipse cx="68" cy="48" rx="5" ry="6" fill="#06100f"/>
  <circle cx="52" cy="49" r="1.2" fill="#9ff"/><circle cx="68" cy="49" r="1.2" fill="#9ff"/>
  <!-- tear streaks / water -->
  <path d="M51 55 L50 70 M69 55 L70 70" stroke="#2a4a50" stroke-width="1.5"/>
  <!-- mouth -->
  <path d="M54 64 q6 4 12 0 q-6 6 -12 0 z" fill="#1a2a2e"/>
  <!-- veil over head -->
  <path d="M60 14 C38 14 32 30 34 42 C42 30 78 30 86 42 C88 30 82 14 60 14 Z" fill="#dfe8e6" opacity="0.75"/>
  <path d="M38 30 q22 -10 44 0" stroke="#fff" stroke-width="0.8" fill="none" opacity="0.6"/>
  <!-- clawed hands raised -->
  <g fill="#93a8aa" stroke="#3a4a4c" stroke-width="0.8">
    <path d="M10 108 L18 84 L22 86 L20 74 L24 74 L26 84 L28 72 L32 72 L31 86 L35 78 L38 80 L34 94 L30 112 Z"/>
    <path d="M110 108 L102 84 L98 86 L100 74 L96 74 L94 84 L92 72 L88 72 L89 86 L85 78 L82 80 L86 94 L90 112 Z"/>
  </g>
  <g fill="#1a1414"><path d="M20 74 l2 -4 l2 4 z M28 72 l2 -4 l2 4 z M100 74 l-2 -4 l-2 4 z M92 72 l-2 -4 l-2 4 z"/></g>
  <!-- drips -->
  <g fill="#7fd0dc" opacity="0.8"><path d="M40 92 q1.5 3 0 4.5 q-1.5 -1.5 0 -4.5 z"/><path d="M82 96 q1.5 3 0 4.5 q-1.5 -1.5 0 -4.5 z"/><path d="M60 108 q1.5 3 0 4.5 q-1.5 -1.5 0 -4.5 z"/></g>
  `
);


const LUKE_BEAN = frame(
  `<stop offset="0" stop-color="#5a1e0c"/><stop offset="0.55" stop-color="#220c06"/><stop offset="1" stop-color="#0a0403"/>`,
  `
  <!-- dented tin behind -->
  <g opacity="0.9">
    <path d="M78 22 L112 26 L110 92 L76 88 Z" fill="#7a7c80"/>
    <path d="M78 22 L112 26 L111 36 L77 32 Z" fill="#a8aaae"/>
    <path d="M77 40 L111 44 L110 70 L76 66 Z" fill="#7a1a10"/>
    <path d="M82 50 l20 2 M82 58 l16 2" stroke="#e8c070" stroke-width="2"/>
    <path d="M96 30 l-6 14 l8 6" stroke="#3a3a3e" stroke-width="1.5" fill="none"/>
    <path d="M110 76 l-8 4 l2 8" stroke="#3a3a3e" stroke-width="1.5" fill="none"/>
  </g>
  <!-- sauce puddle -->
  <path d="M6 112 Q20 98 44 104 Q64 96 84 104 Q104 98 116 110 L116 120 L6 120 Z" fill="#9a2a0e"/>
  <path d="M20 106 q10 -4 18 0" stroke="#e86a30" stroke-width="2" fill="none" opacity="0.7"/>
  <!-- the bean -->
  <path d="M30 34 C30 18 52 12 66 20 C78 27 74 40 76 52 C78 66 90 74 86 92 C82 108 58 114 42 106 C24 98 18 80 22 64 C25 52 30 46 30 34 Z" fill="#c8661c"/>
  <path d="M30 34 C30 18 52 12 66 20 C70 22 72 26 72 30 C62 22 44 22 36 34 C30 44 30 56 26 66 C22 52 30 46 30 34 Z" fill="#e8873a"/>
  <path d="M42 106 C58 114 82 108 86 92 C80 100 62 106 46 100 C34 96 28 86 26 76 C24 90 30 100 42 106 Z" fill="#8a3e0e"/>
  <!-- glossy highlights -->
  <path d="M38 28 q8 -8 20 -6" stroke="#ffd8a8" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.85"/>
  <circle cx="34" cy="40" r="2.4" fill="#ffd8a8" opacity="0.8"/>
  <!-- sauce drips -->
  <path d="M60 18 q3 8 0 14 q-3 -6 0 -14 z M80 70 q3 9 0 15 q-3 -6 0 -15 z" fill="#a8300e"/>
  <!-- manic eyes -->
  <ellipse cx="46" cy="52" rx="8" ry="9" fill="#2a0c04"/>
  <ellipse cx="64" cy="56" rx="7" ry="8" fill="#2a0c04"/>
  <circle cx="46" cy="52" r="6" fill="#f4ecd8"/>
  <circle cx="64" cy="56" r="5" fill="#f4ecd8"/>
  <circle cx="48" cy="53" r="2.4" fill="#1a0602"/>
  <circle cx="62" cy="57" r="2" fill="#1a0602"/>
  <path d="M37 42 L54 47 M72 48 L58 49" stroke="#3a1206" stroke-width="3" stroke-linecap="round"/>
  <path d="M43 50 l3 2 M45 57 l2 -2 M66 60 l-2 -2" stroke="#b01a10" stroke-width="0.8"/>
  <!-- grin -->
  <path d="M40 70 Q56 88 74 72 Q70 82 56 84 Q44 82 40 70 Z" fill="#1a0602"/>
  <path d="M42 71 L72 73 L70 77 L44 75 Z" fill="#f0e6cc"/>
  <g stroke="#1a0602" stroke-width="0.9"><path d="M49 72 v4"/><path d="M55 72 v4"/><path d="M61 72.5 v4"/><path d="M67 73 v4"/></g>
  <!-- stubby arm with fork -->
  <path d="M84 78 q10 -4 14 -12" stroke="#c8661c" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M98 66 L104 40" stroke="#b8bcc0" stroke-width="3" stroke-linecap="round"/>
  <path d="M100 42 l-2 -12 M103 43 l1 -12 M106 44 l3 -11" stroke="#b8bcc0" stroke-width="2" stroke-linecap="round"/>
  <!-- sauce spatter -->
  <g fill="#a8300e"><circle cx="16" cy="30" r="2.5"/><circle cx="12" cy="40" r="1.4"/><circle cx="22" cy="22" r="1.2"/><circle cx="96" cy="16" r="1.6"/></g>
  `
);

const JOSH_SLEEPER = frame(
  `<stop offset="0" stop-color="#1e2440"/><stop offset="0.55" stop-color="#0e1020"/><stop offset="1" stop-color="#04050a"/>`,
  `
  <!-- moon through the window -->
  <rect x="78" y="10" width="30" height="30" rx="2" fill="#0a0c18" stroke="#3a3020" stroke-width="2"/>
  <path d="M93 10 V40 M78 25 H108" stroke="#3a3020" stroke-width="1.5"/>
  <circle cx="98" cy="18" r="5" fill="#e8e4c8"/><circle cx="96" cy="17" r="4.4" fill="#0a0c18"/>
  <!-- headboard -->
  <path d="M6 54 Q6 40 20 40 L60 40 Q72 40 72 54 L72 70 L6 70 Z" fill="#4a3220" stroke="#2a1a10" stroke-width="2"/>
  <path d="M14 46 L14 70 M26 44 L26 70 M38 44 L38 70 M50 44 L50 70 M62 46 L62 70" stroke="#2a1a10" stroke-width="1.5"/>
  <!-- pillow -->
  <path d="M10 64 Q8 52 24 52 L58 54 Q72 56 70 66 Q66 76 40 76 Q12 76 10 64 Z" fill="#d8d4e0"/>
  <path d="M20 58 q16 -3 40 2" stroke="#b0aac0" stroke-width="1.2" fill="none"/>
  <!-- head, tilted, sound asleep -->
  <g transform="rotate(-18 40 62)">
    <path d="M40 46 C30 46 25 54 25 62 C25 72 32 78 40 78 C49 78 55 72 55 62 C55 54 50 46 40 46 Z" fill="#e0b898"/>
    <!-- nightcap -->
    <path d="M24 58 C24 44 36 38 48 42 C60 34 76 40 84 52 L74 54 C68 48 60 48 56 54 C46 50 34 52 24 58 Z" fill="#4a5ab0"/>
    <path d="M22 58 Q38 50 58 56" stroke="#eae6f0" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="84" cy="54" r="5" fill="#eae6f0"/>
    <path d="M46 44 l6 -2 M62 44 l6 2" stroke="#6a7ad0" stroke-width="2"/>
    <!-- closed eyes and eye bags -->
    <path d="M30 62 q4 3 8 0 M44 62 q4 3 8 0" stroke="#3a2418" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M30 65 q4 2 8 0 M44 65 q4 2 8 0" stroke="#a07a68" stroke-width="0.9" fill="none"/>
    <!-- open snoring mouth and drool -->
    <ellipse cx="41" cy="71" rx="3.5" ry="2.6" fill="#4a1a18"/>
    <path d="M38 72 q-1 6 1 9 q2 -3 0 -9 z" fill="#bfe8ff" opacity="0.85"/>
    <!-- stubble -->
    <g fill="#8a6a5a" opacity="0.6"><circle cx="34" cy="73" r="0.6"/><circle cx="37" cy="76" r="0.6"/><circle cx="46" cy="75" r="0.6"/><circle cx="49" cy="72" r="0.6"/></g>
  </g>
  <!-- duvet -->
  <path d="M0 120 L0 84 Q20 74 50 80 Q80 72 104 78 Q116 80 120 86 L120 120 Z" fill="#6a3a5a"/>
  <path d="M0 92 Q30 84 60 90 Q90 84 120 92" stroke="#8a5a7a" stroke-width="2" fill="none"/>
  <path d="M10 104 l10 -4 l10 4 l10 -4 l10 4 l10 -4 l10 4 l10 -4 l10 4 l10 -4 l10 4" stroke="#4a2440" stroke-width="1.5" fill="none"/>
  <!-- crisps packet and a can on the duvet -->
  <path d="M80 86 L96 82 L100 100 L84 104 Z" fill="#d8a020" stroke="#6a4a10"/>
  <path d="M84 92 l12 -3" stroke="#a02020" stroke-width="2"/>
  <rect x="104" y="80" width="8" height="14" rx="2" fill="#a0a4a8"/>
  <!-- Zzz -->
  <g fill="none" stroke="#bfe0ff" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M58 28 h8 l-8 9 h8"/><path d="M68 16 h6 l-6 7 h6"/><path d="M50 40 h5 l-5 5 h5" stroke-width="1.6"/>
  </g>
  `
);

const CAROLE_WAITER = frame(
  `<stop offset="0" stop-color="#4a2a2a"/><stop offset="0.55" stop-color="#1c1010"/><stop offset="1" stop-color="#080404"/>`,
  `
  <!-- bistro awning stripes -->
  <g opacity="0.35"><path d="M0 0 h12 v14 h-12 z M24 0 h12 v14 h-12 z M48 0 h12 v14 h-12 z M72 0 h12 v14 h-12 z M96 0 h12 v14 h-12 z" fill="#a01818"/></g>
  <!-- shirt, waistcoat -->
  <path d="M12 120 Q16 92 40 86 L80 86 Q104 92 108 120 Z" fill="#141010"/>
  <path d="M48 86 L60 112 L72 86 Z" fill="#eeeae0"/>
  <path d="M60 96 L60 120" stroke="#2a2020" stroke-width="1"/>
  <g fill="#c0a050"><circle cx="54" cy="104" r="1.3"/><circle cx="56" cy="112" r="1.3"/><circle cx="66" cy="104" r="1.3"/><circle cx="64" cy="112" r="1.3"/></g>
  <!-- bow tie -->
  <path d="M52 86 L60 90 L68 86 L68 94 L60 90 L52 94 Z" fill="#a01818"/>
  <circle cx="60" cy="90" r="2" fill="#701010"/>
  <!-- towel over the arm, and a tray with wine -->
  <path d="M92 96 L108 92 L112 118 L98 120 Z" fill="#f0ece4"/>
  <path d="M96 100 l12 -3 M98 108 l12 -3" stroke="#c8c0b0" stroke-width="1"/>
  <ellipse cx="100" cy="40" rx="18" ry="4" fill="#8a8e92" stroke="#4a4e52"/>
  <path d="M96 38 L96 24 Q100 18 104 24 L104 38 Z" fill="#5a0a1a" opacity="0.9"/>
  <path d="M95 24 Q100 14 105 24" stroke="#d8dce0" stroke-width="1" fill="none"/>
  <path d="M86 38 L86 28 L90 28 L90 38 Z M88 28 L88 18" fill="#3a6a3a" stroke="#1a3a1a"/>
  <path d="M100 44 L100 84" stroke="#e0b898" stroke-width="5" stroke-linecap="round"/>
  <!-- neck -->
  <path d="M53 74 L67 74 L67 88 L53 88 Z" fill="#e8c4a4"/>
  <!-- face, haughty -->
  <path d="M60 26 C47 26 42 38 42 50 C42 64 50 76 60 78 C70 76 78 64 78 50 C78 38 73 26 60 26 Z" fill="#f0ccac"/>
  <!-- hair: neat black bob with a severe parting -->
  <path d="M40 54 C36 30 48 20 60 20 C74 20 84 30 80 54 L76 56 C78 40 72 32 60 34 C50 32 44 40 44 56 Z" fill="#1a1414"/>
  <path d="M58 20 L56 34" stroke="#3a3030" stroke-width="1"/>
  <!-- one raised eyebrow -->
  <path d="M46 44 Q51 40 56 44" stroke="#1a1414" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M64 46 L74 45" stroke="#1a1414" stroke-width="2" stroke-linecap="round"/>
  <path d="M47 50 q4 -3 8 0 q-4 2 -8 0 z" fill="#fff"/><circle cx="51" cy="49.5" r="1.4" fill="#3a2a1a"/>
  <path d="M65 50 q4 -1.5 8 0 q-4 1.5 -8 0 z" fill="#fff"/><circle cx="69" cy="50" r="1.2" fill="#3a2a1a"/>
  <path d="M64 48.5 l10 0" stroke="#8a6a5a" stroke-width="1"/>
  <!-- nose in the air, red lips, unimpressed -->
  <path d="M60 50 L64 60 L58 61 Z" fill="#dcae8c"/>
  <path d="M53 68 Q60 66 67 68 Q60 70 53 68 Z" fill="#a01828"/>
  <!-- beauty spot -->
  <circle cx="70" cy="64" r="1" fill="#2a1a1a"/>
  <!-- tiny baguette tucked in the waistcoat -->
  <path d="M20 112 L44 90" stroke="#c88a3a" stroke-width="6" stroke-linecap="round"/>
  <path d="M26 104 l3 2 M32 99 l3 2 M38 94 l3 2" stroke="#8a5a1a" stroke-width="1.2"/>
  `
);

const LIAM_KEBAB = frame(
  `<stop offset="0" stop-color="#5a3010"/><stop offset="0.55" stop-color="#22120a"/><stop offset="1" stop-color="#0a0604"/>`,
  `
  <!-- heat glow from the grill -->
  <rect x="96" y="0" width="24" height="120" fill="#ff5a10" opacity="0.25"/>
  <g stroke="#ff8a30" stroke-width="1.5" opacity="0.6"><path d="M100 20 h16 M100 40 h16 M100 60 h16 M100 80 h16 M100 100 h16"/></g>
  <!-- the spit -->
  <path d="M60 2 L60 118" stroke="#9ea2a6" stroke-width="4"/>
  <circle cx="60" cy="4" r="4" fill="#9ea2a6"/>
  <!-- the meat cone -->
  <path d="M30 20 Q60 12 90 20 L80 100 Q60 108 40 100 Z" fill="#8a4a24"/>
  <path d="M30 20 Q60 12 90 20 L88 34 Q60 26 32 34 Z" fill="#a85e30"/>
  <g stroke="#5a2a10" stroke-width="1.6" fill="none" opacity="0.8">
    <path d="M33 40 Q60 34 87 40"/><path d="M35 54 Q60 48 85 54"/><path d="M37 68 Q60 62 83 68"/><path d="M39 82 Q60 76 81 82"/><path d="M41 94 Q60 90 79 94"/>
  </g>
  <!-- charred, crispy edge on the grill side -->
  <path d="M80 22 L90 20 L80 100 L74 102 Z" fill="#3a1a08" opacity="0.8"/>
  <!-- face carved in the meat -->
  <path d="M42 46 L54 50 M78 46 L66 50" stroke="#2a0e04" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="49" cy="55" rx="5" ry="4" fill="#f0e0c0"/><circle cx="50" cy="56" r="2" fill="#1a0602"/>
  <ellipse cx="71" cy="55" rx="5" ry="4" fill="#f0e0c0"/><circle cx="70" cy="56" r="2" fill="#1a0602"/>
  <path d="M46 72 Q60 64 74 72 Q70 82 60 82 Q50 82 46 72 Z" fill="#2a0e04"/>
  <path d="M48 72 L72 72 L70 75 L50 75 Z" fill="#f0e0c0"/>
  <!-- garlic sauce and chilli sauce dripping -->
  <path d="M36 30 q3 10 0 18 q-3 -6 0 -18 z M64 22 q3 8 0 14 q-3 -5 0 -14 z" fill="#f4f0e0"/>
  <path d="M52 24 q3 10 0 16 q-3 -6 0 -16 z M76 32 q3 10 0 16 q-3 -6 0 -16 z" fill="#c8200c"/>
  <!-- onion and lettuce bits -->
  <g fill="#e8e0f0"><path d="M18 100 a6 6 0 1 1 12 0 a4 4 0 1 0 -8 0 z"/></g>
  <path d="M90 104 q6 -10 14 -4 q-4 8 -14 4 z" fill="#5aa040"/>
  <!-- pitta at the bottom -->
  <path d="M10 112 Q60 96 110 112 L110 120 L10 120 Z" fill="#e8c890" stroke="#a88050"/>
  <!-- the slicer -->
  <path d="M8 44 L24 30 L30 36 L14 50 Z" fill="#c0c4c8" stroke="#4a4e52"/>
  <path d="M14 50 L6 60" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/>
  `
);

const JACK_WALL = frame(
  `<stop offset="0" stop-color="#3a3430"/><stop offset="0.55" stop-color="#181412"/><stop offset="1" stop-color="#080605"/>`,
  `
  <!-- the wall -->
  <rect x="8" y="14" width="104" height="106" fill="#7a3a24"/>
  <g fill="#8e4a30" stroke="#3a2a22" stroke-width="2">
    ${[0, 1, 2, 3, 4, 5, 6].map((r) => {
      const y = 14 + r * 15;
      const off = r % 2 ? -13 : 0;
      return [0, 1, 2, 3, 4].map((c) => `<rect x="${8 + off + c * 26}" y="${y}" width="26" height="15"/>`).join('');
    }).join('')}
  </g>
  <rect x="0" y="0" width="8" height="120" fill="#181412"/><rect x="112" y="0" width="8" height="120" fill="#181412"/>
  <!-- darker and lighter bricks for grit -->
  <g opacity="0.5"><rect x="34" y="29" width="26" height="15" fill="#5a2a18"/><rect x="73" y="74" width="26" height="15" fill="#a86040"/><rect x="21" y="89" width="26" height="15" fill="#5a2a18"/></g>
  <!-- cracks and moss -->
  <path d="M90 14 L84 30 L92 40 L86 56" stroke="#1a0e08" stroke-width="2" fill="none"/>
  <path d="M8 70 q10 -6 18 2 q6 -4 10 2 L36 76 L8 78 Z" fill="#4a6a2a" opacity="0.85"/>
  <path d="M70 118 q8 -8 18 -2 q6 -4 12 2 Z" fill="#4a6a2a" opacity="0.85"/>
  <!-- angry face in the bricks -->
  <path d="M30 46 L52 54 M90 46 L68 54" stroke="#1a0e08" stroke-width="5" stroke-linecap="round"/>
  <rect x="34" y="56" width="16" height="10" rx="2" fill="#1a0e08"/><rect x="70" y="56" width="16" height="10" rx="2" fill="#1a0e08"/>
  <circle cx="44" cy="61" r="3" fill="#ffd060"/><circle cx="76" cy="61" r="3" fill="#ffd060"/>
  <path d="M38 88 L82 88 L78 98 L42 98 Z" fill="#1a0e08"/>
  <g fill="#c8c0b0"><rect x="44" y="88" width="6" height="5"/><rect x="54" y="88" width="6" height="5"/><rect x="64" y="88" width="6" height="5"/><rect x="72" y="88" width="5" height="5"/></g>
  <!-- graffiti tag -->
  <path d="M86 104 q4 -8 8 0 q4 -8 8 0" stroke="#3ac0e0" stroke-width="2" fill="none" opacity="0.8"/>
  <!-- loose brick at the top -->
  <rect x="44" y="6" width="22" height="10" fill="#8e4a30" stroke="#3a2a22" stroke-width="2" transform="rotate(-12 55 11)"/>
  `
);

const STEFAN_SOLDIER = frame(
  `<stop offset="0" stop-color="#4a3622"/><stop offset="0.55" stop-color="#1c140e"/><stop offset="1" stop-color="#080605"/>`,
  `
  <!-- round shield behind left shoulder -->
  <circle cx="24" cy="80" r="26" fill="#5a3a20"/>
  <circle cx="24" cy="80" r="26" fill="none" stroke="#8a8e92" stroke-width="4"/>
  <path d="M24 54 L24 106 M-2 80 L50 80" stroke="#3e2814" stroke-width="1.5"/>
  <circle cx="24" cy="80" r="6" fill="#9ea2a6"/><circle cx="22" cy="78" r="2" fill="#d8dce0"/>
  <g fill="#6a6e72"><circle cx="24" cy="57" r="1.5"/><circle cx="24" cy="103" r="1.5"/><circle cx="1" cy="80" r="1.5"/><circle cx="47" cy="80" r="1.5"/></g>
  <!-- cloak and mail -->
  <path d="M14 120 Q20 94 42 88 L78 88 Q100 94 106 120 Z" fill="#3a2a1c"/>
  <path d="M42 88 L78 88 L84 120 L36 120 Z" fill="#5c5e62"/>
  <g stroke="#3a3c40" stroke-width="0.8" fill="none"><path d="M40 96 h40 M39 102 h42 M38 108 h44 M37 114 h46"/></g>
  <!-- fur collar -->
  <path d="M30 92 Q36 82 46 86 Q52 80 60 84 Q68 80 74 86 Q84 82 90 92 Q80 96 60 94 Q40 96 30 92 Z" fill="#6a5034"/>
  <path d="M36 90 l3 -4 l2 4 l3 -5 l2 5 M76 90 l3 -4 l2 4 l3 -5" stroke="#4a3622" stroke-width="1" fill="none"/>
  <!-- war horn on strap -->
  <path d="M86 92 L104 120" stroke="#2a1c10" stroke-width="3"/>
  <path d="M72 104 C80 112 96 112 108 100 L112 104 C98 120 78 118 70 108 Z" fill="#d8c8a0"/>
  <path d="M84 110 l1 -6 M94 110 l1 -7" stroke="#8a6a3a" stroke-width="2.5"/>
  <ellipse cx="110" cy="102" rx="3" ry="5" fill="#2a1c10" transform="rotate(-40 110 102)"/>
  <!-- neck -->
  <path d="M52 74 L68 74 L68 88 L52 88 Z" fill="#a8764e"/>
  <!-- long hair behind -->
  <path d="M40 40 C36 56 38 76 44 86 L52 80 L50 46 Z M80 40 C84 56 82 76 76 86 L68 80 L70 46 Z" fill="#4a2e18"/>
  <!-- face -->
  <path d="M60 22 C46 22 42 34 42 48 C42 62 48 74 60 78 C72 74 78 62 78 48 C78 34 74 22 60 22 Z" fill="#c08a5c"/>
  <!-- hair on top, swept back -->
  <path d="M42 44 C40 26 50 16 62 16 C74 16 82 26 78 44 C76 34 70 28 60 30 C52 28 46 34 42 44 Z" fill="#5a381c"/>
  <path d="M50 22 q8 -4 20 2" stroke="#7a5030" stroke-width="1.5" fill="none"/>
  <!-- brow and eyes: tired, stern -->
  <path d="M46 46 L56 47 L56 49 L46 48.5 Z M74 46 L64 47 L64 49 L74 48.5 Z" fill="#3a2210"/>
  <path d="M48 52 q4 -2.5 8 0 q-4 2.5 -8 0 z" fill="#f0e6d8"/><circle cx="52" cy="52" r="1.3" fill="#2a4a5a"/>
  <path d="M64 52 q4 -2.5 8 0 q-4 2.5 -8 0 z" fill="#f0e6d8"/><circle cx="68" cy="52" r="1.3" fill="#2a4a5a"/>
  <path d="M48 55 q4 2 8 0 M64 55 q4 2 8 0" stroke="#8a5a3a" stroke-width="0.8" fill="none"/>
  <!-- nose -->
  <path d="M60 50 L57 62 L62 62 Z" fill="#a8744a"/>
  <!-- scar -->
  <path d="M70 40 L74 58" stroke="#7a3a2a" stroke-width="1.3"/>
  <!-- beard -->
  <path d="M44 58 C46 72 52 80 60 82 C68 80 74 72 76 58 C72 66 66 66 60 66 C54 66 48 66 44 58 Z" fill="#5a381c"/>
  <path d="M52 66 Q60 63 68 66 Q60 69 52 66 Z" fill="#4a2a14"/>
  <path d="M55 70 Q60 72 65 70" stroke="#2a1608" stroke-width="1.5" fill="none"/>
  <!-- dirt and blood -->
  <g fill="#3a2414" opacity="0.6"><circle cx="48" cy="40" r="1.6"/><circle cx="72" cy="62" r="1.2"/></g>
  <g fill="#8a0c0c"><circle cx="46" cy="58" r="1.2"/><circle cx="44" cy="61" r="0.7"/></g>
  <!-- sword hilt over right shoulder -->
  <path d="M88 20 L94 60" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/>
  <path d="M82 58 L104 54" stroke="#8a8e92" stroke-width="4" stroke-linecap="round"/>
  <circle cx="87" cy="18" r="3.5" fill="#a8acb0"/>
  `
);

export const CLASSES = {
  mage: { label: 'Mage', verb: 'casts' },
  warrior: { label: 'Warrior', verb: 'swings' },
  zombie: { label: 'Zombie', verb: 'lunges' },
  bean: { label: 'Baked bean', verb: 'splatters' },
  sleeper: { label: 'Sleeper', verb: 'snores' },
  waiter: { label: 'Waiter', verb: 'serves' },
  kebab: { label: 'Doner kebab', verb: 'slices' },
  wall: { label: 'Wall', verb: 'crumbles' },
  soldier: { label: 'Soldier', verb: 'charges' },
};

export const AVATARS = [
  { id: 'luke-bean', name: 'Luke', cls: 'bean', accent: '#e8873a', svg: LUKE_BEAN },
  { id: 'josh-sleeper', name: 'Josh', cls: 'sleeper', accent: '#8a9ae0', svg: JOSH_SLEEPER },
  { id: 'stefan-soldier', name: 'Stefan', cls: 'soldier', accent: '#b8bcc0', svg: STEFAN_SOLDIER },
  { id: 'carole-waiter', name: 'Carole', cls: 'waiter', accent: '#e04050', svg: CAROLE_WAITER },
  { id: 'liam-kebab', name: 'Liam', cls: 'kebab', accent: '#e8a040', svg: LIAM_KEBAB },
  { id: 'jack-wall', name: 'Jack', cls: 'wall', accent: '#c06040', svg: JACK_WALL },
  { id: 'ash-hexer', name: 'The Ash Hexer', cls: 'mage', accent: '#ff7a1a', svg: ASH_HEXER },
  { id: 'bone-oracle', name: 'The Bone Oracle', cls: 'mage', accent: '#7ef0d8', svg: BONE_ORACLE },
  { id: 'grave-knight', name: 'The Grave Knight', cls: 'warrior', accent: '#d0743a', svg: GRAVE_KNIGHT },
  { id: 'pit-reaver', name: 'The Pit Reaver', cls: 'warrior', accent: '#e0402a', svg: PIT_REAVER },
  { id: 'rotting-thrall', name: 'The Rotting Thrall', cls: 'zombie', accent: '#a8c060', svg: ROTTING_THRALL },
  { id: 'drowned-bride', name: 'The Drowned Bride', cls: 'zombie', accent: '#7fd0dc', svg: DROWNED_BRIDE },
];

const urls = new Map();
export function avatarUrl(id) {
  if (!urls.has(id)) {
    const a = getAvatar(id);
    urls.set(id, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.svg));
  }
  return urls.get(id);
}

export function getAvatar(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}
