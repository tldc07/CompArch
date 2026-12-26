/* ==========================================================================
   Computer Architecture Visual Studio — Cute Draggable Desk Companions
   100% pure offline HTML/CSS/SVG · Zero external assets · file:// safe
   Widgets (individually toggleable & freely draggable with localStorage):
     1. cat     — Mèo sữa đang uống sữa (click để vuốt ve!)
     2. plant   — Cây xanh đang được tưới nước (click để tưới thêm!)
     3. quote   — Sticky note Quote động lực (22 câu vui & ấm áp, tự xoay vòng)
     4. tea     — Ly matcha / trà sữa bốc khói nhắc uống nước
     5. capy    — Capybara đội cam kèm đồng hồ Pomodoro mini (25p / 5p)
     6. ambient — Hiệu ứng hạt nền bay lơ lửng (Hoa anh đào / Đom đóm / Tuyết / Bong bóng / Lá thu)
     7. note    — Quick Note / Tạm gác lại (ghi nhanh việc vướng bận, reminder & sổ tay tự do)
   Auto-hides cleanly inside Fullscreen CBT Real Exam Mode (body.rex-open).
   Exposes window.CuteDecorations.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ca_studio_decor_v1';
  const NOTES_STORAGE_KEY = 'ca_studio_quick_notes_v1';

  const NOTE_TAGS = [
    { id: 'park', icon: '💭', label: 'Vướng bận', color: 'var(--violet)' },
    { id: 'remind', icon: '⏰', label: 'Nhắc nhỏ', color: 'var(--amber)' },
    { id: 'ask', icon: '❓', label: 'Hỏi sau', color: 'var(--cyan)' }
  ];

  const NOTE_CHEERS = [
    'Đã tạm gác lại! Giờ học nhẹ đầu nhé ☁️',
    'Ghi lại rồi, yên tâm quay về bài thôi ✨',
    'Đầu óc thoáng hơn rồi đó — cố lên!',
    'Sẽ nhớ nhắc bạn sau giờ học nha 💌'
  ];

  const NOTE_DONE_CHEERS = [
    'Nhẹ đi 1 việc rồi! Giỏi quá ✨',
    'Xong! Tâm trí gọn gàng thêm chút nữa 🌿',
    'Tick xong thấy sướng ghê ha! 💚'
  ];

  const QUOTES = [
    { text: 'Mỗi chu kỳ xung nhịp bạn ngồi học hôm nay đều làm tăng Speedup cho kỳ thi ngày mai!', tag: 'Ch1 · Động lực' },
    { text: 'Cache miss vài lần đâu có sao — nạp lại kiến thức rồi chạy tiếp, sớm muộn cũng Hit thôi!', tag: 'Ch5 · Dịu dàng' },
    { text: 'Pipeline còn cần 5 chu kỳ mới đầy ống dẫn, bạn cũng đừng ép mình phải hiểu ngay trong 1 giây nhé.', tag: 'Ch4 · Kiên nhẫn' },
    { text: 'Uống một ngụm nước, duỗi vai 10 giây rồi hẵng debug tiếp — não bạn không phải CPU ép xung đâu!', tag: 'Chăm sóc' },
    { text: 'Học ít nhưng đều đặn mỗi ngày luôn đánh bại thức trắng 1 đêm trước giờ thi.', tag: 'Bền bỉ' },
    { text: 'Sai ở câu luyện tập là để dành hết phần đúng cho phòng thi thật!', tag: 'Tự tin' },
    { text: 'Khi bài khó quá, hãy chia nhỏ nó như một lệnh 32-bit tách thành từng trường bit dễ nuốt.', tag: 'Chiến thuật' },
    { text: 'Từng trang slide hôm nay là từng viên gạch xây nên điểm 9–10 cuối kỳ!', tag: 'Cố lên' },
    { text: 'Nếu thấy mệt, cứ như con capybara — đội quả cam trên đầu và hít thở thật sâu 3 nhịp.', tag: 'Thư giãn' },
    { text: 'Bit 0 hay bit 1 đều quan trọng, và từng phút bạn cố gắng đều được ghi nhận.', tag: 'Nhắc nhỏ' },
    { text: 'Đừng so tốc độ của mình với người khác; miễn hôm nay CPI hiểu bài của bạn thấp hơn hôm qua là thắng rồi!', tag: 'Tiến bộ' },
    { text: 'Ngủ đủ giấc giúp não bạn làm Write-Back trọn vẹn mọi thứ đã học xuống bộ nhớ dài hạn!', tag: 'Sức khỏe' },
    { text: 'Một chiếc bánh mì, một ly nước mát, và thêm 2 câu trắc nghiệm nữa thôi — bạn làm tốt lắm!', tag: 'Ấm áp' },
    { text: 'Không phải bạn học chậm, chỉ là bạn đang đi trên nhánh Critical Path khó nhất thôi — qua được là siêu đỉnh!', tag: 'Kiên cường' },
    { text: 'Tràn số (Overflow) xảy ra khi nhồi quá nhiều trong 1 lần; hãy học từ từ từng bước nhỏ nha!', tag: 'Ch3 · Mẹo nhớ' },
    { text: 'Bình tĩnh nhìn đề: tách vấn đề → kiểm tra đơn vị → thay số — 80% bài toán đều khuất phục.', tag: 'Phòng thi' },
    { text: 'Ngay cả máy tính hàng GHz cũng cần Stall khi chờ dữ liệu — bạn được phép nghỉ ngơi mà!', tag: 'Dịu dàng' },
    { text: 'Hôm nay hiểu sâu 1 khái niệm còn quý hơn học vẹt 10 công thức.', tag: 'Chất lượng' },
    { text: 'Mỗi lỗi sai bạn gắn cờ hôm nay là 1 cái bẫy bạn sẽ không bao giờ sập nữa!', tag: 'Ôn tập' },
    { text: 'Đôi mắt bạn đã làm việc rất chăm rồi, chớp mắt và nhìn ra xa 20 giây nhé!', tag: 'Nghỉ mắt' },
    { text: 'Cứ tiến lên từng chút một: từ Single-Cycle bình dị rồi cũng tới được Pipeline mượt mà!', tag: 'Hành trình' },
    { text: 'Bạn đang làm tốt hơn bạn nghĩ rất nhiều. Mèo sữa cổ vũ bạn nè! 🐾', tag: 'Cổ vũ' }
  ];

  const CAT_CHEERS = [
    'Meo~ Cố lên bạn ơi! ♥',
    'Ục ục... sữa ngon quá!',
    'Gừ gừ... giỏi quá đi!',
    'Vuốt nữa đi meo~',
    'Thêm 1 bài nữa thôi!'
  ];
  const PLANT_CHEERS = [
    'Mát quá~ lá xanh thêm rồi!',
    'Uống nước như cây nha 💧',
    'Đang lớn từng chút một 🌱',
    'Tưới thêm yêu thương nè!'
  ];
  const TEA_CHEERS = [
    'Nhớ uống nước nhé 💧',
    'Thơm mùi matcha dịu nhẹ~',
    'Nghỉ mắt 20 giây nào!',
    'Nạp lại năng lượng chút nhé!'
  ];
  const CAPY_CHEERS = [
    'Thở sâu nào... chill~',
    'Không vội, cứ từ từ thôi!',
    'Quả cam vẫn cân bằng tốt 🍊',
    'Tập trung nhẹ nhàng nhé!'
  ];

  const AMBIENT_MODES = [
    { id: 'sakura', label: '🌸 Hoa đào', glyphs: ['🌸', '✿', '❀'], color: '#f472b6', glow: '0 0 6px rgba(244,114,182,0.55)', floatUp: false },
    { id: 'firefly', label: '✨ Đom đóm', glyphs: ['✦', '•', '✨'], color: '#fde047', glow: '0 0 10px rgba(250,204,21,0.9)', floatUp: true },
    { id: 'snow', label: '❄️ Tuyết', glyphs: ['❄', '❅', '·'], color: '#bae6fd', glow: '0 0 6px rgba(186,230,253,0.7)', floatUp: false },
    { id: 'bubble', label: '🫧 Bong bóng', glyphs: ['○', '◌', '°'], color: '#67e8f9', glow: '0 0 8px rgba(103,232,249,0.55)', floatUp: true },
    { id: 'autumn', label: '🍂 Lá thu', glyphs: ['🍂', '🍁', '🍃'], color: '#fb923c', glow: '0 0 6px rgba(251,146,60,0.45)', floatUp: false }
  ];

  const WIDGET_META = [
    { id: 'cat', icon: '🐱', label: 'Mèo uống sữa' },
    { id: 'plant', icon: '🌱', label: 'Cây tưới nước' },
    { id: 'quote', icon: '💬', label: 'Quote động lực' },
    { id: 'tea', icon: '🍵', label: 'Trà nóng chill' },
    { id: 'capy', icon: '🍊', label: 'Capy Pomodoro' },
    { id: 'ambient', icon: '🌸', label: 'Hạt nền bay' },
    { id: 'note', icon: '📝', label: 'Quick Note · Tạm gác việc vướng bận' }
  ];

  const DEFAULT_CFG = {
    enabled: { cat: false, plant: false, quote: false, tea: false, capy: false, ambient: false, note: false },
    ambientType: 'sakura',
    quoteIdx: 0,
    autoQuote: true,
    scale: 1,
    positions: {}
  };

  const DEFAULT_NOTES = {
    items: [],
    scratch: '',
    view: 'list',      // 'list' | 'scratch'
    tag: 'park',       // 'park' | 'remind' | 'ask'
    collapsed: false
  };

  function loadNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return structuredCloneFallback(DEFAULT_NOTES);
      const validTags = new Set(NOTE_TAGS.map(t => t.id));
      const items = Array.isArray(raw.items)
        ? raw.items
            .filter(it => it && typeof it.text === 'string' && it.text.trim())
            .slice(0, 100)
            .map(it => ({
              id: typeof it.id === 'string' ? it.id : ('n_' + Math.random().toString(36).slice(2, 9)),
              text: it.text.trim().slice(0, 300),
              tag: validTags.has(it.tag) ? it.tag : 'park',
              done: !!it.done,
              createdAt: Number(it.createdAt) || Date.now()
            }))
        : [];
      return {
        items,
        scratch: typeof raw.scratch === 'string' ? raw.scratch.slice(0, 4000) : '',
        view: raw.view === 'scratch' ? 'scratch' : 'list',
        tag: validTags.has(raw.tag) ? raw.tag : 'park',
        collapsed: !!raw.collapsed
      };
    } catch {
      return structuredCloneFallback(DEFAULT_NOTES);
    }
  }

  function loadCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return structuredCloneFallback(DEFAULT_CFG);
      return {
        enabled: { ...DEFAULT_CFG.enabled, ...(raw.enabled || {}) },
        ambientType: AMBIENT_MODES.some(m => m.id === raw.ambientType) ? raw.ambientType : 'sakura',
        quoteIdx: Number.isInteger(raw.quoteIdx) ? raw.quoteIdx % QUOTES.length : 0,
        autoQuote: raw.autoQuote !== undefined ? !!raw.autoQuote : true,
        scale: [0.85, 1, 1.15].includes(raw.scale) ? raw.scale : 1,
        positions: (raw.positions && typeof raw.positions === 'object') ? raw.positions : {}
      };
    } catch {
      return structuredCloneFallback(DEFAULT_CFG);
    }
  }
  function structuredCloneFallback(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultPos(id) {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    const map = {
      cat:   { x: 18, y: Math.max(82, h - 196) },
      plant: { x: 196, y: Math.max(82, h - 202) },
      quote: { x: Math.max(16, w - 268), y: 80 },
      note:  { x: Math.max(16, w - 292), y: Math.min(Math.max(80, h - 340), 238) },
      tea:   { x: Math.max(16, w - 166), y: Math.max(82, h - 340) },
      capy:  { x: 18, y: Math.max(82, h - 392) }
    };
    return map[id] || { x: 24, y: 120 };
  }

  function clampPos(el, x, y) {
    const rect = el.getBoundingClientRect();
    const ew = rect.width || 160;
    const eh = rect.height || 140;
    const maxX = Math.max(8, (window.innerWidth || 1280) - ew - 8);
    const maxY = Math.max(66, (window.innerHeight || 800) - eh - 8);
    return {
      x: Math.round(Math.min(maxX, Math.max(8, x))),
      y: Math.round(Math.min(maxY, Math.max(64, y)))
    };
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* -------------------- HAND-CRAFTED ANIMATED SVG ARTWORKS -------------------- */
  function svgCatDrinkingMilk() {
    return `
      <svg viewBox="0 0 148 118" width="144" height="114" role="img" aria-label="Mèo dễ thương đang uống sữa">
        <!-- Soft rug shadow -->
        <ellipse cx="74" cy="106" rx="56" ry="8" fill="rgba(128,128,128,0.18)"/>

        <!-- Floating cute hearts -->
        <g class="cw-cat-heart" fill="#fb7185">
          <path d="M52 38 c0-4 6-6 6 0 c0-6 6-4 6 0 c0 5-6 8-6 10 c0-2-6-5-6-10z"/>
        </g>
        <g class="cw-cat-heart h2" fill="#f472b6">
          <path d="M84 26 c0-3 4.5-4.5 4.5 0 c0-4.5 4.5-3 4.5 0 c0 3.8-4.5 6-4.5 7.5 c0-1.5-4.5-3.7-4.5-7.5z"/>
        </g>

        <!-- Tail wagging behind body -->
        <path class="cw-cat-tail" d="M112 86 C132 82 138 64 128 52 C125 48 119 52 122 57 C127 65 122 76 110 78 Z" fill="#f59e0b" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/>

        <!-- Cat body (plump orange tabby) -->
        <ellipse cx="94" cy="84" rx="28" ry="20" fill="#fbbf24" stroke="#78350f" stroke-width="2.2"/>
        <!-- Calico cream belly patch -->
        <ellipse cx="86" cy="90" rx="14" ry="10" fill="#fffbeb"/>
        <!-- Cute tabby stripes on back -->
        <path d="M92 65 Q96 74 92 78 M101 66 Q105 74 101 79 M110 70 Q113 76 109 80" stroke="#b45309" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <!-- Little paws resting on floor -->
        <ellipse cx="76" cy="100" rx="8" ry="5" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>
        <ellipse cx="104" cy="101" rx="8" ry="5" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>

        <!-- Milk Bowl -->
        <g>
          <path d="M22 93 L72 93 L65 107 L29 107 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="47" cy="93" rx="25" ry="7" fill="#0284c7" stroke="#0c4a6e" stroke-width="2"/>
          <!-- Creamy milk surface -->
          <ellipse cx="47" cy="93" rx="21.5" ry="5" fill="#fffdf7"/>
          <ellipse class="cw-milk-ripple" cx="47" cy="93" rx="12" ry="2.2" fill="none" stroke="#bae6fd" stroke-width="1.4"/>
          <text x="47" y="103" text-anchor="middle" font-size="6.4" font-weight="800" fill="#f0f9ff" font-family="sans-serif">SỮA</text>
        </g>

        <!-- Animated Cat Head dipping to lap milk -->
        <g class="cw-cat-head">
          <!-- Pink tongue lapping -->
          <ellipse class="cw-cat-tongue" cx="54" cy="79" rx="3.2" ry="5" fill="#fb7185" stroke="#9f1239" stroke-width="1.2"/>
          <!-- Ears -->
          <path d="M56 51 L52 33 L69 44 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/>
          <path d="M58 49 L56 38 L65 44 Z" fill="#fda4af"/>
          <path d="M79 44 L94 31 L93 52 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/>
          <path d="M82 44 L91 37 L90 48 Z" fill="#fda4af"/>
          <!-- Round face -->
          <ellipse cx="73" cy="60" rx="22" ry="18" fill="#fbbf24" stroke="#78350f" stroke-width="2.2"/>
          <!-- Cream muzzle -->
          <ellipse cx="64" cy="66" rx="10" ry="7" fill="#fffbeb"/>
          <!-- Forehead stripes -->
          <path d="M68 44 L69 50 M74 43 L74 50 M80 44 L78 50" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Happy closed drinking eyes ^ ^ -->
          <path d="M58 58 Q61 54 64 58" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M72 58 Q75 54 78 58" fill="none" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Rosy cheeks -->
          <ellipse cx="56" cy="63" rx="3.6" ry="2.2" fill="#fda4af" opacity="0.7"/>
          <ellipse cx="81" cy="63" rx="3.6" ry="2.2" fill="#fda4af" opacity="0.7"/>
          <!-- Little pink nose & mouth -->
          <path d="M61 63 L65 63 L63 66 Z" fill="#fb7185"/>
          <path d="M59 68 Q63 70 67 68" fill="none" stroke="#451a03" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Whiskers -->
          <path d="M51 64 L43 62 M51 67 L43 69 M84 64 L92 62 M84 67 L92 69" stroke="#78350f" stroke-width="1.2" stroke-linecap="round"/>
        </g>
      </svg>`;
  }

  function svgWateringPlant() {
    return `
      <svg viewBox="0 0 148 122" width="144" height="118" role="img" aria-label="Cây xanh dễ thương đang được tưới nước">
        <ellipse cx="60" cy="112" rx="38" ry="6.5" fill="rgba(128,128,128,0.18)"/>

        <!-- Animated sparkling water droplets -->
        <g fill="#38bdf8" stroke="#0284c7" stroke-width="0.9">
          <path class="cw-drop" d="M88 46 Q84 52 88 56 Q92 52 88 46 Z"/>
          <path class="cw-drop d2" d="M95 50 Q91 56 95 60 Q99 56 95 50 Z"/>
          <path class="cw-drop d3" d="M82 52 Q78 58 82 62 Q86 58 82 52 Z"/>
        </g>

        <!-- Animated pastel watering can -->
        <g class="cw-can">
          <!-- Handle -->
          <path d="M116 26 C132 22 136 42 118 46" fill="none" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Spout -->
          <path d="M98 34 L82 40 L84 46 L100 44 Z" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Sprinkler rose -->
          <ellipse cx="82" cy="43" rx="3.2" ry="5.5" transform="rotate(-18 82 43)" fill="#bae6fd" stroke="#0369a1" stroke-width="1.5"/>
          <!-- Can body -->
          <rect x="98" y="25" width="22" height="24" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
          <path d="M101 32 L117 32" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/>
          <!-- Little smiling eye on watering can -->
          <circle cx="105" cy="39" r="1.4" fill="#0c4a6e"/>
          <circle cx="113" cy="39" r="1.4" fill="#0c4a6e"/>
          <path d="M107 42 Q109 44 111 42" fill="none" stroke="#0c4a6e" stroke-width="1.3" stroke-linecap="round"/>
        </g>

        <!-- Plant Stem & Swaying Leaves -->
        <path d="M60 79 C59 64 61 52 60 40" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>
        <g class="cw-leaf-l">
          <path d="M58 66 C40 62 28 48 34 38 C45 36 56 49 59 62 Z" fill="#4ade80" stroke="#166534" stroke-width="2"/>
          <path d="M56 61 C47 53 41 47 37 42" fill="none" stroke="#166534" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g class="cw-leaf-r">
          <path d="M62 60 C78 55 88 42 82 32 C72 30 62 43 60 56 Z" fill="#22c55e" stroke="#166534" stroke-width="2"/>
          <path d="M63 55 C71 47 76 41 80 37" fill="none" stroke="#166534" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <!-- Tiny top sprout & cute daisy bud -->
        <g class="cw-leaf-l">
          <circle cx="60" cy="36" r="6" fill="#fef08a" stroke="#a16207" stroke-width="1.6"/>
          <circle cx="53" cy="36" r="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
          <circle cx="67" cy="36" r="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
          <circle cx="60" cy="29" r="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
          <circle cx="60" cy="43" r="4" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
          <circle cx="60" cy="36" r="4.5" fill="#facc15"/>
        </g>

        <!-- Cute Terracotta Pot with kawaii smiling face -->
        <ellipse cx="60" cy="80" rx="25" ry="5" fill="#5c3a21"/>
        <path d="M37 81 L83 81 L76 112 L44 112 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2.1" stroke-linejoin="round"/>
        <rect x="33" y="74" width="54" height="9" rx="4" fill="#f97316" stroke="#7c2d12" stroke-width="2"/>
        <!-- Face on pot -->
        <circle cx="52" cy="94" r="2.2" fill="#431407"/>
        <circle cx="68" cy="94" r="2.2" fill="#431407"/>
        <ellipse cx="47" cy="98" rx="3.2" ry="1.8" fill="#fca5a5" opacity="0.8"/>
        <ellipse cx="73" cy="98" rx="3.2" ry="1.8" fill="#fca5a5" opacity="0.8"/>
        <path d="M56 97 Q60 101 64 97" fill="none" stroke="#431407" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
  }

  function svgCozyTea() {
    return `
      <svg viewBox="0 0 120 112" width="114" height="106" role="img" aria-label="Ly matcha latte bốc khói ấm áp">
        <ellipse cx="56" cy="101" rx="34" ry="6" fill="rgba(128,128,128,0.18)"/>
        <!-- Rising steam wisps -->
        <path class="cw-steam" d="M40 34 Q35 24 41 16 Q46 10 40 4" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round"/>
        <path class="cw-steam s2" d="M56 32 Q62 22 55 14 Q50 8 56 2" fill="none" stroke="var(--emerald)" stroke-width="2.5" stroke-linecap="round"/>
        <path class="cw-steam s3" d="M72 34 Q68 24 73 17 Q78 11 72 5" fill="none" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Handle -->
        <path d="M84 52 C100 50 102 78 82 80" fill="none" stroke="#a7f3d0" stroke-width="6" stroke-linecap="round"/>
        <path d="M84 52 C100 50 102 78 82 80" fill="none" stroke="#065f46" stroke-width="2" stroke-linecap="round"/>
        <!-- Mug body -->
        <path d="M26 42 L86 42 L82 94 C81 99 75 101 56 101 C37 101 31 99 30 94 Z" fill="#ecfdf5" stroke="#065f46" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Rim & Matcha liquid -->
        <ellipse cx="56" cy="42" rx="30" ry="8" fill="#86efac" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="56" cy="43" rx="22" ry="4.5" fill="#4ade80" opacity="0.65"/>
        <!-- Cute heart latte art -->
        <path d="M52 43 c0-2 4-3 4 0 c0-3 4-2 4 0 c0 2.5-4 4-4 5 c0-1-4-2.5-4-5z" fill="#fffbeb"/>
        <!-- Cute mug face -->
        <circle cx="46" cy="69" r="2.4" fill="#064e3b"/>
        <circle cx="66" cy="69" r="2.4" fill="#064e3b"/>
        <ellipse cx="40" cy="74" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
        <ellipse cx="72" cy="74" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
        <path d="M52 74 Q56 78 60 74" fill="none" stroke="#064e3b" stroke-width="2" stroke-linecap="round"/>
        <text x="56" y="92" text-anchor="middle" font-size="7.5" font-weight="800" fill="#047857" font-family="sans-serif">MATCHA</text>
      </svg>`;
  }

  function svgCapybara() {
    return `
      <svg viewBox="0 0 132 96" width="128" height="92" role="img" aria-label="Capybara đội cam chill học bài">
        <ellipse cx="66" cy="87" rx="44" ry="7" fill="rgba(128,128,128,0.18)"/>
        <!-- Cozy Zzz drifting -->
        <text class="cw-capy-zzz" x="92" y="34" font-size="11" font-weight="800" fill="var(--amber)" font-family="sans-serif">zZ</text>
        <!-- Ears -->
        <ellipse cx="46" cy="36" rx="6" ry="7" fill="#92400e" stroke="#451a03" stroke-width="1.8"/>
        <ellipse cx="86" cy="36" rx="6" ry="7" fill="#92400e" stroke="#451a03" stroke-width="1.8"/>
        <!-- Plump body -->
        <ellipse cx="66" cy="68" rx="36" ry="20" fill="#b45309" stroke="#451a03" stroke-width="2.1"/>
        <!-- Water tub rim (onsen vibe) -->
        <path d="M22 72 Q66 78 110 72 L106 86 Q66 92 26 86 Z" fill="#7dd3fc" opacity="0.75" stroke="#0369a1" stroke-width="1.6"/>
        <path d="M24 72 Q66 77 108 72" fill="none" stroke="#f0f9ff" stroke-width="2" stroke-linecap="round"/>
        <!-- Head -->
        <rect x="38" y="33" width="56" height="36" rx="18" fill="#d97706" stroke="#451a03" stroke-width="2.1"/>
        <!-- Snout -->
        <rect x="52" y="47" width="28" height="17" rx="8" fill="#92400e"/>
        <!-- Chill closed eyes -->
        <path d="M47 45 L55 45 M77 45 L85 45" stroke="#451a03" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Nose & calm smile -->
        <circle cx="62" cy="52" r="1.5" fill="#451a03"/>
        <circle cx="70" cy="52" r="1.5" fill="#451a03"/>
        <path d="M62 57 Q66 60 70 57" fill="none" stroke="#451a03" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Rosy cheeks -->
        <ellipse cx="47" cy="52" rx="4" ry="2.2" fill="#fda4af" opacity="0.65"/>
        <ellipse cx="85" cy="52" rx="4" ry="2.2" fill="#fda4af" opacity="0.65"/>
        <!-- Balanced tangerine orange on head! -->
        <g class="cw-capy-orange">
          <ellipse cx="66" cy="28" rx="9" ry="7.5" fill="#f97316" stroke="#7c2d12" stroke-width="1.8"/>
          <path d="M66 21 Q70 15 74 19 Q70 23 66 21 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2"/>
          <circle cx="63" cy="26" r="1.6" fill="#fed7aa" opacity="0.7"/>
        </g>
      </svg>`;
  }

  /* -------------------- MAIN RUNTIME -------------------- */
  function init() {
    let cfg = loadCfg();
    let noteState = loadNotes();
    let scratchSaveTimer = null;
    const widgetEls = {};
    let ambientLayer = null;
    let quoteTimer = null;
    let pomoTimer = null;
    let pomoSec = 25 * 60;
    let pomoMode = 'focus'; // 'focus' | 'break'
    let pomoRunning = false;

    function saveCfg() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {}
    }

    function saveNotes() {
      try { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(noteState)); } catch {}
    }

    function notePendingCount() {
      return noteState.items.filter(it => !it.done).length;
    }

    function updateQuickNoteUI() {
      const el = widgetEls['note'];
      if (!el) return;
      const pending = notePendingCount();
      const doneCount = noteState.items.length - pending;
      el.classList.toggle('is-collapsed', !!noteState.collapsed);

      const minBtn = el.querySelector('[data-note="collapse"]');
      if (minBtn) {
        minBtn.textContent = noteState.collapsed ? '▢' : '—';
        minBtn.title = noteState.collapsed ? 'Mở rộng Quick Note' : 'Thu gọn thành nhãn nhắc nhỏ';
      }

      const titleEl = el.querySelector('.cw-title');
      if (titleEl) {
        titleEl.innerHTML = noteState.collapsed
          ? `⠿ 📝 Tạm gác <span class="cw-note-badge">${pending}</span>`
          : `⠿ 📝 Tạm gác lại`;
      }

      const viewTabs = el.querySelectorAll('[data-note-view]');
      viewTabs.forEach(b => b.classList.toggle('active', b.dataset.noteView === noteState.view));

      const listPane = el.querySelector('.cw-note-list-pane');
      const scratchPane = el.querySelector('.cw-note-scratch-pane');
      if (listPane) listPane.style.display = noteState.view === 'list' ? 'block' : 'none';
      if (scratchPane) scratchPane.style.display = noteState.view === 'scratch' ? 'block' : 'none';

      const tagBtn = el.querySelector('[data-note="tag"]');
      if (tagBtn) {
        const curTag = NOTE_TAGS.find(t => t.id === noteState.tag) || NOTE_TAGS[0];
        tagBtn.textContent = curTag.icon;
        tagBtn.title = `Nhãn: ${curTag.label} (nhấn để đổi)`;
        tagBtn.style.borderColor = curTag.color;
      }

      const listEl = el.querySelector('.cw-note-items');
      if (listEl) {
        if (!noteState.items.length) {
          listEl.innerHTML = `<div class="cw-note-empty">Tâm trí gọn gàng rồi!<br>Có điều gì vướng bận cứ gửi tạm vào đây nhé ☁️</div>`;
        } else {
          // Show pending first (newest on top), then done items softly at bottom
          const ordered = [
            ...noteState.items.filter(it => !it.done),
            ...noteState.items.filter(it => it.done)
          ];
          listEl.innerHTML = ordered.map(it => {
            const t = NOTE_TAGS.find(x => x.id === it.tag) || NOTE_TAGS[0];
            return `
              <div class="cw-note-item ${it.done ? 'is-done' : ''}" data-note-id="${esc(it.id)}">
                <button type="button" class="cw-note-check" data-note-act="toggle" title="${it.done ? 'Mở lại' : 'Đánh dấu đã xử lý'}">${it.done ? '✓' : ''}</button>
                <button type="button" class="cw-note-tag-dot" data-note-act="cycle-tag" title="Nhãn: ${esc(t.label)} (nhấn để đổi)" style="color:${t.color}">${t.icon}</button>
                <span class="cw-note-item-txt">${esc(it.text)}</span>
                <button type="button" class="cw-note-del" data-note-act="del" title="Xóa ghi chú">✕</button>
              </div>`;
          }).join('');
        }
      }

      const countEl = el.querySelector('.cw-note-count');
      if (countEl) {
        countEl.textContent = noteState.view === 'scratch'
          ? `${noteState.scratch.length} ký tự · tự lưu`
          : (pending > 0 ? `Còn ${pending} việc đang gác` : (noteState.items.length ? 'Xong hết rồi! 🎉' : '0 việc đang gác'));
      }
      const clearBtn = el.querySelector('[data-note="clear-done"]');
      if (clearBtn) {
        clearBtn.style.display = (noteState.view === 'list' && doneCount > 0) ? 'inline-flex' : 'none';
        clearBtn.textContent = `Dọn xong (${doneCount})`;
      }

      const ta = el.querySelector('.cw-note-textarea');
      if (ta && ta !== document.activeElement && ta.value !== noteState.scratch) {
        ta.value = noteState.scratch;
      }
    }

    function addQuickNote(rawText) {
      const text = String(rawText || '').trim().slice(0, 300);
      if (!text) return;
      noteState.items.unshift({
        id: 'n_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        text,
        tag: noteState.tag || 'park',
        done: false,
        createdAt: Date.now()
      });
      if (noteState.items.length > 100) noteState.items = noteState.items.slice(0, 100);
      saveNotes();
      updateQuickNoteUI();
      showBubble(widgetEls['note'], NOTE_CHEERS[Math.floor(Math.random() * NOTE_CHEERS.length)]);
    }

    function showBubble(el, text) {
      if (!el) return;
      const stage = el.querySelector('.cw-stage');
      if (!stage) return;
      stage.querySelectorAll('.cw-bubble').forEach(b => b.remove());
      const bub = document.createElement('div');
      bub.className = 'cw-bubble';
      bub.textContent = text;
      stage.appendChild(bub);
      el.classList.add('cw-excited');
      setTimeout(() => { bub.remove(); }, 1950);
      setTimeout(() => { el.classList.remove('cw-excited'); }, 1500);
    }

    function makeDraggable(el, id, onClick) {
      let dragging = false;
      let moved = false;
      let startX = 0, startY = 0, origX = 0, origY = 0;

      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button, input, textarea, select, label, a, [data-no-drag]')) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        const rect = el.getBoundingClientRect();
        origX = rect.left;
        origY = rect.top;
        el.classList.add('is-dragging');
        if (el.setPointerCapture) {
          try { el.setPointerCapture(e.pointerId); } catch {}
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 5) moved = true;
        if (!moved) return;
        const clamped = clampPos(el, origX + dx, origY + dy);
        el.style.left = clamped.x + 'px';
        el.style.top = clamped.y + 'px';
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove('is-dragging');
        if (moved) {
          const rect = el.getBoundingClientRect();
          cfg.positions[id] = { x: Math.round(rect.left), y: Math.round(rect.top) };
          saveCfg();
        } else if (typeof onClick === 'function') {
          onClick();
        }
      };
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
    }

    function applyPosition(el, id) {
      const saved = cfg.positions[id];
      const base = (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) ? saved : defaultPos(id);
      const clamped = clampPos(el, base.x, base.y);
      el.style.left = clamped.x + 'px';
      el.style.top = clamped.y + 'px';
      el.style.transform = `scale(${cfg.scale})`;
    }

    function renderAmbient() {
      if (!cfg.enabled.ambient) {
        if (ambientLayer) { ambientLayer.remove(); ambientLayer = null; }
        return;
      }
      if (!ambientLayer) {
        ambientLayer = document.createElement('div');
        ambientLayer.className = 'cute-ambient-layer';
        ambientLayer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(ambientLayer);
      }
      const mode = AMBIENT_MODES.find(m => m.id === cfg.ambientType) || AMBIENT_MODES[0];
      const count = 16;
      const html = [];
      for (let i = 0; i < count; i++) {
        const g = mode.glyphs[i % mode.glyphs.length];
        const left = ((i * 6.4) + (i % 3) * 1.9) % 98;
        const size = 12 + (i % 4) * 4;
        const dur = (9 + (i % 6) * 2.2).toFixed(1);
        const delay = (-(i * 1.3)).toFixed(1);
        html.push(
          `<span class="cute-particle ${mode.floatUp ? 'is-float' : ''}" style="left:${left.toFixed(1)}%;font-size:${size}px;color:${mode.color};text-shadow:${mode.glow};animation-duration:${dur}s;animation-delay:${delay}s">${g}</span>`
        );
      }
      ambientLayer.innerHTML = html.join('');
    }

    function fmtPomo(s) {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
    }

    function updatePomoUI() {
      const el = widgetEls['capy'];
      if (!el) return;
      const t = el.querySelector('.cw-pomo-time');
      const playBtn = el.querySelector('[data-pomo="toggle"]');
      const modeBtn = el.querySelector('[data-pomo="mode"]');
      if (t) {
        t.textContent = fmtPomo(pomoSec);
        t.style.color = pomoMode === 'focus' ? 'var(--emerald)' : 'var(--amber)';
      }
      if (playBtn) playBtn.textContent = pomoRunning ? '⏸' : '▶';
      if (modeBtn) modeBtn.textContent = pomoMode === 'focus' ? '25p' : '5p';
    }

    function stopPomo() {
      pomoRunning = false;
      if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
      updatePomoUI();
    }

    function togglePomo() {
      if (pomoRunning) {
        stopPomo();
        return;
      }
      pomoRunning = true;
      updatePomoUI();
      pomoTimer = setInterval(() => {
        pomoSec = Math.max(0, pomoSec - 1);
        updatePomoUI();
        if (pomoSec <= 0) {
          stopPomo();
          showBubble(widgetEls['capy'], pomoMode === 'focus' ? 'Xong 25p! Nghỉ 5p nhé 🍊' : 'Hết giờ nghỉ, học tiếp thôi!');
        }
      }, 1000);
    }

    function updateQuoteUI() {
      const el = widgetEls['quote'];
      if (!el) return;
      const q = QUOTES[Math.abs(cfg.quoteIdx) % QUOTES.length];
      const txtEl = el.querySelector('.cw-quote-text');
      const tagEl = el.querySelector('.cw-quote-tag');
      if (txtEl) txtEl.textContent = `“${q.text}”`;
      if (tagEl) tagEl.textContent = `${q.tag} · ${(Math.abs(cfg.quoteIdx) % QUOTES.length) + 1}/${QUOTES.length}`;
    }

    function syncQuoteInterval() {
      if (quoteTimer) { clearInterval(quoteTimer); quoteTimer = null; }
      if (cfg.enabled.quote && cfg.autoQuote) {
        quoteTimer = setInterval(() => {
          cfg.quoteIdx = (cfg.quoteIdx + 1) % QUOTES.length;
          saveCfg();
          updateQuoteUI();
        }, 45000);
      }
    }

    function createWidget(id) {
      const el = document.createElement('div');
      el.className = 'cute-widget';
      el.dataset.cw = id;

      let title = '', inner = '', onTap = null;
      if (id === 'cat') {
        title = '⠿ 🐱 Mèo sữa';
        inner = `<div class="cw-stage">${svgCatDrinkingMilk()}</div>`;
        onTap = () => showBubble(el, CAT_CHEERS[Math.floor(Math.random() * CAT_CHEERS.length)]);
      } else if (id === 'plant') {
        title = '⠿ 🌱 Cây xanh';
        inner = `<div class="cw-stage">${svgWateringPlant()}</div>`;
        onTap = () => showBubble(el, PLANT_CHEERS[Math.floor(Math.random() * PLANT_CHEERS.length)]);
      } else if (id === 'tea') {
        title = '⠿ 🍵 Matcha chill';
        inner = `<div class="cw-stage">${svgCozyTea()}</div>`;
        onTap = () => showBubble(el, TEA_CHEERS[Math.floor(Math.random() * TEA_CHEERS.length)]);
      } else if (id === 'capy') {
        title = '⠿ 🍊 Capy Focus';
        inner = `
          <div class="cw-stage">${svgCapybara()}</div>
          <div class="cw-pomo-row">
            <button type="button" class="cw-btn" data-pomo="mode" title="Chuyển 25 phút học / 5 phút nghỉ">25p</button>
            <span class="cw-pomo-time">25:00</span>
            <button type="button" class="cw-btn" data-pomo="toggle" title="Bắt đầu / Tạm dừng Pomodoro">▶</button>
            <button type="button" class="cw-btn" data-pomo="reset" title="Đặt lại đồng hồ">↺</button>
          </div>`;
        onTap = () => showBubble(el, CAPY_CHEERS[Math.floor(Math.random() * CAPY_CHEERS.length)]);
      } else if (id === 'quote') {
        title = '⠿ ✨ Động lực nhỏ';
        inner = `
          <div class="cw-quote-tape" aria-hidden="true"></div>
          <div class="cw-stage">
            <div class="cw-quote-text"></div>
          </div>
          <div class="cw-quote-foot">
            <span class="cw-quote-tag"></span>
            <button type="button" class="cw-btn" data-quote="next" title="Đổi câu động lực khác">↻ Đổi</button>
          </div>`;
        onTap = () => {
          cfg.quoteIdx = (cfg.quoteIdx + 1) % QUOTES.length;
          saveCfg();
          updateQuoteUI();
        };
      } else if (id === 'note') {
        title = '⠿ 📝 Tạm gác lại';
        inner = `
          <div class="cw-note-tape" aria-hidden="true"></div>
          <div class="cw-stage cw-note-stage">
            <div class="cw-note-body" data-no-drag>
              <div class="cw-note-tabs">
                <button type="button" class="cw-note-tab" data-note-view="list">☑ Gác lại</button>
                <button type="button" class="cw-note-tab" data-note-view="scratch">✎ Sổ tay</button>
              </div>
              <div class="cw-note-list-pane">
                <form class="cw-note-form">
                  <button type="button" class="cw-note-tag-btn" data-note="tag" title="Đổi nhãn">💭</button>
                  <input type="text" class="cw-note-input" placeholder="Vướng bận? Gõ để gác lại..." maxlength="300" autocomplete="off">
                  <button type="submit" class="cw-btn cw-note-add" title="Thêm ghi chú">+</button>
                </form>
                <div class="cw-note-items"></div>
              </div>
              <div class="cw-note-scratch-pane" style="display:none">
                <textarea class="cw-note-textarea" rows="5" maxlength="4000" placeholder="Viết nhanh điều đang nghĩ, nhắc nhở hoặc câu cần hỏi sau... (tự động lưu)"></textarea>
              </div>
              <div class="cw-note-foot">
                <span class="cw-note-count">0 việc đang gác</span>
                <button type="button" class="cw-btn" data-note="clear-done" style="display:none" title="Xóa các mục đã tick xong">Dọn xong</button>
              </div>
            </div>
          </div>`;
        onTap = () => {
          if (noteState.collapsed) {
            noteState.collapsed = false;
            saveNotes();
            updateQuickNoteUI();
            applyPosition(el, 'note');
          }
        };
      }

      const collapseBtn = id === 'note'
        ? `<button type="button" class="cw-min" data-note="collapse" title="Thu gọn thành nhãn nhắc nhỏ">—</button>`
        : '';

      el.innerHTML = `
        <div class="cw-bar">
          <span class="cw-title">${title}</span>
          <div class="cw-bar-actions">
            ${collapseBtn}
            <button type="button" class="cw-close" title="Ẩn trang trí này (bật lại trong 🎨 Giao diện)">✕</button>
          </div>
        </div>
        ${inner}
      `;

      el.querySelector('.cw-close')?.addEventListener('click', (e) => {
        e.stopPropagation();
        cfg.enabled[id] = false;
        saveCfg();
        applyAll();
        syncPanelUI();
      });

      if (id === 'quote') {
        el.querySelector('[data-quote="next"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          cfg.quoteIdx = (cfg.quoteIdx + 1) % QUOTES.length;
          saveCfg();
          updateQuoteUI();
        });
      }
      if (id === 'capy') {
        el.querySelector('[data-pomo="toggle"]')?.addEventListener('click', (e) => { e.stopPropagation(); togglePomo(); });
        el.querySelector('[data-pomo="reset"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          stopPomo();
          pomoSec = (pomoMode === 'focus' ? 25 : 5) * 60;
          updatePomoUI();
        });
        el.querySelector('[data-pomo="mode"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          stopPomo();
          pomoMode = pomoMode === 'focus' ? 'break' : 'focus';
          pomoSec = (pomoMode === 'focus' ? 25 : 5) * 60;
          updatePomoUI();
        });
      }
      if (id === 'note') {
        el.querySelector('[data-note="collapse"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          noteState.collapsed = !noteState.collapsed;
          saveNotes();
          updateQuickNoteUI();
          applyPosition(el, 'note');
        });
        el.querySelectorAll('[data-note-view]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            noteState.view = btn.dataset.noteView;
            saveNotes();
            updateQuickNoteUI();
            if (noteState.view === 'scratch') el.querySelector('.cw-note-textarea')?.focus();
            else el.querySelector('.cw-note-input')?.focus();
          });
        });
        el.querySelector('[data-note="tag"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          const curIdx = NOTE_TAGS.findIndex(t => t.id === noteState.tag);
          noteState.tag = NOTE_TAGS[(curIdx + 1) % NOTE_TAGS.length].id;
          saveNotes();
          updateQuickNoteUI();
        });
        el.querySelector('.cw-note-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = el.querySelector('.cw-note-input');
          if (!inp) return;
          const v = inp.value;
          inp.value = '';
          addQuickNote(v);
          inp.focus();
        });
        el.querySelector('.cw-note-items')?.addEventListener('click', (e) => {
          const actBtn = e.target.closest('[data-note-act]');
          if (!actBtn) return;
          e.stopPropagation();
          const row = actBtn.closest('[data-note-id]');
          const nid = row?.dataset.noteId;
          const item = noteState.items.find(x => x.id === nid);
          if (!item) return;
          const act = actBtn.dataset.noteAct;
          if (act === 'toggle') {
            item.done = !item.done;
            saveNotes();
            updateQuickNoteUI();
            if (item.done) showBubble(el, NOTE_DONE_CHEERS[Math.floor(Math.random() * NOTE_DONE_CHEERS.length)]);
          } else if (act === 'cycle-tag') {
            const ci = NOTE_TAGS.findIndex(t => t.id === item.tag);
            item.tag = NOTE_TAGS[(ci + 1) % NOTE_TAGS.length].id;
            saveNotes();
            updateQuickNoteUI();
          } else if (act === 'del') {
            noteState.items = noteState.items.filter(x => x.id !== nid);
            saveNotes();
            updateQuickNoteUI();
          }
        });
        el.querySelector('[data-note="clear-done"]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          noteState.items = noteState.items.filter(x => !x.done);
          saveNotes();
          updateQuickNoteUI();
        });
        el.querySelector('.cw-note-textarea')?.addEventListener('input', (e) => {
          noteState.scratch = e.target.value.slice(0, 4000);
          const countEl = el.querySelector('.cw-note-count');
          if (countEl) countEl.textContent = `${noteState.scratch.length} ký tự · đang lưu...`;
          if (scratchSaveTimer) clearTimeout(scratchSaveTimer);
          scratchSaveTimer = setTimeout(() => {
            saveNotes();
            const c2 = el.querySelector('.cw-note-count');
            if (c2 && noteState.view === 'scratch') c2.textContent = `${noteState.scratch.length} ký tự · tự lưu`;
          }, 180);
        });
      }

      document.body.appendChild(el);
      makeDraggable(el, id, onTap);
      return el;
    }

    function applyAll() {
      ['cat', 'plant', 'quote', 'tea', 'capy', 'note'].forEach(id => {
        if (cfg.enabled[id]) {
          if (!widgetEls[id]) widgetEls[id] = createWidget(id);
          if (id === 'quote') updateQuoteUI();
          if (id === 'capy') updatePomoUI();
          if (id === 'note') updateQuickNoteUI();
          applyPosition(widgetEls[id], id);
        } else if (widgetEls[id]) {
          widgetEls[id].remove();
          delete widgetEls[id];
          if (id === 'capy') stopPomo();
        }
      });
      renderAmbient();
      syncQuoteInterval();
    }

    let panelHost = null;
    function syncPanelUI() {
      if (!panelHost) return;
      panelHost.querySelectorAll('[data-decor-toggle]').forEach(btn => {
        const id = btn.dataset.decorToggle;
        btn.classList.toggle('on', !!cfg.enabled[id]);
      });
      panelHost.querySelectorAll('[data-decor-amb]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.decorAmb === cfg.ambientType);
      });
      panelHost.querySelectorAll('[data-decor-scale]').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.decorScale) === cfg.scale);
      });
      const ambRow = panelHost.querySelector('#ts-ambient-row');
      if (ambRow) ambRow.style.display = cfg.enabled.ambient ? 'flex' : 'none';
    }

    function renderPanelControls(container) {
      if (!container) return;
      panelHost = container;
      container.innerHTML = `
        <div class="ts-label">
          <span>🎀 Trang trí Dễ thương (Kéo thả được)</span>
          <span style="font-size:10px;color:var(--rose);font-weight:700">Tự ẩn khi Thi CBT</span>
        </div>
        <div class="ts-decor-grid">
          ${WIDGET_META.map(w => `
            <button type="button" class="ts-decor-toggle ${cfg.enabled[w.id] ? 'on' : ''}" data-decor-toggle="${w.id}">
              <span>${w.icon} ${esc(w.label)}</span>
              <span class="ts-decor-dot"></span>
            </button>`).join('')}
        </div>
        <div class="ts-ambient-row" id="ts-ambient-row" style="display:${cfg.enabled.ambient ? 'flex' : 'none'}">
          ${AMBIENT_MODES.map(m => `
            <button type="button" class="ts-amb-btn ${cfg.ambientType === m.id ? 'active' : ''}" data-decor-amb="${m.id}">${esc(m.label)}</button>
          `).join('')}
        </div>
        <div class="ts-decor-actions">
          <button type="button" class="ts-preset-btn" data-decor-preset="chill">🐱 Combo Chill</button>
          <button type="button" class="ts-preset-btn" data-decor-preset="zen">🌿 Góc Tĩnh</button>
          <button type="button" class="ts-preset-btn" data-decor-preset="off">🙈 Tắt hết</button>
          <button type="button" class="ts-preset-btn" data-decor-preset="reset-pos">↺ Xếp lại</button>
        </div>
        <div class="flex items-center justify-between gap-2 mt-2" style="font-size:11px;color:var(--text-muted)">
          <span>Kích cỡ widget:</span>
          <div class="flex gap-1">
            <button type="button" class="ts-amb-btn ${cfg.scale === 0.85 ? 'active' : ''}" data-decor-scale="0.85">Nhỏ</button>
            <button type="button" class="ts-amb-btn ${cfg.scale === 1 ? 'active' : ''}" data-decor-scale="1">Vừa</button>
            <button type="button" class="ts-amb-btn ${cfg.scale === 1.15 ? 'active' : ''}" data-decor-scale="1.15">Lớn</button>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-decor-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.decorToggle;
          cfg.enabled[id] = !cfg.enabled[id];
          saveCfg();
          applyAll();
          syncPanelUI();
        });
      });

      container.querySelectorAll('[data-decor-amb]').forEach(btn => {
        btn.addEventListener('click', () => {
          cfg.ambientType = btn.dataset.decorAmb;
          cfg.enabled.ambient = true;
          saveCfg();
          renderAmbient();
          syncPanelUI();
        });
      });

      container.querySelectorAll('[data-decor-scale]').forEach(btn => {
        btn.addEventListener('click', () => {
          cfg.scale = Number(btn.dataset.decorScale) || 1;
          saveCfg();
          applyAll();
          syncPanelUI();
        });
      });

      container.querySelectorAll('[data-decor-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.decorPreset;
          if (p === 'chill') {
            cfg.enabled = { cat: true, plant: true, quote: true, tea: false, capy: false, ambient: true, note: cfg.enabled.note };
            cfg.ambientType = 'sakura';
          } else if (p === 'zen') {
            cfg.enabled = { cat: false, plant: true, quote: true, tea: true, capy: true, ambient: false, note: true };
          } else if (p === 'off') {
            cfg.enabled = { cat: false, plant: false, quote: false, tea: false, capy: false, ambient: false, note: false };
          } else if (p === 'reset-pos') {
            cfg.positions = {};
          }
          saveCfg();
          applyAll();
          syncPanelUI();
        });
      });
    }

    window.addEventListener('resize', () => {
      Object.entries(widgetEls).forEach(([id, el]) => applyPosition(el, id));
    });

    const mount = document.getElementById('ts-decor-wrap');
    if (mount) renderPanelControls(mount);
    applyAll();

    global.CuteDecorations = {
      STORAGE_KEY,
      applyAll,
      renderPanelControls,
      getConfig: () => ({ ...cfg, enabled: { ...cfg.enabled } }),
      setEnabled(id, on) {
        if (!(id in cfg.enabled)) return;
        cfg.enabled[id] = !!on;
        saveCfg();
        applyAll();
        syncPanelUI();
      },
      openQuickNote() {
        cfg.enabled.note = true;
        noteState.collapsed = false;
        saveCfg();
        saveNotes();
        applyAll();
        syncPanelUI();
        setTimeout(() => widgetEls['note']?.querySelector('.cw-note-input')?.focus(), 50);
      },
      getNotes: () => structuredCloneFallback(noteState)
    };
  }

  global.CuteDecorations = { init };
})(window);
