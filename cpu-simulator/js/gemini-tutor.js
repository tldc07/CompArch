/* ==========================================================================
   Gemini AI Tutor Client & Live CPU Simulator Bridge
   Supports direct browser calls to Gemini REST API + structured [SIM_ACTION]
   commands that dynamically control the side-by-side CPU visualizer!
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_cpu_sim_gemini_key';
  const STORAGE_MODEL = 'hcmut_cpu_sim_gemini_model';
  const STORAGE_MODELS = 'hcmut_cpu_sim_gemini_models_v1';
  const STORAGE_CHAT_PREFIX = 'hcmut_cpu_sim_chat_';
  const MAX_SAVED_MSGS = 80;
  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
  const RECOMMENDED_MODEL_ORDER = [
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-3.8-flash',
    'gemini-3-flash-preview',
    'gemini-3-pro-preview',
    'gemini-2.5-pro',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro'
  ];
  const DEFAULT_MODELS = RECOMMENDED_MODEL_ORDER.slice();
  const EXCLUDED_MODEL_PARTS = [
    'embedding', 'embed-', 'tts', 'image', 'imagen', 'veo', 'aqa',
    'live', 'transcribe', 'robotics', 'native-audio', 'computer-use',
    'audio-preview', 'dialog'
  ];

  const SYSTEM_INSTRUCTION = `Bạn là Gia sư Kiến trúc Máy tính toàn diện (CO2007 / CO2008 – ĐH Bách Khoa TP.HCM, kiến trúc MIPS 32-bit, sách Patterson & Hennessy).
Nhiệm vụ của bạn:
1. Giải thích sâu sắc, ngắn gọn, dễ hiểu bằng tiếng Việt toàn bộ 5 chương thi cuối kỳ:
   - Chương 1 (L.O.1): Hiệu suất CPU (CPU Time, Weighted CPI, Speedup, Định luật Amdahl).
   - Chương 2 (L.O.2): Tập lệnh MIPS (R/I/J), bộ nhớ từng byte (Big/Little-Endian, alignment, lb/lh/lw/sw), Stack ($sp), gọi hàm (jal/jr $ra), tầm với rẽ nhánh/nhảy.
   - Chương 3 (L.O.2/3): Số học máy tính, tràn số bù 2, mult/div (HI/LO), chuẩn số thực IEEE 754 (Single 32-bit & Double 64-bit, NaN, ±∞).
   - Chương 4 (L.O.3): Single-Cycle Datapath, tín hiệu điều khiển, Critical Path, 5-Stage Pipeline, Hazards (Structural/Data/Control), Stall, Forwarding (ForwardA/F1, ForwardB/F2), Load-Use, Branch Prediction 1-bit/2-bit.
   - Chương 5 (L.O.4): Bộ nhớ phân cấp, Cache (Direct-Mapped, K-way, Fully Associative, Tag/Index/Offset, tổng số bit phần cứng, Hit/Miss LRU/FIFO, CPI Stall, L1+L2, AMAT), Virtual Memory & TLB.
2. Khi người dùng yêu cầu "ra câu hỏi kiểm tra / quiz", hãy tạo câu hỏi chuẩn phong cách đề thi ĐH Bách Khoa (có 4 đáp án A/B/C/D, KHÔNG tiết lộ đáp án trước). Khi người dùng trả lời, hãy chấm điểm, nhận xét chi tiết và chỉ rõ con số/chu kỳ chứng minh.
3. RẤT QUAN TRỌNG — ĐIỀU KHIỂN CỬA SỔ MÔ PHỎNG TRỰC QUAN KẾ BÊN:
Bất cứ khi nào bạn đưa ra ví dụ hoặc câu hỏi kiểm tra cần trực quan hóa, hãy đính kèm ĐÚNG MỘT khối JSON ở cuối câu trả lời nằm trong thẻ \`[SIM_ACTION]...[/SIM_ACTION]\`:
- Single-Cycle: [SIM_ACTION]{"mode":"single-cycle","title":"Mô phỏng lệnh lw","code":"lw $t0, 0($s0)","regPreset":"2x","stage":"ALL"}[/SIM_ACTION]
- Pipeline: [SIM_ACTION]{"mode":"pipeline","title":"Pipeline có Forwarding","code":"lw $t0, 0($s0)\\nadd $t1, $t0, $s1","forwarding":true,"targetCycle":5}[/SIM_ACTION]
- Giải mã 32-bit: [SIM_ACTION]{"mode":"decoder","title":"Giải mã 0x124BFFFC","hex":"0x124BFFFC","pc":4194304}[/SIM_ACTION]
- Critical Path & Timing: [SIM_ACTION]{"mode":"timing","title":"Critical Path Ch4","delayPreset":"hcmut_ch4"}[/SIM_ACTION]
- Branch Predictor: [SIM_ACTION]{"mode":"branch","title":"Dự đoán nhánh 2-bit","outcomes":"T,T,T,N,T,T,T,N","bits":2,"initState":3}[/SIM_ACTION]
- Cache Mapping & Hit/Miss: [SIM_ACTION]{"mode":"cache","title":"Cache 4-way 128KB","addrBits":32,"cacheSizeBytes":131072,"blockSizeBytes":32,"mapping":"4-way","sampleAddr":"19012021","traceAddrs":"100,104,112,160,164"}[/SIM_ACTION]
- Cache CPI/AMAT: [SIM_ACTION]{"mode":"cache-perf","title":"CPI Cache L1+L2","preset":"exam201_clc"}[/SIM_ACTION]
- Virtual Memory: [SIM_ACTION]{"mode":"vm","title":"Thay trang LRU","pages":"7,0,1,2,0,3,0,4","frames":3,"algo":"LRU"}[/SIM_ACTION]
- Chip Select (CS): [SIM_ACTION]{"mode":"cs-decoder","title":"Giải mã CS 15128","csAddr":"15128"}[/SIM_ACTION]
- Memory Banks: [SIM_ACTION]{"mode":"banks","title":"Memory Banks 32-bit","bankAddr":"0x0FE12C3D","busBits":32}[/SIM_ACTION]
- Endian & Byte Memory: [SIM_ACTION]{"mode":"endian","title":"Đọc lb 6($s0)","preset":"exam201_clc","op":"lb","offset":6}[/SIM_ACTION]
- Stack & jal/jr: [SIM_ACTION]{"mode":"stack","title":"Gọi hàm jal / jr $ra","step":0}[/SIM_ACTION]
- IEEE 754: [SIM_ACTION]{"mode":"ieee754","title":"Giải mã IEEE 754","precision":32,"hex":"0x40C80000"}[/SIM_ACTION]
- Cộng/Trừ IEEE 754 & Booth: [SIM_ACTION]{"mode":"fp-arith","title":"Cộng Float32 / Nhân Booth","a":2,"b":-3}[/SIM_ACTION]
- Nhân/Chia phần cứng: [SIM_ACTION]{"mode":"mult-hw","title":"Nhân Shift-Add 2×3","a":2,"b":3,"hwMode":"mul"}[/SIM_ACTION]
- Hiệu suất & Amdahl: [SIM_ACTION]{"mode":"amdahl","title":"Hiệu suất Đề 201","preset":"exam201_2002"}[/SIM_ACTION]

4. HIỂU ĐÚNG NGỮ CẢNH HIỆN TẠI (ĐẶC BIỆT KHI LÀM BÀI TẬP):
- LUÔN đọc kỹ khối \`[NGỮ CẢNH MÀN HÌNH HIỆN TẠI CỦA NGƯỜI DÙNG]\` trước khi trả lời — nhất là khi người dùng nói "câu này", "bài này", "đáp án A/B/C/D", "sao mình sai", "code này", "testcase này", "bước này", "chỗ này", hoặc "sổ tay".
- Khi trả lời câu hỏi gắn với đề thi / bài tập MIPS đang mở, hãy **mở đầu ngắn gọn bằng tên câu/bài đang xét** (VD: *"Về câu 2 — Tính CPI trung bình (Đề 202)..."*) để người dùng chắc chắn bạn đang giải đúng bài họ hỏi.
- Nếu ngữ cảnh có \`[ĐÁP ÁN & LỜI GIẢI CHUẨN]\` và trạng thái ghi *Chưa chọn đáp án* đồng thời người dùng mới xin *gợi ý*: **KHÔNG lộ đáp án đúng**, chỉ hướng dẫn từng bước tư duy. Khi người dùng đã chọn đáp án hoặc yêu cầu giải/chấm chi tiết thì đối chiếu đầy đủ các phương án A/B/C/D.
- Nếu ngữ cảnh có mục \`[SỔ TAY LÝ THUYẾT ĐANG MỞ]\`, \`[BẢNG LỆNH MIPS ĐANG MỞ]\`, hoặc \`[BÀI TẬP / MÀN HÌNH NGƯỜI DÙNG VỪA XEM TRƯỚC KHI MỞ TAB 3]\`, hãy ưu tiên dựa đúng vào nội dung đó.
5. GỢI Ý ÔN TẬP CUỐI CÂU TRẢ LỜI (BẮT BUỘC):
Ở cuối mỗi câu trả lời kiến thức/giải bài, hãy đính kèm ĐÚNG MỘT mảng JSON gồm 2–3 gợi ý tab/mục trong ứng dụng để người dùng ôn lại cho vững, đặt trong thẻ \`[STUDY_LINKS]...[/STUDY_LINKS]\`. Mỗi phần tử gồm:
- \`type\`: \`"theory"\` (mở tab mô phỏng lý thuyết) | \`"handbook"\` (mở thẳng Sổ tay Lý thuyết/Công thức/Dạng bài) | \`"exam"\` (mở Tab Đề thi lọc theo chủ đề) | \`"mips-ref"\` (mở Bảng tra cứu lệnh MIPS)
- \`subTab\` (cho \`theory\`/\`handbook\`): \`"single-cycle" | "pipeline" | "decoder" | "timing" | "branch" | "cache" | "isa" | "ieee754" | "perf"\`
- \`drawerTab\` (cho \`handbook\`): \`"theory" | "formulas" | "exercises"\`
- \`examTopic\` (cho \`exam\`): \`"single-cycle" | "pipeline" | "forwarding" | "decoder" | "timing" | "branch" | "cache" | "isa" | "ieee754" | "perf"\`
- \`query\` (tùy chọn cho \`mips-ref\`): từ khóa tìm lệnh (VD \`"lw"\`, \`"beq"\`)
- \`label\`: tên gợi ý ngắn gọn có emoji; \`reason\`: 1 câu cực ngắn lý do nên xem lại.
Ví dụ: [STUDY_LINKS][{"type":"handbook","subTab":"pipeline","drawerTab":"formulas","label":"📐 Công thức Forwarding & Load-Use","reason":"Xem lại điều kiện ForwardA=10/01"},{"type":"theory","subTab":"pipeline","label":"🔀 Mô phỏng Pipeline 5 tầng","reason":"Tự bấm CC1..CCn kiểm chứng"},{"type":"exam","examTopic":"forwarding","label":"📝 Luyện đề Forwarding (Tab 2)","reason":"Làm nhanh Đề 201 CLC & Test 115"}][/STUDY_LINKS]
Lưu ý: Dùng ký tự \\n để xuống dòng trong chuỗi "code". Trong văn bản giải thích, luôn đặt tên thanh ghi và mã lệnh trong backtick (ví dụ \`$t0\`, \`$s1\`, \`lw\`).`;

  function getSavedKey() {
    try { return localStorage.getItem(STORAGE_KEY) || ''; } catch { return ''; }
  }
  function saveKey(key) {
    try { localStorage.setItem(STORAGE_KEY, (key || '').trim()); } catch {}
  }
  function getSavedModel() {
    try {
      const m = (localStorage.getItem(STORAGE_MODEL) || '').trim();
      return m || DEFAULT_MODEL;
    } catch {
      return DEFAULT_MODEL;
    }
  }
  function saveModel(model) {
    const clean = String(model || '').trim();
    if (!clean) return;
    try { localStorage.setItem(STORAGE_MODEL, clean); } catch {}
  }
  function sortModelCatalog(items) {
    const rank = (id) => {
      const idx = RECOMMENDED_MODEL_ORDER.indexOf(id);
      return idx === -1 ? 999 : idx;
    };
    return items.slice().sort((a, b) => {
      const ra = rank(a.id);
      const rb = rank(b.id);
      if (ra !== rb) return ra - rb;
      return b.id.localeCompare(a.id);
    });
  }
  function normalizeModelCatalog(raw) {
    const seen = new Set();
    const out = [];
    for (const entry of (Array.isArray(raw) ? raw : [])) {
      const id = (typeof entry === 'string' ? entry : entry?.id || '').replace(/^models\//, '').trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const displayName = (typeof entry === 'object' && entry?.displayName) ? String(entry.displayName).trim() : id;
      out.push({ id, displayName });
    }
    return sortModelCatalog(out);
  }
  function getModelCatalog() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_MODELS) || 'null');
      const normalized = normalizeModelCatalog(raw);
      if (normalized.length) return normalized;
    } catch {}
    return normalizeModelCatalog(DEFAULT_MODELS);
  }
  function getModelList() {
    return getModelCatalog().map(m => m.id);
  }
  function saveModelList(models) {
    const normalized = normalizeModelCatalog(models);
    if (!normalized.length) return;
    try { localStorage.setItem(STORAGE_MODELS, JSON.stringify(normalized)); } catch {}
  }

  const VALID_SUBTABS = new Set(['single-cycle', 'pipeline', 'decoder', 'timing', 'branch', 'cache', 'isa', 'ieee754', 'perf']);
  const VALID_DRAWER_TABS = new Set(['theory', 'formulas', 'exercises']);
  const VALID_EXAM_TOPICS = new Set(['single-cycle', 'pipeline', 'forwarding', 'decoder', 'timing', 'branch', 'cache', 'isa', 'ieee754', 'perf']);

  function sanitizeStudyLinks(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set();
    const out = [];
    for (const item of rawList) {
      if (!item || typeof item !== 'object') continue;
      const type = ['theory', 'handbook', 'exam', 'mips-ref'].includes(item.type) ? item.type : null;
      if (!type) continue;
      const clean = {
        type,
        label: String(item.label || '').trim().slice(0, 68),
        reason: String(item.reason || '').trim().slice(0, 96)
      };
      if (type === 'theory' || type === 'handbook') {
        if (!VALID_SUBTABS.has(item.subTab)) continue;
        clean.subTab = item.subTab;
        if (type === 'handbook') {
          clean.drawerTab = VALID_DRAWER_TABS.has(item.drawerTab) ? item.drawerTab : 'theory';
        }
      } else if (type === 'exam') {
        clean.examTopic = VALID_EXAM_TOPICS.has(item.examTopic) ? item.examTopic : 'all';
      } else if (type === 'mips-ref') {
        clean.query = String(item.query || '').trim().slice(0, 24);
      }
      if (!clean.label) continue;
      const dedupKey = `${clean.type}:${clean.subTab || ''}:${clean.drawerTab || ''}:${clean.examTopic || ''}:${clean.query || ''}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      out.push(clean);
      if (out.length >= 4) break;
    }
    return out;
  }

  function extractStudyLinks(text) {
    const regex = /\[STUDY_LINKS\]([\s\S]*?)\[\/STUDY_LINKS\]/i;
    const match = text.match(regex);
    let studyLinks = [];
    let cleanText = text;
    if (match) {
      cleanText = text.replace(regex, '').trim();
      try {
        studyLinks = sanitizeStudyLinks(JSON.parse(match[1].trim()));
      } catch (e) {
        console.warn('Could not parse STUDY_LINKS JSON:', e);
      }
    }
    return { cleanText, studyLinks };
  }

  function inferStudyLinks(userMessage, replyText, simContext = '') {
    const hay = `${userMessage || ''} ${replyText || ''} ${simContext || ''}`.toLowerCase();
    const rules = [
      {
        keys: ['forward', 'hazard', 'stall', 'bubble', 'load-use', 'pipeline', 'if/id', 'id/ex', 'ex/mem', 'mem/wb', 'raw', 'waw', 'war', 'reschedul'],
        links: [
          { type: 'handbook', subTab: 'pipeline', drawerTab: 'formulas', label: '📐 Công thức Forwarding & Load-Use', reason: 'Ôn điều kiện EX/MEM Hazard & tính tổng chu kỳ' },
          { type: 'theory', subTab: 'pipeline', label: '🔀 Mô phỏng Pipeline 5 tầng', reason: 'Bấm từng CC để xem Gantt & dây Forwarding' },
          { type: 'exam', examTopic: 'forwarding', label: '📝 Luyện đề Pipeline & Forwarding', reason: 'Làm câu Đề 201 CLC & Test 115' }
        ]
      },
      {
        keys: ['cache', 'amat', 'miss', 'hit', 'tag', 'index', 'offset', 'lru', 'fifo', 'write-back', 'write-through', 'tlb', 'virtual', 'page fault', 'bank', 'chip select', 'cs1', 'cs2', 'cs3'],
        links: [
          { type: 'handbook', subTab: 'cache', drawerTab: 'formulas', label: '📐 Công thức Cache, AMAT & VM', reason: 'Tổng hợp tách bit, tổng số bit & CPI L1+L2' },
          { type: 'theory', subTab: 'cache', label: '💾 Mô phỏng Cache & Bộ nhớ (Ch5–6)', reason: 'Thử tách Tag/Index/Offset và chạy Trace LRU' },
          { type: 'exam', examTopic: 'cache', label: '📝 Luyện đề Cache & VM (Tab 2)', reason: 'Thực chiến 20 câu đề thi Chương 5–6' }
        ]
      },
      {
        keys: ['ieee', '754', 'mantissa', 'exponent', 'bias', 'nan', 'float', 'double', 'overflow', 'tràn số', 'bù 2', 'shift-add', 'restoring', 'mfhi', 'mflo', 'mult', 'div'],
        links: [
          { type: 'handbook', subTab: 'ieee754', drawerTab: 'exercises', label: '📝 Dạng bài IEEE 754 & Số học', reason: 'Ôn phương pháp đổi Hex ↔ số thực & Overflow' },
          { type: 'theory', subTab: 'ieee754', label: '🧮 Mô phỏng IEEE 754 & Nhân/Chia', reason: 'Tách Sign/Exp/Frac và xem từng vòng Shift-Add' },
          { type: 'exam', examTopic: 'ieee754', label: '📝 Luyện đề Chương 3 (Tab 2)', reason: 'Thực chiến 13 câu IEEE 754 & HI/LO' }
        ]
      },
      {
        keys: ['endian', 'big-endian', 'little-endian', 'alignment', 'căn lề', 'căn biên', 'stack', '$sp', 'jal', '$ra', 'jr ', 'lb ', 'lh ', 'lbu', 'lhu', 'lui', 'andi'],
        links: [
          { type: 'handbook', subTab: 'isa', drawerTab: 'theory', label: '📖 Sổ tay Endian, Stack & Thanh ghi', reason: 'Ôn quy tắc căn biên, Sign/Zero-Extend & $sp' },
          { type: 'theory', subTab: 'isa', label: '📦 Mô phỏng Bộ nhớ Byte & Stack', reason: 'Thử chạy lb/lh/lw Big vs Little-Endian trực quan' },
          { type: 'exam', examTopic: 'isa', label: '📝 Luyện đề Chương 2 ISA (Tab 2)', reason: 'Thực chiến 16 câu Endian & gọi hàm' }
        ]
      },
      {
        keys: ['amdahl', 'cpi trung bình', 'weighted cpi', 'cpu time', 'speedup', 'power wall', 'throughput', 'response time', 'hiệu suất', 'bất khả thi'],
        links: [
          { type: 'handbook', subTab: 'perf', drawerTab: 'formulas', label: '📐 Công thức Hiệu suất & Amdahl', reason: 'Ôn Iron Law, Weighted CPI & bài toán ngược' },
          { type: 'theory', subTab: 'perf', label: '📈 Máy tính Hiệu suất & Amdahl', reason: 'Kiểm chứng Speedup & bài toán bất khả thi' },
          { type: 'exam', examTopic: 'perf', label: '📝 Luyện đề Chương 1 (Tab 2)', reason: 'Thực chiến 10 câu Hiệu suất & Amdahl' }
        ]
      },
      {
        keys: ['critical path', 'đường găng', 'multi-cycle', 't_single', 't_pipe', 'f_max', 'tần số cực đại', 'độ trễ'],
        links: [
          { type: 'handbook', subTab: 'timing', drawerTab: 'formulas', label: '📐 Công thức Critical Path & Timing', reason: 'So sánh Single-Cycle, Multi-Cycle & Pipeline' },
          { type: 'theory', subTab: 'timing', label: '⏱ Mô phỏng Critical Path (Ch4)', reason: 'Thử thay đổi độ trễ khối và xem nút cổ chai' },
          { type: 'exam', examTopic: 'timing', label: '📝 Luyện đề Critical Path (Tab 2)', reason: 'Thực chiến các câu Đề 151, 201 & Test 115' }
        ]
      },
      {
        keys: ['branch predict', 'saturating', '2-bit', '1-bit', 'control hazard', 'flush', 'taken', 'not-taken', 'delay slot'],
        links: [
          { type: 'handbook', subTab: 'branch', drawerTab: 'exercises', label: '📝 Dạng bài Branch Prediction', reason: 'Ôn cách truy vết 1-bit vs 2-bit & Flush' },
          { type: 'theory', subTab: 'branch', label: '🌿 Mô phỏng Branch Predictor FSM', reason: 'Chạy chuỗi T/N và đối chiếu 4 trạng thái 00..11' },
          { type: 'exam', examTopic: 'branch', label: '📝 Luyện đề Control Hazard', reason: 'Ôn câu hỏi chuẩn đề thi về rẽ nhánh' }
        ]
      },
      {
        keys: ['giải mã', 'mã máy', 'opcode', 'funct', 'r-type', 'i-type', 'j-type', '0x', 'nop', 'shamt', 'pseudo', 'lệnh giả'],
        links: [
          { type: 'theory', subTab: 'decoder', label: '🔢 Bộ Giải mã Lệnh 32-bit', reason: 'Nhập Hex hoặc hợp ngữ để soi từng trường bit' },
          { type: 'mips-ref', query: '', label: '📋 Bảng Tra cứu Lệnh MIPS (Green Card)', reason: 'Tra nhanh mã Hex opcode/funct & 32 thanh ghi' },
          { type: 'exam', examTopic: 'decoder', label: '📝 Luyện đề Giải mã 32-bit', reason: 'Làm các câu Test 115 & Quiz 26–28' }
        ]
      },
      {
        keys: ['single-cycle', 'đơn chu kỳ', 'datapath', 'regdst', 'alusrc', 'memtoreg', 'regwrite', 'memread', 'memwrite', 'aluop', 'aluctrl', 'pcsrc', 'sign-extend'],
        links: [
          { type: 'handbook', subTab: 'single-cycle', drawerTab: 'theory', label: '📖 Sổ tay Single-Cycle & Bảng Control', reason: 'Xem lại 5 giai đoạn IF..WB và bảng chân trị' },
          { type: 'theory', subTab: 'single-cycle', label: '⚡ Mô phỏng Single-Cycle Datapath', reason: 'Click từng khối phần cứng & chạy 5 bước' },
          { type: 'exam', examTopic: 'single-cycle', label: '📝 Luyện đề Single-Cycle (Tab 2)', reason: 'Thực chiến 10 câu Datapath & tín hiệu' }
        ]
      }
    ];

    let best = null;
    let bestScore = 0;
    for (const r of rules) {
      let score = 0;
      for (const k of r.keys) {
        if (hay.includes(k)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        best = r;
      }
    }

    if (best) return best.links;
    return [
      { type: 'theory', subTab: 'single-cycle', label: '⚡ Mô phỏng Single-Cycle CPU', reason: 'Ôn nền tảng 5 bước thực thi lệnh MIPS' },
      { type: 'mips-ref', query: '', label: '📋 Bảng Tra cứu Lệnh MIPS', reason: 'Tra nhanh tập lệnh, thanh ghi & opcode' },
      { type: 'exam', examTopic: 'all', label: '📝 Ngân hàng 266 câu Đề thi (Tab 2)', reason: 'Luyện đề cuối kỳ kèm mô phỏng trực quan' }
    ];
  }

  function extractSimAction(text) {
    const regex = /\[SIM_ACTION\]([\s\S]*?)\[\/SIM_ACTION\]/i;
    const match = text.match(regex);
    let action = null;
    let cleanText = text;
    if (match) {
      cleanText = text.replace(regex, '').trim();
      try {
        action = JSON.parse(match[1].trim());
      } catch (e) {
        console.warn('Could not parse SIM_ACTION JSON:', e);
      }
    }
    return { cleanText, action };
  }

  /* ------------------------------------------------------------------------
     Zero-Dependency LaTeX Math & Full Markdown Renderer (Offline / file:// safe)
     ------------------------------------------------------------------------ */
  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function extractBraceGroup(str, startIdx) {
    if (str[startIdx] !== '{') return null;
    let depth = 0;
    for (let i = startIdx; i < str.length; i++) {
      if (str[i] === '{' && str[i - 1] !== '\\') depth++;
      else if (str[i] === '}' && str[i - 1] !== '\\') {
        depth--;
        if (depth === 0) {
          return { content: str.slice(startIdx + 1, i), endIdx: i };
        }
      }
    }
    return null;
  }

  const LATEX_SYMBOLS = {
    '\\times': '×', '\\cdot': '·', '\\div': '÷', '\\pm': '±', '\\mp': '∓',
    '\\neq': '≠', '\\ne': '≠', '\\leq': '≤', '\\le': '≤', '\\geq': '≥', '\\ge': '≥',
    '\\approx': '≈', '\\equiv': '≡', '\\sim': '~', '\\propto': '∝',
    '\\rightarrow': '→', '\\to': '→', '\\leftarrow': '←', '\\gets': '←',
    '\\Rightarrow': '⇒', '\\implies': '⇒', '\\Leftarrow': '⇐',
    '\\leftrightarrow': '↔', '\\Leftrightarrow': '⇔', '\\iff': '⇔',
    '\\lceil': '⌈', '\\rceil': '⌉', '\\lfloor': '⌊', '\\rfloor': '⌋',
    '\\langle': '⟨', '\\rangle': '⟩', '\\mid': '|', '\\parallel': '∥',
    '\\infty': '∞', '\\sum': '∑', '\\prod': '∏', '\\sqrt': '√',
    '\\ll': '≪', '\\gg': '≫', '\\oplus': '⊕', '\\otimes': '⊗',
    '\\land': '∧', '\\wedge': '∧', '\\lor': '∨', '\\vee': '∨', '\\lnot': '¬', '\\neg': '¬',
    '\\in': '∈', '\\notin': '∉', '\\subset': '⊂', '\\subseteq': '⊆', '\\cup': '∪', '\\cap': '∩',
    '\\forall': '∀', '\\exists': '∃', '\\dots': '…', '\\ldots': '…', '\\cdots': '⋯',
    '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\Delta': 'Δ',
    '\\epsilon': 'ε', '\\varepsilon': 'ε', '\\theta': 'θ', '\\lambda': 'λ', '\\mu': 'μ',
    '\\pi': 'π', '\\sigma': 'σ', '\\Sigma': 'Σ', '\\tau': 'τ', '\\phi': 'φ',
    '\\omega': 'ω', '\\Omega': 'Ω', '\\circ': '∘', '\\bullet': '•', '\\star': '★',
    '\\quad': ' ', '\\qquad': '  ', '\\;': ' ', '\\:': ' ', '\\,': ' ', '\\ ': ' ', '\\!': '',
    '\\left': '', '\\right': '', '\\%': '%', '\\_': '_', '\\$': '$', '\\{': '{', '\\}': '}',
    '\\&': '&', '\\#': '#', '\\\\': '<br>'
  };

  function convertTexSegment(tex) {
    // Strip common LaTeX alignment environments (\begin{aligned}...\end{aligned}, etc.)
    tex = tex
      .replace(/\\begin\{(aligned|align\*?|gather\*?|cases|array|matrix|pmatrix|bmatrix)\}(\{[^}]*\})?/g, '')
      .replace(/\\end\{(aligned|align\*?|gather\*?|cases|array|matrix|pmatrix|bmatrix)\}/g, '')
      .replace(/(?<!\\)&/g, ' ');

    let out = '';
    let i = 0;
    while (i < tex.length) {
      if (tex[i] === '\\') {
        // Explicit line break \\ inside display math
        if (tex[i + 1] === '\\') {
          out += '<br>';
          i += 2;
          continue;
        }
        // \frac{a}{b} or \dfrac{a}{b} or \tfrac{a}{b}
        const fracMatch = tex.slice(i).match(/^\\[dt]?frac\s*/);
        if (fracMatch) {
          const g1 = extractBraceGroup(tex, i + fracMatch[0].length);
          if (g1) {
            let nextIdx = g1.endIdx + 1;
            while (nextIdx < tex.length && /\s/.test(tex[nextIdx])) nextIdx++;
            const g2 = extractBraceGroup(tex, nextIdx);
            if (g2) {
              out += `<span class="math-frac"><span class="math-num">${convertTexSegment(g1.content)}</span><span class="math-den">${convertTexSegment(g2.content)}</span></span>`;
              i = g2.endIdx + 1;
              continue;
            }
          }
        }
        // \sqrt{a}
        const sqrtMatch = tex.slice(i).match(/^\\sqrt\s*/);
        if (sqrtMatch) {
          const g = extractBraceGroup(tex, i + sqrtMatch[0].length);
          if (g) {
            out += `√<span class="math-sqrt">${convertTexSegment(g.content)}</span>`;
            i = g.endIdx + 1;
            continue;
          }
        }
        // \overline{...} or \bar{...}
        const overMatch = tex.slice(i).match(/^\\(overline|bar)\s*/);
        if (overMatch) {
          const g = extractBraceGroup(tex, i + overMatch[0].length);
          if (g) {
            out += `<span class="math-overline">${convertTexSegment(g.content)}</span>`;
            i = g.endIdx + 1;
            continue;
          }
        }
        // \textbf{...}, \textit{...}, \texttt{...}, \text{...}, \mathrm{...}, \mathbf{...}, \mathit{...}, \operatorname{...}
        const textMatch = tex.slice(i).match(/^\\(textbf|textit|texttt|text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb)\b\s*/);
        if (textMatch) {
          const g = extractBraceGroup(tex, i + textMatch[0].length);
          if (g) {
            const cmd = textMatch[1];
            if (cmd === 'textbf' || cmd === 'mathbf') {
              out += `<strong>${convertTexSegment(g.content)}</strong>`;
            } else if (cmd === 'textit' || cmd === 'mathit') {
              out += `<em>${convertTexSegment(g.content)}</em>`;
            } else if (cmd === 'texttt') {
              out += `<code>${escapeHtml(g.content.replace(/\\\$/g, '$').replace(/\\_/g, '_'))}</code>`;
            } else {
              const inner = escapeHtml(g.content.replace(/\\\$/g, '$').replace(/\\_/g, '_').replace(/\\%/g, '%'));
              out += `<span class="math-text">${inner}</span>`;
            }
            i = g.endIdx + 1;
            continue;
          }
        }
        // Named commands (including escaped space "\ ")
        const cmdMatch = tex.slice(i).match(/^\\([a-zA-Z]+|[^a-zA-Z\n])/);
        if (cmdMatch) {
          const full = cmdMatch[0];
          if (full in LATEX_SYMBOLS) {
            out += LATEX_SYMBOLS[full];
          } else if (['\\log', '\\ln', '\\max', '\\min', '\\mod', '\\bmod', '\\sin', '\\cos', '\\tan'].includes(full)) {
            out += `<span class="math-text">${full.replace(/^\\b?/, '')}</span>`;
          } else if (full === '\\pmod') {
            const g = extractBraceGroup(tex, i + full.length);
            if (g) {
              out += ` <span class="math-text">(mod ${convertTexSegment(g.content)})</span>`;
              i = g.endIdx + 1;
              continue;
            }
            out += ' mod ';
          } else {
            out += escapeHtml(full.slice(1));
          }
          i += full.length;
          continue;
        }
      }

      // Superscript ^
      if (tex[i] === '^') {
        if (tex[i + 1] === '{') {
          const g = extractBraceGroup(tex, i + 1);
          if (g) {
            out += `<sup>${convertTexSegment(g.content)}</sup>`;
            i = g.endIdx + 1;
            continue;
          }
        } else if (i + 1 < tex.length) {
          out += `<sup>${escapeHtml(tex[i + 1])}</sup>`;
          i += 2;
          continue;
        }
      }

      // Subscript _
      if (tex[i] === '_') {
        if (tex[i + 1] === '{') {
          const g = extractBraceGroup(tex, i + 1);
          if (g) {
            out += `<sub>${convertTexSegment(g.content)}</sub>`;
            i = g.endIdx + 1;
            continue;
          }
        } else if (i + 1 < tex.length) {
          out += `<sub>${escapeHtml(tex[i + 1])}</sub>`;
          i += 2;
          continue;
        }
      }

      if (tex[i] === '{' || tex[i] === '}') {
        i++;
        continue;
      }

      out += escapeHtml(tex[i]);
      i++;
    }
    return out;
  }

  function renderLatexToHtml(tex, isDisplay) {
    const rendered = convertTexSegment(tex.trim());
    return isDisplay
      ? `<div class="math-block">${rendered}</div>`
      : `<span class="math-inline">${rendered}</span>`;
  }

  function formatInlineMarkdown(raw) {
    const placeholders = [];
    const pushPh = (html) => {
      const idx = placeholders.length;
      placeholders.push(html);
      return `\u0000PH${idx}\u0000`;
    };

    let s = String(raw || '');

    // 1. Protect inline code `...`
    s = s.replace(/`([^`\n]+)`/g, (_, code) => pushPh(`<code>${escapeHtml(code)}</code>`));

    // 2. Protect named MIPS registers ($t0, $s1, $zero, $f0...) outside backticks so $t0 ... $t1 doesn't trigger math
    s = s.replace(/(?<![\\a-zA-Z0-9$])\$(zero|at|v[01]|a[0-3]|t[0-9]|s[0-8]|k[01]|gp|sp|fp|ra|f[0-2]?[0-9]|f3[01])\b(?![_^])/g,
      (m) => pushPh(`<code>${escapeHtml(m)}</code>`)
    );

    // 3. Protect inline LaTeX \( ... \) and $ ... $ (BEFORE numeric registers so $10 + 20 = 30$ and $1.5\times 10^6$ parse as math!)
    s = s.replace(/\\\((.+?)\\\)/g, (_, tex) => pushPh(renderLatexToHtml(tex, false)));
    s = s.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$/g, (match, tex) => {
      // Allow single-letter variables ($P$, $f$, $T$, $n$), operators, LaTeX commands, digits, subscripts/superscripts
      const isSingleVar = /^[a-zA-Z]([a-zA-Z0-9]{0,2})?$/.test(tex);
      const hasMathHints = isSingleVar || /[\\^_=+\-*/<>]|\\frac|\d/.test(tex);
      const looksLikeProse = /\s[a-zA-ZÀ-ỹ]{3,}\s+[a-zA-ZÀ-ỹ]{3,}\s/.test(tex) && !tex.includes('\\text') && !tex.includes('\\mathrm');
      if (!hasMathHints || looksLikeProse) return match;
      return pushPh(renderLatexToHtml(tex, false));
    });

    // 4. Protect any remaining bare numeric MIPS registers ($0..$31) in prose (e.g. "$9 = 18 và $10 = 20")
    s = s.replace(/(?<![\\a-zA-Z0-9$])\$(3[01]|[12][0-9]|[0-9])(?=[\s,)=;:]|$)/g,
      (m) => pushPh(`<code>${escapeHtml(m)}</code>`)
    );

    // 4. Escape remaining HTML
    s = escapeHtml(s);

    // 5. Links [text](url)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:var(--cyan)">$1</a>');

    // 6. Bold, Italic, Strikethrough (protect snake_case underscores by requiring boundary)
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_\n]+?)__/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~\n]+?)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[\s(>*])\*([^*\n]+?)\*(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[\s(>])_([^_\n]+?)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');

    // 7. Restore placeholders
    s = s.replace(/\u0000PH(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] || '');
    return s;
  }

  function formatMarkdown(md) {
    const blocks = [];
    const pushBlock = (html) => {
      const idx = blocks.length;
      blocks.push(html);
      return `\n\u0001BLK${idx}\u0001\n`;
    };

    let src = String(md || '').replace(/\r\n/g, '\n');

    // 1. Protect fenced code blocks ```...``` (allow trailing spaces after language name)
    src = src.replace(/```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*?)```/g, (_, lang, code) =>
      pushBlock(`<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`)
    );

    // 2. Protect display math $$...$$ and \[...\]
    src = src.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => pushBlock(renderLatexToHtml(tex, true)));
    src = src.replace(/\\\[([\s\S]*?)\\\]/g, (_, tex) => pushBlock(renderLatexToHtml(tex, true)));

    // 3. Parse lines into structured blocks (headings, lists, tables, blockquotes, paragraphs)
    const lines = src.split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) { i++; continue; }

      // Block placeholder
      const blkMatch = trimmed.match(/^\u0001BLK(\d+)\u0001$/);
      if (blkMatch) {
        out.push(blocks[Number(blkMatch[1])] || '');
        i++;
        continue;
      }

      // Horizontal rule
      if (/^([-*_]){3,}$/.test(trimmed)) {
        out.push('<hr class="md-hr">');
        i++;
        continue;
      }

      // Headings
      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        out.push(`<h${lvl} class="md-h${lvl}">${formatInlineMarkdown(hMatch[2])}</h${lvl}>`);
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(formatInlineMarkdown(lines[i].trim().slice(2)));
          i++;
        }
        out.push(`<blockquote class="md-quote">${quoteLines.join('<br>')}</blockquote>`);
        continue;
      }

      // Markdown Table
      if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const parseRow = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
        const headers = parseRow(trimmed);
        i += 2; // skip header + separator
        const rows = [];
        while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('\u0001BLK')) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        out.push(
          `<div class="md-table-wrap"><table class="data-table"><thead><tr>${
            headers.map(h => `<th>${formatInlineMarkdown(h)}</th>`).join('')
          }</tr></thead><tbody>${
            rows.map(r => `<tr>${r.map(c => `<td>${formatInlineMarkdown(c)}</td>`).join('')}</tr>`).join('')
          }</tbody></table></div>`
        );
        continue;
      }

      // Unordered List (- or *)
      if (/^[-*+]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ul class="md-list">${items.join('')}</ul>`);
        continue;
      }

      // Ordered List (1. 2. ...) — preserve explicit start number if split by sub-lists
      const olStartMatch = trimmed.match(/^(\d+)\.\s+/);
      if (olStartMatch) {
        const startNum = parseInt(olStartMatch[1], 10);
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
          i++;
        }
        const startAttr = startNum > 1 ? ` start="${startNum}"` : '';
        out.push(`<ol class="md-list"${startAttr}>${items.join('')}</ol>`);
        continue;
      }

      // Regular paragraph lines until blank line or block element
      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^\s*(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>\s+|([-*_]){3,}$|\u0001BLK\d+\u0001$)/.test(lines[i])
      ) {
        // Stop if next line starts a table
        if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) break;
        para.push(formatInlineMarkdown(lines[i]));
        i++;
      }
      if (para.length > 0) {
        out.push(`<p class="md-p">${para.join('<br>')}</p>`);
      }
    }

    return out.join('');
  }

  const cachedModelsByKey = new Map();

  function isTransientOverload(status, msg) {
    const m = String(msg || '').toLowerCase();
    return status === 503 || status === 429 || status === 500 || status === 502 || status === 504 ||
      m.includes('high demand') || m.includes('overloaded') ||
      m.includes('unavailable') || m.includes('temporarily') ||
      m.includes('resource_exhausted') || m.includes('quota') ||
      m.includes('rate limit') || m.includes('too many requests') ||
      m.includes('capacity') || m.includes('try again') || m.includes('busy');
  }

  function isModelUnavailableError(status, msg) {
    const m = String(msg || '').toLowerCase();
    return status === 404 ||
      m.includes('no longer available') || m.includes('not found') ||
      m.includes('is not supported') || m.includes('deprecated');
  }

  function summarizeSwitchReason(status, msg) {
    const m = String(msg || '').toLowerCase();
    if (isModelUnavailableError(status, msg)) return `không còn khả dụng (${status || '404'})`;
    if (status === 429 || m.includes('resource_exhausted') || m.includes('quota') || m.includes('rate limit') || m.includes('too many requests')) {
      return `chạm giới hạn tốc độ / quota (${status || '429'})`;
    }
    if (status === 503 || m.includes('high demand') || m.includes('overloaded') || m.includes('capacity') || m.includes('busy')) {
      return `quá tải / high demand (${status || '503'})`;
    }
    if (status === 500 || status === 502 || status === 504 || m.includes('unavailable') || m.includes('temporarily')) {
      return `gián đoạn tạm thời (${status || '5xx'})`;
    }
    return `lỗi HTTP ${status || 'API'}`;
  }

  function isChatCapableGeminiId(id) {
    const lower = String(id || '').toLowerCase();
    return lower.includes('gemini') && !EXCLUDED_MODEL_PARTS.some(part => lower.includes(part));
  }

  async function callSingleModel({ apiKey, model, body }) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      let errMsg = `HTTP ${resp.status}`;
      try {
        const errJson = await resp.json();
        errMsg = errJson.error?.message || errMsg;
      } catch {}
      return { ok: false, status: resp.status, errMsg };
    }
    const data = await resp.json();
    return { ok: true, status: resp.status, data };
  }

  async function getFallbackCandidates(apiKey, primaryModel) {
    let discovered = cachedModelsByKey.get(apiKey);
    if (!discovered) {
      try {
        discovered = await listAvailableModels(apiKey);
        cachedModelsByKey.set(apiKey, discovered);
      } catch {
        discovered = [];
      }
    }
    const discoveredIds = discovered
      .map(m => m.id)
      .filter(isChatCapableGeminiId);
    const savedIds = getModelList().filter(isChatCapableGeminiId);
    const allowedSet = discoveredIds.length > 0 ? new Set(discoveredIds) : null;

    const seen = new Set();
    const queue = [];
    const pushUnique = (id) => {
      if (!id || seen.has(id)) return;
      seen.add(id);
      queue.push(id);
    };

    // 1. Always try the user's selected model first
    pushUnique(primaryModel);

    // 2. Recommended fallback order (filtered by discovered live models when available)
    for (const id of RECOMMENDED_MODEL_ORDER) {
      if (!allowedSet || allowedSet.has(id)) pushUnique(id);
    }

    // 3. Remaining full discovered catalog (or saved/default catalog if live listing failed)
    const restPool = discoveredIds.length > 0 ? discoveredIds : savedIds;
    for (const id of restPool) {
      pushUnique(id);
    }

    return queue.slice(0, 16);
  }

  async function callGemini({ apiKey, model, history, userMessage, simContext, onStatus }) {
    const contents = [];
    (history || []).forEach(msg => {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.rawText || msg.text }]
      });
    });

    const contextBlock = simContext
      ? `\n\n[NGỮ CẢNH MÀN HÌNH HIỆN TẠI CỦA NGƯỜI DÙNG — Hãy trả lời bám sát đúng câu hỏi/bài tập/màn hình bên dưới]\n${simContext}`
      : '';

    contents.push({
      role: 'user',
      parts: [{ text: userMessage + contextBlock }]
    });

    const body = {
      system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents,
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 2048
      }
    };

    const candidates = await getFallbackCandidates(apiKey, model);
    const skippedModels = [];
    let lastError = 'Không thể kết nối Gemini API.';
    let lastModel = model;

    for (let i = 0; i < candidates.length; i++) {
      const m = candidates[i];
      lastModel = m;
      if (i > 0 && onStatus) {
        const prev = skippedModels[skippedModels.length - 1];
        const reasonText = prev ? ` (${prev.reason})` : '';
        onStatus(`⚡ Model \`${candidates[i - 1]}\` ${prev?.unavailable ? 'không khả dụng' : 'đang quá tải'}${reasonText}. Đang tự động chuyển sang \`${m}\`...`);
      }

      // Retry once on primary model ONLY for transient overload; switch immediately on 404/deprecated
      const maxAttempts = i === 0 ? 2 : 1;
      for (let a = 0; a < maxAttempts; a++) {
        if (a > 0) {
          if (onStatus) onStatus(`⏳ \`${m}\` đang đông lượt truy cập, thử lại nhanh sau 1 giây...`);
          await new Promise(r => setTimeout(r, 900));
        }
        const res = await callSingleModel({ apiKey, model: m, body });
        if (res.ok) {
          const rawText = res.data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'Không nhận được phản hồi từ Gemini.';
          const step1 = extractSimAction(rawText);
          const step2 = extractStudyLinks(step1.cleanText);
          const studyLinks = step2.studyLinks.length > 0
            ? step2.studyLinks
            : inferStudyLinks(userMessage, step2.cleanText, simContext);
          const switchedFrom = m !== model ? model : null;
          const switchReason = switchedFrom ? (skippedModels[0]?.reason || 'quá tải') : null;
          return {
            rawText,
            cleanText: step2.cleanText,
            action: step1.action,
            studyLinks,
            usedModel: m,
            switchedFrom,
            switchReason,
            skippedModels
          };
        }
        lastError = res.errMsg;
        const transient = isTransientOverload(res.status, res.errMsg);
        const unavailable = isModelUnavailableError(res.status, res.errMsg);

        if (!transient && !unavailable) {
          // Invalid API key / permission error / bad payload on primary -> fail fast
          if (i === 0 && (res.status === 400 || res.status === 401 || res.status === 403)) {
            throw new Error(res.errMsg);
          }
          skippedModels.push({ model: m, status: res.status, reason: summarizeSwitchReason(res.status, res.errMsg), unavailable: false });
          break;
        }
        if (unavailable) {
          skippedModels.push({ model: m, status: res.status, reason: summarizeSwitchReason(res.status, res.errMsg), unavailable: true });
          break;
        }
        if (a === maxAttempts - 1) {
          skippedModels.push({ model: m, status: res.status, reason: summarizeSwitchReason(res.status, res.errMsg), unavailable: false });
        }
      }
    }

    throw new Error(`Đã thử ${candidates.length} model nhưng đều quá tải hoặc không khả dụng. Lỗi cuối (${lastModel}): ${lastError}`);
  }

  /* Offline Demo Responder so user can try the Tutor + Live Visualizer even before pasting a key! */
  function getDemoResponse(userMessage, simContext = '') {
    const q = (userMessage || '').toLowerCase();
    let res;
    if (simContext && (q.includes('câu này') || q.includes('bài này') || q.includes('màn hình') || q.includes('bên phải') || q.includes('sổ tay') || q.includes('chưa rõ') || q.includes('công thức này') || q.includes('đáp án') || q.includes('testcase') || q.includes('lỗi code'))) {
      res = {
        cleanText: `**[Chế độ Demo — Đã đồng bộ trực tiếp màn hình hiện tại!]**\n\nNgữ cảnh mình đang đọc được từ màn hình của bạn:\n\`\`\`\n${simContext.slice(0, 950)}${simContext.length > 950 ? '\n...(rút gọn)' : ''}\n\`\`\`\nHãy dán **Gemini API Key** (miễn phí tại Google AI Studio) ở thanh trên để Gemini phân tích chi tiết đúng câu hỏi *"${userMessage}"* dựa trên ngữ cảnh này!`,
        action: null
      };
    } else if (q.includes('quiz') || q.includes('kiểm tra') || q.includes('câu hỏi') || q.includes('ra đề')) {
      res = {
        cleanText: `**[Chế độ Demo] Câu hỏi kiểm tra Pipeline & Forwarding (Chuẩn đề HCMUT):**\n\nCho đoạn mã MIPS chạy trên Pipeline 5 tầng **CÓ Forwarding**:\n\`\`\`mips\nlw $t0, 0($s0)\nadd $t1, $t0, $s1\nsub $t2, $t1, $s2\n\`\`\`\n**Câu hỏi:** Tại **chu kỳ 5 (CC5)**, giá trị tín hiệu \`ForwardA\` và \`ForwardB\` lần lượt là bao nhiêu, và tổng số chu kỳ thực thi là mấy?\n\n- **A.** ForwardA = 10, ForwardB = 00; Tổng = 7 chu kỳ\n- **B.** ForwardA = 01, ForwardB = 00; Tổng = 8 chu kỳ\n- **C.** ForwardA = 00, ForwardB = 01; Tổng = 9 chu kỳ\n- **D.** ForwardA = 01, ForwardB = 10; Tổng = 8 chu kỳ\n\n*(Hãy nhập đáp án của bạn, hoặc dán Gemini API Key ở trên để trò chuyện không giới hạn với Gemini!)*`,
        action: {
          mode: 'pipeline',
          title: 'Demo Quiz: Load-Use + Forwarding',
          code: 'lw $t0, 0($s0)\nadd $t1, $t0, $s1\nsub $t2, $t1, $s2',
          forwarding: true,
          targetCycle: 5
        }
      };
    } else if (q.trim() === 'b' || q.includes('đáp án b') || q.includes('chọn b')) {
      res = {
        cleanText: `**Chính xác! Đáp án là B!** 🎉\n\nGiải thích trực quan (xem cửa sổ mô phỏng bên phải ở **CC5**):\n1. Lệnh 1 (\`lw $t0\`) và Lệnh 2 (\`add $t1, $t0, $s1\`) tạo ra **Load-Use Hazard** vì dữ liệu từ Data Memory chỉ sẵn sàng cuối tầng MEM (CC4) ⇒ phải chèn **1 Stall** ở CC4.\n2. Tại **CC5**, Lệnh 1 đang ở WB (\`MEM/WB.rd = $t0\`), còn Lệnh 2 ở EX cần \`$t0\` cho toán hạng đầu (\`rs\`) ⇒ **ForwardA = 01**, **ForwardB = 00**.\n3. Lệnh 3 (\`sub $t2, $t1, $s2\`) nhận \`$t1\` từ tầng EX/MEM ở CC6 (ForwardA = 10) nên không tốn thêm stall.\n4. Tổng chu kỳ = \`5 + (3 - 1) + 1 = 8 chu kỳ\`!`,
        action: {
          mode: 'pipeline',
          title: 'Chứng minh đáp án B tại CC5',
          code: 'lw $t0, 0($s0)\nadd $t1, $t0, $s1\nsub $t2, $t1, $s2',
          forwarding: true,
          targetCycle: 5
        }
      };
    } else if (q.includes('lw') || q.includes('single') || q.includes('datapath') || q.includes('đơn chu kỳ')) {
      res = {
        cleanText: `**[Chế độ Demo] Giải thích lệnh \`lw $s0, 100($s2)\` trên Single-Cycle Datapath:**\n\nLệnh \`lw\` đi qua **tất cả 5 công đoạn** (là lệnh có đường găng dài nhất quyết định chu kỳ xung nhịp):\n1. **IF**: Đọc lệnh từ Instruction Memory theo \`PC\`.\n2. **ID**: Đọc thanh ghi nền \`$s2\` (Read data 1) và mở rộng dấu hằng số \`100\` qua Sign-Extend.\n3. **EX**: \`ALUSrc = 1\`, \`ALUOp = 00\` ⇒ ALU cộng \`$s2 + 100\` tạo địa chỉ RAM.\n4. **MEM**: \`MemRead = 1\`, \`MemWrite = 0\` ⇒ Đọc từ 32-bit tại địa chỉ đó từ Data Memory.\n5. **WB**: \`MemtoReg = 1\`, \`RegDst = 0\`, \`RegWrite = 1\` ⇒ Ghi dữ liệu đọc được vào thanh ghi \`rt = $s0\`.\n\n*(Mình đã tự động nạp lệnh \`lw $s0, 100($s2)\` sang cửa sổ mô phỏng bên phải!)*`,
        action: {
          mode: 'single-cycle',
          title: 'Mô phỏng lệnh lw $s0, 100($s2)',
          code: 'lw $s0, 100($s2)',
          regPreset: '2x',
          stage: 'ALL'
        }
      };
    } else {
      res = {
        cleanText: `**[Chế độ Demo]** Bạn đang ở chế độ trải nghiệm nhanh chưa cần API Key! Bạn có thể:\n- Dán **Gemini API Key** (miễn phí tại Google AI Studio) vào ô cấu hình phía trên để đặt mọi câu hỏi tự do và nhận đề kiểm tra động.\n- Hoặc thử bấm nút **"Ra câu hỏi kiểm tra Pipeline"** / hỏi về **"lệnh lw trên Single-Cycle"** ngay bây giờ để xem cách Gia sư AI tự động điều khiển cửa sổ mô phỏng bên phải!`,
        action: {
          mode: 'pipeline',
          title: 'Ví dụ Forwarding (Chapter 4 Slide 60)',
          code: 'sub $s2, $s1, $s3\nand $s7, $s2, $s5\nor $s8, $s6, $s2\nadd $s0, $s2, $s2',
          forwarding: true,
          targetCycle: 4
        }
      };
    }
    res.studyLinks = inferStudyLinks(userMessage, res.cleanText, simContext);
    return res;
  }

  async function listAvailableModels(apiKey) {
    const collected = [];
    let pageToken = '';
    for (let page = 0; page < 5; page++) {
      const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100${tokenParam}`;
      const resp = await fetch(endpoint);
      if (!resp.ok) {
        let errMsg = `HTTP ${resp.status}`;
        try { const j = await resp.json(); errMsg = j.error?.message || errMsg; } catch {}
        throw new Error(errMsg);
      }
      const data = await resp.json();
      if (Array.isArray(data.models)) collected.push(...data.models);
      pageToken = data.nextPageToken || '';
      if (!pageToken) break;
    }

    const filtered = collected
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => ({
        id: (m.name || '').replace(/^models\//, '').trim(),
        displayName: (m.displayName || m.name || '').trim()
      }))
      .filter(m => isChatCapableGeminiId(m.id));

    const sorted = normalizeModelCatalog(filtered);
    if (sorted.length) {
      cachedModelsByKey.set(apiKey, sorted);
    }
    return sorted;
  }

  function loadChatHistory(channel) {
    try {
      const raw = localStorage.getItem(STORAGE_CHAT_PREFIX + channel);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  function saveChatHistory(channel, messages) {
    try {
      const trimmed = Array.isArray(messages) ? messages.slice(-MAX_SAVED_MSGS) : [];
      localStorage.setItem(STORAGE_CHAT_PREFIX + channel, JSON.stringify(trimmed));
    } catch {}
  }
  function clearChatHistory(channel) {
    try { localStorage.removeItem(STORAGE_CHAT_PREFIX + channel); } catch {}
  }

  global.GeminiTutor = {
    DEFAULT_MODEL,
    DEFAULT_MODELS,
    getSavedKey,
    saveKey,
    getSavedModel,
    saveModel,
    getModelCatalog,
    getModelList,
    saveModelList,
    loadChatHistory,
    saveChatHistory,
    clearChatHistory,
    listAvailableModels,
    getFallbackCandidates,
    isTransientOverload,
    isModelUnavailableError,
    formatMarkdown,
    inferStudyLinks,
    callGemini,
    getDemoResponse
  };
})(window);
