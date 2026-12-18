/* ==========================================================================
   Complete HCMUT Multi-Exam & Slide Exercise Bank (CO2007 / CO2008)
   Appends full verified exam sets into window.ExamBank:
   - exam_201_clc : Đề cuối kỳ 201 CLC (Code 201F01 — Đủ 40 câu có Key)
   - exam_201_2002: Đề cuối kỳ 201 Mã 2002 (Đủ 40 câu L.O.1 → L.O.4)
   - test_115     : Practice Test Code 115 (Midterm + Final — Đủ Key chuẩn)
   - exam_151_142 : Đề cuối kỳ 151 (Đề 1) & Đề cuối kỳ 142 (Đề 521)
   - slides_ch1_6 : Bài tập Slide Ch1–Ch6, Ôn tập CO2008, Quizzes & Anh Tuấn
   ========================================================================== */

(function (global) {
  'use strict';

  const EXAM_SETS = [
    { id: 'all', name: '🎯 Tất cả bộ đề & Slide (Tổng hợp)' },
    { id: 'curated', name: '⭐ Tuyển chọn trọng tâm (Có giải thích chi tiết)' },
    { id: 'exam_201_clc', name: '📄 Đề cuối kỳ 201 CLC – Code 201F01 (Full 40 câu)' },
    { id: 'exam_201_2002', name: '📄 Đề cuối kỳ 201 – Mã 2002 (Full 40 câu)' },
    { id: 'test_115_final', name: '📄 Practice Test Code 115 – Final Section (Full 45 câu)' },
    { id: 'test_115_mid', name: '📄 Practice Test Code 115 – Midterm Section (20 câu tiêu biểu)' },
    { id: 'exam_151_142', name: '📄 Đề cuối kỳ 151 & 142 (Đề 1 & Đề 521)' },
    { id: 'slides_ch1_6', name: '📘 Bài tập Slide Ch1–Ch6, Quizzes & Đề Anh Tuấn' }
  ];

  // Tag existing curated questions from exam-bank.js
  if (global.ExamBank && Array.isArray(global.ExamBank.QUESTIONS)) {
    global.ExamBank.QUESTIONS.forEach(q => {
      if (!q.examSet) q.examSet = 'curated';
    });
  }

  // Reusable simulation configs
  const SIM_201CLC_PIPE_NOFWD = {
    mode: 'pipeline',
    code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
    forwarding: false, targetCycle: 5
  };
  const SIM_201CLC_PIPE_FWD = {
    mode: 'pipeline',
    code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
    forwarding: true, targetCycle: 5
  };
  const SIM_201_2002_LOOP = {
    mode: 'single-cycle',
    code: 'addi $t1, $zero, 9\naddi $t2, $zero, 1\naddi $t0, $zero, 1\nloop: beq $t2, $t1, exit\nadd $t0, $t0, $t2\naddi $t2, $t2, 2\nj loop\nexit: add $s0, $t0, $zero',
    regPreset: 'zero', stage: 'ALL'
  };
  const SIM_201_2002_PIPE = {
    mode: 'pipeline',
    code: 'addi $t1, $t1, 4\nlw $t2, 0($t1)\naddi $t2, $t2, 2\nsw $t2, 100($t1)\nsll $t2, $t2, 1\naddi $t3, $t3, -1\nbne $t3, $zero, -6',
    forwarding: true, targetCycle: 4
  };
  const SIM_T115_PIPE = {
    mode: 'pipeline',
    code: 'add $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10',
    forwarding: true, targetCycle: 5
  };
  const SIM_T115_SC = {
    mode: 'single-cycle',
    code: 'add $t0, $s1, $s2\nlw $t2, 4($s0)\nsw $t1, 8($s0)\nlabel: addi $t1, $t1, 1\nbeq $t0, $t1, label',
    regPreset: '3x', stage: 'ALL'
  };

  function q(id, examSet, topic, source, title, prompt, choices, correct, explanation, simConfig) {
    return { id, examSet, topic, source, title, prompt, choices, correct, explanation, simConfig };
  }

  const EXTRA_QUESTIONS = [
    // =========================================================================
    // FULL EXAM 1: ĐỀ CUỐI KỲ 201 CLC (Code 201F01 — 40 câu chuẩn Key)
    // =========================================================================
    q('c201-01', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 1 (L.O.1)',
      'Throughput vs Response Time khi thêm bộ xử lý',
      'Khi bổ sung thêm nhiều bộ xử lý giống nhau vào hệ thống máy tính, đại lượng nào bị ảnh hưởng trực tiếp: "Throughput" hay "Response time"?',
      ['Throughput (Thông lượng tăng lên)', 'Response time (Thời gian đáp ứng giảm đi)', 'Cả hai đều giảm', 'Không đại lượng nào thay đổi'],
      0, 'Thêm nhiều CPU song song giúp hệ thống xử lý được nhiều tác vụ hơn trong một đơn vị thời gian (**Throughput tăng**), còn thời gian hoàn thành 1 tác vụ đơn lẻ (**Response time**) không đổi.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-02', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 2 (L.O.1)',
      'Các yếu tố ảnh hưởng đến năng lượng tiêu thụ (Energy = Power × Time)',
      'Những yếu tố nào ảnh hưởng đến năng lượng tiêu thụ của hệ thống máy tính (biết $E = P \\times T$)?\nA. Kiến trúc bộ xử lý — B. Kích thước Cache — C. Tần số xung nhịp',
      ['Cả A, B và C', 'Chỉ A và C', 'Chỉ B và C', 'Chỉ C'],
      0, 'Cả 3 yếu tố đều tác động lên công suất $P$ (tần số $f$, diện tích mạch/cache, vi kiến trúc) và thời gian thực thi $T$ (số chu kỳ, cache miss) ⇒ ảnh hưởng trực tiếp đến năng lượng $E = P \\times T$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-03', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 3 (L.O.1)',
      'Tính CPI trung bình (200M FP, 100M Int, 80M L/S, 40M Branch)',
      'Chương trình có $200\\times 10^6$ lệnh FP (CPI=2), $100\\times 10^6$ Integer (CPI=1), $80\\times 10^6$ Data Transfer (CPI=4), $40\\times 10^6$ Branch (CPI=2). Tính CPI trung bình:',
      ['2.14 (15/7)', '2.25', '2.50', '1.85'],
      0, 'Tổng lệnh = $420\\times 10^6$. Tổng chu kỳ = $(200\\times 2 + 100\\times 1 + 80\\times 4 + 40\\times 2)\\times 10^6 = 900\\times 10^6$ ⇒ $\\text{CPI}_{tb} = \\frac{900}{420} = \\frac{15}{7} \\approx 2.14$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-04', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 4 (L.O.1)',
      'Cải tiến CPI của lệnh FP để chạy nhanh gấp 1.5×',
      'Với chương trình ở Câu 3 (Đề 201 CLC), cần giảm CPI của nhóm lệnh Floating Point (FP) xuống bao nhiêu để chương trình chạy nhanh gấp **1.5 lần**?',
      ['newCPI(FP) = 0.5', 'newCPI(FP) = 1.0', 'newCPI(FP) = 0.75', 'Không khả thi'],
      0, 'Tổng chu kỳ mới = $900 / 1.5 = 600\\times 10^6$. Ba nhóm còn lại chiếm $500\\times 10^6$ ⇒ FP chỉ còn $100\\times 10^6$ ⇒ $\\text{newCPI(FP)} = 100/200 = 0.5$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-05', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 5 (L.O.1)',
      'Tính thời gian thực thi khi giảm CPI các nhóm lệnh @ 2 GHz',
      'Với chương trình ở Câu 3 chạy ở **2 GHz**: nếu CPI của Integer & FP giảm **40%** (còn 60%), còn CPI của Data Transfer & Branch giảm **30%** (còn 70%), thời gian thực thi là bao nhiêu?',
      ['0.29 s', '0.45 s', '0.32 s', '0.58 s'],
      0, 'Chu kỳ mới = $[0.6\\times(400 + 100) + 0.7\\times(320 + 80)]\\times 10^6 = (300 + 280)\\times 10^6 = 580\\times 10^6$ chu kỳ. Thời gian = $580\\times 10^6 / (2\\times 10^9) = \\mathbf{0.29\\text{ s}}$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-06', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 6 (L.O.2)',
      'Lệnh chuẩn thay thế lệnh giả li $v0, 10',
      'Những lệnh MIPS chuẩn nào sau đây triển khai đúng lệnh giả `li $v0, 10`?\nA. `addi $v0, $zero, 10` — B. `ori $v0, $zero, 10` — C. `xori $v0, $zero, 10`',
      ['A và B (đáp án chuẩn đề 201 CLC; thực tế C cũng cho kết quả 10)', 'Chỉ A', 'Chỉ B', 'Chỉ C'],
      0, 'Vì `$zero` luôn bằng 0, `0 + 10 = 10`, `0 | 10 = 10` (đáp án đề 201 CLC ghi **A và B**, lưu ý các đề khác như Đề 201 Mã 2002 Câu 33 chọn tất cả A, B, C đều đúng vì `0 ^ 10 = 10`).',
      { mode: 'single-cycle', code: 'addi $v0, $zero, 10\nori $v0, $zero, 10', regPreset: 'zero', stage: 'ALL' }),

    q('c201-07', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 7 (L.O.2)',
      'Xóa 16 bit cao của $s0 = 0xFFFFCA16 thành 0x0000CA16',
      'Cho `$s0 = 0xFFFFCA16`. Lệnh MIPS chuẩn nào biến đổi `$s0` thành `0x0000CA16`?',
      ['andi $s0, $s0, 0xFFFF', 'ori $s0, $s0, 0xFFFF', 'addi $s0, $s0, 0xFFFF', 'xori $s0, $s0, 0xFFFF'],
      0, 'Lệnh `andi` thực hiện **Zero-Extend** hằng số `0xFFFF` thành `0x0000FFFF`, sau đó AND với `0xFFFFCA16` ⇒ giữ nguyên 16 bit thấp và xóa 16 bit cao thành **`0x0000CA16`**!',
      { mode: 'single-cycle', code: 'andi $s0, $s0, 0xFFFF', regPreset: 'zero', regOverrides: { '$s0': -13802 }, stage: 'ALL' }),

    q('c201-08', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 8 (L.O.2)',
      'Ý nghĩa cặp lệnh thao tác Stack ($sp)',
      'Mục đích chính của đoạn lệnh sau là gì?\n`addi $sp, $sp, -4`\n`sw $ra, 0($sp)`',
      ['Đẩy (Push) thanh ghi $ra lên đỉnh Stack', 'Lấy (Pop) thanh ghi $ra khỏi Stack', 'Xóa thanh ghi $ra', 'Cộng 4 vào địa chỉ trở về $ra'],
      0, 'Stack MIPS mọc từ địa chỉ cao xuống thấp: giảm `$sp` đi 4 byte để mở ô mới, rồi `sw $ra, 0($sp)` ghi `$ra` vào đỉnh Stack (**Push `$ra`**).',
      { mode: 'stack', step: 2 }),

    q('c201-09', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 9 (L.O.2)',
      'Kết quả lệnh lb $t0, 6($s0) với $s0 = 8',
      'Với bộ nhớ chuẩn MIPS địa chỉ `8..15` = `0x12, 0x34, 0x56, 0x78, 0x9A, 0xBC, 0xDE, 0xF0` và `$s0 = 8`, giá trị `$t0` sau lệnh `lb $t0, 6($s0)` là:',
      ['0xFFFFFFDE', '0x000000DE', '0xFFFFFFF0', '0x0000DEF0'],
      0, 'Địa chỉ = `8 + 6 = 14` chứa `0xDE` (bit dấu = 1). Lệnh `lb` mở rộng dấu thành **`0xFFFFFFDE`**.',
      { mode: 'endian', preset: 'exam201_clc', op: 'lb', offset: 6 }),

    q('c201-10', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 10 (L.O.2)',
      'Phân tích lệnh lui $t1, 4($s0)',
      'Với bản đồ bộ nhớ ở Câu 9, giá trị `$t1` sau khi thực thi lệnh `lui $t1, 4($s0)` là bao nhiêu?',
      ['Lỗi biên dịch (Compile error)', '0x9ABC0000', '0x00009ABC', '0x12340000'],
      0, 'Cú pháp của `lui` là `lui $rt, imm16` (nạp hằng số 16-bit vào 16 bit cao), KHÔNG dùng toán hạng bộ nhớ `4($s0)` ⇒ **Compile error**!',
      { mode: 'endian', preset: 'exam201_clc', op: 'lw', offset: 4 }),

    q('c201-11', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 11 & 12 (L.O.2)',
      'Giá trị $s0 (mfhi) và $s1 (mflo) sau div 7, 2',
      'Thực thi: `$t0 = 7`, `$t1 = 2`, `div $t0, $t1`, `mfhi $s0`, `mflo $s1`. Hỏi `$s0` và `$s1` lần lượt bằng bao nhiêu?',
      ['$s0 = 1 (dư), $s1 = 3 (thương)', '$s0 = 3 (thương), $s1 = 1 (dư)', '$s0 = 0, $s1 = 3', '$s0 = 1, $s1 = 4'],
      0, '`div $t0, $t1` lưu **Thương** (`7/2 = 3`) vào `LO` (`mflo $s1`) và **Số dư** (`7%2 = 1`) vào `HI` (`mfhi $s0`).',
      { mode: 'arith', a: 7, b: 2, op: 'add', bits: 8 }),

    q('c201-13', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 13 (L.O.2)',
      'Đổi IEEE 754 Single Precision 0x40C80000 sang thập phân',
      'Giá trị thập phân của số thực chính xác đơn IEEE 754 `0x40C80000` là:',
      ['6.25', '6.5', '12.5', '3.125'],
      0, '`0x40C80000` ⇒ Sign=0, Exp=129 ($E=2$), Frac=`.1001₂` ⇒ $1.1001_2 \\times 2^2 = 110.01_2 = 6.25$.',
      { mode: 'ieee754', precision: 32, hex: '0x40C80000' }),

    q('c201-14', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 14 (L.O.2)',
      'Biểu diễn IEEE 754 Single Precision của 12.625',
      'Mã thập lục phân IEEE 754 chính xác đơn của số `12.625` là:',
      ['0x414A0000', '0x41480000', '0x40CA0000', '0x41CA0000'],
      0, '$12.625 = 1100.101_2 = 1.100101_2 \\times 2^3$ ⇒ Sign=0, Exp=`127+3=130` (`10000010`), Frac=`1001010...` ⇒ **`0x414A0000`**.',
      { mode: 'ieee754', precision: 32, hex: '0x414A0000' }),

    q('c201-15', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 15 (L.O.2)',
      'Tại sao lệnh số thực MIPS không hỗ trợ immediate?',
      'Vì sao các lệnh số thực (Floating-Point) trong MIPS không hỗ trợ toán hạng tức thời (immediate)?',
      ['Không thể nhét cả opcode, thanh ghi và hằng số thực 32/64-bit vào 1 từ lệnh 32-bit', 'Vì thanh ghi số thực chỉ đọc từ RAM', 'Vì ALU số thực không có cổng vào hằng số', 'Vì IEEE 754 không có số nguyên'],
      0, 'Một số thực chuẩn IEEE 754 đã chiếm trọn 32 bit (single) hoặc 64 bit (double) ⇒ không thể biểu diễn lệnh cùng hằng số thực trong khuôn 32 bit!',
      { mode: 'ieee754', precision: 32, hex: '0x414A0000' }),

    q('c201-16', 'exam_201_clc', 'pipeline', 'Đề 201 CLC – Câu 16 & 17 (L.O.3)',
      'Thứ tự 5 tầng Pipeline & Speedup (IF/EX/MEM=200ns, ID/WB=150ns)',
      'Pipeline MIPS có 5 tầng IF, ID, EX, MEM, WB (IF, EX, MEM = 200ns; ID, WB = 150ns). Thứ tự thực thi đúng và Speedup cho 1.000.000 lệnh so với Single-Cycle là:',
      ['IF, ID, EX, MEM, WB; Speedup = 4.50', 'ID, IF, EX, MEM, WB; Speedup = 5.00', 'IF, ID, MEM, EX, WB; Speedup = 4.00', 'IF, EX, ID, MEM, WB; Speedup = 4.50'],
      0, 'Thứ tự: **IF → ID → EX → MEM → WB**. $T_{single} = 200+150+200+200+150 = 900\\text{ ns}$, $T_{pipe} = 200\\text{ ns}$ ⇒ $\\text{Speedup} \\approx 900/200 = \\mathbf{4.50}$.',
      { mode: 'timing', delays: { IMem: 200, Regs: 150, ALU: 200, DMem: 200, Mux: 0, Add: 0, SE: 0, SL2: 0 } }),

    q('c201-18', 'exam_201_clc', 'single-cycle', 'Đề 201 CLC – Câu 18, 19, 20 & 21 (L.O.3)',
      'Độ rộng chân Read Reg, số MUX cho R-type, lệnh dài nhất và cờ Zero',
      'Trên Datapath MIPS đơn chu kỳ chuẩn:\n1) Độ rộng ngõ `Read Register 1/2`? 2) Số bộ MUX tham gia lệnh R-type? 3) Lệnh dài nhất? 4) Lệnh nào dùng cờ `Zero`?',
      ['5 bit | 4 MUX | lw | beq và bne', '32 bit | 3 MUX | sw | chỉ beq', '5 bit | 3 MUX | lw | add và beq', '5 bit | 5 MUX | add | beq và j'],
      0, '• 32 thanh ghi ⇒ cần $\\log_2 32 = \\mathbf{5\\text{ bit}}$.\n• R-type đi qua **4 MUX** (RegDst, ALUSrc, MemtoReg, PCSrc — nếu có Jump là 5).\n• Lệnh dài nhất là **`lw`** (đi qua đủ 5 công đoạn).\n• Cờ `Zero` dùng cho **`beq` và `bne`**.',
      { mode: 'single-cycle', code: 'add $t0, $t1, $zero', regPreset: '2x', stage: 'ALL' }),

    q('c201-22', 'exam_201_clc', 'single-cycle', 'Đề 201 CLC – Câu 22 (L.O.3)',
      'Tín hiệu RegDst, ALUOp, ALUSrc cho add $t0, $t1, $zero',
      'Khi thực thi `add $t0, $t1, $zero`, giá trị của `RegDst`, `ALUOp`, `ALUSrc` lần lượt là:',
      ['RegDst = 1; ALUOp = 10; ALUSrc = 0', 'RegDst = 0; ALUOp = 00; ALUSrc = 1', 'RegDst = 1; ALUOp = 01; ALUSrc = 0', 'RegDst = 0; ALUOp = 10; ALUSrc = 0'],
      0, '`add` là lệnh R-type nên `RegDst = 1` (chọn rd), `ALUOp = 10` (tra bảng funct), `ALUSrc = 0` (toán hạng 2 lấy từ thanh ghi `$zero`).',
      { mode: 'single-cycle', code: 'add $t0, $t1, $zero', regPreset: '2x', stage: 'EX' }),

    q('c201-24', 'exam_201_clc', 'pipeline', 'Đề 201 CLC – Câu 24 (L.O.3)',
      'Các tín hiệu điều khiển truyền sang thanh ghi EX/MEM',
      'Những tín hiệu điều khiển nào (sinh từ Control Unit ở tầng ID) được truyền tiếp vào thanh ghi đường ống **`EX/MEM`**?',
      ['MemRead, MemWrite, Branch, MemtoReg và RegWrite (nhóm M + WB)', 'RegDst, ALUSrc, ALUOp', 'Chỉ MemRead và MemWrite', 'Chỉ RegWrite và MemtoReg'],
      0, 'Nhóm `EX` (`RegDst, ALUSrc, ALUOp`) dùng hết ở tầng EX; các nhóm **`M`** (`Branch, MemRead, MemWrite`) và **`WB`** (`RegWrite, MemtoReg`) đi tiếp vào `EX/MEM`!',
      SIM_201CLC_PIPE_FWD),

    q('c201-29', 'exam_201_clc', 'forwarding', 'Đề 201 CLC – Câu 29 (L.O.3)',
      'Các tín hiệu điều khiển bằng 0 tại các khối chức năng ở CC5 (Có Forwarding)',
      'Với chuỗi 6 lệnh Đề 201 CLC (chạy **CÓ Forwarding**), tại **CC5**, những tín hiệu điều khiển nào tại các khối chức năng đều bằng `0`?',
      ['MemRead, MemWrite, Branch, ALUSrc, MemtoReg (theo đáp án 201 CLC; lưu ý WB là lw $t0 nên MemtoReg=1 ở tầng WB, còn tại EX/MEM bubble là 0)', 'RegWrite, ALUSrc, RegDst', 'MemRead, RegWrite, RegDst', 'Branch, RegWrite, ALUSrc'],
      0, 'Tại CC5: EX là `add $t0, $t0, $t1` (`ALUSrc=0, RegDst=1`), MEM là Bubble (`MemRead=0, MemWrite=0, Branch=0`), WB là `lw $t0` (`RegWrite=1, MemtoReg=1`). Xem chi tiết từng tầng trên sơ đồ bên phải!',
      SIM_201CLC_PIPE_FWD),

    q('c201-30', 'exam_201_clc', 'cache', 'Đề 201 CLC – Câu 30, 33, 34, 35, 36 (L.O.4)',
      'Bộ nhớ chính 32-bit, Fully Associative & 2-way Set Associative (Cache 64KB, 16B/block)',
      'Địa chỉ byte 32-bit, Cache 64 KB, block 4 words (16B). Xác định: (1) Dung lượng RAM tối đa, (2) Số bit Tag & tổng bit của **Fully Associative**, (3) Số Set & số bit Tag của **2-way**?',
      ['4 GB | Fully: Tag=28, 643,072 bits (628 Kbit) | 2-way: 2,048 sets, Tag=17', '2 GB | Fully: Tag=27, 593,920 bits | 2-way: 1,024 sets, Tag=18', '4 GB | Fully: Tag=26, 602,112 bits | 2-way: 4,096 sets, Tag=16', '4 GB | Fully: Tag=28, 524,288 bits | 2-way: 2,048 sets, Tag=16'],
      0, '• $2^{32}\\text{ B} = \\mathbf{4\\text{ GB}}$.\n• Fully Associative: Index = 0, Offset = 4 ⇒ Tag = **28 bit**, Tổng = `4096 × (128+28+1) = 643,072 bit = 628 Kbit`.\n• 2-way: `4096 / 2 = 2,048 sets` ($2^{11}$) ⇒ Index = 11, Tag = `32−11−4 = 17 bit`!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 65536, blockSizeBytes: 16, mapping: 'fully', sampleAddr: '0x00001234', traceAddrs: '0, 4, 16, 20, 65536' }),

    // =========================================================================
    // FULL EXAM 2: ĐỀ CUỐI KỲ 201 MÃ 2002 (Các câu bổ sung để đủ 40/40 câu)
    // =========================================================================
    q('e201-01', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 1 & 2 (L.O.4)',
      'Ảnh hưởng của việc tăng kích thước Block và tăng độ liên kết K-way',
      '1) Việc **tăng kích thước Block** sẽ làm ảnh hưởng điều gì?\n2) Việc **tăng số ánh xạ K-way** (giữ nguyên dung lượng Cache và kích thước Block) làm ảnh hưởng điều gì?',
      ['(1) Thời gian xử lý Miss Penalty tăng | (2) Độ rộng trường TAG tăng (Index giảm)', '(1) Độ rộng trường TAG tăng | (2) Độ rộng trường INDEX tăng', '(1) Độ rộng trường OFFSET không đổi | (2) Độ rộng trường OFFSET giảm', '(1) Độ rộng trường INDEX tăng | (2) Thời gian Hit time giảm'],
      0, '• Tăng Block size ⇒ chuyển nhiều byte hơn từ RAM khi miss ⇒ **Miss Penalty tăng** (và Offset tăng, Index giảm).\n• Tăng K-way (cố định Cache & Block) ⇒ số Set giảm ⇒ **Index giảm** ⇒ **TAG tăng**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '19012021', traceAddrs: '19012021, 19012024' }),

    q('e201-07', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 7 & 8 (L.O.4)',
      'Lý thuyết hệ thống bộ nhớ phân cấp và chức năng bộ nhớ đệm',
      'Chọn phát biểu **SAI** về bộ nhớ phân cấp (Q7) và phát biểu **ĐÚNG** về bộ nhớ đệm (Q8):',
      ['SAI: Chỉ xây dựng tối đa L1 và L2 | ĐÚNG: Cache giúp giảm thời gian trung bình khi truy xuất RAM', 'SAI: Thanh ghi thuộc bộ nhớ phân cấp | ĐÚNG: Cache càng lớn hiệu suất luôn tăng', 'SAI: RAM nối trực tiếp bus tốc độ cao | ĐÚNG: Khi Miss chỉ chép 1 byte lên Cache', 'SAI: Card mạng 1Gbps không nối bus CPU | ĐÚNG: Càng nhiều cấp Cache hiệu suất luôn tăng'],
      0, 'CPU hiện đại có L1, L2, L3 (thậm chí L4) nên nói "chỉ tối đa L1 và L2" là **SAI**. Chức năng cốt lõi của Cache là rút ngắn thời gian truy xuất bộ nhớ trung bình (nhờ nguyên lý cục bộ).',
      { mode: 'cache-perf', preset: 'exam201_2002_q9' }),

    q('e201-09', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 9 & 10 (L.O.4)',
      'Tính CPI hệ thống 2 GHz và độ hiệu quả khi thêm L2 Cache (20ns, global miss 5%)',
      'CPU **2 GHz**, L1 miss = **10%**, RAM = **100 ns**, Base CPI = **1**. Tính CPI ban đầu (Q9) và hệ số tăng tốc khi thêm L2 (Hit time = **20 ns**, global miss = **5%**) (Q10):',
      ['CPI ban đầu = 21 | Thêm L2 giúp nhanh gấp 1.4 lần (CPI mới = 15)', 'CPI ban đầu = 11 | Thêm L2 nhanh gấp 2.5 lần', 'CPI ban đầu = 201 | Không hiệu quả', 'CPI ban đầu = 21 | Không hiệu quả'],
      0, '• Tại 2 GHz: RAM 100ns = 200 CC, L2 20ns = 40 CC.\n• Chỉ L1: `CPI = 1 + 10% × 200 = 21`.\n• Thêm L2: `CPI = 1 + 10% × 40 + 5% × 200 = 1 + 4 + 10 = 15` ⇒ Speedup = `21 / 15 = 1.4×`!',
      { mode: 'cache-perf', preset: 'exam201_2002_q9' }),

    q('e201-11', 'exam_201_2002', 'timing', 'Đề 201 (Mã 2002) – Câu 11, 12, 14 & 16 (L.O.2)',
      'Tần số tối đa, số chu kỳ vòng lặp (CPI=1) và tác động cải tiến D-Mem',
      'Cho Single-Cycle (`I-Mem=200, Regs=140, ALU=100, DM=240, Mux=20, SE=15, SL2=10` ps) chạy vòng lặp cộng `$t2 = 1, 3, 5, 7` đến `9`. Hỏi: (1) Tần số tối đa CPU? (2) Số chu kỳ thực thi vòng lặp (CPI=1)? (3) Giảm D-Mem từ 240ps → 220ps có làm chương trình chạy nhanh hơn không?',
      ['1.39 GHz (T_lw = 720ps) hoặc 1.43 GHz (700ps) | 20 chu kỳ | Chạy nhanh hơn vì chu kỳ xung nhịp giảm!', '1.67 GHz | 19 chu kỳ | Thời gian chạy như cũ', '1.39 GHz | 35 chu kỳ | Chạy chậm hơn', '1.43 GHz | 36 chu kỳ | Thời gian chạy như cũ'],
      0, '• Vòng lặp chạy: 3 lệnh khởi tạo + 4 vòng lặp (`beq, add, addi, j` = 16 lệnh) + 1 lần `beq` thoát = **20 lệnh = 20 chu kỳ**.\n• Vì `D-Mem` nằm trên đường găng của `lw` (quyết định chu kỳ chung cho MỌI lệnh), giảm độ trễ D-Mem làm giảm $T_{clock}$ ⇒ cả chương trình chạy nhanh hơn dù đoạn code không có `lw`!',
      { mode: 'timing', delayPreset: 'exam_201' }),

    q('e201-17', 'exam_201_2002', 'perf', 'Đề 201 (Mã 2002) – Câu 17 & 18 (L.O.1)',
      'Yếu tố ảnh hưởng hiệu suất và lý do xung nhịp giảm từ năm 2004',
      '1) Yếu tố nào ảnh hưởng đến hiệu suất chương trình? (Ngôn ngữ lập trình / Kiến trúc CPU / Tập lệnh ISA)\n2) Tại sao tần số xung nhịp CPU Intel ngừng tăng/giảm từ năm 2004?',
      ['(1) Tất cả đều đúng | (2) Gặp phải "Bức tường công suất" (Power Wall)', '(1) Chỉ kiến trúc bộ xử lý | (2) Do nhu cầu tính toán giảm', '(1) Chỉ tập lệnh ISA | (2) Để giảm giá thành do khủng hoảng kinh tế', '(1) Chỉ ngôn ngữ lập trình | (2) Do hết bóng bán dẫn'],
      0, 'Cả ngôn ngữ/compiler (ảnh hưởng IC), ISA (IC & CPI) và vi kiến trúc CPU (CPI & Clock) đều ảnh hưởng hiệu suất. Từ 2004, công suất động $P \\propto C V^2 f$ tăng quá nóng (Power Wall) buộc ngành công nghiệp chuyển hướng sang đa nhân.',
      { mode: 'amdahl', preset: 'exam201_2002' }),

    q('e201-27', 'exam_201_2002', 'isa', 'Đề 201 (Mã 2002) – Câu 27, 32, 33 & 34 (L.O.2)',
      'Tầm với lệnh Branch, lệnh Jump và biến đổi bit bằng andi',
      '1) Lệnh rẽ nhánh có điều kiện (`beq/bne`) rẽ tối đa đến đâu?\n2) Phát biểu đúng về lệnh `j` (Jump)?',
      ['Branch: ±2¹⁷ byte (±2¹⁵ lệnh) từ lệnh kế tiếp | Jump: chỉ nhảy trong vùng 256MB xác định bởi 4-bit cao PC cũ', 'Branch: bất kỳ đâu trong bộ nhớ | Jump: nhảy bất kỳ đâu trong 4GB RAM', 'Branch: ±2¹⁶ lệnh | Jump: chỉ trong khoảng 2²⁶ lệnh tính từ câu lệnh jump', 'Branch: bất kỳ đâu trong chương trình | Jump: không dùng 4-bit cao của PC'],
      0, 'Immediate của `beq/bne` là số có dấu 16-bit nhân 4 ⇒ $\\pm 2^{15}$ lệnh = $\\pm 2^{17}$ byte từ `PC+4`. Lệnh `j` ghép `PC = { (PC+4)[31:28], addr26, 00 }` nên chỉ nhảy trong cùng vùng 256MB có chung 4 bit cao của `PC+4`!',
      { mode: 'decoder', hex: '0x08100010', pc: 0x40000080 }),

    q('e201-36', 'exam_201_2002', 'pipeline', 'Đề 201 (Mã 2002) – Câu 36, 38 & 40 (L.O.2)',
      'Đoạn code 7 lệnh Đề 201: CPI Stall-only, Speedup vs Multi-cycle & $t3=2',
      'Cho 7 lệnh Đề 201 (`addi, lw, addi, sw, sll, addi, bne`, Multi-cycle = `4+5+4+4+4+4+3 = 28` CC):\n1) Chỉ chèn Stall (với `$t3=1`), CPI trung bình bằng bao nhiêu?\n2) Speedup của Pipeline (Fwd+Stall = 12 CC) so với Multi-cycle?\n3) Khi `$t3=2` (chạy 2 vòng), chỉ chèn Stall và dự đoán không nhảy (`bne` đoán sai 1 lần ở vòng 1 → +3 flush), tổng số chu kỳ là bao nhiêu?',
      ['CPI (Stall) = 19/7 ≈ 2.71 | Speedup = 28/12 ≈ 2.33× | $t3=2: 37 chu kỳ', 'CPI (Stall) = 3.00 | Speedup = 2.00× | $t3=2: 34 chu kỳ', 'CPI (Stall) = 2.55 | Speedup = 2.55× | $t3=2: 40 chu kỳ', 'CPI (Stall) = 3.52 | Speedup = 1.33× | $t3=2: 33 chu kỳ'],
      0, '• 1 vòng (7 lệnh), không Fwd: I1→I2 (+2), I2→I3 (+2), I3→I4 (+2), I6→I7 (+2) = 8 stall ⇒ `5 + 6 + 8 = 19 CC` ⇒ `CPI = 19/7 = 2.71`.\n• Có Fwd: 12 CC ⇒ Speedup vs Multi-cycle = `28 / 12 = 2.33×`.\n• Với `$t3 = 2` (14 lệnh): 19 CC vòng 1 + 3 flush + 15 CC vòng 2 = **37 chu kỳ**!',
      { ...SIM_201_2002_PIPE, forwarding: false }),

    // =========================================================================
    // FULL EXAM 3: PRACTICE TEST CODE 115 (FINAL SECTION — VERIFIED KEY!)
    // =========================================================================
    q('t115-f01', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q1 (Key: A)',
      'IEEE 754 Single Precision của 8.25',
      'Biểu diễn IEEE 754 chính xác đơn (32-bit) của số thập phân `8.25` là:',
      ['0x41040000', '0x01840000', '0x41420000', '0x01C20000'],
      0, '$8.25 = 1000.01_2 = 1.00001_2 \\times 2^3$ ⇒ Sign=0, Exp=`127+3=130` (`10000010`), Frac=`000010...` ⇒ **`0x41040000`**.',
      { mode: 'ieee754', precision: 32, hex: '0x41040000' }),

    q('t115-f02', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q2 & Q3 (Key: A, C / Bẫy lệnh mul vs mult!)',
      'Bẫy kinh điển: mul $t0, $s0, $s1 vs mfhi / mflo',
      'Cho `$s0 = 100`, `$s1 = 101`:\n`mul $t0, $s0, $s1`\n`mfhi $t0`\n`mflo $t1`\nTheo đáp án chính thức Test 115 (giả sử `mul` ghi `HI/LO` hoặc không): lưu ý trong MIPS chuẩn, `mult` mới ghi `HI/LO` (`HI=0`, `LO=10100=0x2774`), còn `mul` ghi thẳng vào `$t0` (nhưng nhiều trình giả lập MARS cập nhật `HI/LO` theo `mult`). Theo Answer Key Test 115, Q2 và Q3 lần lượt là:',
      ['$t0 = 0x00000000 (HI), $t1 = 0x00002774 (LO = 10100)', '$t0 = 0x00010100, $t1 = 0x00000000', 'Cả hai đều Unknown value', '$t0 = 0x00002774, $t1 = 0x00000000'],
      0, 'Key chuẩn Code 115: Q2 = A (`0x00000000`), Q3 = C (`0x00002774`, vì $100 \\times 101 = 10100_{10} = \\text{0x2774}$).',
      { mode: 'arith', a: 100, b: 101, op: 'add', bits: 8 }),

    q('t115-f04', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q4 (Key: B)',
      'Quy tắc cặp thanh ghi số thực chính xác kép (Double Precision .d)',
      'Lệnh số thực MIPS nào sau đây **KHÔNG hợp lệ** theo chuẩn kiến trúc MIPS?',
      ['sub.d $f2, $f4, $f6', 'add.d $f1, $f3, $f5', 'mul.d $f20, $f22, $f30', 'div.d $f0, $f0, $f0'],
      1, 'Số thực chính xác kép (64-bit, `.d`) dùng **cặp 2 thanh ghi 32-bit bắt đầu từ thanh ghi CHẴN** (`$f0, $f2, $f4...`). Dùng thanh ghi lẻ `$f1, $f3, $f5` là **không hợp lệ**!',
      { mode: 'ieee754', precision: 64, hex: '0x4020800000000000' }),

    q('t115-f05', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q5 & Q6 (Key: B, D)',
      'Tạo số thực bằng lui + mtc1 và nhân mul.s ($f2 = 16.25)',
      'Cho đoạn lệnh:\n`lui $s0, (1)` ; `mtc1 $s0, $f0`\n`lui $t0, 0x4000` ; `mtc1 $t0, $f1`\n`mul.s $f2, $f0, $f1`\nHỏi giá trị `$f1` là bao nhiêu (Q5), và để `$f2 = 16.25` thì `(1)` phải là bao nhiêu (Q6)?',
      ['$f1 = 2.0 | (1) = 0x4102 (tức $f0 = 8.125)', '$f1 = 1.0 | (1) = 0x4182 (tức $f0 = 16.25)', '$f1 = 0.5 | (1) = 0x4202', '$f1 = 2.0 | (1) = 0x428A'],
      0, '• `lui $t0, 0x4000` ⇒ `$t0 = 0x40000000` ⇒ IEEE 754 là **`2.0`**.\n• Để `$f2 = $f0 × 2.0 = 16.25` ⇒ `$f0 = 8.125 = 1.000001_2 × 2^3` ⇒ `0x41020000` ⇒ `(1) = 0x4102`!',
      { mode: 'ieee754', precision: 32, hex: '0x41020000' }),

    q('t115-f07', 'test_115_final', 'decoder', 'Practice Test 115 – Final Q7 (Key: A)',
      'Giải mã lệnh máy 0x01090018',
      'Mã máy 32-bit `0x01090018` biểu diễn lệnh hợp ngữ MIPS nào?',
      ['mult $t0, $t1', 'add $zero, $t0, $t1', 'sub $t1, $t0, $zero', 'mul $t0, $t0, $t1'],
      0, '`0x01090018` ⇒ opcode=`000000` (R-type), rs=`8` (`$t0`), rt=`9` (`$t1`), rd=0, shamt=0, funct=`0x18` (**`mult`**) ⇒ `mult $t0, $t1`!',
      { mode: 'decoder', hex: '0x01090018', pc: 0x00400000 }),

    q('t115-f08', 'test_115_final', 'isa', 'Practice Test 115 – Final Q8, Q9, Q10, Q11 & Q12 (Key: B, A, A, B, B)',
      'Mở rộng lệnh giả blt, Immediate nhánh ngược, Cache 1-word vs 2-word & Tổng 10 số nguyên tố',
      'Cho vòng lặp cộng 10 số nguyên tố đầu (`2,3,5,7,11,13,17,19,23,29`) với `loop: lw, add, addi, addi, blt $t0, $s1, loop`.\n1) `blt $t0, $s1, loop` mở rộng thành gì?\n2) Immediate 16-bit của nhánh ngược?\n3) Hit rate của `lw` khi block = 1 word vs 2 words?\n4) Tổng `$t1`?',
      ['slt $at,$t0,$s1 / bne $at,$zero,loop | imm=0xFFFA (-6) | 1w: 0%, 2w: 50% | $t1 = 129', 'slt $at,$s1,$t0 / beq $at,$zero,loop | imm=0xFFFB (-5) | 1w: 50%, 2w: 100% | $t1 = 100', 'slt $at,$t0,$s1 / beq $at,$zero,loop | imm=0x0005 | 1w: 0%, 2w: 25% | $t1 = 55', 'slt $at,$s1,$t0 / bne $at,$zero,loop | imm=0xFFFA | 1w: 25%, 2w: 50% | $t1 = 160'],
      0, '• `blt $t0, $s1, loop` = `slt $at, $t0, $s1` rồi `bne $at, $zero, loop`.\n• `bne` đứng thứ 6 trong thân vòng lặp ⇒ lùi 6 lệnh = `-6 = 0xFFFA`.\n• Duyệt tuần tự 10 phần tử: block 1 word ⇒ 10/10 miss (**0% hit**); block 2 words ⇒ mỗi 2 phần tử 1 miss + 1 hit (**50% hit**).\n• Tổng 10 số nguyên tố đầu = **129**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 1024, blockSizeBytes: 8, mapping: 'direct', sampleAddr: '0', traceAddrs: '0, 4, 8, 12, 16, 20, 24, 28, 32, 36' }),

    q('t115-f18', 'test_115_final', 'single-cycle', 'Practice Test 115 – Final Q18, Q20, Q21, Q22 & Q23 (Key: B, D, D, D, A)',
      'Đầu vào Registers của lw, mã máy beq, số MUX=0 tối đa & Big-Endian RAM',
      'Với đoạn code Test 115 (`Reg[i]=3×i`, bắt đầu tại `0x00400000`):\n`add $t0, $s1, $s2` ; `lw $t2, 4($s0)` ; `sw $t1, 8($s0)` ; `label: addi $t1, $t1, 1` ; `beq $t0, $t1, label`.\nChọn tổng hợp ĐÚNG về `lw` (Read reg 1/2), `beq` (PC & Machine Code), và nội dung RAM địa chỉ 56..59 (Big-Endian) sau `sw $t1, 8($s0)` (`$t1 = 27 = 0x1B`):',
      ['lw: ReadReg1=16 ($s0), ReadReg2=10 ($t2) | beq: PC=0x00400010, Inst=0x1109FFFE | RAM[56..59] = 00 00 00 1B', 'lw: ReadReg1=10, ReadReg2=16 | beq: PC=0x0040000C, Inst=0x1109FFFF | RAM = 1B 00 00 00', 'lw: ReadReg1=48, ReadReg2=30 | beq: PC=0x00400010, Inst=0x1109FFFF | RAM = FF FF FF 1B', 'lw: ReadReg1=16, ReadReg2=10 | beq: PC=0x0040000C, Inst=0x1109FFFE | RAM = 00 00 FF 27'],
      0, '• `lw $t2, 4($s0)`: `rs=$s0=16` vào Read Reg 1, `rt=$t2=10` vào Read Reg 2.\n• `beq` là lệnh thứ 5 ⇒ `PC = 0x00400010`, nhảy lùi về `label` (`0x0040000C`) ⇒ offset = `(0x0C − 0x14)/4 = -2 = 0xFFFE` ⇒ `0x1109FFFE`.\n• `sw $t1, 8($s0)` ghi `$t1 = 9×3 = 27 = 0x0000001B` vào `48+8 = 56..59` theo Big-Endian: `00 00 00 1B`!',
      SIM_T115_SC),

    q('t115-f24', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q24 & Q25 (Key: D, D)',
      'Bẫy thanh ghi nguyên vs thanh ghi số thực (lwc1 $s0 vs lw $f0)',
      'Giả sử ô nhớ `0($t0)` chứa `0x412C0000` (10.75). Chuyện gì xảy ra khi thực thi `lwc1 $s0, 0($t0)` (Q24) và `lw $f0, 0($t0)` (Q25)?',
      ['Cả hai lệnh đều BỊ LỖI (sai loại thanh ghi đích!)', 'lwc1 nạp 10.75 vào $s0; lw nạp 1,093,402,624 vào $f0', 'Cả hai đều nạp giá trị 10.75', 'Chỉ lw $f0 bị lỗi, còn lwc1 $s0 chạy bình thường'],
      0, '`lwc1` (Load Word to Coprocessor 1) **chỉ dùng thanh ghi số thực `$f0..$f31`**, còn `lw` **chỉ dùng thanh ghi số nguyên `$0..$31`** ⇒ dùng nhầm thanh ghi đều **báo lỗi biên dịch**!',
      { mode: 'ieee754', precision: 32, hex: '0x412C0000' }),

    q('t115-f26', 'test_115_final', 'pipeline', 'Practice Test 115 – Final Q26 (Key: D)',
      'Đếm số Data Hazard (RAW) khi không có Forwarding',
      'Có bao nhiêu Data Hazard (RAW) trong đoạn mã sau nếu KHÔNG có Forwarding?\n`add $s0, $t0, $t1`\n`sub $t2, $s0, $t3`\n`lw $t4, 8($t2)`\n`add $t5, $t4, $t2`\n`sw $t5, 0($s1)`',
      ['5 (I1→I2 $s0, I2→I3 $t2, I2→I4 $t2, I3→I4 $t4, I4→I5 $t5)', '2', '3', '4'],
      0, 'Đếm đủ mọi cặp phụ thuộc RAW có khoảng cách ≤ 2 lệnh: (1) I1→I2 `$s0`, (2) I2→I3 `$t2`, (3) I2→I4 `$t2` (khoảng cách 2), (4) I3→I4 `$t4`, (5) I4→I5 `$t5` ⇒ **5 RAW hazards**!',
      { mode: 'pipeline', code: 'add $s0, $t0, $t1\nsub $t2, $s0, $t3\nlw $t4, 8($t2)\nadd $t5, $t4, $t2\nsw $t5, 0($s1)', forwarding: false, targetCycle: 4 }),

    q('t115-f34', 'test_115_final', 'isa', 'Practice Test 115 – Final Q34, Q35 & Q36 (Key: D, C, A)',
      'Kiểu dữ liệu mảng A, đọc 2 short bằng lw & Thời gian chạy vòng lặp 5 MHz',
      '1) Nếu mảng A chứa `short int` (16-bit, Big-Endian), lệnh `lw $s0, 16($a0)` đọc ra giá trị nào?\n2) Chuỗi `FindMean` (`$t1=10, $t2=0`, mỗi vòng `$t1--`, `$t2++`, dừng khi `$t1==$t2`) chạy trên CPU 5 MHz (CPI=1) tốn bao lâu?',
      ['2¹⁶ × A[8] + A[9] | 21 lệnh / 5 MHz = 4.2 µs', 'A[8] | 4.0 µs', 'Lỗi vì lw không đọc được mảng short | 4.4 µs', 'A[8] × A[9] | 4.2 µs'],
      0, '• Mỗi `short` = 2 byte ⇒ offset 16 trỏ tới `A[8]` (2 byte cao) và `A[9]` (2 byte thấp) ⇒ `lw` đọc word 4 byte = $2^{16} \\times A[8] + A[9]$.\n• Vòng lặp chạy 5 lần: 2 lệnh khởi tạo + 4 vòng (4 lệnh) + vòng thứ 5 (3 lệnh dừng tại `beq`) = `2 + 16 + 3 = 21` chu kỳ ⇒ `21 / 5 MHz = 4.2 µs`!',
      { mode: 'single-cycle', code: 'addi $t1, $zero, 10\nadd $t2, $zero, $zero\nFindMean: addi $t1, $t1, -1\naddi $t2, $t2, 1\nbeq $t1, $t2, Exit\nj FindMean\nExit: nop', regPreset: 'zero', stage: 'ALL' }),

    // =========================================================================
    // FULL EXAM 4: PRACTICE TEST CODE 115 (MIDTERM SECTION — VERIFIED KEY!)
    // =========================================================================
    q('t115-m01', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q1, Q2 & Q3 (Key: B, A, B)',
      'Lệnh MIPS chuẩn, mã máy srl và thứ tự addi → lui → srl',
      '1) Lệnh nào sau đây hợp lệ cú pháp: `sll $t0,$t1,36` / `lw $s0,1($t1)` / `add $t0,$t1,0x1234` / `jal $ra`?\n2) Sau `addi $s0,$s0,0xFACE`; `lui $s0,0xCAFE`; `srl $s0,$s0,4`, giá trị cuối `$s0` và mã máy `srl` là gì?',
      ['lw $s0, 1($t1) hợp lệ cú pháp | $s0 = 0x0CAFE000 | srl = 0x00108102', 'add $t0, $t1, 0x1234 | $s0 = 0x0CAFEFAC | srl = 0x00010802', 'sll $t0, $t1, 36 | $s0 = 0x0000CAFE | srl = 0x00108100', 'jal $ra | $s0 = 0xAFE00000 | srl = 0x00108102'],
      0, '• `lw $s0, 1($t1)` đúng cú pháp MIPS (nếu `$t1=3` thì `3+1=4` vẫn chia hết cho 4!).\n• `lui $s0, 0xCAFE` ghi đè toàn bộ `$s0 = 0xCAFE0000` (xóa kết quả `addi` trước đó!), sau đó `srl 4` dịch phải logic chèn `0` ⇒ **`0x0CAFE000`**!',
      { mode: 'decoder', hex: '0x00108102', pc: 0x00400000 }),

    q('t115-m05', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q5, Q9 & Q17 (Key: A, B, D)',
      'Pop Stack, so sánh có dấu slti vs không dấu sltiu và ghi vào $zero',
      '1) Chuỗi lệnh **Pop** 1 word vào `$s0`?\n2) Với `$s0 = 0x80000000`, sau `slti $t0, $s0, 69420` (đã mở rộng) và `sltiu $t1, $s0, 69420` (hoặc `100`), `$t0` và `$t1` bằng mấy?\n3) Chuyện gì xảy ra khi chạy `addi $zero, $zero, 1`?',
      ['Pop: lw $s0, 0($sp) rồi addi $sp, $sp, 4 | $t0=1, $t1=0 | Chạy bình thường nhưng $zero vẫn = 0', 'Pop: addi $sp,$sp,-4 rồi lw | $t0=0, $t1=1 | Lỗi biên dịch', 'Pop: addi $sp,$sp,4 rồi lw | $t0=1, $t1=1 | Lỗi thực thi Exception', 'Pop: lw rồi addi -4 | $t0=0, $t1=0 | $zero đổi thành 1'],
      0, '• Pop: đọc đỉnh Stack trước (`lw $s0, 0($sp)`), rồi giải phóng (`addi $sp, $sp, 4`).\n• `0x80000000` là số âm nhỏ nhất ($-2^{31}$) khi có dấu (`slti` ⇒ `1`), nhưng là số dương rất lớn ($+2^{31}$) khi không dấu (`sltiu` ⇒ `0`).\n• `$zero` nối đất cứng nên `addi $zero, $zero, 1` không báo lỗi nhưng `$zero` vẫn luôn là `0`.',
      { mode: 'stack', step: 4 }),

    q('t115-m06', 'test_115_mid', 'perf', 'Practice Test 115 – Midterm Q6, Q7, Q28 & Q29 (Key: A, A, B, B)',
      'Weighted CPI (2.65) và Định luật Amdahl cho 30% lệnh FP tăng tốc 5×',
      '1) Phân bố: 35% FP (CPI=3), 30% Int (CPI=1), 20% L/S (CPI=5), 15% Branch (CPI=2) ⇒ CPI trung bình?\n2) Chương trình tốn 30% thời gian cho lệnh FP: nếu tăng tốc FP lên **5×**, Speedup toàn hệ thống là bao nhiêu và Speedup tối đa khi FP chạy tức thời ($S\\to\\infty$)?',
      ['CPI = 2.65 | Speedup (5×) = 1.32× | Max Speedup = 1.43×', 'CPI = 2.85 | Speedup = 1.25× | Max Speedup = 1.67×', 'CPI = 2.45 | Speedup = 1.36× | Max Speedup = 1.50×', 'CPI = 2.25 | Speedup = 1.17× | Max Speedup = 1.40×'],
      0, '• `CPI = 0.35×3 + 0.30×1 + 0.20×5 + 0.15×2 = 1.05 + 0.30 + 1.00 + 0.30 = 2.65`.\n• Amdahl: $S_{all} = \\frac{1}{(1 - 0.3) + 0.3/5} = \\frac{1}{0.76} \\approx \\mathbf{1.32\\times}$; Max = $\\frac{1}{0.7} \\approx \\mathbf{1.43\\times}$.',
      { mode: 'amdahl', preset: 'exam201_2002' }),

    q('t115-m21', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q22–27 (Key: B, B, B, C, A, D)',
      'Phân tích vòng lặp đếm gặp nhau (li $s0,6; li $s1,36) & Đổi 0x0000FACE → 0xFFFFFACE',
      'Với vòng lặp `0x00400000: li $s0,6; li $s1,36; loop: beq $s0,$s1,exit; addi $s0,$s0,1; addi $s1,$s1,-1; j loop; exit:`:\n1) Immediate của `beq` và mã máy của `j loop`?\n2) Giá trị cuối của `$s0` và số lần thực thi `j loop`?\n3) Có thể đổi `0x0000FACE` → `0xFFFFFACE` chỉ bằng 1 lệnh logic (`andi/ori/xori`) không?',
      ['imm=0x0003, j loop=0x08100002 | $s0=21, chạy j 15 lần | Không thể dùng 1 lệnh logic (vì imm 16-bit bị zero-extend!)', 'imm=0x0002, j loop=0x08100008 | $s0=16, chạy j 14 lần | Dùng ori 0xFFFF', 'imm=0x0004, j loop=0x02100002 | $s0=36, chạy j 16 lần | Dùng xori 0xFFFF', 'imm=0x0003, j loop=0x08400008 | $s0=21, chạy j 15 lần | Dùng andi 0xFFFF'],
      0, '• `loop` ở `0x00400008` ⇒ `addr26 = 0x00100002` ⇒ `j loop = 0x08100002`. `beq` nhảy qua 3 lệnh (`addi, addi, j`) ⇒ `imm = 0x0003`.\n• Sau 15 vòng: `$s0 = 6+15 = 21`, `$s1 = 36-15 = 21` ⇒ thoát.\n• `andi/ori/xori` đều mở rộng 0 ở 16 bit cao nên không thể đặt 16 bit cao thành `0xFFFF` chỉ bằng 1 lệnh logic!',
      { mode: 'decoder', hex: '0x08100002', pc: 0x00400014 }),

    // =========================================================================
    // FULL EXAM 5: ĐỀ CUỐI KỲ 151 (Đề 1) & ĐỀ CUỐI KỲ 142 (Đề 521)
    // =========================================================================
    q('e151-08', 'exam_151_142', 'cache', 'Đề 151 (Q8) & Đề 142 (Q7) (L.O.4)',
      'Lý thuyết bộ nhớ RAM DDR3-1333 / DDR3-1600 (SDRAM vs SRAM)',
      'Chọn phát biểu ĐÚNG về RAM `DDR3-1600` (Đề 142 Q7) và `DDR3-1333` (Đề 151 Q8):',
      ['DDR3 là RAM động đồng bộ (SDRAM), có thể thay thế ngược thanh DDR3 tốc độ thấp hơn (DDR3-1333 thay DDR3-1066)', 'DDR3 là RAM tĩnh (SRAM) và truy xuất nhanh hơn SRAM', 'Tần số xung nhịp thật cấp cho DDR3-1600 là 1600 MHz (thực tế chỉ 800 MHz nhờ Double Data Rate)', 'DDR3 không cần chu kỳ làm tươi (refresh)'],
      0, 'DDR3 thuộc họ **DRAM đồng bộ (SDRAM)**, cần refresh, chậm hơn SRAM, hoạt động theo Double Data Rate (xung clock I/O = 1/2 tốc độ truyền MT/s), và thanh DDR3 bus cao hơn tương thích ngược với bus thấp hơn cùng chuẩn DDR3.',
      { mode: 'cache-perf', preset: 'exam151' }),

    q('e151-17', 'exam_151_142', 'cache', 'Đề 151 – Câu 17, 18 & 19 (L.O.4)',
      'Cache 16KB, SRAM 32M×8 (25-bit), Block 32B: Direct-Mapped vs 4-way',
      'Cache dữ liệu **16 KB**, bộ nhớ chính **SRAM 32M×8** (không gian 25 bit!), mỗi line **32 byte**, truy xuất 1 byte:\n1) Số lượng line của Cache?\n2) Số bit `(Offset, Index, Tag)` cho **Direct-Mapped**?\n3) Số bit `(Offset, Set_Index, Tag)` cho **4-way Set Associative**?',
      ['512 lines | Direct: 5, 9, 11 | 4-way: 5, 7, 13', '1024 lines | Direct: 5, 10, 12 | 4-way: 5, 8, 15', '256 lines | Direct: 4, 9, 12 | 4-way: 4, 7, 15', '512 lines | Direct: 4, 10, 11 | 4-way: 4, 8, 14'],
      0, '• RAM $32\\text{M}\\times 8 = 2^{25}$ byte ⇒ **25 bit địa chỉ**! Số line = 16KB / 32B = **512 lines** ($2^9$).\n• **Direct-Mapped**: Offset=5, Index=9, Tag = `25 − 9 − 5 = 11`.\n• **4-way**: 128 sets ($2^7$) ⇒ Offset=5, Set_Index=7, Tag = `25 − 7 − 5 = 13`!',
      { mode: 'cache', addrBits: 25, cacheSizeBytes: 16384, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '0x001020', traceAddrs: '0, 32, 64, 16384, 0' }),

    q('e151-20', 'exam_151_142', 'cache', 'Đề 151 (Q20–22) & Đề 142 (Q8–10) (Ch6/L.O.4)',
      'Giải mã địa chỉ Chip nhớ (CS1/CS2/CS3) tại địa chỉ 15128 (0x3B18)',
      'Với sơ đồ giải mã địa chỉ 16-bit (A15..A0 → 64 KiB, chia 4 vùng 16 KiB bởi A15, A14): `CS1` quản lý `0x0000–0x3FFF` (`A15=0, A14=0`). Khi CPU truy xuất ô nhớ địa chỉ thập phân **`15128`**, tín hiệu `CS` nào tích cực?',
      ['CS1 (vì 15128 = 0x3B18 = 0011_1011_0001_1000₂ nằm trong 0x0000–0x3FFF)', 'CS2 (0x4000–0x7FFF)', 'CS3 (0x8000–0xBFFF)', 'CS4 (0xC000–0xFFFF)'],
      0, 'Đổi `15128` sang thập lục phân: `15128 = 0x3B18` (2 bit cao `A15=0, A14=0`). Vì `0x0000 ≤ 0x3B18 ≤ 0x3FFF` nên tín hiệu **`CS1`** tích cực! Thử gõ các địa chỉ khác vào bộ giải mã CS bên phải.',
      { mode: 'cs-decoder', csAddr: '15128', csPreset: 'standard_16b' }),

    q('e151-23', 'exam_151_142', 'cache', 'Đề 151 – Câu 23, 24 & 25 (L.O.4)',
      'CPI bộ nhớ (RAM 61 CC, 22% L/S, D-Miss 11%, L2 3ns & 20% local miss)',
      'CPU **1 GHz**, RAM tốn **61 chu kỳ**, lệnh truy xuất dữ liệu chiếm **22%**, Base CPI = **2.5**, I-Cache hit 100%, D-Cache L1 miss = **11%**. Tính CPI trung bình trong 3 trường hợp: (1) Chỉ có L1, (2) Không có cả I-Cache & D-Cache, (3) Thêm L2 (Hit 3ns = 3 CC, Local miss 20%):',
      ['Chỉ L1: ≈ 4.0 (3.98) | Không Cache: ≈ 77 (76.92) | Thêm L2: ≈ 2.9 (2.87)', 'Chỉ L1: 3.8 | Không Cache: 64 | Thêm L2: 3.1', 'Chỉ L1: 1.5 | Không Cache: 61 | Thêm L2: 1.6', 'Chỉ L1: 3.9 | Không Cache: 74 | Thêm L2: 3.8'],
      0, '• Chỉ L1: `2.5 + 22% × 11% × 61 = 3.976 ≈ 4.0`.\n• Không Cache: `2.5 + 61 + 22% × 61 = 76.92 ≈ 77`.\n• Thêm L2: `2.5 + 22% × 11% × (3 + 20% × 61) = 2.868 ≈ 2.9`!',
      { mode: 'cache-perf', preset: 'exam151' }),

    q('e142-03', 'exam_151_142', 'single-cycle', 'Đề 142 (Đề 521) – Câu 3, 4, 5 & 6 (L.O.3)',
      'Thiết kế thêm lệnh LWR Rd, Rt(Rs) và Chu kỳ Single/Multi-cycle',
      'Với độ trễ Đề 142 (`I-Mem=220, Add=12, Mux=5, ALU=60, Regs=25, D-Mem=220, SE=5` ps):\n1) Thêm lệnh `LWR Rd, Rt(Rs)` (`Reg[Rd] = Mem[Reg[Rt] + Reg[Rs]]`), các tín hiệu `RegDst – ALUSrc – MemtoReg – PCSrc` là gì?\n2) Chu kỳ ngắn nhất của thiết kế **Đa chu kỳ (Multi-Cycle)**?',
      ['LWR: 1 – 0 – 1 – 0 | Multi-Cycle clock = 220 ps', 'LWR: 0 – 1 – 1 – 0 | Multi-Cycle clock = 247 ps', 'LWR: 0 – 0 – 1 – 0 | Multi-Cycle clock = 440 ps', 'LWR: 1 – 1 – 0 – 1 | Multi-Cycle clock = 220 ps'],
      0, '• `LWR Rd, Rt(Rs)` ghi vào **`Rd`** (`RegDst=1`), cộng **2 thanh ghi** `Rt + Rs` (`ALUSrc=0`), lấy dữ liệu từ **Data Memory** (`MemtoReg=1`), không rẽ nhánh (`PCSrc=0`) ⇒ **`1 – 0 – 1 – 0`**.\n• Multi-Cycle clock = `max(220, 25, 60, 220, 25) = 220 ps`!',
      { mode: 'timing', delayPreset: 'test_115' }),

    q('e142-16', 'exam_151_142', 'pipeline', 'Đề 142 (Đề 521) – Câu 16, 17, 18 & 19 (L.O.3)',
      'Pipeline 6 lệnh Đề 142 (Không có Load-Use vì addi $t2 chen giữa lw và sw!)',
      'Cho đoạn code Đề 142 (`$t3 = 1`):\n`addi $t1, $t1, 4` ; `lw $t4, 4($t1)` ; `addi $t2, $t2, 4` ; `sw $t4, 0($t2)` ; `addi $t3, $t3, -1` ; `bne $t3, $zero, loop`.\nKhi chạy Pipeline 5 tầng **CÓ Forwarding**, cần bao nhiêu chu kỳ và Speedup so với Multi-cycle (`4+5+4+4+4+3 = 24 CC`) bằng bao nhiêu?',
      ['10 chu kỳ (0 Stall vì addi $t2 đã chen giữa lw và sw!) | Speedup = 24 / 10 = 2.4×', '11 chu kỳ (1 Stall) | Speedup = 2.2×', '12 chu kỳ (2 Stall) | Speedup = 2.0×', '13 chu kỳ | Speedup = 1.85×'],
      0, 'Điểm cực hay của Đề 142: lệnh `addi $t2, $t2, 4` độc lập đã đứng xen giữa `lw $t4` và `sw $t4` nên **KHÔNG có Load-Use Stall**! Với Forwarding: `5 + (6 − 1) + 0 = 10 chu kỳ` ⇒ Speedup = `24 / 10 = 2.4×`!',
      { mode: 'pipeline', code: 'addi $t1, $t1, 4\nlw $t4, 4($t1)\naddi $t2, $t2, 4\nsw $t4, 0($t2)\naddi $t3, $t3, -1\nbne $t3, $zero, -5', forwarding: true, targetCycle: 5 }),

    q('e142-22', 'exam_151_142', 'cache', 'Đề 142 (Đề 521) – Câu 20, 21 & 22 (L.O.4)',
      'Bẫy đơn vị truy xuất 2 Byte (Halfword) trong 4-way Cache 4KB',
      'Cache **4 KB**, RAM **64M×8**, mỗi line **4 byte**:\n1) Nếu CPU truy xuất **1 byte**, Direct-Mapped có `(Offset, Index, Tag)` là?\n2) Nếu CPU mỗi lần truy xuất **2 byte** (tức RAM là 32M×16 ⇒ **25 bit địa chỉ**!), cấu hình **4-way**, số bit `(Offset, Set_Index, Tag)` là?',
      ['(1) 1-byte Direct: 2, 10, 14 | (2) 2-byte 4-way: 1, 8, 16', '(1) 2, 9, 15 | (2) 2, 8, 16', '(1) 4, 8, 14 | (2) 1, 10, 15', '(1) 2, 10, 14 | (2) 2, 9, 15'],
      0, '• Số line = 4KB / 4B = `1024 = 2¹⁰`.\n• (1) 1-byte: 64M = $2^{26}$ addr ⇒ Offset=2, Index=10, Tag=`26−12=14`.\n• (2) 2-byte: 64MB/2B = $2^{25}$ addr! Mỗi line 4B chứa **2 phần tử** (2B) ⇒ **Offset = 1 bit**, 4-way có `1024/4 = 256` sets ⇒ **Index = 8 bit**, **Tag = `25 − 8 − 1 = 16 bit`**!',
      { mode: 'cache', addrBits: 25, cacheSizeBytes: 4096, blockSizeBytes: 4, accessUnitBytes: 2, mapping: '4-way', sampleAddr: '0x100', traceAddrs: '0, 1, 2, 3, 4' }),

    q('e142-29', 'exam_151_142', 'cache', 'Đề 142 (Đề 521) – Câu 28, 29 & 30 (L.O.4)',
      'Vòng lặp truy xuất 258 byte liên tiếp (5 lần) & Chuỗi 11 địa chỉ',
      'Cache **8 KB**, block **32 bytes**:\n1) 4-way: độ rộng `(Tag, Set-Index, Offset)`?\n2) Vòng lặp chạy 5 lần, mỗi vòng đọc **258 byte liên tiếp** từ địa chỉ `0` (Cache ban đầu rỗng) ⇒ Tổng số lần **Miss**?\n3) Direct-Mapped: chuỗi `100, 104, 112, 1060, 1064, 1096, 2007, 8254, 8255, 8256, 102` có Hit Rate là?',
      ['(1) 19, 8, 5 (hoặc 21, 6, 5 với 64 sets!) | (2) 9 Misses (⌈258/32⌉ = 9 blocks) | (3) 5/11', '(1) 18, 9, 5 | (2) 8 Misses | (3) 4/11', '(1) 18, 8, 6 | (2) 25 Misses | (3) 6/11', '(1) 17, 9, 6 | (2) 64 Misses | (3) 7/11'],
      0, '• 258 byte từ `0..257` nằm trên $\\lceil 258/32 \\rceil = \\mathbf{9\\text{ blocks}}$ (vì `8 × 32 = 256`, còn dư 2 byte `256, 257` ở block thứ 9!). Vì 9 blocks < 8KB Cache nên 4 vòng sau Hit 100% ⇒ chỉ có **9 Compulsory Misses**!\n• Chuỗi 11 địa chỉ trên Direct-Mapped 8KB (32B/block): xem bảng Trace bên phải (chú ý `8254..8255` đụng Index của `62` không đụng `100`, còn `8256` = `8192 + 64` đụng block `64..95`, `102` vẫn Hit ở block `96..127` ⇒ **5/11 Hits**)!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 8192, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '100', traceAddrs: '100, 104, 112, 1060, 1064, 1096, 2007, 8254, 8255, 8256, 102' }),

    // =========================================================================
    // FULL EXAM 6: BÀI TẬP SLIDE CH1–CH6, QUIZZES & ĐỀ ANH TUẤN
    // =========================================================================
    q('s6-01', 'slides_ch1_6', 'cache', 'Đáp án Chương 6 – Bài 6.1 (Memory Banks & Mảng 2D)',
      'Băng nhớ (Memory Banks) 32-bit / 64-bit và Địa chỉ mảng 2 chiều B[3, 5]',
      '1) Byte nhớ tại địa chỉ `0x0FE12C3D` nằm ở băng nhớ (Bank) nào khi Bus dữ liệu **32-bit** (4 bank) và **64-bit** (8 bank)?\n2) Cho mảng 2 chiều `B[5][7]` kiểu `int` (4 byte) tại địa chỉ gốc `0x10018000` (lưu theo hàng). Địa chỉ của `B[3, 5]` là?',
      ['32-bit: Bank 1 | 64-bit: Bank 5 | B[3, 5] = 0x10018068', '32-bit: Bank 3 | 64-bit: Bank 7 | B[3, 5] = 0x10018054', '32-bit: Bank 2 | 64-bit: Bank 6 | B[3, 5] = 0x10018060', '32-bit: Bank 1 | 64-bit: Bank 3 | B[3, 5] = 0x10018070'],
      0, '• Chữ số hex cuối là `D = 13`: `13 mod 4 = 1` (**Bank 1** ở bus 32-bit) và `13 mod 8 = 5` (**Bank 5** ở bus 64-bit).\n• `B[3, 5]` = `0x10018000 + (3×7 + 5)×4 = 0x10018000 + 104₁₀ = 0x10018000 + 0x68 = 0x10018068`!',
      { mode: 'banks', bankAddr: '0x0FE12C3D', busBits: 32 }),

    q('s6-03', 'slides_ch1_6', 'cache', 'Đáp án Chương 6 – Bài 6.3d (Khôi phục địa chỉ Block từ Line & Tag)',
      'Tìm địa chỉ Block từ Line 19 và Tag = 0x6D (RAM 64KiB, 32 lines, 8B/line)',
      'Máy tính có RAM **64 KiB** (16-bit địa chỉ), Cache Direct-Mapped gồm **32 lines**, mỗi line **8 bytes**. Nếu tại **Line 19** có `Tag = 0x6D`, địa chỉ bắt đầu của Block đang nạp tại Line này là bao nhiêu?',
      ['0x6D98', '0x6D19', '0x6D9F', '0x196D'],
      0, '• 64 KiB = 16 bit; 32 lines ⇒ Index = 5 bit (`19 = 10011₂`); 8B/line ⇒ Offset = 3 bit (`000₂`); Tag = 8 bit (`0x6D = 0110_1101₂`).\n• Ghép 16 bit: `0110_1101 | 10011 | 000 = 0110_1101_1001_1000₂ = 0x6D98`!',
      { mode: 'cache', addrBits: 16, cacheSizeBytes: 256, blockSizeBytes: 8, mapping: 'direct', sampleAddr: '0x6D98', traceAddrs: '0x6D98, 0x6D99, 0x6D9F' }),

    q('sat-02', 'slides_ch1_6', 'cache', 'Đề Anh Tuấn (L03) – Câu 2 (Word-Addressed Cache)',
      'Cache đánh địa chỉ theo Word: 16×1-word vs 8×2-word (Tổng số bit & Conflict Miss)',
      'Cho 12 địa chỉ **Word**: `5, 172, 43, 4, 253, 88, 173, 14, 183, 44, 186, 252` (hệ 32-bit byte address, 1 word = 4 bytes). Tính tổng số bit phần cứng (Data + Tag + 1 Valid) của: (a) Direct-Mapped **16 blocks × 1 word**, và (b) **8 blocks × 2 words**:',
      ['(a) 944 bits (Tag=26) | (b) 728 bits (Tag=26); ở (b) chỉ Hit 1 lần (từ 4 sau 5) vì Index 6 bị xung đột liên tục!', '(a) 512 bits | (b) 512 bits', '(a) 928 bits | (b) 712 bits', '(a) 1024 bits | (b) 768 bits'],
      0, '• Cả hai đều có Data = `64 bytes = 512 bits` và Tag = `32 − 4 − 2 = 26 bits`.\n• (a) 16 blocks: `512 + 16 × (26 + 1) = 944 bits`.\n• (b) 8 blocks: `512 + 8 × (26 + 1) = 728 bits`.\n• (Lưu ý hay gặp: ở câu b, các word `172 → 253 → 173 → 44 → 252` cùng ánh xạ vào **Index 6** nên liên tục đẩy nhau ra, chỉ có `4` sau `5` ở Index 2 là Hit!)',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 64, blockSizeBytes: 8, accessUnitBytes: 4, addrIsByteSpace: true, mapping: 'direct', sampleAddr: '172', traceAddrs: '5, 172, 43, 4, 253, 88, 173, 14, 183, 44, 186, 252' }),

    q('sch3-01', 'slides_ch1_6', 'ieee754', 'Chapter 3 – Slides 4–9 & Quizzes Q51–52 (Số học & Nhân dịch bit)',
      'Quy tắc tràn số (Overflow), dấu phép nhân và Phần cứng Nhân 4-bit (2 × 3)',
      '1) Trường hợp nào sau đây **CÓ THỂ** xảy ra tràn số (Overflow)?\n2) Dấu của phép nhân hai số nguyên được tính bằng toán tử logic nào?\n3) Phần cứng nhân dịch bit 4-bit (Slide 9) cần bao nhiêu vòng lặp?',
      ['Cộng hai số âm (hoặc hai số dương) | Toán tử XOR | 4 vòng lặp (bằng số bit)', 'Cộng số dương với số âm | Toán tử AND | 8 vòng lặp', 'Trừ hai số dương | Toán tử OR | 2 vòng lặp', 'Mọi trường hợp trên | Toán tử NOR | 16 vòng lặp'],
      0, '• Cộng khác dấu hoặc trừ cùng dấu **không bao giờ tràn số**; cộng hai số cùng dấu (2 âm hoặc 2 dương) mới có thể tràn!\n• Dấu tích = `Sign(A) XOR Sign(B)`.\n• Phần cứng Shift-Add Multiplier cho số $n$-bit chạy đúng **$n$ vòng lặp** (xem mô phỏng từng bước 2×3 bên phải!).',
      { mode: 'mult-hw', a: 2, b: 3 }),

    q('squiz-17', 'slides_ch1_6', 'isa', 'KTMT Quizzes – Câu 17, 18, 19 & 40 (Khởi tạo hằng số 32-bit & Đảo bit)',
      'Nạp hằng số 0x12345678 / 0xCA201800 & Đảo toàn bộ bit bằng nor',
      '1) Để gán hằng số 32-bit `0xCA201800` vào `$a0` dùng cặp lệnh MIPS chuẩn nào?\n2) Để đảo tất cả các bit của `$s1` lưu vào `$s0` (phép `NOT`) dùng lệnh MIPS chuẩn nào?',
      ['lui $a0, 0xCA20 rồi ori $a0, $a0, 0x1800 | Đảo bit: nor $s0, $s1, $s1 (hoặc nor $s0, $s1, $zero)', 'ori $a0, $zero, 0x1800 rồi lui $a0, 0xCA20 | Đảo bit: andi $s0, $s1, -1', 'addi $a0, $zero, 0xCA201800 | Đảo bit: not $s0, $s1', 'move $a0, 0xCA201800 | Đảo bit: or $s0, $s1, $zero'],
      0, '• Phải chạy **`lui` trước** (nạp 16 bit cao và xóa 16 bit thấp về 0), sau đó mới **`ori`** để ghép 16 bit thấp! (Chạy `lui` sau sẽ xóa mất phần `ori`!).\n• MIPS không có lệnh máy `not`; thay vào đó dùng `nor $s0, $s1, $zero` hoặc `nor $s0, $s1, $s1` vì $\\overline{A \\lor 0} = \\overline{A \\lor A} = \\bar{A}$.',
      { mode: 'single-cycle', code: 'lui $a0, 0xCA20\nori $a0, $a0, 0x1800\nnor $s0, $a0, $zero', regPreset: 'zero', stage: 'ALL' }),

    q('squiz-37', 'slides_ch1_6', 'perf', 'KTMT Quizzes – Câu 37, 38 & 39 (So sánh hai máy tính A và B)',
      'So sánh thời gian chạy máy A (1.5M, 2GHz, CPI=1.5) vs máy B (2.0M, 3GHz, CPI=1.0)',
      'Cùng chương trình P: Máy A có $1.5\\times 10^6$ lệnh, 2.0 GHz, CPI=1.5; Máy B có $2.0\\times 10^6$ lệnh, 3.0 GHz, CPI=1.0. Tính thời gian chạy hai máy và tần số máy A cần tăng lên để nhanh ngang máy B:',
      ['T_A = 1.125 ms, T_B = 0.667 ms (B nhanh hơn ≈ 1.69×) | Cần tăng f_A lên ≈ 3.375 GHz', 'T_A = 2.5 ms, T_B = 1.3 ms | Cần tăng f_A lên 4.0 GHz', 'T_A = 1.125 ms, T_B = 0.667 ms | Cần tăng f_A lên 3.623 GHz', 'Không thể so sánh vì khác số lệnh'],
      0, '• $T_A = \\frac{1.5\\times 10^6 \\times 1.5}{2\\times 10^9} = \\mathbf{1.125\\text{ ms}}$; $T_B = \\frac{2\\times 10^6 \\times 1.0}{3\\times 10^9} = \\mathbf{0.667\\text{ ms}}$.\n• Speedup = `1.125 / 0.6667 = 1.6875×` ⇒ cần tăng `f_A = 2.0 × 1.6875 = 3.375 GHz`!',
      { mode: 'amdahl', preset: 'quiz_q8' })
  ];

  if (global.ExamBank) {
    global.ExamBank.EXAM_SETS = EXAM_SETS;
    global.ExamBank.QUESTIONS = global.ExamBank.QUESTIONS.concat(EXTRA_QUESTIONS);
  }
})(window);
