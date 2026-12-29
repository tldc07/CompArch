/* ==========================================================================
   Computer Architecture Visual Studio — 18 Interactive SVG Visual Cheat Tips
   (2 Quick-Read Diagrams × 9 Modules, Ch1 → Ch6, HCMUT CO2007/CO2008)
   Theme-aware high-contrast SVGs adapting across all 8 Theme Studio palettes.
   Persists viewed tips in localStorage (hcmut_cpu_sim_tips_done_v1).
   Zero-build, 100% file:// safe IIFE exposing window.CAVisualTips.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_cpu_sim_tips_done_v1';

  function box(x, y, w, h, fill, stroke, rx = 8) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  }
  function txt(x, y, str, opts = {}) {
    const anchor = opts.anchor || 'middle';
    const fill = opts.fill || 'var(--text-primary)';
    const size = opts.size || 11;
    const weight = opts.weight || 700;
    const fam = opts.mono ? 'var(--font-mono)' : 'var(--font-sans)';
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="${fam}">${str}</text>`;
  }
  function arrowDef(id, color) {
    return `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L10 5 L0 9z" fill="${color}"/></marker>`;
  }

  const TIPS = [
    /* ======================== BÀI 1: PERF & AMDAHL ======================== */
    {
      id: 'tip-perf-1', moduleId: 'perf', badge: 'Ch1 · Công thức 3 giây',
      title: 'Tam giác CPU Time & Bảng Đổi nhanh GHz ↔ ps',
      tagline: 'Nhìn 1 lần thuộc trọn mối liên hệ IC · CPI · T_clk và tránh sai lệch 10³ khi đổi đơn vị.',
      renderSvg() {
        return `<svg viewBox="0 0 640 236" width="640" height="236" role="img" aria-label="Tam giác CPU Time và bảng đổi đơn vị GHz sang ps">
          ${box(12, 14, 314, 208, 'var(--bg-elevated)', 'var(--cyan)', 10)}
          ${txt(169, 36, 'PHƯƠNG TRÌNH VÀNG HIỆU SUẤT', { fill: 'var(--cyan)', size: 11.2, weight: 800 })}
          ${box(24, 48, 290, 48, 'var(--bg-card)', 'var(--emerald)', 8)}
          ${txt(169, 68, 'CPU Time = IC × CPI × T_clk', { fill: 'var(--emerald)', size: 11, mono: true, weight: 800 })}
          ${txt(169, 86, '= (IC × CPI) / f', { fill: 'var(--emerald)', size: 10.2, mono: true, weight: 700 })}
          ${box(24, 110, 92, 50, 'var(--bg-card)', 'var(--amber)', 7)}
          ${txt(70, 130, 'IC', { fill: 'var(--amber)', size: 13, mono: true, weight: 800 })}
          ${txt(70, 148, 'ISA + Compiler', { fill: 'var(--text-muted)', size: 8.6 })}
          ${box(123, 110, 92, 50, 'var(--bg-card)', 'var(--violet)', 7)}
          ${txt(169, 130, 'CPI', { fill: 'var(--violet)', size: 13, mono: true, weight: 800 })}
          ${txt(169, 148, 'Vi kiến trúc', { fill: 'var(--text-muted)', size: 8.8 })}
          ${box(222, 110, 92, 50, 'var(--bg-card)', 'var(--rose)', 7)}
          ${txt(268, 130, 'T_clk (1/f)', { fill: 'var(--rose)', size: 10.5, mono: true, weight: 800 })}
          ${txt(268, 148, 'Critical Path', { fill: 'var(--text-muted)', size: 8.6 })}
          ${txt(169, 184, 'Speedup(A / B) = Time_B / Time_A', { fill: 'var(--text-primary)', size: 9.8, mono: true })}
          ${txt(169, 202, '= Perf_A / Perf_B  (nhanh hơn ⇒ > 1)', { fill: 'var(--text-muted)', size: 9.2, mono: true })}

          ${box(338, 14, 290, 208, 'var(--bg-elevated)', 'var(--amber)', 10)}
          ${txt(483, 36, 'ĐỔI NHANH f (GHz) ↔ T_clk (ps)', { fill: 'var(--amber)', size: 11.2, weight: 800 })}
          ${txt(483, 58, 'T_clk (ps) = 1000 / f (GHz)', { fill: 'var(--emerald)', size: 11.5, mono: true, weight: 800 })}
          ${box(354, 74, 258, 28, 'var(--bg-card)', 'var(--border)', 6)}
          ${txt(483, 92, '1 GHz = 1000 ps = 1 ns', { size: 10.2, mono: true })}
          ${box(354, 108, 258, 28, 'var(--bg-card)', 'var(--border)', 6)}
          ${txt(483, 126, '2 GHz = 500 ps  ·  2.5 GHz = 400 ps', { size: 10.2, mono: true })}
          ${box(354, 142, 258, 28, 'var(--bg-card)', 'var(--border)', 6)}
          ${txt(483, 160, '4 GHz = 250 ps  ·  5 GHz = 200 ps', { size: 10.2, mono: true })}
          ${txt(483, 190, '1 s = 10³ ms = 10⁶ µs = 10⁹ ns = 10¹² ps', { fill: 'var(--cyan)', size: 9.4, mono: true })}
          ${txt(483, 207, '(Mỗi bậc cách nhau đúng 10³ lần)', { fill: 'var(--text-muted)', size: 8.8 })}
        </svg>`;
      },
      rules: [
        'Luôn nhân cả 3 yếu tố $IC \\times CPI \\times T_{\\text{clk}}$ — không bao giờ kết luận máy nhanh hơn chỉ vì tần số GHz cao hơn hoặc ít lệnh hơn.',
        'Đổi siêu nhanh: $f(\\text{GHz}) \\times T_{\\text{clk}}(\\text{ps}) = 1000$ (VD: $800\\text{ ps} \\Rightarrow 1000/800 = 1.25\\text{ GHz}$).',
        'Khi tính $CPI$ trung bình từ bảng lệnh: $CPI = \\sum (\\text{tỉ lệ}_i \\times CPI_i) = \\frac{\\text{Tổng chu kỳ}}{\\text{Tổng lệnh}}$.'
      ],
      trap: 'Bẫy đề thi hay gặp: Đề hỏi "A nhanh hơn B bao nhiêu lần" nhưng lại bấm ngược $\\text{Time}_A / \\text{Time}_B$! Hãy luôn kiểm tra: máy nhanh hơn phải có Speedup $> 1$.'
    },
    {
      id: 'tip-perf-2', moduleId: 'perf', badge: 'Ch1 · Định luật Amdahl',
      title: 'Thanh Chia Thời gian Amdahl & Cận trần Speedup 1/(1-f)',
      tagline: 'Nhìn phần "cố định không rút ngắn được" là biết ngay giới hạn tối đa của mọi cải tiến.',
      modes: [
        { id: 'f60', label: 'f = 60% (cải tiến 4×)' },
        { id: 'f80', label: 'f = 80% (cải tiến ∞×)' }
      ],
      renderSvg(mode) {
        const is80 = mode === 'f80';
        const fixedW = is80 ? 104 : 208;
        const impOrigW = is80 ? 416 : 312;
        const impNewW = is80 ? 6 : 78;
        const titleTxt = is80 ? 'Phần cải tiến f = 80% tăng tốc ∞× → Tối đa chỉ nhanh 5.0×!' : 'Phần cải tiến f = 60% tăng tốc 4× → Tổng chỉ nhanh 1.82×!';
        const formulaTxt = is80 ? 'S_max = 1 / (1 - 0.80) = 1 / 0.20 = 5.00× (20% phần cố định chặn trần!)' : 'T_new = 40% + (60% / 4) = 55%  ⇒  Speedup = 100 / 55 = 1.82×';
        return `<svg viewBox="0 0 600 205" width="600" height="205" role="img" aria-label="Biểu đồ thanh Định luật Amdahl">
          ${txt(300, 24, titleTxt, { fill: 'var(--cyan)', size: 12, weight: 800 })}
          ${txt(40, 50, 'TRƯỚC CẢI TIẾN (100% thời gian):', { anchor: 'start', fill: 'var(--text-muted)', size: 10 })}
          ${box(40, 58, fixedW, 38, 'var(--bg-elevated)', 'var(--rose)', 6)}
          ${txt(40 + fixedW / 2, 81, is80 ? 'Cố định 20%' : 'Cố định 40%', { fill: 'var(--rose)', size: 10.5 })}
          ${box(40 + fixedW, 58, impOrigW, 38, 'var(--bg-card)', 'var(--emerald)', 6)}
          ${txt(40 + fixedW + impOrigW / 2, 81, is80 ? 'Phần cải tiến f = 80%' : 'Phần cải tiến f = 60%', { fill: 'var(--emerald)', size: 11 })}

          ${txt(40, 122, 'SAU CẢI TIẾN:', { anchor: 'start', fill: 'var(--text-muted)', size: 10 })}
          ${box(40, 130, fixedW, 38, 'var(--bg-elevated)', 'var(--rose)', 6)}
          ${txt(40 + fixedW / 2, 153, is80 ? 'Vẫn 20%!' : 'Vẫn 40%!', { fill: 'var(--rose)', size: 10.5 })}
          ${box(40 + fixedW, 130, impNewW, 38, 'var(--bg-card)', 'var(--cyan)', 6)}
          ${is80 ? '' : txt(40 + fixedW + impNewW / 2, 153, '15%', { fill: 'var(--cyan)', size: 10.5 })}
          ${txt(40 + fixedW + impNewW + 12, 153, is80 ? '→ 0% (tiết kiệm 80%)' : '← Tiết kiệm được 45% thời gian', { anchor: 'start', fill: 'var(--amber)', size: 10.2 })}

          ${txt(300, 192, formulaTxt, { fill: 'var(--emerald)', size: 10.8, mono: true, weight: 800 })}
        </svg>`;
      },
      rules: [
        'Viết luôn dưới dạng thời gian: $T_{\\text{mới}} = T_{\\text{không đổi}} + \\frac{T_{\\text{cải tiến}}}{s}$.',
        'Cận trần tuyệt đối khi $s \\to \\infty$: $S_{\\max} = \\frac{1}{1 - f}$. Nếu đề đòi tăng tốc $S > S_{\\max}$ → kết luận ngay **"Không thể đạt được"**!',
        'Khi tìm $s$ để đạt tăng tốc $S$: giải $T_{\\text{không đổi}} + \\frac{T_{\\text{cải tiến}}}{s} = \\frac{T_{\\text{cũ}}}{S}$.'
      ],
      trap: 'Bẫy phổ biến: Lấy thẳng tỉ lệ **số lượng lệnh** làm $f$ thay vì tỉ lệ **thời gian thực thi** (nhớ nhân số lệnh với $CPI$ từng loại trước khi tính $f$!).'
    },

    /* ======================== BÀI 2: MIPS ISA & MEMORY ======================== */
    {
      id: 'tip-isa-1', moduleId: 'isa', badge: 'Ch2 · Byte Order & Alignment',
      title: 'Chiêu Nhớ không bao giờ Nhầm: Little-Endian vs Big-Endian',
      tagline: 'Lưu Word 0x12345678 vào địa chỉ 0x1000..0x1003 — Bấm nút để lật qua lại ngay!',
      modes: [
        { id: 'little', label: 'Little-Endian (MIPS/x86)' },
        { id: 'big', label: 'Big-Endian (Mạng)' }
      ],
      renderSvg(mode) {
        const isBig = mode === 'big';
        const bytes = isBig ? ['0x12', '0x34', '0x56', '0x78'] : ['0x78', '0x56', '0x34', '0x12'];
        const roles = isBig ? ['MSB (cao nhất)', 'Byte 2', 'Byte 1', 'LSB (thấp nhất)'] : ['LSB (thấp nhất)', 'Byte 1', 'Byte 2', 'MSB (cao nhất)'];
        const cols = isBig ? ['var(--rose)', 'var(--border)', 'var(--border)', 'var(--emerald)'] : ['var(--emerald)', 'var(--border)', 'var(--border)', 'var(--rose)'];
        return `<svg viewBox="0 0 600 214" width="600" height="214" role="img" aria-label="Minh họa Little-Endian và Big-Endian">
          ${txt(300, 22, `Thanh ghi 32-bit: 0x12345678  →  ${isBig ? 'BIG-ENDIAN (Đầu Lớn trước)' : 'LITTLE-ENDIAN (Đầu Nhỏ trước)'}`, { fill: 'var(--cyan)', size: 11, mono: true, weight: 800 })}
          ${bytes.map((b, i) => {
            const x = 36 + i * 136;
            return `
              ${box(x, 40, 120, 88, 'var(--bg-elevated)', cols[i], 9)}
              ${txt(x + 60, 60, `Addr 0x100${i}`, { fill: 'var(--text-muted)', size: 10, mono: true })}
              ${txt(x + 60, 90, b, { fill: 'var(--text-primary)', size: 18, mono: true, weight: 800 })}
              ${txt(x + 60, 116, roles[i], { fill: cols[i] === 'var(--border)' ? 'var(--text-muted)' : cols[i], size: 9.2 })}
            `;
          }).join('')}
          ${box(24, 144, 552, 54, 'var(--bg-card)', 'var(--amber)', 8)}
          ${txt(300, 165, 'Alignment MIPS:  lw/sw → Addr ⋮ 4 (cuối 0, 4, 8, C)', { fill: 'var(--amber)', size: 9.8, mono: true, weight: 800 })}
          ${txt(300, 185, 'lh/sh → Addr ⋮ 2 (chẵn)   ·   lb/sb → mọi địa chỉ byte', { fill: 'var(--amber)', size: 9.6, mono: true })}
        </svg>`;
      },
      rules: [
        '**Little-Endian:** **Little (nhỏ)** đi vào địa chỉ nhỏ nhất (`0x78` ở `0x1000`). **Big-Endian:** **Big (lớn)** đi vào địa chỉ nhỏ nhất (`0x12` ở `0x1000`).',
        'Khi đọc lại `lb` (có dấu): nhìn chữ số Hex đầu tiên — nếu từ `8..F` (bit cao nhất = 1) thì kéo `FFFFFF` vào 24 bit cao; nếu `0..7` thì kéo `000000`.',
        'Mảng `int A[i]`: luôn dịch trái 2 bit (`sll $t0, $i, 2`) để nhân `4` trước khi cộng địa chỉ gốc!'
      ],
      trap: 'Bẫy cực phổ biến: Đảo ngược luôn cả thứ tự 2 chữ số bên trong 1 byte (nhầm `0x78` thành `0x87`)! Endianness **chỉ đổi thứ tự giữa các BYTE**, không bao giờ đảo bit trong 1 byte!'
    },
    {
      id: 'tip-isa-2', moduleId: 'isa', badge: 'Ch2 · Stack & Registers',
      title: 'Bản đồ Khung Stack ($sp mọc xuống) & Quy ước 32 Thanh ghi',
      tagline: 'Ghi nhớ chiều Push/Pop của Stack và phân biệt ngay Caller-Saved ($t) vs Callee-Saved ($s).',
      renderSvg() {
        return `<svg viewBox="0 0 660 222" width="660" height="222" role="img" aria-label="Sơ đồ Stack MIPS và quy ước thanh ghi">
          <defs>${arrowDef('stk-dn', 'var(--rose)')}${arrowDef('stk-up', 'var(--emerald)')}</defs>
          ${box(14, 14, 274, 194, 'var(--bg-elevated)', 'var(--violet)', 10)}
          ${txt(151, 34, 'STACK MIPS (MỌC XUỐNG THẤP)', { fill: 'var(--violet)', size: 10.2, weight: 800 })}
          ${box(30, 46, 162, 32, 'var(--bg-card)', 'var(--border)', 6)}
          ${txt(111, 66, '0x7FFFF000 (Cũ)', { size: 10, mono: true })}
          ${box(30, 84, 162, 32, 'var(--bg-card)', 'var(--amber)', 6)}
          ${txt(111, 104, '4($sp) ← Lưu $ra', { fill: 'var(--amber)', size: 10, mono: true })}
          ${box(30, 122, 162, 32, 'var(--bg-card)', 'var(--cyan)', 6)}
          ${txt(111, 142, '0($sp) ← Lưu $s0', { fill: 'var(--cyan)', size: 10, mono: true })}
          <line x1="216" y1="54" x2="216" y2="148" stroke="var(--rose)" stroke-width="2.2" marker-end="url(#stk-dn)"/>
          ${txt(250, 86, 'PUSH', { fill: 'var(--rose)', size: 9.5, weight: 800 })}
          ${txt(250, 102, '-8', { fill: 'var(--rose)', size: 10, mono: true })}
          ${txt(151, 178, 'Push: addi $sp,$sp,-8', { fill: 'var(--emerald)', size: 9.4, mono: true })}
          ${txt(151, 195, 'Pop : addi $sp,$sp,+8', { fill: 'var(--emerald)', size: 9.4, mono: true })}

          ${box(302, 14, 344, 194, 'var(--bg-elevated)', 'var(--cyan)', 10)}
          ${txt(474, 34, 'QUY ƯỚC THANH GHI KHI GỌI HÀM (jal)', { fill: 'var(--cyan)', size: 10.5, weight: 800 })}
          ${box(314, 48, 320, 32, 'var(--bg-card)', 'var(--emerald)', 6)}
          ${txt(474, 68, '$s0–$s7 (16..23): Callee-Saved (Hàm con PHẢI lưu)', { fill: 'var(--emerald)', size: 9.2 })}
          ${box(314, 86, 320, 32, 'var(--bg-card)', 'var(--amber)', 6)}
          ${txt(474, 106, '$t0–$t9 (8..15,24..25): Caller-Saved (Tạm thời)', { fill: 'var(--amber)', size: 9.2 })}
          ${box(314, 124, 320, 32, 'var(--bg-card)', 'var(--violet)', 6)}
          ${txt(474, 144, '$a0–$a3 (4..7): Tham số · $v0–$v1 (2..3): Kết quả', { fill: 'var(--violet)', size: 9.2 })}
          ${box(314, 162, 320, 32, 'var(--bg-card)', 'var(--rose)', 6)}
          ${txt(474, 182, '$ra ($31): Địa chỉ về · Non-leaf PHẢI lưu $ra!', { fill: 'var(--rose)', size: 9.2 })}
        </svg>`;
      },
      rules: [
        '**Push** = giảm `$sp` (`addi $sp, $sp, -4*k`) rồi `sw`; **Pop** = `lw` trước rồi mới tăng `$sp` (`addi $sp, $sp, +4*k`).',
        'Hàm đệ quy hay gọi `jal` con (non-leaf) mà quên lưu `$ra` lên Stack sẽ tạo vòng lặp vô tận ngay khi gặp `jr $ra`!',
        'Nhớ số hiệu thanh ghi nhanh: `$v0=2`, `$a0=4`, `$t0=8`, `$s0=16`, `$sp=29`, `$ra=31`.'
      ],
      trap: 'Bẫy đề thi: Cộng `$sp` khi cấp phát Stack (`addi $sp, $sp, +8`) thay vì trừ! Stack luôn mọc từ địa chỉ CAO xuống địa chỉ THẤP.'
    },

    /* ======================== BÀI 3: MACHINE CODE & DECODER ======================== */
    {
      id: 'tip-dec-1', moduleId: 'decoder', badge: 'Ch2/4 · Thước cắt 32-bit',
      title: 'Thước cắt 32-bit Định dạng R / I / J & Bẫy trường rs của sll',
      tagline: 'Chọn định dạng để xem ngay số bit từng trường và cách nhóm 4 bit ra Hex.',
      modes: [
        { id: 'R', label: 'R-Type (6|5|5|5|5|6)' },
        { id: 'I', label: 'I-Type (6|5|5|16)' },
        { id: 'J', label: 'J-Type (6|26)' }
      ],
      renderSvg(mode) {
        const m = mode || 'R';
        let fields = [];
        let note1 = '', note2 = '';
        if (m === 'R') {
          fields = [
            { name: 'opcode', bits: '6b (31:26)', sub: '= 000000', w: 104, c: 'var(--rose)' },
            { name: 'rs', bits: '5b (25:21)', sub: 'Nguồn 1', w: 96, c: 'var(--cyan)' },
            { name: 'rt', bits: '5b (20:16)', sub: 'Nguồn 2', w: 96, c: 'var(--emerald)' },
            { name: 'rd', bits: '5b (15:11)', sub: 'Đích ghi', w: 96, c: 'var(--amber)' },
            { name: 'shamt', bits: '5b (10:6)', sub: 'Dịch bit', w: 96, c: 'var(--violet)' },
            { name: 'funct', bits: '6b (5:0)', sub: 'add=0x20', w: 112, c: 'var(--rose)' }
          ];
          note1 = 'CẢNH BÁO LỆNH sll / srl:  rs = 00000, nguồn đặt ở trường rt,';
          note2 = 'đích đặt ở trường rd và số bit dịch đặt ở trường shamt!';
        } else if (m === 'I') {
          fields = [
            { name: 'opcode', bits: '6b (31:26)', sub: 'lw=0x23, sw=0x2B', w: 132, c: 'var(--rose)' },
            { name: 'rs', bits: '5b (25:21)', sub: 'Base / Nguồn', w: 112, c: 'var(--cyan)' },
            { name: 'rt', bits: '5b (20:16)', sub: 'Đích lw / Nguồn sw', w: 128, c: 'var(--emerald)' },
            { name: 'immediate', bits: '16b (15:0)', sub: 'Bù 2 (addi/lw/beq) · 0-ext (ori/andi)', w: 228, c: 'var(--amber)' }
          ];
          note1 = 'Thứ tự hợp ngữ "lw $rt, imm($rs)" bị ĐẢO so với thứ tự bit:';
          note2 = 'trong mã máy 32-bit luôn xếp [ opcode | rs | rt | immediate ]!';
        } else {
          fields = [
            { name: 'opcode', bits: '6b (31:26)', sub: 'j=0x02, jal=0x03', w: 148, c: 'var(--rose)' },
            { name: 'target address', bits: '26b (25:0)', sub: 'Địa chỉ Word (bỏ 4 bit cao PC+4 & 2 bit cuối 00)', w: 452, c: 'var(--violet)' }
          ];
          note1 = 'Đích nhảy thật 32-bit = (PC + 4)[31:28]  ||  (target26 << 2)';
          note2 = '(luôn ghép 4 bit cao của PC + 4 ở đầu và gắn 00 ở cuối!)';
        }
        let cx = 22;
        const rects = fields.map(f => {
          const out = `${box(cx, 48, f.w - 4, 84, 'var(--bg-elevated)', f.c, 8)}
            ${txt(cx + (f.w - 4) / 2, 70, f.name, { fill: f.c, size: 12.2, mono: true, weight: 800 })}
            ${txt(cx + (f.w - 4) / 2, 91, f.bits, { size: 9.6, mono: true })}
            ${txt(cx + (f.w - 4) / 2, 113, f.sub, { fill: 'var(--text-muted)', size: 8.3 })}`;
          cx += f.w;
          return out;
        }).join('');
        return `<svg viewBox="0 0 640 206" width="640" height="206" role="img" aria-label="Thước cắt định dạng 32-bit MIPS">
          ${txt(320, 26, `ĐỊNH DẠNG LỆNH MIPS 32-BIT: ${m}-TYPE (TỔNG ĐÚNG 32 BIT = 8 KÝ TỰ HEX)`, { fill: 'var(--cyan)', size: 11.2, weight: 800 })}
          ${rects}
          ${box(22, 144, 596, 48, 'var(--bg-card)', 'var(--amber)', 7)}
          ${txt(320, 163, note1, { fill: 'var(--amber)', size: 9.6, weight: 800 })}
          ${txt(320, 181, note2, { fill: 'var(--amber)', size: 9.3 })}
        </svg>`;
      },
      rules: [
        'Mẹo giải mã Hex siêu tốc: Đổi **2 ký tự Hex đầu** sang 8 bit → lấy **6 bit đầu** là `opcode` ngay! (`000000` → R-type, nhìn 6 bit cuối ra `funct`).',
        'Trong hợp ngữ: `add $rd, $rs, $rt` (đích đứng đầu), nhưng trong mã máy bit: `op | rs | rt | rd | shamt | funct` (`rd` đứng thứ 3!).',
        'Trong `lw $rt, imm($rs)` và `addi $rt, $rs, imm`: thanh ghi trong ngoặc (`$rs`) luôn đứng **TRƯỚC** `$rt` trong mã máy!'
      ],
      trap: 'Bẫy đề thi kinh điển: Đặt thanh ghi nguồn của `sll $t3, $s1, 4` vào trường `rs`! Với `sll`/`srl`, `rs` luôn bằng `0` còn nguồn đặt ở **`rt`**.'
    },
    {
      id: 'tip-dec-2', moduleId: 'decoder', badge: 'Ch2 · Địa chỉ Nhảy',
      title: 'Phân biệt Nhanh Branch (PC-Relative) vs Jump (Pseudo-Direct)',
      tagline: 'Hai công thức địa chỉ đích dễ mất điểm nhất — nhớ chữ "PC + 4" ở cả hai!',
      renderSvg() {
        return `<svg viewBox="0 0 640 202" width="640" height="202" role="img" aria-label="So sánh địa chỉ đích Branch và Jump">
          ${box(14, 14, 300, 174, 'var(--bg-elevated)', 'var(--emerald)', 10)}
          ${txt(164, 36, '1. BRANCH (beq / bne) — PC-RELATIVE', { fill: 'var(--emerald)', size: 10.5, weight: 800 })}
          ${box(28, 50, 272, 36, 'var(--bg-card)', 'var(--emerald)', 7)}
          ${txt(164, 72, 'Target = (PC + 4) + SignExt(imm16) × 4', { fill: 'var(--emerald)', size: 10, mono: true, weight: 800 })}
          ${txt(164, 110, '• Mốc tính luôn là PC + 4 (KHÔNG phải PC!)', { size: 9.6 })}
          ${txt(164, 130, '• imm16 là số LỆNH (có dấu) cách PC + 4', { size: 9.6 })}
          ${txt(164, 150, '• Tầm nhảy: ±2¹⁵ lệnh (±128 KB)', { fill: 'var(--text-muted)', size: 9.4 })}
          ${txt(164, 172, 'VD: PC=0x400020, imm=6 → 0x400024+24 = 0x40003C', { fill: 'var(--cyan)', size: 8.8, mono: true })}

          ${box(326, 14, 300, 174, 'var(--bg-elevated)', 'var(--violet)', 10)}
          ${txt(476, 36, '2. JUMP (j / jal) — PSEUDO-DIRECT', { fill: 'var(--violet)', size: 10.5, weight: 800 })}
          ${box(340, 50, 272, 36, 'var(--bg-card)', 'var(--violet)', 7)}
          ${txt(476, 72, '(PC+4)[31:28]  ||  addr26  ||  00', { fill: 'var(--violet)', size: 10.2, mono: true, weight: 800 })}
          ${txt(476, 110, '• 4 bit cao lấy từ PC + 4 (không cộng!)', { size: 9.6 })}
          ${txt(476, 130, '• 26 bit giữa giữ nguyên, gắn 00 ở cuối (×4)', { size: 9.6 })}
          ${txt(476, 150, '• Tầm nhảy: trong vùng 256 MB (2²⁸ B)', { fill: 'var(--text-muted)', size: 9.4 })}
          ${txt(476, 172, '• Nhảy xa hơn 256 MB → dùng jr $reg!', { fill: 'var(--amber)', size: 9.4 })}
        </svg>`;
      },
      rules: [
        'Cả `beq` lẫn `j` đều lấy mốc là **`PC + 4`** (lệnh ngay sau lệnh nhảy), không bao giờ lấy `PC` hiện tại.',
        'Muốn tìm trường `imm` khi nhảy ngược về nhãn trước đó: đếm số bước từ `PC + 4` lùi về nhãn → mang **dấu âm** (biểu diễn bù 2 16-bit!).',
        'Khi đề cho `PC = 0x10000000` và lệnh `j 0x00100020`: đừng quên gắn tiền tố `0x1` từ `(PC+4)[31:28]`!'
      ],
      trap: 'Quên nhân 4 (dịch trái 2 bit) vào trường `imm` của `beq`, hoặc cộng thẳng `imm` vào `PC` thay vì `PC + 4` — sai lệch đúng 4 byte!'
    },

    /* ======================== BÀI 4: ARITHMETIC & IEEE 754 ======================== */
    {
      id: 'tip-arith-1', moduleId: 'ieee754', badge: 'Ch3 · Bù 2 & Tràn số',
      title: 'Chiêu Đổi dấu Bù 2 trong 2 giây & Bảng Ma trận Tràn số (Overflow)',
      tagline: 'Không cần đảo bit rồi cộng 1 dễ nhầm nhớ — dùng quy tắc "giữ từ bit 1 đầu tiên bên phải"!',
      renderSvg() {
        return `<svg viewBox="0 0 650 208" width="650" height="208" role="img" aria-label="Mẹo đổi dấu Bù 2 và quy tắc tràn số">
          ${box(14, 14, 282, 180, 'var(--bg-elevated)', 'var(--cyan)', 10)}
          ${txt(155, 35, 'MẸO ĐỔI DẤU BÙ 2 SIÊU TỐC (-X)', { fill: 'var(--cyan)', size: 10.8, weight: 800 })}
          ${txt(155, 58, 'Ví dụ: +20 = 0001 0100₂', { size: 11, mono: true })}
          ${box(36, 70, 152, 30, 'var(--bg-card)', 'var(--rose)', 6)}
          ${txt(112, 89, '0 0 0 1 0', { fill: 'var(--rose)', size: 12, mono: true, weight: 800 })}
          ${box(192, 70, 82, 30, 'var(--bg-card)', 'var(--emerald)', 6)}
          ${txt(233, 89, '1 0 0', { fill: 'var(--emerald)', size: 12, mono: true, weight: 800 })}
          ${txt(112, 114, '↑ ĐẢO HẾT', { fill: 'var(--rose)', size: 9.5, weight: 800 })}
          ${txt(233, 114, '↑ GIỮ NGUYÊN', { fill: 'var(--emerald)', size: 9.5, weight: 800 })}
          ${box(36, 126, 238, 30, 'var(--bg-card)', 'var(--amber)', 6)}
          ${txt(155, 145, '-20 = 1110 1100₂ (0xEC)', { fill: 'var(--amber)', size: 11.5, mono: true, weight: 800 })}
          ${txt(155, 176, 'Miền n-bit: [ -2ⁿ⁻¹ ,  +2ⁿ⁻¹ - 1 ]', { fill: 'var(--text-muted)', size: 9.8, mono: true })}

          ${box(310, 14, 326, 180, 'var(--bg-elevated)', 'var(--rose)', 10)}
          ${txt(473, 35, 'MA TRẬN PHÁT HIỆN TRÀN SỐ (OVERFLOW)', { fill: 'var(--rose)', size: 10.4, weight: 800 })}
          ${box(322, 48, 302, 30, 'var(--bg-card)', 'var(--rose)', 6)}
          ${txt(473, 67, '(+) + (+) = (-)  hoặc  (-) + (-) = (+) → TRÀN!', { fill: 'var(--rose)', size: 9.3, mono: true })}
          ${box(322, 84, 302, 28, 'var(--bg-card)', 'var(--emerald)', 6)}
          ${txt(473, 102, 'Cộng 2 số KHÁC DẤU → KHÔNG BAO GIỜ TRÀN', { fill: 'var(--emerald)', size: 9.3 })}
          ${box(322, 118, 302, 30, 'var(--bg-card)', 'var(--rose)', 6)}
          ${txt(473, 137, '(+) - (-) = (-)  hoặc  (-) - (+) = (+) → TRÀN!', { fill: 'var(--rose)', size: 9.3, mono: true })}
          ${box(322, 154, 302, 28, 'var(--bg-card)', 'var(--emerald)', 6)}
          ${txt(473, 172, 'Trừ 2 số CÙNG DẤU → KHÔNG BAO GIỜ TRÀN', { fill: 'var(--emerald)', size: 9.3 })}
        </svg>`;
      },
      rules: [
        'Đi từ **phải sang trái**: giữ nguyên các bit `0` cho tới **bit `1` đầu tiên**, giữ luôn bit `1` đó, rồi **đảo toàn bộ các bit bên trái**.',
        'Mạch phần cứng kiểm tra Overflow: `CarryIn(MSB) XOR CarryOut(MSB) == 1`.',
        'Nhớ phân biệt: `add`/`sub` báo lỗi Overflow; `addu`/`subu` bỏ qua Overflow.'
      ],
      trap: 'Bẫy cổ điển: Thấy bit nhớ tràn ra ngoài (`CarryOut = 1`) khi cộng 2 số âm (VD `(-1) + (-1) = -2`) liền tưởng bị Overflow! Với số có dấu Bù 2, chỉ tràn khi **dấu kết quả vô lý**.'
    },
    {
      id: 'tip-arith-2', moduleId: 'ieee754', badge: 'Ch3 · IEEE 754 32-bit',
      title: 'Thước cắt IEEE 754 (1 | 8 | 23) & 5 Trạng thái Đặc biệt',
      tagline: 'Chuyển đổi thập phân ↔ Hex IEEE 754 chuẩn xác từng bit không bao giờ quên Bias 127.',
      renderSvg() {
        return `<svg viewBox="0 0 600 212" width="600" height="212" role="img" aria-label="Cấu trúc IEEE 754 32-bit và 5 trạng thái đặc biệt">
          ${txt(300, 22, 'CHUẨN IEEE 754 SINGLE PRECISION (32-BIT) · GIÁ TRỊ = (-1)ˢ × (1 + Fraction) × 2^(Exp - 127)', { fill: 'var(--cyan)', size: 10.5, mono: true, weight: 800 })}
          ${box(24, 34, 62, 54, 'var(--bg-elevated)', 'var(--rose)', 8)}
          ${txt(55, 56, 'S (1b)', { fill: 'var(--rose)', size: 11.5, mono: true, weight: 800 })}
          ${txt(55, 76, 'bit 31', { fill: 'var(--text-muted)', size: 9 })}
          ${box(92, 34, 156, 54, 'var(--bg-elevated)', 'var(--amber)', 8)}
          ${txt(170, 56, 'Exponent (8b)', { fill: 'var(--amber)', size: 11.5, mono: true, weight: 800 })}
          ${txt(170, 76, 'bits 30:23 · Bias = 127', { fill: 'var(--text-muted)', size: 9 })}
          ${box(254, 34, 322, 54, 'var(--bg-elevated)', 'var(--emerald)', 8)}
          ${txt(415, 56, 'Fraction / Mantissa (23b)', { fill: 'var(--emerald)', size: 11.5, mono: true, weight: 800 })}
          ${txt(415, 76, 'bits 22:0 · Có số "1." ngầm định (Normalized)', { fill: 'var(--text-muted)', size: 9 })}

          ${box(24, 102, 552, 98, 'var(--bg-card)', 'var(--border)', 9)}
          ${txt(300, 120, 'BẢNG 5 TRẠNG THÁI ĐẶC BIỆT (DOUBLE 64-BIT: 1 | 11 | 52 · BIAS = 1023)', { fill: 'var(--violet)', size: 10, weight: 800 })}
          ${txt(40, 142, '• Exp = 0,   Frac = 0   →  ±0.0', { anchor: 'start', size: 10, mono: true })}
          ${txt(315, 142, '• Exp = 255, Frac = 0   →  ±∞ (Infinity)', { anchor: 'start', fill: 'var(--amber)', size: 10, mono: true })}
          ${txt(40, 164, '• Exp = 0,   Frac ≠ 0   →  Denormalized (0.F × 2⁻¹²⁶)', { anchor: 'start', fill: 'var(--cyan)', size: 9.8, mono: true })}
          ${txt(315, 164, '• Exp = 255, Frac ≠ 0   →  NaN (0/0, √-1)', { anchor: 'start', fill: 'var(--rose)', size: 10, mono: true })}
          ${txt(40, 186, '• 1 ≤ Exp ≤ 254         →  Số chuẩn hóa bình thường (-1)ˢ × (1.Frac)₂ × 2^(Exp-127)', { anchor: 'start', fill: 'var(--emerald)', size: 9.8, mono: true })}
        </svg>`;
      },
      rules: [
        'Mẹo nhóm 4 bit ra Hex cực nhanh: `1 bit S + 3 bit đầu Exp` tạo ký tự Hex #1; `5 bit cuối Exp` chiếm hết ký tự Hex #2 và **1 bit đầu** của ký tự Hex #3!',
        'Kiểm tra nhanh dấu: ký tự Hex đầu từ `8..F` chắc chắn là số **ÂM**, từ `0..7` là số **DƯƠNG**.',
        'Với Double Precision 64-bit: `1 | 11 | 52`, Bias = **`1023`**.'
      ],
      trap: 'Quên cộng/trừ số **1 ngầm định (`1.Frac`)**, hoặc dùng sai số mũ của Denormalized là `2⁻¹²⁷` thay vì đúng chuẩn **`2⁻¹²⁶`**!'
    },

    /* ======================== BÀI 5: SINGLE-CYCLE CONTROL ======================== */
    {
      id: 'tip-sc-1', moduleId: 'single-cycle', badge: 'Ch4 · Bảng Control 7 tín hiệu',
      title: 'Bản đồ 7 Tín hiệu Control & Cạm bẫy Don\'t Care (X)',
      tagline: 'Bấm từng lệnh để chiếu sáng đúng các đường dây đang bật (1) và các dây Don\'t Care (X)!',
      modes: [
        { id: 'rtype', label: 'R-type (add/sub)' },
        { id: 'lw', label: 'Load (lw)' },
        { id: 'sw', label: 'Store (sw)' },
        { id: 'beq', label: 'Branch (beq)' }
      ],
      renderSvg(mode) {
        const table = {
          rtype: { name: 'R-TYPE (add, sub, and, or, slt)', vals: ['1', '0', '0', '1', '0', '0', '0'], aluop: '10 (tra funct)', note: 'Ghi vào rd (RegDst=1), 2 toán hạng thanh ghi (ALUSrc=0), lấy kết quả ALU (MemtoReg=0).' },
          lw:    { name: 'LOAD WORD (lw)',                  vals: ['0', '1', '1', '1', '1', '0', '0'], aluop: '00 (ADD)',      note: 'Tốn thời gian nhất (Critical Path): bật cả ALUSrc, MemRead, MemtoReg và RegWrite!' },
          sw:    { name: 'STORE WORD (sw)',                 vals: ['X', '1', 'X', '0', '0', '1', '0'], aluop: '00 (ADD)',      note: 'Vì RegWrite=0 nên RegDst và MemtoReg là Don\'t Care (X)! Chỉ bật ALUSrc & MemWrite.' },
          beq:   { name: 'BRANCH EQUAL (beq)',              vals: ['X', '0', 'X', '0', '0', '0', '1'], aluop: '01 (SUB)',      note: 'So sánh rs - rt (ALUSrc=0, ALUOp=01). Nhảy khi Branch=1 AND Zero=1 (PCSrc=1)!' }
        };
        const cur = table[mode] || table.rtype;
        const names = ['RegDst', 'ALUSrc', 'MemtoReg', 'RegWrite', 'MemRead', 'MemWrite', 'Branch'];
        return `<svg viewBox="0 0 600 198" width="600" height="198" role="img" aria-label="Bảng 7 tín hiệu điều khiển Single-Cycle">
          ${txt(300, 24, `${cur.name}  ·  ALUOp = ${cur.aluop}`, { fill: 'var(--cyan)', size: 11.5, mono: true, weight: 800 })}
          ${names.map((n, i) => {
            const x = 18 + i * 82;
            const v = cur.vals[i];
            const col = v === '1' ? 'var(--emerald)' : (v === 'X' ? 'var(--amber)' : 'var(--border)');
            const txtCol = v === '1' ? 'var(--emerald)' : (v === 'X' ? 'var(--amber)' : 'var(--text-muted)');
            return `${box(x, 42, 74, 86, 'var(--bg-elevated)', col, 8)}
              ${txt(x + 37, 64, n, { size: 9.6, mono: true })}
              ${txt(x + 37, 102, v, { fill: txtCol, size: 22, mono: true, weight: 800 })}`;
          }).join('')}
          ${box(18, 144, 564, 38, 'var(--bg-card)', 'var(--violet)', 8)}
          ${txt(300, 167, cur.note, { fill: 'var(--text-primary)', size: 10 })}
        </svg>`;
      },
      rules: [
        '**Mẹo suy ngược Stuck-at-0/1:** Tín hiệu nào bằng `X` thì có kẹt `0` hay `1` lệnh đó **vẫn chạy đúng**!',
        'Chỉ duy nhất `lw` bật `MemRead=1` và `MemtoReg=1`; chỉ duy nhất `sw` bật `MemWrite=1`; chỉ duy nhất R-type bật `RegDst=1`.',
        'Đường điều khiển nhảy nhánh: `PCSrc = Branch AND Zero`.'
      ],
      trap: 'Bẫy kinh điển câu hỏi Stuck-at-Fault: Nghĩ `RegDst` kẹt 0 làm hỏng `sw` hoặc `beq`! Sai — chỉ có **R-type** bị hỏng vì `sw`/`beq` có `RegWrite = 0`.'
    },
    {
      id: 'tip-sc-2', moduleId: 'single-cycle', badge: 'Ch4 · Điều khiển 2 cấp',
      title: 'Giải mã 2 Cấp: Opcode → ALUOp (2b) + funct → ALUCtrl (4b)',
      tagline: 'Tách Main Control và ALU Control giúp mạch gọn nhẹ hơn hàng chục lần.',
      renderSvg() {
        return `<svg viewBox="0 0 600 190" width="600" height="190" role="img" aria-label="Sơ đồ giải mã điều khiển 2 cấp">
          <defs>${arrowDef('sc-cy', 'var(--cyan)')}${arrowDef('sc-em', 'var(--emerald)')}</defs>
          ${box(18, 42, 132, 54, 'var(--bg-elevated)', 'var(--cyan)', 8)}
          ${txt(84, 64, 'Main Control', { fill: 'var(--cyan)', size: 11.5 })}
          ${txt(84, 82, 'nhận Opcode[31:26]', { fill: 'var(--text-muted)', size: 9.2 })}
          <line x1="150" y1="69" x2="226" y2="69" stroke="var(--cyan)" stroke-width="2.2" marker-end="url(#sc-cy)"/>
          ${txt(188, 59, 'ALUOp (2b)', { fill: 'var(--amber)', size: 9.6, mono: true })}

          ${box(232, 42, 146, 86, 'var(--bg-elevated)', 'var(--violet)', 8)}
          ${txt(305, 66, 'ALU Control', { fill: 'var(--violet)', size: 12 })}
          ${txt(305, 86, '00 → 0010 (ADD)', { fill: 'var(--emerald)', size: 9.6, mono: true })}
          ${txt(305, 102, '01 → 0110 (SUB)', { fill: 'var(--rose)', size: 9.6, mono: true })}
          ${txt(305, 118, '10 → Tra funct!', { fill: 'var(--amber)', size: 9.6, mono: true })}

          ${box(18, 112, 132, 40, 'var(--bg-card)', 'var(--amber)', 7)}
          ${txt(84, 136, 'funct [5:0] (6 bit)', { fill: 'var(--amber)', size: 10, mono: true })}
          <line x1="150" y1="132" x2="226" y2="112" stroke="var(--amber)" stroke-width="1.8" stroke-dasharray="4 2" marker-end="url(#sc-cy)"/>

          <line x1="378" y1="85" x2="438" y2="85" stroke="var(--emerald)" stroke-width="2.4" marker-end="url(#sc-em)"/>
          ${txt(408, 74, '4 bit', { fill: 'var(--emerald)', size: 9.5, mono: true })}

          ${box(444, 24, 138, 142, 'var(--bg-elevated)', 'var(--emerald)', 9)}
          ${txt(513, 46, 'MÃ ALUCtrl (4b)', { fill: 'var(--emerald)', size: 10.5, weight: 800 })}
          ${txt(513, 70, '0000 → AND', { size: 10, mono: true })}
          ${txt(513, 90, '0001 → OR', { size: 10, mono: true })}
          ${txt(513, 110, '0010 → ADD', { fill: 'var(--cyan)', size: 10, mono: true })}
          ${txt(513, 130, '0110 → SUB', { fill: 'var(--rose)', size: 10, mono: true })}
          ${txt(513, 150, '0111 → SLT', { fill: 'var(--amber)', size: 10, mono: true })}
        </svg>`;
      },
      rules: [
        '`ALUOp = 00` dùng cho `lw`/`sw` (luôn ép `ADD` để cộng địa chỉ `rs + offset`, bất chấp `funct`).',
        '`ALUOp = 01` dùng cho `beq` (luôn ép `SUB` để kiểm tra cờ `Zero`).',
        '`ALUOp = 10` dùng cho R-type: lúc này ALU Control mới đọc 6 bit `funct` để chọn `0000/0001/0010/0110/0111`.'
      ],
      trap: 'Nhầm lẫn giữa 2-bit `ALUOp` (ngõ ra Main Control) và 4-bit `ALUCtrl` (ngõ vào trực tiếp của bộ ALU).'
    },

    /* ======================== BÀI 6: TIMING & PIPELINE ======================== */
    {
      id: 'tip-pipe-1', moduleId: 'timing', badge: 'Ch4 · Critical Path & 4 Thanh ghi',
      title: 'Bẫy Song song lấy MAX() & Bản đồ 4 Thanh ghi Đường ống',
      tagline: 'Nối tiếp thì CỘNG (+), chạy song song thì lấy MAX() — và biết thanh ghi nào giữ tín hiệu nào!',
      renderSvg() {
        const stages = [
          { id: 'IF', d: '200 ps', reg: 'IF/ID' },
          { id: 'ID', d: '100 ps', reg: 'ID/EX' },
          { id: 'EX', d: '200 ps', reg: 'EX/MEM' },
          { id: 'MEM', d: '200 ps', reg: 'MEM/WB' },
          { id: 'WB', d: '100 ps', reg: null }
        ];
        return `<svg viewBox="0 0 650 212" width="650" height="212" role="img" aria-label="Sơ đồ 5 tầng Pipeline và 4 thanh ghi đường ống">
          ${txt(325, 22, '5 TẦNG PIPELINE & 4 VÁCH NGĂN THANH GHI ĐƯỜNG ỐNG', { fill: 'var(--cyan)', size: 11.2, weight: 800 })}
          ${stages.map((st, i) => {
            const x = 32 + i * 120;
            const isMax = st.d === '200 ps';
            return `${box(x, 42, 86, 74, 'var(--bg-elevated)', isMax ? 'var(--rose)' : 'var(--emerald)', 8)}
              ${txt(x + 43, 68, st.id, { fill: isMax ? 'var(--rose)' : 'var(--emerald)', size: 14, mono: true, weight: 800 })}
              ${txt(x + 43, 92, st.d, { size: 10.5, mono: true })}
              ${st.reg ? `${box(x + 92, 36, 22, 86, 'var(--bg-card)', 'var(--amber)', 4)}
                <text x="${x + 103}" y="79" text-anchor="middle" fill="var(--amber)" font-size="8.5" font-weight="800" font-family="var(--font-mono)" transform="rotate(-90 ${x + 103} 79)">${st.reg}</text>` : ''}`;
          }).join('')}
          ${box(16, 134, 618, 62, 'var(--bg-card)', 'var(--cyan)', 8)}
          ${txt(325, 156, 'Single-Cycle: T = 200+100+200+200+100 = 800 ps  |  Pipeline: T_pipe = max(tầng) + T_reg = 200 ps', { fill: 'var(--cyan)', size: 9.2, mono: true })}
          ${txt(325, 179, 'Quy tắc vàng: Các nhánh song song (RegFile 100ps // Control 50ps) lấy MAX = 100ps, KHÔNG cộng!', { fill: 'var(--amber)', size: 9.2 })}
        </svg>`;
      },
      rules: [
        'Tất cả tín hiệu Control sinh ra ở tầng **`ID`**, lưu vào `ID/EX`, rồi rút dần qua `EX/MEM` và `MEM/WB`.',
        'Số hiệu thanh ghi đích (`rd` hoặc `rt`) phải đi hết qua **`MEM/WB`** mới quay về Register File (tránh ghi nhầm vào lệnh sau!).',
        'Mọi câu tính chu kỳ Pipeline: `T_pipe = max(IF, ID, EX, MEM, WB) + T_reg`.'
      ],
      trap: 'Quên cộng $T_{\\text{reg}}$ (độ trễ chốt thanh ghi đường ống) khi đề bài cho rõ `Pipeline Register Delay = 20 ps`!'
    },
    {
      id: 'tip-pipe-2', moduleId: 'timing', badge: 'Ch4 · Công thức N lệnh',
      title: 'Latency (1 lệnh) vs Throughput (N lệnh) & Công thức (k + N - 1 + S)',
      tagline: 'Phân biệt chắc chắn hai khái niệm hay ra câu hỏi Đúng/Sai nhất Chương 4.',
      renderSvg() {
        return `<svg viewBox="0 0 600 192" width="600" height="192" role="img" aria-label="So sánh Latency và Throughput">
          ${box(16, 14, 276, 164, 'var(--bg-elevated)', 'var(--rose)', 10)}
          ${txt(154, 36, 'LATENCY (Độ trễ 1 lệnh đơn)', { fill: 'var(--rose)', size: 11, weight: 800 })}
          ${txt(154, 68, 'Single-Cycle : 1 × 800 = 800 ps', { fill: 'var(--emerald)', size: 10.5, mono: true })}
          ${txt(154, 92, 'Pipeline 5 tầng: 5 × 200 = 1000 ps', { fill: 'var(--rose)', size: 10.5, mono: true })}
          ${box(32, 112, 244, 50, 'var(--bg-card)', 'var(--rose)', 7)}
          ${txt(154, 134, 'Pipelining KHÔNG làm 1 lệnh đơn', { fill: 'var(--rose)', size: 10, weight: 800 })}
          ${txt(154, 150, 'chạy nhanh hơn (thậm chí chậm hơn!)', { size: 9.8 })}

          ${box(308, 14, 276, 164, 'var(--bg-elevated)', 'var(--emerald)', 10)}
          ${txt(446, 36, 'THROUGHPUT (Thông lượng N lệnh)', { fill: 'var(--emerald)', size: 11, weight: 800 })}
          ${txt(446, 68, 'Cycles = k + N - 1 + Stalls', { fill: 'var(--cyan)', size: 11.5, mono: true, weight: 800 })}
          ${txt(446, 92, 'N = 1000 lệnh: Pipe nhanh gấp 3.98×!', { fill: 'var(--emerald)', size: 10.5, mono: true })}
          ${box(324, 112, 244, 50, 'var(--bg-card)', 'var(--emerald)', 7)}
          ${txt(446, 134, 'Từ CC thứ 5 trở đi, cứ MỖI 200 ps', { fill: 'var(--emerald)', size: 10, weight: 800 })}
          ${txt(446, 150, 'lại xuất xưởng thêm 1 lệnh mới!', { size: 9.8 })}
        </svg>`;
      },
      rules: [
        'Công thức bất biến cho chương trình hữu hạn $N$ lệnh: $T_{\\text{pipe}}(N) = (k + N - 1 + S) \\times T_{\\text{pipe}}$.',
        'Khi đề hỏi hệ số tăng tốc **lý tưởng ($N \\to \\infty$)**: chỉ cần chia thẳng $T_{\\text{single}} / T_{\\text{pipe}}$.',
        'MIPS loại Structural Hazard nhờ tách `I-Mem` / `D-Mem` và **RegFile ghi nửa đầu (`WB`), đọc nửa sau (`ID`)**.'
      ],
      trap: 'Quên cộng `(k - 1) = 4` chu kỳ lấp đầy ống dẫn khi đề cho $N$ nhỏ (VD: $N = 10$ lệnh tốn `14 CC`, không phải `10 CC`!).'
    },

    /* ======================== BÀI 7: FORWARDING & LOAD-USE ======================== */
    {
      id: 'tip-fwd-1', moduleId: 'pipeline', badge: 'Ch4 · Forwarding Unit',
      title: 'Bản đồ 2 Dây tắt Forwarding 10 vs 01 & Ưu tiên Double Hazard',
      tagline: 'Bấm chuyển chế độ để nhìn thẳng đường dây tắt nào cấp dữ liệu cho ALU!',
      modes: [
        { id: 'ex', label: 'EX Hazard (10)' },
        { id: 'mem', label: 'MEM Hazard (01)' },
        { id: 'double', label: 'Double Hazard (Ưu tiên 10!)' }
      ],
      renderSvg(mode) {
        const m = mode || 'ex';
        const exActive = m === 'ex' || m === 'double';
        const memActive = m === 'mem';
        return `<svg viewBox="0 0 600 206" width="600" height="206" role="img" aria-label="Sơ đồ Forwarding Unit EX/MEM và MEM/WB">
          <defs>${arrowDef('fw-em', 'var(--emerald)')}${arrowDef('fw-cy', 'var(--cyan)')}${arrowDef('fw-rs', 'var(--rose)')}</defs>
          ${box(24, 34, 86, 62, 'var(--bg-elevated)', 'var(--border)', 8)}
          ${txt(67, 68, 'ID/EX', { size: 12, mono: true })}
          ${box(144, 30, 52, 70, 'var(--bg-card)', 'var(--amber)', 8)}
          ${txt(170, 54, 'MUX', { fill: 'var(--amber)', size: 11, mono: true })}
          ${txt(170, 74, m === 'mem' ? '01' : '10', { fill: m === 'mem' ? 'var(--cyan)' : 'var(--emerald)', size: 14, mono: true, weight: 800 })}
          ${box(224, 34, 80, 62, 'var(--bg-elevated)', 'var(--violet)', 8)}
          ${txt(264, 68, 'ALU', { fill: 'var(--violet)', size: 13, mono: true, weight: 800 })}
          ${box(336, 34, 86, 62, 'var(--bg-elevated)', exActive ? 'var(--emerald)' : 'var(--border)', 8)}
          ${txt(379, 60, 'EX/MEM', { fill: exActive ? 'var(--emerald)' : 'var(--text-primary)', size: 11.5, mono: true })}
          ${txt(379, 80, 'Khoảng cách 1', { fill: 'var(--text-muted)', size: 8.8 })}
          ${box(460, 34, 96, 62, 'var(--bg-elevated)', memActive ? 'var(--cyan)' : (m === 'double' ? 'var(--rose)' : 'var(--border)'), 8)}
          ${txt(508, 60, 'MEM/WB', { fill: memActive ? 'var(--cyan)' : (m === 'double' ? 'var(--rose)' : 'var(--text-primary)'), size: 11.5, mono: true })}
          ${txt(508, 80, m === 'double' ? 'CŨ — BỊ CHẶN!' : 'Khoảng cách 2', { fill: m === 'double' ? 'var(--rose)' : 'var(--text-muted)', size: 8.8 })}

          <path d="M 379 96 L 379 132 L 170 132 L 170 104" fill="none" stroke="${exActive ? 'var(--emerald)' : 'var(--border)'}" stroke-width="${exActive ? 3 : 1.5}" marker-end="url(#fw-em)"/>
          ${txt(275, 125, 'Forward = 10 (EX → EX · ƯU TIÊN CAO NHẤT)', { fill: exActive ? 'var(--emerald)' : 'var(--text-muted)', size: 9.8, mono: true })}

          <path d="M 508 96 L 508 164 L 156 164 L 156 104" fill="none" stroke="${memActive ? 'var(--cyan)' : (m === 'double' ? 'var(--rose)' : 'var(--border)')}" stroke-width="${memActive ? 3 : 1.5}" stroke-dasharray="${m === 'double' ? '5 3' : ''}" marker-end="url(#fw-cy)"/>
          ${txt(332, 157, m === 'double' ? 'Forward = 01 BỊ CHẶN bởi !(EX_MEM.RegWrite && EX_MEM.Rd == Rs)!' : 'Forward = 01 (MEM/WB → EX · chỉ bật khi KHÔNG trùng EX Hazard)', { fill: memActive ? 'var(--cyan)' : (m === 'double' ? 'var(--rose)' : 'var(--text-muted)'), size: 9.5, mono: true })}

          ${txt(300, 192, '2 điều kiện bảo vệ bắt buộc: RegWrite == 1  AND  RegisterRd != 0 ($zero)', { fill: 'var(--amber)', size: 10, mono: true, weight: 800 })}
        </svg>`;
      },
      rules: [
        'Nhớ thứ tự mã MUX: `00` = Bình thường từ `ID/EX`; **`10`** = Gần hơn từ **`EX/MEM`**; **`01`** = Xa hơn từ **`MEM/WB`**.',
        '`ForwardA` cho toán hạng 1 (`rs`, ngõ trên ALU); `ForwardB` cho toán hạng 2 (`rt`, ngõ dưới ALU).',
        'Trong **Double Data Hazard**, luôn chọn **`10` (`EX/MEM`)** vì chứa giá trị mới nhất!'
      ],
      trap: 'Trộn nhầm `ForwardA` và `ForwardB`! Hãy nhìn vị trí thanh ghi phụ thuộc trong lệnh sau: `sub $rd, $rs(A), $rt(B)`.'
    },
    {
      id: 'tip-fwd-2', moduleId: 'pipeline', badge: 'Ch4 · Load-Use & Scheduling',
      title: 'Mũi tên Ngược thời gian Load-Use & Chiêu Chèn lệnh Code Scheduling',
      tagline: 'Vì sao lw → add bắt buộc tốn 1 Stall và cách Compiler xóa sạch Stall mà không tốn phần cứng.',
      renderSvg() {
        return `<svg viewBox="0 0 600 202" width="600" height="202" role="img" aria-label="Load-Use Stall và Code Scheduling">
          <defs>${arrowDef('lu-rs', 'var(--rose)')}${arrowDef('lu-em', 'var(--emerald)')}</defs>
          ${txt(300, 22, 'LOAD-USE HAZARD: DỮ LIỆU lw MÃI CUỐI TẦNG MEM MỚI CÓ!', { fill: 'var(--rose)', size: 11, weight: 800 })}
          ${txt(20, 56, 'lw  $s0', { anchor: 'start', size: 10.5, mono: true })}
          ${['IF', 'ID', 'EX', 'MEM', 'WB'].map((s, i) => `${box(95 + i * 74, 38, 66, 28, 'var(--bg-elevated)', s === 'MEM' ? 'var(--emerald)' : 'var(--border)', 6)}${txt(128 + i * 74, 56, s, { fill: s === 'MEM' ? 'var(--emerald)' : 'var(--text-primary)', size: 10.5, mono: true })}`).join('')}

          ${txt(20, 102, 'add $t2,$s0', { anchor: 'start', size: 10.5, mono: true })}
          ${box(169, 84, 66, 28, 'var(--bg-elevated)', 'var(--border)', 6)}${txt(202, 102, 'IF', { size: 10.5, mono: true })}
          ${box(243, 84, 66, 28, 'var(--bg-elevated)', 'var(--border)', 6)}${txt(276, 102, 'ID', { size: 10.5, mono: true })}
          ${box(317, 84, 66, 28, 'var(--bg-card)', 'var(--rose)', 6)}${txt(350, 102, 'STALL', { fill: 'var(--rose)', size: 10.5, mono: true, weight: 800 })}
          ${box(391, 84, 66, 28, 'var(--bg-elevated)', 'var(--cyan)', 6)}${txt(424, 102, 'EX', { fill: 'var(--cyan)', size: 10.5, mono: true })}
          ${box(465, 84, 66, 28, 'var(--bg-elevated)', 'var(--border)', 6)}${txt(498, 102, 'MEM', { size: 10.5, mono: true })}
          <path d="M 383 66 L 398 84" stroke="var(--emerald)" stroke-width="2.4" marker-end="url(#lu-em)"/>
          ${txt(478, 76, '← Forward 01 từ MEM/WB!', { fill: 'var(--emerald)', size: 9.2 })}

          ${box(20, 128, 560, 62, 'var(--bg-card)', 'var(--emerald)', 8)}
          ${txt(300, 148, 'CHIÊU CODE SCHEDULING: Kéo 1 lệnh ĐỘC LẬP chen vào giữa lw và lệnh dùng nó!', { fill: 'var(--emerald)', size: 10.5, weight: 800 })}
          ${txt(300, 168, 'lw $t1 → lw $t2 → [lw $t4 (độc lập!)] → add $t3,$t1,$t2   ⇒   Từ 2 Stalls xuống 0 STALL!', { fill: 'var(--cyan)', size: 10, mono: true })}
          ${txt(300, 183, 'Chú ý RTL: Kiểm tra ID_EX.MemRead && (ID_EX.RegisterRt == IF_ID.Rs || Rt)', { fill: 'var(--amber)', size: 9.2, mono: true })}
        </svg>`;
      },
      rules: [
        'Không thể forward ngược thời gian từ cuối `MEM` (CC4) về đầu `EX` (CC4) ⇒ Hazard Detection Unit chèn đúng **1 Stall** (`PCWrite=0`, `IF/ID.Write=0`, `CtrlMux=0`).',
        'Điều kiện Load-Use luôn kiểm tra **`ID_EX.RegisterRt`** (KHÔNG phải `Rd`) vì `lw` là lệnh I-type!',
        'Khi lập lịch mã (Code Scheduling): chỉ được di chuyển lệnh **không có phụ thuộc dữ liệu** với các lệnh nó nhảy qua.'
      ],
      trap: 'Quên rằng sau khi chèn 1 Stall cho Load-Use, dữ liệu vẫn đi qua đường **`Forward = 01` (`MEM/WB → EX`)** ở chu kỳ tiếp theo!'
    },

    /* ======================== BÀI 8: BRANCH PREDICTION ======================== */
    {
      id: 'tip-br-1', moduleId: 'branch', badge: 'Ch4 · FSM 2-bit Bão hòa',
      title: 'Đồ thị Máy Trạng thái 2-bit (00 ⇄ 01 ⇄ 10 ⇄ 11) & Mẹo MSB',
      tagline: 'Gặp T đi sang phải (kẹp ở 11), gặp N đi sang trái (kẹp ở 00) — Bit đầu tiên quyết định hướng đoán!',
      renderSvg() {
        const nodes = [
          { id: '00', sub: 'Strong N', x: 74, c: 'var(--rose)' },
          { id: '01', sub: 'Weak N', x: 224, c: 'var(--amber)' },
          { id: '10', sub: 'Weak T', x: 376, c: 'var(--cyan)' },
          { id: '11', sub: 'Strong T', x: 526, c: 'var(--emerald)' }
        ];
        return `<svg viewBox="0 0 640 218" width="640" height="218" role="img" aria-label="Đồ thị Máy trạng thái 2-bit Saturating Counter">
          <defs>${arrowDef('br-t', 'var(--emerald)')}${arrowDef('br-n', 'var(--rose)')}</defs>
          ${txt(160, 24, '← ĐOÁN NOT-TAKEN (MSB = 0) →', { fill: 'var(--rose)', size: 10.5, weight: 800 })}
          ${txt(480, 24, '← ĐOÁN TAKEN (MSB = 1) →', { fill: 'var(--emerald)', size: 10.5, weight: 800 })}
          <line x1="320" y1="30" x2="320" y2="146" stroke="var(--border)" stroke-width="1.6" stroke-dasharray="5 4"/>

          ${[0, 1, 2].map(i => {
            const x1 = nodes[i].x + 20 + 36, x2 = nodes[i + 1].x + 20 - 36;
            return `
              <path d="M ${x1} 74 Q ${(x1 + x2) / 2} 50 ${x2} 74" fill="none" stroke="var(--emerald)" stroke-width="2.2" marker-end="url(#br-t)"/>
              ${txt((x1 + x2) / 2, 54, 'T (+1)', { fill: 'var(--emerald)', size: 9.5, mono: true })}
              <path d="M ${x2} 102 Q ${(x1 + x2) / 2} 126 ${x1} 102" fill="none" stroke="var(--rose)" stroke-width="2.2" marker-end="url(#br-n)"/>
              ${txt((x1 + x2) / 2, 128, 'N (-1)', { fill: 'var(--rose)', size: 9.5, mono: true })}`;
          }).join('')}

          ${nodes.map(n => `
            <circle cx="${n.x + 20}" cy="88" r="32" fill="var(--bg-elevated)" stroke="${n.c}" stroke-width="2.4"/>
            ${txt(n.x + 20, 86, n.id, { fill: n.c, size: 15, mono: true, weight: 800 })}
            ${txt(n.x + 20, 102, n.sub, { fill: 'var(--text-muted)', size: 8.8 })}
          `).join('')}

          ${box(20, 152, 600, 52, 'var(--bg-card)', 'var(--amber)', 8)}
          ${txt(320, 173, 'Gặp T → state = min(3, state + 1)   |   Gặp N → state = max(0, state - 1)', { fill: 'var(--amber)', size: 9.8, mono: true, weight: 800 })}
          ${txt(320, 193, 'Quy tắc MSB:  state ≥ 2 (10, 11) → Đoán TAKEN   ·   state ≤ 1 (00, 01) → Đoán NOT-TAKEN', { fill: 'var(--text-primary)', size: 9.2 })}
        </svg>`;
      },
      rules: [
        '**Bão hòa (Saturating):** Đang ở `11` gặp `T` vẫn giữ `11`; đang ở `00` gặp `N` vẫn giữ `00` (không tràn quay vòng!).',
        'Từ trạng thái Mạnh (`11` hoặc `00`), phải gặp **2 lần sai liên tiếp** mới đổi hướng dự đoán (tính quán tính — Hysteresis).',
        'Trên vòng lặp lồng nhau lặp $k$ lần (`k×T + 1×N`): 1-bit sai **2 lần/vòng** (sai kép), còn 2-bit chỉ sai **1 lần/vòng**!'
      ],
      trap: 'Quên kiểm tra **trạng thái khởi tạo** trong đề bài (`00`, `01`, `10` hay `11`)! Khởi tạo ở `01` hay `10` sẽ cho kết quả khác hẳn `11`.'
    },
    {
      id: 'tip-br-2', moduleId: 'branch', badge: 'Ch4 · Control Hazard & BTB',
      title: 'Early Branch tại ID (Penalty 3 → 1) & Cặp bài trùng BHT + BTB',
      tagline: 'Phân biệt nhanh vai trò 2 bảng phần cứng giúp giảm phạt rẽ nhánh xuống gần 0.',
      renderSvg() {
        return `<svg viewBox="0 0 640 188" width="640" height="188" role="img" aria-label="Early Branch ID và BHT cộng BTB">
          ${box(14, 14, 298, 160, 'var(--bg-elevated)', 'var(--cyan)', 10)}
          ${txt(163, 36, 'GIẢM BRANCH PENALTY: 3 → 1 CC', { fill: 'var(--cyan)', size: 10.5, weight: 800 })}
          ${txt(163, 64, 'Quyết định ở MEM (CC4) → Flush 3 lệnh!', { fill: 'var(--rose)', size: 9.8, mono: true })}
          ${txt(163, 88, 'Dời Adder + XOR/NOR về ID (CC2):', { fill: 'var(--emerald)', size: 9.8 })}
          ${txt(163, 108, '→ Chỉ Flush đúng 1 lệnh (IF.Flush)!', { fill: 'var(--emerald)', size: 10.2, mono: true, weight: 800 })}
          ${txt(163, 146, 'ΔCPI = f_branch × MispredictRate × Penalty', { fill: 'var(--amber)', size: 9.4, mono: true })}

          ${box(328, 14, 298, 160, 'var(--bg-elevated)', 'var(--violet)', 10)}
          ${txt(477, 36, 'BHT + BTB = 0 CHU KỲ PHẠT', { fill: 'var(--violet)', size: 10.5, weight: 800 })}
          ${box(342, 52, 270, 44, 'var(--bg-card)', 'var(--emerald)', 7)}
          ${txt(477, 70, 'BHT (Branch History Table)', { fill: 'var(--emerald)', size: 10.2, weight: 800 })}
          ${txt(477, 86, 'Trả lời: CÓ NHẢY KHÔNG? (T / N)', { size: 9.3 })}
          ${box(342, 108, 270, 44, 'var(--bg-card)', 'var(--amber)', 7)}
          ${txt(477, 126, 'BTB (Branch Target Buffer)', { fill: 'var(--amber)', size: 10.2, weight: 800 })}
          ${txt(477, 142, 'Trả lời: NHẢY TỚI ĐÂU? (PC đích ở IF)', { size: 9.3 })}
        </svg>`;
      },
      rules: [
        'Dự đoán tĩnh **BTFNT**: Nhảy lùi (offset âm — vòng lặp) đoán **Taken**; nhảy tới (offset dương — `if`) đoán **Not-Taken**.',
        'Muốn đạt **0 chu kỳ phạt** khi đoán đúng `Taken`, bắt buộc phải có **BTB** cung cấp địa chỉ đích ngay từ `IF`.',
        'Khi tính `ΔCPI_branch`: đừng quên nhân với **tỉ lệ lệnh nhánh** (`f_branch`) và **tỉ lệ đoán SAI (`1 - Accuracy`)**!'
      ],
      trap: 'Nhân nhầm `Accuracy` (tỉ lệ đoán ĐÚNG) thay vì `MispredictRate = 1 - Accuracy` vào công thức phạt CPI!'
    },

    /* ======================== BÀI 9: CACHE, AMAT, VM & CS ======================== */
    {
      id: 'tip-cache-1', moduleId: 'cache', badge: 'Ch5 · Tách bit & 3C Miss',
      title: 'Thước tách Tag | Index | Offset & Công thức Tổng Bit Phần cứng',
      tagline: 'Chọn sơ đồ ánh xạ để thấy ngay số bit Index co lại và Tag giãn ra như thế nào!',
      modes: [
        { id: 'dm', label: 'Direct-Mapped (K=1)' },
        { id: '4w', label: '4-Way Set-Assoc (K=4)' },
        { id: 'fa', label: 'Fully Associative (Idx=0)' }
      ],
      renderSvg(mode) {
        const cfg = {
          dm: { tag: 17, idx: 10, off: 5, label: 'Direct-Mapped (C=32KB, B=32B → 1024 Sets)' },
          '4w': { tag: 19, idx: 8, off: 5, label: '4-Way Set-Assoc (C=32KB, B=32B → 256 Sets)' },
          fa: { tag: 27, idx: 0, off: 5, label: 'Fully Associative (1 Set duy nhất → Index = 0 bit!)' }
        }[mode || 'dm'];
        const tagW = Math.round((cfg.tag / 32) * 544);
        const idxW = Math.round((cfg.idx / 32) * 544);
        const offW = 544 - tagW - idxW;
        return `<svg viewBox="0 0 600 206" width="600" height="206" role="img" aria-label="Thước tách địa chỉ Cache Tag Index Offset">
          ${txt(300, 22, `ĐỊA CHỈ 32-BIT: ${cfg.label}`, { fill: 'var(--cyan)', size: 11, mono: true, weight: 800 })}
          ${box(28, 36, tagW - 3, 56, 'var(--bg-elevated)', 'var(--rose)', 8)}
          ${txt(28 + (tagW - 3) / 2, 60, `TAG (${cfg.tag} bit)`, { fill: 'var(--rose)', size: 12, mono: true, weight: 800 })}
          ${txt(28 + (tagW - 3) / 2, 78, 'W - Index - Offset', { fill: 'var(--text-muted)', size: 8.8 })}

          ${cfg.idx > 0 ? `${box(28 + tagW, 36, idxW - 3, 56, 'var(--bg-elevated)', 'var(--amber)', 8)}
            ${txt(28 + tagW + (idxW - 3) / 2, 60, `INDEX (${cfg.idx}b)`, { fill: 'var(--amber)', size: 11, mono: true, weight: 800 })}
            ${txt(28 + tagW + (idxW - 3) / 2, 78, 'log₂(Sets)', { fill: 'var(--text-muted)', size: 8.8 })}` : ''}

          ${box(28 + tagW + idxW, 36, offW, 56, 'var(--bg-elevated)', 'var(--emerald)', 8)}
          ${txt(28 + tagW + idxW + offW / 2, 60, `OFF (${cfg.off}b)`, { fill: 'var(--emerald)', size: 10.5, mono: true, weight: 800 })}
          ${txt(28 + tagW + idxW + offW / 2, 78, 'log₂(B)', { fill: 'var(--text-muted)', size: 8.6 })}

          ${box(28, 108, 544, 40, 'var(--bg-card)', 'var(--violet)', 8)}
          ${txt(300, 132, 'Total Bits = N_blocks × ( 8×B  +  TagBits  +  1_Valid  +  [1_Dirty nếu Write-Back] )', { fill: 'var(--violet)', size: 10, mono: true, weight: 800 })}

          ${txt(300, 170, '3C Miss:  Compulsory (lần đầu)  ·  Capacity (tràn dung lượng)  ·  Conflict (đụng chung Set)', { fill: 'var(--amber)', size: 9.8 })}
          ${txt(300, 190, 'Tăng độ kết hợp 2× (VD 1-way → 2-way): Index GIẢM 1 bit, Tag TĂNG 1 bit, Offset giữ nguyên!', { fill: 'var(--emerald)', size: 9.6 })}
        </svg>`;
      },
      rules: [
        'Luôn viết kích thước về lũy thừa 2: `1 KB = 2¹⁰`, `32 KB = 2¹⁵`, `128 KB = 2¹⁷`, `1 MB = 2²⁰`.',
        'Khi tính **Tổng số bit phần cứng**: kiểm tra ngay đề là **Write-Through** (`+1 Valid`) hay **Write-Back** (`+1 Valid + 1 Dirty`)!',
        'Cách giảm từng loại 3C Miss: tăng Block giảm **Compulsory**, tăng dung lượng $C$ giảm **Capacity**, tăng độ kết hợp $K$ giảm **Conflict**.'
      ],
      trap: 'Quên nhân `× 8` để đổi Byte sang Bit cho phần dữ liệu (`8 × B`), hoặc quên cộng `+1 bit Valid` vào mỗi Block!'
    },
    {
      id: 'tip-cache-2', moduleId: 'cache', badge: 'Ch5–6 · Đường đi 4 tầng',
      title: 'Hành trình 4 Tầng: VA → TLB → Cache L1/L2 → Chip Select & Banks',
      tagline: 'Gom gọn toàn bộ Chương 5 & Chương 6 vào 1 sơ đồ luồng duy nhất!',
      renderSvg() {
        return `<svg viewBox="0 0 650 212" width="650" height="212" role="img" aria-label="Hành trình 4 tầng địa chỉ bộ nhớ">
          <defs>${arrowDef('mem-cy', 'var(--cyan)')}</defs>
          ${[
            { x: 14, w: 138, c: 'var(--cyan)', t: '1. CPU (VA)', s1: 'Địa chỉ Ảo', s2: 'VPN | PageOff' },
            { x: 174, w: 138, c: 'var(--violet)', t: '2. TLB / VM', s1: 'Dịch VPN→PPN', s2: 'Miss→PageFault' },
            { x: 334, w: 138, c: 'var(--emerald)', t: '3. Cache L1/L2', s1: 'Tag|Index|Off', s2: 'Local vs Global' },
            { x: 494, w: 142, c: 'var(--amber)', t: '4. CS & Banks', s1: 'Chọn chip CS', s2: 'Bank = A % 4' }
          ].map((b, i) => `
            ${box(b.x, 22, b.w, 82, 'var(--bg-elevated)', b.c, 9)}
            ${txt(b.x + b.w / 2, 46, b.t, { fill: b.c, size: 11, weight: 800 })}
            ${txt(b.x + b.w / 2, 68, b.s1, { size: 9.8, mono: true })}
            ${txt(b.x + b.w / 2, 88, b.s2, { fill: 'var(--text-muted)', size: 9, mono: true })}
            ${i < 3 ? `<line x1="${b.x + b.w}" y1="63" x2="${b.x + b.w + 18}" y2="63" stroke="var(--cyan)" stroke-width="2" marker-end="url(#mem-cy)"/>` : ''}
          `).join('')}

          ${box(14, 120, 622, 76, 'var(--bg-card)', 'var(--border)', 9)}
          ${txt(325, 141, 'BẪY L1 + L2:  Global_L2 = MR_L1 × Local_L2  |  AMAT = t1 + MR1×t2 + Global_L2×PenRAM', { fill: 'var(--emerald)', size: 9.4, mono: true, weight: 800 })}
          ${txt(325, 162, 'TLB Miss ≠ Page Fault! (Trượt TLB chỉ cần tra Page Table; trang vẫn có thể nằm sẵn trong RAM!)', { fill: 'var(--rose)', size: 9.1 })}
          ${txt(325, 183, 'Bus 32-bit (4 Banks): Bank = Addr mod 4, Offset = ⌊Addr/4⌋  ·  Bus 64-bit: mod 8 & ⌊Addr/8⌋', { fill: 'var(--amber)', size: 9.3, mono: true })}
        </svg>`;
      },
      rules: [
        '**TLB Hit** ⇒ không bao giờ Page Fault; **TLB Miss** ⇒ tra Page Table, có thể vẫn **RAM Hit** (không Page Fault) hoặc **Page Fault**.',
        'Đọc kỹ đề L1 + L2 xem tỉ lệ trượt L2 là **Local** (nhân thêm `MR_L1`) hay **Global** (nhân thẳng `Penalty_RAM`).',
        'Trong `CPI_total`: `I-Cache Miss` áp dụng cho **100% lệnh**, còn `D-Cache Miss` chỉ nhân với tỉ lệ lệnh **`lw/sw`**!'
      ],
      trap: 'Quên nhân tỉ lệ lệnh Load/Store ($f_{\\text{L/S}}$) vào `D-Cache Miss`, hoặc nhầm **Local Miss Rate** của L2 thành **Global Miss Rate**!'
    }
  ];

  function getViewedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function markViewed(tipId) {
    if (!tipId) return;
    const s = getViewedSet();
    if (!s.has(tipId)) {
      s.add(tipId);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...s])); } catch (_) {}
      if (global.ProgressTreeUI && typeof global.ProgressTreeUI.refresh === 'function') {
        global.ProgressTreeUI.refresh();
      }
    }
  }
  function getByModule(modId) {
    return TIPS.filter(t => t.moduleId === modId);
  }
  function getAll() {
    return TIPS.slice();
  }

  // Safety guard: ensure no SVG <text> overflows its enclosing <rect> or viewBox under any OS/theme font
  function fitSvgTexts(rootEl) {
    const scope = rootEl && rootEl.querySelectorAll ? rootEl : document;
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll('.vt-svg-stage svg, .viz-svg-card svg').forEach(svg => {
      const vbAttr = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const vb = vbAttr.length === 4 ? { x: vbAttr[0], y: vbAttr[1], w: vbAttr[2], h: vbAttr[3] } : null;
      const rects = Array.from(svg.querySelectorAll('rect')).map(r => {
        try {
          const b = r.getBBox();
          return { x: b.x, y: b.y, w: b.width, h: b.height, area: b.width * b.height };
        } catch (_) { return null; }
      }).filter(r => r && r.w >= 28 && r.h >= 12);

      svg.querySelectorAll('text').forEach(t => {
        if ((t.getAttribute('transform') || '').includes('rotate')) return;
        const origAttr = t.dataset.origFs || t.getAttribute('font-size');
        if (!origAttr) return;
        const origFs = parseFloat(origAttr);
        if (!origFs || isNaN(origFs)) return;
        t.dataset.origFs = String(origFs);
        t.setAttribute('font-size', String(origFs));

        let b;
        try { b = t.getBBox(); } catch (_) { return; }
        if (b.width <= 0) return;

        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const ax = parseFloat(t.getAttribute('x'));
        const refX = isNaN(ax) ? cx : ax;
        const anchor = (t.getAttribute('text-anchor') || 'start').toLowerCase();

        const cand = rects.filter(r => {
          const isBg = vb && r.w > vb.w * 0.92 && r.h > vb.h * 0.92;
          return !isBg && cy >= r.y - 2 && cy <= r.y + r.h + 2 && refX >= r.x - 1 && refX <= r.x + r.w + 1;
        }).sort((a, b2) => a.area - b2.area);

        let availW = vb ? (vb.w - 16) : Infinity;
        if (cand.length) {
          const r = cand[0];
          if (anchor === 'middle') {
            availW = Math.min(availW, Math.min(refX - r.x, (r.x + r.w) - refX) * 2 - 10);
          } else if (anchor === 'end') {
            availW = Math.min(availW, (refX - r.x) - 8);
          } else {
            availW = Math.min(availW, (r.x + r.w - refX) - 8);
          }
        }
        if (availW > 20 && b.width > availW) {
          const scaled = Math.max(7.2, +(origFs * (availW / b.width) * 0.98).toFixed(2));
          t.setAttribute('font-size', String(scaled));
        }
      });
    });
  }

  global.CAVisualTips = {
    STORAGE_KEY,
    TIPS,
    getByModule,
    getAll,
    getViewedSet,
    markViewed,
    fitSvgTexts
  };
})(window);
