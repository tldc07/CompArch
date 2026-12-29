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
    { id: 'exam_201_clc', name: '📄 Đề cuối kỳ 201 CLC – Code 201F01' },
    { id: 'exam_201_2002', name: '📄 Đề cuối kỳ 201 – Mã 2002' },
    { id: 'exam_202_211_182', name: '📄 Đề cuối kỳ HK202, HK211 & HK182 (Đề 1922)' },
    { id: 'test_115_final', name: '📄 Practice Test Code 115 – Final Section' },
    { id: 'test_115_mid', name: '📄 Practice Test Code 115 – Midterm Section' },
    { id: 'exam_151_142', name: '📄 Đề cuối kỳ 151 & 142 (Đề 1 & Đề 521)' },
    { id: 'slides_ch1_6', name: '📘 Bài tập Slide Ch1–Ch6, Quizzes & Đề Anh Tuấn' },
    { id: 'topic_boost', name: '🎯 Chuyên sâu Mở rộng (Branch, VM/TLB, Booth, FP, CS, I/O, Multicore)' }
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
      "**Question 1:** Is “throughput” or “response time” affected when more current processors are added to the system?",
      ["Throughput (Thông lượng tăng lên)","Response time (Thời gian đáp ứng giảm đi)","Cả hai đều giảm","Không đại lượng nào thay đổi"],
      0, 'Thêm nhiều CPU song song giúp hệ thống xử lý được nhiều tác vụ hơn trong một đơn vị thời gian (**Throughput tăng**), còn thời gian hoàn thành 1 tác vụ đơn lẻ (**Response time**) không đổi.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-02', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 2 (L.O.1)',
      'Các yếu tố ảnh hưởng đến năng lượng tiêu thụ (Energy = Power × Time)',
      "**Question 2:** Which factors will affect energy consumption of a computer system (given that energy consumption is a product of power consumption and execution time)?\n\n- `A` - Processor architecture\n- `B` - Cache size\n- `C` - Clock frequency",
      ["A, B, and C","Only A and C","Only B and C","Only C"],
      0, 'Cả 3 yếu tố đều tác động lên công suất $P$ (tần số $f$, diện tích mạch/cache, vi kiến trúc) và thời gian thực thi $T$ (số chu kỳ, cache miss) ⇒ ảnh hưởng trực tiếp đến năng lượng $E = P \\times T$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-03', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 3 (L.O.1)',
      'Tính CPI trung bình (200M FP, 100M Int, 80M L/S, 40M Branch)',
      "**The following values are used for Question 3 to Question 5:**\n\nAssume that a program consists of $200 \\times 10^6$ floating point (FP) instructions, $100 \\times 10^6$ integer instructions, $80 \\times 10^6$ data transfer instructions, and $40 \\times 10^6$ branch instructions. CPIs of instruction types are `2`, `1`, `4`, and `2`, respectively.\n\n**Question 3:** What is average CPI of the above program?",
      ["≈ 2.14 (15/7)","2.25","2.50","1.85"],
      0, 'Tổng lệnh = $420\\times 10^6$. Tổng chu kỳ = $(200\\times 2 + 100\\times 1 + 80\\times 4 + 40\\times 2)\\times 10^6 = 900\\times 10^6$ ⇒ $\\text{CPI}_{tb} = \\frac{900}{420} = \\frac{15}{7} \\approx 2.14$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-04', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 4 (L.O.1)',
      'Cải tiến CPI của lệnh FP để chạy nhanh gấp 1.5×',
      "**The following values are used for Question 3 to Question 5:**\n\nAssume that a program consists of $200 \\times 10^6$ floating point (FP) instructions, $100 \\times 10^6$ integer instructions, $80 \\times 10^6$ data transfer instructions, and $40 \\times 10^6$ branch instructions. CPIs of instruction types are `2`, `1`, `4`, and `2`, respectively.\n\n**Question 4:** By how much must we improve the CPI of FP instructions if we want the program to run `1.5×` faster?",
      ["newCPI(FP) = 0.5","newCPI(FP) = 1.0","newCPI(FP) = 0.75","Không khả thi"],
      0, 'Tổng chu kỳ mới = $900 / 1.5 = 600\\times 10^6$. Ba nhóm còn lại chiếm $500\\times 10^6$ ⇒ FP chỉ còn $100\\times 10^6$ ⇒ $\\text{newCPI(FP)} = 100/200 = 0.5$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-05', 'exam_201_clc', 'perf', 'Đề 201 CLC – Câu 5 (L.O.1)',
      'Tính thời gian thực thi khi giảm CPI các nhóm lệnh @ 2 GHz',
      "**The following values are used for Question 3 to Question 5:**\n\nAssume that a program consists of $200 \\times 10^6$ floating point (FP) instructions, $100 \\times 10^6$ integer instructions, $80 \\times 10^6$ data transfer instructions, and $40 \\times 10^6$ branch instructions. CPIs of instruction types are `2`, `1`, `4`, and `2`, respectively.\n\n**Question 5:** How much is the execution time of the program if CPIs of integer and floating point instructions are reduced by `40%` while CPIs of data transfer and branch instructions are reduced by `30%`. Assume that the processor works at a `2GHz` frequency.",
      ["≈ 0.29s","0.45s","0.32s","0.58s"],
      0, 'Chu kỳ mới = $[0.6\\times(400 + 100) + 0.7\\times(320 + 80)]\\times 10^6 = (300 + 280)\\times 10^6 = 580\\times 10^6$ chu kỳ. Thời gian = $580\\times 10^6 / (2\\times 10^9) = \\mathbf{0.29\\text{ s}}$.',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('c201-06', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 6 (L.O.2)',
      'Lệnh chuẩn thay thế lệnh giả li $v0, 10',
      "**Question 6:** Which following standard instructions can be used to implement the pseudo-instruction `li $v0, 10` (assign an integer to a register)?\n\n- `A` - `addi $v0, $zero, 10`\n- `B` - `ori $v0, $zero, 10`\n- `C` - `xori $v0, $zero, 10`",
      ["A and B (đáp án chuẩn đề 201 CLC; thực tế C cũng cho kết quả 10)","Only A","Only B","Only C"],
      0, 'Vì `$zero` luôn bằng 0, `0 + 10 = 10`, `0 | 10 = 10` (đáp án đề 201 CLC ghi **A và B**, lưu ý các đề khác như Đề 201 Mã 2002 Câu 33 chọn tất cả A, B, C đều đúng vì `0 ^ 10 = 10`).',
      { mode: 'single-cycle', code: 'addi $v0, $zero, 10\nori $v0, $zero, 10', regPreset: 'zero', stage: 'ALL' }),

    q('c201-07', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 7 (L.O.2)',
      'Xóa 16 bit cao của $s0 = 0xFFFFCA16 thành 0x0000CA16',
      "**Question 7:** Assume that the register `$s0` contains `0xFFFFCA16`; which instruction can be used to change this register content to `0x0000CA16`?",
      ["andi $s0, $s0, 0xFFFF","ori $s0, $s0, 0xFFFF","addi $s0, $s0, 0xFFFF","xori $s0, $s0, 0xFFFF"],
      0, 'Lệnh `andi` thực hiện **Zero-Extend** hằng số `0xFFFF` thành `0x0000FFFF`, sau đó AND với `0xFFFFCA16` ⇒ giữ nguyên 16 bit thấp và xóa 16 bit cao thành **`0x0000CA16`**!',
      { mode: 'single-cycle', code: 'andi $s0, $s0, 0xFFFF', regPreset: 'zero', regOverrides: { '$s0': -13802 }, stage: 'ALL' }),

    q('c201-08', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 8 (L.O.2)',
      'Ý nghĩa cặp lệnh thao tác Stack ($sp)',
      "**Question 8:** What is the main purpose of the following sequence (the `$sp` register is the stack pointer)?\n\n```mips\naddi $sp, $sp, -4\nsw   $ra, 0($sp)\n```",
      ["Push $ra to the top of the stack (Đẩy $ra lên đỉnh Stack)","Pop $ra from the stack (Lấy $ra khỏi Stack)","Clear register $ra (Xóa thanh ghi $ra)","Add 4 to return address $ra"],
      0, 'Stack MIPS mọc từ địa chỉ cao xuống thấp: giảm `$sp` đi 4 byte để mở ô mới, rồi `sw $ra, 0($sp)` ghi `$ra` vào đỉnh Stack (**Push `$ra`**).',
      { mode: 'stack', step: 2 }),

    q('c201-09', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 9 (L.O.2)',
      'Kết quả lệnh lb $t0, 6($s0) với $s0 = 8',
      "**Following data is used for questions from 9 to 10:**\n\nGiven the following memory locations/cells, as depicted in Figure 1, used in a standard MIPS-based system:\n\n| Address | `8` | `9` | `10` | `11` |\n| :--- | :---: | :---: | :---: | :---: |\n| **Memory (8..11)** | `0x12` | `0x34` | `0x56` | `0x78` |\n| **Memory (12..15)** | `0x9A` | `0xBC` | `0xDE` | `0xF0` |\n| **Address** | `12` | `13` | `14` | `15` |\n\nAssume that the `$s0` register stores value of `8`.\n\n**Question 9:** What is the value of the `$t0` register after the instruction `lb $t0, 6($s0)` is executed?",
      ["0xFFFFFFDE","0x000000DE","0xFFFFFFF0","0x0000DEF0"],
      0, 'Địa chỉ = `8 + 6 = 14` chứa `0xDE` (bit dấu = 1). Lệnh `lb` mở rộng dấu thành **`0xFFFFFFDE`**.',
      { mode: 'endian', preset: 'exam201_clc', op: 'lb', offset: 6 }),

    q('c201-10', 'exam_201_clc', 'isa', 'Đề 201 CLC – Câu 10 (L.O.2)',
      'Phân tích lệnh lui $t1, 4($s0)',
      "**Following data is used for questions from 9 to 10:**\n\nGiven the following memory locations/cells, as depicted in Figure 1, used in a standard MIPS-based system:\n\n| Address | `8` | `9` | `10` | `11` |\n| :--- | :---: | :---: | :---: | :---: |\n| **Memory (8..11)** | `0x12` | `0x34` | `0x56` | `0x78` |\n| **Memory (12..15)** | `0x9A` | `0xBC` | `0xDE` | `0xF0` |\n| **Address** | `12` | `13` | `14` | `15` |\n\nAssume that the `$s0` register stores value of `8`.\n\n**Question 10:** What is the value of the `$t1` register after the instruction `lui $t1, 4($s0)` is executed?",
      ["Compile error (Lỗi biên dịch)","0x9ABC0000","0x00009ABC","0x12340000"],
      0, 'Cú pháp của `lui` là `lui $rt, imm16` (nạp hằng số 16-bit vào 16 bit cao), KHÔNG dùng toán hạng bộ nhớ `4($s0)` ⇒ **Compile error**!',
      { mode: 'endian', preset: 'exam201_clc', op: 'lw', offset: 4 }),

    q('c201-11', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 11 & 12 (L.O.2)',
      'Giá trị $s0 (mfhi) và $s1 (mflo) sau div 7, 2',
      "**Following data is used for questions from 11 to 12:**\n\nExecute the following MIPS instructions with a MIPS processor:\n\n```mips\nlui  $t0, 0\nori  $t0, $t0, 7\nlui  $t1, 0\nori  $t1, $t1, 2\ndiv  $t0, $t1\nmfhi $s0\nmflo $s1\n```\n\n- **Question 11:** What is the value of the `$s0` register?\n- **Question 12:** What is the value of the `$s1` register?",
      ["$s0 = 1 (dư), $s1 = 3 (thương)","$s0 = 3 (thương), $s1 = 1 (dư)","$s0 = 0, $s1 = 3","$s0 = 1, $s1 = 4"],
      0, '`div $t0, $t1` lưu **Thương** (`7/2 = 3`) vào `LO` (`mflo $s1`) và **Số dư** (`7%2 = 1`) vào `HI` (`mfhi $s0`).',
      { mode: 'arith', a: 7, b: 2, op: 'add', bits: 8 }),

    q('c201-13', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 13 (L.O.2)',
      'Đổi IEEE 754 Single Precision 0x40C80000 sang thập phân',
      "**Question 13:** Which is decimal value of the IEEE 754 single precision `0x40C80000`?",
      ["6.25","6.5","12.5","3.125"],
      0, '`0x40C80000` ⇒ Sign=0, Exp=129 ($E=2$), Frac=`.1001₂` ⇒ $1.1001_2 \\times 2^2 = 110.01_2 = 6.25$.',
      { mode: 'ieee754', precision: 32, hex: '0x40C80000' }),

    q('c201-14', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 14 (L.O.2)',
      'Biểu diễn IEEE 754 Single Precision của 12.625',
      "**Question 14:** Which is the IEEE 754 single precision representation of `12.625`?",
      ["0x414A0000","0x41480000","0x40CA0000","0x41CA0000"],
      0, '$12.625 = 1100.101_2 = 1.100101_2 \\times 2^3$ ⇒ Sign=0, Exp=`127+3=130` (`10000010`), Frac=`1001010...` ⇒ **`0x414A0000`**.',
      { mode: 'ieee754', precision: 32, hex: '0x414A0000' }),

    q('c201-15', 'exam_201_clc', 'ieee754', 'Đề 201 CLC – Câu 15 (L.O.2)',
      'Tại sao lệnh số thực MIPS không hỗ trợ immediate?',
      "**Question 15:** Why MIPS floating point instructions do not support immediate numbers?",
      ["Cannot represent instructions in binary with only 32 bits (Không thể nhét cả opcode, thanh ghi và hằng số thực 32/64-bit vào 1 từ lệnh 32-bit)","Vì thanh ghi số thực chỉ đọc từ RAM","Vì ALU số thực không có cổng vào hằng số","Vì IEEE 754 không có số nguyên"],
      0, 'Một số thực chuẩn IEEE 754 đã chiếm trọn 32 bit (single) hoặc 64 bit (double) ⇒ không thể biểu diễn lệnh cùng hằng số thực trong khuôn 32 bit!',
      { mode: 'ieee754', precision: 32, hex: '0x414A0000' }),

    q('c201-16', 'exam_201_clc', 'pipeline', 'Đề 201 CLC – Câu 16 & 17 (L.O.3)',
      'Thứ tự 5 tầng Pipeline & Speedup (IF/EX/MEM=200ns, ID/WB=150ns)',
      "**Following data is used for Question 16 to Question 17:**\n\nA pipeline MIPS processor consists of five stages: Instruction Decode (`ID`), Instruction Fetch (`IF`), Instruction Execution (`EX`), Memory Access (`MEM`), and Write Back (`WB`). Assume that the `ID` *(lỗi in đề gốc, hiểu là `IF`)*, `EX`, and `MEM` stages need `200 ns` while the `ID` and `WB` stage require only `150 ns`.\n\n- **Question 16:** Which is a correct execution order of those stages?\n- **Question 17:** What is speed-up of a program consisting of `1.000.000` instructions processed by the pipeline processor when compared to the single cycle processor?",
      ["IF, ID, EX, MEM, WB; Speedup ≈ 4.50","ID, IF, EX, MEM, WB; Speedup = 5.00","IF, ID, MEM, EX, WB; Speedup = 4.00","IF, EX, ID, MEM, WB; Speedup ≈ 4.50"],
      0, 'Thứ tự: **IF → ID → EX → MEM → WB**. $T_{single} = 200+150+200+200+150 = 900\\text{ ns}$, $T_{pipe} = 200\\text{ ns}$ ⇒ $\\text{Speedup} \\approx 900/200 = \\mathbf{4.50}$.',
      { mode: 'timing', delays: { IMem: 200, Regs: 150, ALU: 200, DMem: 200, Mux: 0, Add: 0, SE: 0, SL2: 0 } }),

    q('c201-18', 'exam_201_clc', 'single-cycle', 'Đề 201 CLC – Câu 18, 19, 20 & 21 (L.O.3)',
      'Độ rộng chân Read Reg, số MUX cho R-type, lệnh dài nhất và cờ Zero',
      "**The following 32-bit datapath diagram of the standard MIPS processor (Figure 2 — P&H 5th ed.) is used for Question 18 to Question 23:**\n\n*(Sơ đồ Single-Cycle MIPS 32-bit chuẩn gồm: `PC`, `Instruction memory`, `Registers`, `Sign-extend`, `Shift left 2`, `ALU`, `ALU control`, `Data memory`, 4 bộ `MUX` [`RegDst`, `ALUSrc`, `MemtoReg`, `PCSrc`], và khối `Control` phát các tín hiệu `RegDst`, `Branch`, `MemRead`, `MemtoReg`, `ALUOp`, `MemWrite`, `ALUSrc`, `RegWrite`.)*\n\n- **Question 18:** Which is the size of two inputs “Read Register 1” and “Read Register 2” of the Register Block?\n- **Question 19:** How many **MUX** Block taking part in the execution of R-format arithmetic instructions?\n- **Question 20:** According this simplified MIPS implementation, which instruction is the longest instruction?\n- **Question 21:** Which instructions will use the `Zero` output?",
      ["5 | 4 | lw | beq and bne","32 | 3 | sw | chỉ beq","5 | 3 | lw | add and beq","5 | 5 | add | beq and j"],
      0, '• 32 thanh ghi ⇒ cần $\\log_2 32 = \\mathbf{5\\text{ bit}}$.\n• R-type đi qua **4 MUX** (RegDst, ALUSrc, MemtoReg, PCSrc — nếu có Jump là 5).\n• Lệnh dài nhất là **`lw`** (đi qua đủ 5 công đoạn).\n• Cờ `Zero` dùng cho **`beq` và `bne`**.',
      { mode: 'single-cycle', code: 'add $t0, $t1, $zero', regPreset: '2x', stage: 'ALL' }),

    q('c201-22', 'exam_201_clc', 'single-cycle', 'Đề 201 CLC – Câu 22 (L.O.3)',
      'Tín hiệu RegDst, ALUOp, ALUSrc cho add $t0, $t1, $zero',
      "**The following 32-bit datapath diagram of the standard MIPS processor (Figure 2 — P&H 5th ed.) is used for Question 18 to Question 23:**\n\n*(Sơ đồ Single-Cycle MIPS 32-bit chuẩn gồm: `PC`, `Instruction memory`, `Registers`, `Sign-extend`, `Shift left 2`, `ALU`, `ALU control`, `Data memory`, 4 bộ `MUX` [`RegDst`, `ALUSrc`, `MemtoReg`, `PCSrc`], và khối `Control` phát các tín hiệu `RegDst`, `Branch`, `MemRead`, `MemtoReg`, `ALUOp`, `MemWrite`, `ALUSrc`, `RegWrite`.)*\n\n**Question 22:** Assume that `add $t0, $t1, $zero` is executing, what are the values of `RegDst`, `ALUOp` and `ALUSrc`?",
      ["RegDst = 1; ALUOp = 10; ALUSrc = 0","RegDst = 0; ALUOp = 00; ALUSrc = 1","RegDst = 1; ALUOp = 01; ALUSrc = 0","RegDst = 0; ALUOp = 10; ALUSrc = 0"],
      0, '`add` là lệnh R-type nên `RegDst = 1` (chọn rd), `ALUOp = 10` (tra bảng funct), `ALUSrc = 0` (toán hạng 2 lấy từ thanh ghi `$zero`).',
      { mode: 'single-cycle', code: 'add $t0, $t1, $zero', regPreset: '2x', stage: 'EX' }),

    q('c201-24', 'exam_201_clc', 'pipeline', 'Đề 201 CLC – Câu 24 (L.O.3)',
      'Các tín hiệu điều khiển truyền sang thanh ghi EX/MEM',
      "**The following 32-bit datapath MIPS processor diagram (Figure 3 — P&H 5th ed., 5-stage pipeline MIPS processor with Forwarding unit) is used for Question 24 to Question 29:**\n\n**Question 24:** Which control signals (generated by the **Control Block**) transferred to the `EX/MEM` register?",
      ["MemRead, MemWrite, Branch, MemtoReg và RegWrite (nhóm M + WB)","RegDst, ALUSrc, ALUOp","Chỉ MemRead và MemWrite","Chỉ RegWrite và MemtoReg"],
      0, "Nhóm `EX` (`RegDst`, `ALUSrc`, `ALUOp`) dùng hết ở tầng EX; các nhóm **`M`** (`Branch`, `MemRead`, `MemWrite`) và **`WB`** (`RegWrite`, `MemtoReg`) đi tiếp vào thanh ghi đường ống `EX/MEM`. *(Ghi chú: đáp án PDF 201 CLC ghi `MemRead, MemWrite, Branch, and RegWrite`, bỏ sót `MemtoReg` vốn cũng nằm trong nhóm `WB` đi qua `EX/MEM` tới `MEM/WB`.)*",
      SIM_201CLC_PIPE_FWD),

    q('c201-29', 'exam_201_clc', 'forwarding', 'Đề 201 CLC – Câu 29 (L.O.3)',
      'Các tín hiệu điều khiển bằng 0 tại các khối chức năng ở CC5 (Có Forwarding)',
      "**The following 32-bit datapath MIPS processor diagram (Figure 3 — P&H 5th ed., 5-stage pipeline MIPS processor with Forwarding unit) is used for Question 24 to Question 29:**\n\n**The following MIPS instructions sequence, started executing at the first cycle, is used for Question 25 to Question 29:**\n\n```mips\nlw   $t0, 100($s0)\nadd  $t0, $t0, $t1\nsw   $t1, 100($t0)\nadd  $t0, $t1, $t0\nlw   $t1, 100($t0)\nadd  $t0, $t0, $t1\n```\n\n**Question 29:** At cycle number 5, which control signals at functional units are `0` if the Forwarding technique is applied for solving data hazards?",
      ["MemRead, MemWrite, Branch, ALUSrc, MemtoReg (theo đáp án 201 CLC; lưu ý WB là lw $t0 nên MemtoReg=1 ở tầng WB, còn tại EX/MEM bubble là 0)","RegWrite, ALUSrc, RegDst","MemRead, RegWrite, RegDst","Branch, RegWrite, ALUSrc"],
      0, 'Tại CC5: EX là `add $t0, $t0, $t1` (`ALUSrc=0, RegDst=1`), MEM là Bubble (`MemRead=0, MemWrite=0, Branch=0`), WB là `lw $t0` (`RegWrite=1, MemtoReg=1`). Xem chi tiết từng tầng trên sơ đồ bên phải!',
      SIM_201CLC_PIPE_FWD),

    q('c201-30', 'exam_201_clc', 'cache', 'Đề 201 CLC – Câu 30, 33, 34, 35, 36 (L.O.4)',
      'Bộ nhớ chính 32-bit, Fully Associative & 2-way Set Associative (Cache 64KB, 16B/block)',
      "**The following values are used for Question 30 to Question 37:**\n\nAssume that a main memory has 32-bit byte address. A `64 KB` cache consists of `4-word` blocks.\n\n- **Question 30:** Which is the size of the main memory?\n- **Question 33:** If the cache uses “fully associative”, how many bits are the tag field?\n- **Question 34:** How many memory bits do we need to use to build the fully associative cache?\n- **Question 35:** If the cache uses “2-way set associative”, how many sets are there in the cache?\n- **Question 36:** If the cache uses “2-way set associative”, how many bits are the tag field?",
      ["4GB | Fully: Tag=28, 643,072 bits (628 Kbit) | 2-way: 2,048 sets, Tag=17","2GB | Fully: Tag=27, 593,920 bits | 2-way: 1,024 sets, Tag=18","4GB | Fully: Tag=26, 602,112 bits | 2-way: 4,096 sets, Tag=16","4GB | Fully: Tag=28, 524,288 bits | 2-way: 2,048 sets, Tag=16"],
      0, '• $2^{32}\\text{ B} = \\mathbf{4\\text{ GB}}$.\n• Fully Associative: Index = 0, Offset = 4 ⇒ Tag = **28 bit**, Tổng = `4096 × (128+28+1) = 643,072 bit = 628 Kbit`.\n• 2-way: `4096 / 2 = 2,048 sets` ($2^{11}$) ⇒ Index = 11, Tag = `32−11−4 = 17 bit`!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 65536, blockSizeBytes: 16, mapping: 'fully', sampleAddr: '0x00001234', traceAddrs: '0, 4, 16, 20, 65536' }),

    // =========================================================================
    // FULL EXAM 2: ĐỀ CUỐI KỲ 201 MÃ 2002 (Các câu bổ sung để đủ 40/40 câu)
    // =========================================================================
    q('e201-01', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 1 & 2 (L.O.4)',
      'Ảnh hưởng của việc tăng kích thước Block và tăng độ liên kết K-way',
      "- **Câu 1 (L.O.4):** Việc tăng kích thước block sẽ ảnh hưởng:\n- **Câu 2 (L.O.4):** Việc tăng số ánh xạ đa phần (K-way set associative) khi kích thước bộ nhớ đệm và block không đổi sẽ ảnh hưởng:",
      ["Câu 1: Thời gian xử lý việc Miss Penalty tăng | Câu 2: Độ rộng trường TAG tăng","Câu 1: Độ rộng trường TAG tăng | Câu 2: Độ rộng trường INDEX Tăng","Câu 1: Độ rộng trường OFFSET không đổi | Câu 2: Độ rộng trường OFFSET giảm","Câu 1: Độ rộng trường INDEX tăng | Câu 2: Thời gian hit time giảm"],
      0, '• Tăng Block size ⇒ chuyển nhiều byte hơn từ RAM khi miss ⇒ **Miss Penalty tăng** (và Offset tăng, Index giảm).\n• Tăng K-way (cố định Cache & Block) ⇒ số Set giảm ⇒ **Index giảm** ⇒ **TAG tăng**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '19012021', traceAddrs: '19012021, 19012024' }),

    q('e201-07', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 7 & 8 (L.O.4)',
      'Lý thuyết hệ thống bộ nhớ phân cấp và chức năng bộ nhớ đệm',
      "- **Câu 7 (L.O.4):** Chọn phát biểu **SAI** về hệ thống bộ nhớ phân cấp:\n- **Câu 8 (L.O.4):** Chọn phát biểu **đúng** về bộ nhớ đệm.",
      ["Câu 7 (SAI): Chỉ có thể xây dựng tối đa bộ nhớ đệm cấp 1 (L1) và bộ nhớ đệm cấp 2 (L2) trong hệ thống bộ nhớ | Câu 8 (ĐÚNG): Chức năng bộ nhớ đệm là giúp giảm thời gian khi truy xuất bộ nhớ chính","Câu 7 (SAI): Thanh ghi là một phần của hệ thống bộ nhớ | Câu 8 (ĐÚNG): Bộ nhớ đệm càng lớn, hiệu suất luôn tăng","Câu 7 (SAI): Bộ nhớ chính RAM được nối trực tiếp vào bus tốc độ cao | Câu 8 (ĐÚNG): Khi Miss bộ nhớ đệm, hệ thống chỉ chuyển 1 byte từ bộ nhớ thứ cấp lên bộ nhớ đệm","Câu 7 (SAI): Card mạng tốc độ cao 1Gbps không nối trực tiếp vào bus tốc độ cao | Câu 8 (ĐÚNG): Bộ nhớ đệm càng nhiều cấp, hiệu suất luôn tăng"],
      0, 'CPU hiện đại có L1, L2, L3 (thậm chí L4) nên nói "chỉ tối đa L1 và L2" là **SAI**. Chức năng cốt lõi của Cache là rút ngắn thời gian truy xuất bộ nhớ trung bình (nhờ nguyên lý cục bộ).',
      { mode: 'cache-perf', preset: 'exam201_2002_q9' }),

    q('e201-09', 'exam_201_2002', 'cache', 'Đề 201 (Mã 2002) – Câu 9 & 10 (L.O.4)',
      'Tính CPI hệ thống 2 GHz và độ hiệu quả khi thêm L2 Cache (20ns, global miss 5%)',
      "**Thông tin sau dùng cho các câu hỏi từ 9 đến 10**\n\nMột bộ xử lý hoạt động với xung clock có tần số `2 GHz`, tỉ lệ miss bộ nhớ đệm là `10%`, thời gian truy xuất bộ nhớ chính là `100ns`. CPI lý tưởng là `1`.\n\n- **Câu 9 (L.O.4):** Xác định CPI của hệ thống.\n- **Câu 10 (L.O.4):** Người ta thêm bộ nhớ đệm L2 với mục đích cải tiến hệ thống. Biết thời gian truy xuất L2 là `20 ns`, tỉ lệ miss toàn cục của L2 là `5%`. Việc thêm L2 làm cho hệ thống hiệu quả?",
      ["Câu 9: 21 | Câu 10: Gấp 1.4 lần so với ban đầu","Câu 9: 11 | Câu 10: Gấp 2.5 lần so với ban đầu","Câu 9: 201 | Câu 10: Không hiệu quả","Câu 9: 101 | Câu 10: Chưa thể xác định"],
      0, '• Tại 2 GHz: RAM 100ns = 200 CC, L2 20ns = 40 CC.\n• Chỉ L1: `CPI = 1 + 10% × 200 = 21`.\n• Thêm L2: `CPI = 1 + 10% × 40 + 5% × 200 = 1 + 4 + 10 = 15` ⇒ Speedup = `21 / 15 = 1.4×`!',
      { mode: 'cache-perf', preset: 'exam201_2002_q9' }),

    q('e201-11', 'exam_201_2002', 'timing', 'Đề 201 (Mã 2002) – Câu 11, 12, 14 & 16 (L.O.2)',
      'Tần số tối đa, số chu kỳ vòng lặp (CPI=1) và tác động cải tiến D-Mem',
      "**Thông tin sau dùng cho các câu hỏi từ 11 đến 16**\n\nCho sơ đồ bộ xử lý MIPS đơn chu kỳ (hình trong tờ giấy tham khảo):\n\nThời gian trễ của các khối được cho theo bảng sau (các thời gian trễ khác không đáng kể):\n\n| I-Mem | Regs | ALU | DM | Mux | SE | SL2 |\n| :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n| `200ps` | `140ps` | `100ps` | `240ps` | `20ps` | `15ps` | `10ps` |\n\n```mips\n      addi $t1, $zero, 9\n      addi $t2, $zero, 1\n      addi $t0, $zero, 1\nloop: beq  $t2, $t1,   exit\n      add  $t0, $t0,   $t2\n      addi $t2, $t2,   2\n      j    loop\nexit:\n```\n\n- **Câu 11 (L.O.2):** Xác định tần số xung clock tối đa để CPU chạy được.\n- **Câu 12 (L.O.2):** Xác định số chu kỳ xung clock khi thực thi đoạn chương trình trên (`CPI=1`):\n- **Câu 14 (L.O.2):** Lệnh nào trong đoạn chương trình cần tín hiệu điều khiển `Branch=1`?\n- **Câu 16 (L.O.2):** Nếu tiến hành cải tiến làm giảm thời gian trễ của khối bộ nhớ dữ liệu từ `240ps` xuống còn `220ps`. Chọn phát biểu đúng:",
      ["Câu 11: 1.39 GHz (T_lw = 720ps; hoặc 1.16 GHz nếu cộng 2×Regs = 860ps) | Câu 12: 20 | Câu 14: beq | Câu 16: Cải tiến làm đoạn chương trình chạy nhanh hơn.","Câu 11: 1.67 GHz | Câu 12: 19 | Câu 14: beq, j | Câu 16: Cải tiến làm đoạn chương trình chạy với thời gian như cũ.","Câu 11: 1.39 GHz | Câu 12: 35 | Câu 14: j | Câu 16: Cải tiến làm đoạn chương trình chạy chậm hơn.","Câu 11: 1.43 GHz | Câu 12: 36 | Câu 14: addi, add | Câu 16: Cải tiến làm đoạn chương trình chạy với thời gian như cũ."],
      0, "• **Câu 11 (Tần số tối đa):** Trên MIPS đơn chu kỳ, chu kỳ xung nhịp bị quyết định bởi đường găng của lệnh dài nhất (`lw`): `I-Mem (200) + Regs (140) + Mux (20) + ALU (100) + DM (240) + Mux (20) = 720 ps` ⇒ $f_{\\max} = 1 / 720\\text{ ps} \\approx \\mathbf{1.39\\text{ GHz}}$ *(lưu ý: nếu tính thêm độ trễ ghi `Regs` lần 2 là `140 ps` thì `T = 860 ps ⇒ 1.16 GHz`, ứng với phương án D \"Tần số khác\")*.\n• **Câu 12 (Số chu kỳ, CPI=1):** 3 lệnh khởi tạo (`$t1=9`, `$t2=1`, `$t0=1`) + 4 vòng lặp ứng với `$t2 = 1, 3, 5, 7` (mỗi vòng chạy 4 lệnh `beq`, `add`, `addi`, `j` ⇒ `4 × 4 = 16` lệnh) + 1 lệnh `beq` cuối khi `$t2 = 9` thoát vòng = **20 lệnh = 20 chu kỳ**.\n• **Câu 14 (`Branch=1`):** Chỉ có lệnh **`beq`** bật `Branch = 1` (lệnh `j` dùng tín hiệu `Jump = 1`, không dùng `Branch`).\n• **Câu 16 (Giảm DM 240ps → 220ps):** Vì `DM` nằm trên đường găng của `lw` (lệnh quyết định chu kỳ chung cho MỌI lệnh trong CPU đơn chu kỳ), giảm độ trễ `DM` giúp giảm $T_{\\text{clock}}$ (từ `720 ps` xuống `700 ps`) ⇒ **đoạn chương trình chạy nhanh hơn** dù bản thân đoạn mã không có `lw`/`sw`!",
      { mode: 'timing', delayPreset: 'exam_201' }),

    q('e201-17', 'exam_201_2002', 'perf', 'Đề 201 (Mã 2002) – Câu 17 & 18 (L.O.1)',
      'Yếu tố ảnh hưởng hiệu suất và lý do xung nhịp giảm từ năm 2004',
      "- **Câu 17 (L.O.1):** Yếu tố nào ảnh hưởng đến hiệu suất của một chương trình trên máy tính? *(A. Ngôn ngữ lập trình · B. Kiến trúc bộ xử lý · C. Kiến trúc tập lệnh · D. Tất cả đều đúng)*\n- **Câu 18 (L.O.1):** Tại sao tần số xung clock của các bộ xử lý Intel bắt đầu giảm vào năm 2004?",
      ["Câu 17: Tất cả đều đúng | Câu 18: Gặp phải “bức tường công suất”","Câu 17: Chỉ Kiến trúc bộ xử lý | Câu 18: Do nhu cầu tính toán giảm","Câu 17: Chỉ Kiến trúc tập lệnh | Câu 18: Để giảm giá thành sản xuất do khủng hoảng kinh tế","Câu 17: Chỉ Ngôn ngữ lập trình | Câu 18: Chuyển sang các hệ thống đa nhân"],
      0, 'Cả ngôn ngữ/compiler (ảnh hưởng IC), ISA (IC & CPI) và vi kiến trúc CPU (CPI & Clock) đều ảnh hưởng hiệu suất. Từ 2004, công suất động $P \\propto C V^2 f$ tăng quá nóng (Power Wall) buộc ngành công nghiệp chuyển hướng sang đa nhân.',
      { mode: 'amdahl', preset: 'exam201_2002' }),

    q('e201-27', 'exam_201_2002', 'isa', 'Đề 201 (Mã 2002) – Câu 27, 32, 33 & 34 (L.O.2)',
      'Tầm với lệnh Branch, lệnh Jump và biến đổi bit bằng andi',
      "- **Câu 27 (L.O.2):** Một lệnh rẽ nhánh có điều kiện (branch) thì có thể rẽ tối đa đến:\n- **Câu 34 (L.O.2):** Chọn phát biểu đúng về lệnh jump",
      ["Câu 27: Trong khoảng ±2¹⁷ byte từ địa chỉ lệnh kế tiếp | Câu 34: Chỉ nhảy trong vùng được xác định bởi 4-bit cao PC cũ.","Câu 27: Bất kì vị trí nào trong bộ nhớ | Câu 34: Nhảy đến bất kỳ vị trí nào trong bộ nhớ lệnh (instruction memory)","Câu 27: Trong khoảng ±2¹⁶ lệnh từ lệnh kế tiếp | Câu 34: Chỉ nhảy trong khoảng 2²⁶ lệnh tính từ câu lệnh jump.","Câu 27: Bất kì vị trí nào trong chương trình | Câu 34: Nhảy đến bất kỳ vị trí nào trong chương trình"],
      0, "• **Câu 27:** Trường immediate của `beq`/`bne` là số có dấu 16-bit (`±2¹⁵` lệnh) nhân `4` (dịch trái 2 bit) ⇒ rẽ trong khoảng **`±2¹⁷` byte** tính từ địa chỉ lệnh kế tiếp (`PC + 4`).\n• **Câu 34:** Lệnh `j` tạo địa chỉ đích bằng cách ghép `PC = { (PC+4)[31:28], addr26, 00 }`, nên chỉ nhảy trong cùng vùng `256 MB` xác định bởi **4-bit cao của `PC` cũ** (`PC + 4`). *(Lưu ý: Câu 32 đề 201 Mã 2002 hỏi đổi `$s0 = 0xFFFFCA19` → `0x0000CA19` bằng `andi $s0, $s0, 0xFFFF`, và Câu 33 hỏi lệnh tương đương `li $v0, 10` chọn Tất cả đều đúng: `addi`/`ori`/`xori`.)*",
      { mode: 'decoder', hex: '0x08100010', pc: 0x40000080 }),

    q('e201-36', 'exam_201_2002', 'pipeline', 'Đề 201 (Mã 2002) – Câu 36, 38 & 40 (L.O.2)',
      'Đoạn code 7 lệnh Đề 201: CPI Stall-only, Speedup vs Multi-cycle & $t3=2',
      "**Thông tin sau dùng cho các câu hỏi từ 35 đến 40**\n\nCho đoạn chương trình hợp ngữ MIPS sau, ban đầu `$t3 = 1`:\n\n```mips\nloop: addi $t1, $t1, 4\n      lw   $t2, 0($t1)\n      addi $t2, $t2, 2\n      sw   $t2, 100($t1)\n      sll  $t2, $t2, 1\n      addi $t3, $t3, -1\n      bne  $t3, $zero, loop\n```\n\n**Giả sử chạy trên bộ xử lý đường ống**\n\n- **Câu 36 (L.O.2):** Chỉ dùng phương pháp chèn stall để giải quyết data hazards. Tính CPI trung bình cho đoạn chương trình trên?\n- **Câu 38 (L.O.2):** Tính speedup cho trường hợp bộ xử lý là 5-stage pipeline, sử dụng stall và forwarding với trường hợp bộ xử lý là đa chu kỳ cùng thực thi đoạn chương trình trên?\n- **Câu 40 (L.O.2):** Ban đầu `$t3 = 2`, chỉ dùng phương pháp chèn stall để giải quyết data hazards, lệnh `bne` sử dụng chiến thuật đoán trước không nhảy. Tính số chu kỳ xung nhịp cho đoạn chương trình trên?",
      ["Câu 36: 2.71 | Câu 38: 2.33 | Câu 40: 37","Câu 36: 3.00 | Câu 38: 2.00 | Câu 40: 34","Câu 36: 2.55 | Câu 38: 2.55 | Câu 40: 40","Câu 36: 3.52 | Câu 38: 1.33 | Câu 40: 33"],
      0, "• **Câu 36 (`$t3 = 1`, chỉ chèn Stall):** 7 lệnh có 4 cặp RAW liền kề gây stall (`I1→I2` `$t1`, `I2→I3` `$t2`, `I3→I4` `$t2`, `I6→I7` `$t3`), mỗi cặp chèn 2 stall ⇒ tổng 8 stall ⇒ `5 + (7 - 1) + 8 = 19` chu kỳ ⇒ `CPI = 19 / 7 ≈ 2.71`.\n• **Câu 38 (Speedup Pipeline Fwd+Stall vs Multi-cycle):** Multi-cycle tốn `4 (addi) + 5 (lw) + 4 (addi) + 4 (sw) + 4 (sll) + 4 (addi) + 3 (bne) = 28` chu kỳ; Pipeline có Forwarding + Stall tốn `12` chu kỳ (chỉ 1 Load-Use stall giữa `lw` và `addi`) ⇒ `Speedup = 28 / 12 ≈ 2.33`.\n• **Câu 40 (`$t3 = 2`, chỉ chèn Stall, đoán trước không nhảy):** Vòng 1 mất `19` chu kỳ (`bne` kết thúc tầng MEM ở CC18, phát hiện đoán sai nên hủy 3 lệnh đã nạp nhầm và bắt đầu nạp lại `loop` của vòng 2 ngay tại CC19); vòng 2 chạy y hệt với độ lệch `+18` chu kỳ nên hoàn tất WB tại `18 + 19 = 37` chu kỳ!",
      { ...SIM_201_2002_PIPE, forwarding: false }),

    // =========================================================================
    // FULL EXAM 3: PRACTICE TEST CODE 115 (FINAL SECTION — VERIFIED KEY!)
    // =========================================================================
    q('t115-f01', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q1 (Key: A)',
      'IEEE 754 Single Precision của 8.25',
      "What is the 32-bit IEEE 754 single-precision floating-point representation of the decimal value `8.25`?",
      ["0x41040000","0x01840000","0x41420000","0x01C20000"],
      0, '$8.25 = 1000.01_2 = 1.00001_2 \\times 2^3$ ⇒ Sign=0, Exp=`127+3=130` (`10000010`), Frac=`000010...` ⇒ **`0x41040000`**.',
      { mode: 'ieee754', precision: 32, hex: '0x41040000' }),

    q('t115-f02', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q2 & Q3 (Key: A, C / Bẫy lệnh mul vs mult!)',
      'Bẫy kinh điển: mul $t0, $s0, $s1 vs mfhi / mflo',
      "Assume the following instruction sequence is executed with `$s0 = 100` and `$s1 = 101`:\n\n```mips\nmul $t0, $s0, $s1\nmfhi $t0\nmflo $t1\n```\n\n**2.** What is the value of `$t0`?\n**3.** What is the value of `$t1`?",
      ["Q2: 0x00000000 | Q3: 0x00002774","Q2: 0x00010100 | Q3: 0x00000000","Q2: Unknown value | Q3: Unknown value","Q2: 0x00002774 | Q3: 0x00000000"],
      0, "• Theo Answer Key chính thức của Practice Test 115 (và hành vi trình giả lập MARS khi thực thi `mul` có cập nhật cặp thanh ghi `HI/LO`): $100 \\times 101 = 10100_{10} = \\text{0x00002774}$, nên `HI = 0x00000000` và `LO = 0x00002774`.\n• Do đó sau `mfhi $t0` và `mflo $t1`: `$t0 = 0x00000000` (Q2: **A**) và `$t1 = 0x00002774` (Q3: **C**).\n• *(Lưu ý kỹ thuật MIPS32 chuẩn: lệnh `mult` mới chính thức ghi `HI/LO`, còn lệnh `mul` chuẩn ghi thẳng 32 bit thấp vào `rd` và để `HI/LO` không xác định — nhưng đề Code 115 chấm theo MARS nên đáp án chuẩn là A và C.)*",
      { mode: 'arith', a: 100, b: 101, op: 'add', bits: 8 }),

    q('t115-f04', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q4 (Key: B)',
      'Quy tắc cặp thanh ghi số thực chính xác kép (Double Precision .d)',
      "Which of the following instructions is invalid according to the standard MIPS architecture?",
      ["sub.d $f2, $f4, $f6","add.d $f1, $f3, $f5","mul.d $f20, $f22, $f30","div.d $f0, $f0, $f0"],
      1, 'Số thực chính xác kép (64-bit, `.d`) dùng **cặp 2 thanh ghi 32-bit bắt đầu từ thanh ghi CHẴN** (`$f0, $f2, $f4...`). Dùng thanh ghi lẻ `$f1, $f3, $f5` là **không hợp lệ**!',
      { mode: 'ieee754', precision: 64, hex: '0x4020800000000000' }),

    q('t115-f05', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q5 & Q6 (Key: B, D)',
      'Tạo số thực bằng lui + mtc1 và nhân mul.s ($f2 = 16.25)',
      "Consider the execution of the MIPS floating-point instruction sequence below, with a 16-bit value missing in blank number `(1)`:\n\n```mips\nlui $s0, _____(1)_____\nmtc1 $s0, $f0\nlui $t0, 0x4000\nmtc1 $t0, $f1\nmul.s $f2, $f0, $f1\n```\n\n**5.** What is the decimal value of `$f1` after the entire sequence is executed?\n**6.** If the value of `$f2` after execution is `16.25`, what value should be in the `(1)` blank?",
      ["Q5: 2.0 | Q6: 0x4102","Q5: 1.0 | Q6: 0x4182","Q5: 0.5 | Q6: 0x4202","Q5: 2.0 | Q6: 0x428A"],
      0, '• `lui $t0, 0x4000` ⇒ `$t0 = 0x40000000` ⇒ IEEE 754 là **`2.0`**.\n• Để `$f2 = $f0 × 2.0 = 16.25` ⇒ `$f0 = 8.125 = 1.000001_2 × 2^3` ⇒ `0x41020000` ⇒ `(1) = 0x4102`!',
      { mode: 'ieee754', precision: 32, hex: '0x41020000' }),

    q('t115-f07', 'test_115_final', 'decoder', 'Practice Test 115 – Final Q7 (Key: A)',
      'Giải mã lệnh máy 0x01090018',
      "What MIPS assembly instruction is represented by the machine code `0x01090018`?",
      ["mult $t0, $t1","add $zero, $t0, $t1","sub $t1, $t0, $zero","mul $t0, $t0, $t1"],
      0, '`0x01090018` ⇒ opcode=`000000` (R-type), rs=`8` (`$t0`), rt=`9` (`$t1`), rd=0, shamt=0, funct=`0x18` (**`mult`**) ⇒ `mult $t0, $t1`!',
      { mode: 'decoder', hex: '0x01090018', pc: 0x00400000 }),

    q('t115-f08', 'test_115_final', 'isa', 'Practice Test 115 – Final Q8, Q9, Q10, Q11 & Q12 (Key: B, A, A, B, B)',
      'Mở rộng lệnh giả blt, Immediate nhánh ngược, Cache 1-word vs 2-word & Tổng 10 số nguyên tố',
      "Consider the following MIPS assembly code:\n\n```mips\n      ori $s1, $zero, 10\n      ori $t0, $zero, 0\n      ori $t1, $zero, 0\nloop: lw $t2, 0($s0)\n      add $t1, $t1, $t2\n      addi $s0, $s0, 4\n      addi $t0, $t0, 1\n      blt $t0, $s1, loop\n```\n\nAssume the array A is word-aligned and contains the first 10 prime numbers. Furthermore, register `$s0` holds the base address of array A.\n\n**8.** The instruction `blt $t0, $s1, loop` is a pseudo-instruction and will be expanded into two instructions. Which of the followings is the result of that expansion? (where `$at` is an assembly temporary register)\n**9.** After the expansion above, what is the 16-bit immediate value of the `beq`/`bne` instruction?\n**10.** If the data cache block size is 1 word and the cache is initially empty, what is the hit rate for the `lw` instruction?\n**11.** If the data cache block size is increased to 2 words, what is the resulting hit rate?\n**12.** What is the value of register `$t1` after the program terminates?",
      ["Q8: slt $at, $t0, $s1 / bne $at, $zero, loop | Q9: 0xFFFA | Q10: 0% | Q11: 50% | Q12: 129","Q8: slt $at, $s1, $t0 / beq $at, $zero, loop | Q9: 0xFFFB | Q10: 50% | Q11: 100% | Q12: 100","Q8: slt $at, $t0, $s1 / beq $at, $zero, loop | Q9: 0x0005 | Q10: 0% | Q11: 25% | Q12: 55","Q8: slt $at, $s1, $t0 / bne $at, $zero, loop | Q9: 0xFFFA | Q10: 25% | Q11: 50% | Q12: 160"],
      0, '• `blt $t0, $s1, loop` = `slt $at, $t0, $s1` rồi `bne $at, $zero, loop`.\n• `bne` đứng thứ 6 trong thân vòng lặp ⇒ lùi 6 lệnh = `-6 = 0xFFFA`.\n• Duyệt tuần tự 10 phần tử: block 1 word ⇒ 10/10 miss (**0% hit**); block 2 words ⇒ mỗi 2 phần tử 1 miss + 1 hit (**50% hit**).\n• Tổng 10 số nguyên tố đầu = **129**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 1024, blockSizeBytes: 8, mapping: 'direct', sampleAddr: '0', traceAddrs: '0, 4, 8, 12, 16, 20, 24, 28, 32, 36' }),

    q('t115-f18', 'test_115_final', 'single-cycle', 'Practice Test 115 – Final Q18, Q20, Q21, Q22 & Q23 (Key: B, D, D, D, A)',
      'Đầu vào Registers của lw, mã máy beq, số MUX=0 tối đa & Big-Endian RAM',
      "Refer to the standard MIPS single-cycle datapath architecture (for R-type, I-type, and J-type instructions).\n\nConsider the MIPS assembly code below. Assume the first instruction is stored at address `0x00400000` and every register contains a decimal value equal to **three times** its register number (e.g., register `$s0`, which is register 16, contains the value 16 × 3 = 48).\n\n```mips\n        add $t0, $s1, $s2\n        lw $t2, 4($s0)\n        sw $t1, 8($s0)\nlabel:  addi $t1, $t1, 1\n        beq $t0, $t1, label\n```\n\n**18.** During the execution of the second instruction, what are the values sent to the `Read register 1` and `Read register 2` inputs of the `Registers` block?\n**20.** During the execution of the `beq` instruction, what are the values for the input and the output of the `Instruction Memory` block?\n**23.** Which of the following tables correctly represents the contents of the memory cells from address 56 to 59? (assume MIPS is Big-Endian)",
      ["Q18: Read register 1: 16 - Read register 2: 10 | Q20: Input: 0x00400010 - Output: 0x1109FFFE | Q23: [56..59] = 0x00, 0x00, 0x00, 0x1B","Q18: Read register 1: 10 - Read register 2: 16 | Q20: Input: 0x0040000C - Output: 0x1109FFFF | Q23: [56..59] = 0x1B, 0x00, 0x00, 0x00","Q18: Read register 1: 30 - Read register 2: 48 | Q20: Input: 0x00400010 - Output: 0x1109FFFF | Q23: [56..59] = 0xFF, 0xFF, 0xFF, 0x1B","Q18: Read register 1: 48 - Read register 2: 30 | Q20: Input: 0x0040000C - Output: 0x1109FFFE | Q23: [56..59] = 0x00, 0x00, 0xFF, 0x27"],
      0, '• `lw $t2, 4($s0)`: `rs=$s0=16` vào Read Reg 1, `rt=$t2=10` vào Read Reg 2.\n• `beq` là lệnh thứ 5 ⇒ `PC = 0x00400010`, nhảy lùi về `label` (`0x0040000C`) ⇒ offset = `(0x0C − 0x14)/4 = -2 = 0xFFFE` ⇒ `0x1109FFFE`.\n• `sw $t1, 8($s0)` ghi `$t1 = 9×3 = 27 = 0x0000001B` vào `48+8 = 56..59` theo Big-Endian: `00 00 00 1B`!',
      SIM_T115_SC),

    q('t115-f24', 'test_115_final', 'ieee754', 'Practice Test 115 – Final Q24 & Q25 (Key: D, D)',
      'Bẫy thanh ghi nguyên vs thanh ghi số thực (lwc1 $s0 vs lw $f0)',
      "Assume `$t0` contains a memory address, and the 32-bit word stored at that address is `0x412C0000`.\n\n**24.** After executing `lwc1 $s0, 0($t0)`, what is the value stored in register `$s0`?\n**25.** After executing `lw $f0, 0($t0)`, what is the value stored in floating-point register `$f0`?",
      ["Q24: There is an error | Q25: There is an error","Q24: 10.75 | Q25: 1,093,402,624","Q24: 10.75 | Q25: 10.75","Q24: 1,093,402,624 | Q25: There is an error"],
      0, '`lwc1` (Load Word to Coprocessor 1) **chỉ dùng thanh ghi số thực `$f0..$f31`**, còn `lw` **chỉ dùng thanh ghi số nguyên `$0..$31`** ⇒ dùng nhầm thanh ghi đều **báo lỗi biên dịch**!',
      { mode: 'ieee754', precision: 32, hex: '0x412C0000' }),

    q('t115-f26', 'test_115_final', 'pipeline', 'Practice Test 115 – Final Q26 (Key: D)',
      'Đếm số Data Hazard (RAW) khi không có Forwarding',
      "How many data hazards (RAW) are there in the following program, if no forwarding is used?\n\n```mips\nadd $s0, $t0, $t1\nsub $t2, $s0, $t3\nlw $t4, 8($t2)\nadd $t5, $t4, $t2\nsw $t5, 0($s1)\n```",
      ["2","3","4","5"],
      3, 'Đếm đủ mọi cặp phụ thuộc RAW có khoảng cách ≤ 2 lệnh: (1) I1→I2 `$s0`, (2) I2→I3 `$t2`, (3) I2→I4 `$t2` (khoảng cách 2), (4) I3→I4 `$t4`, (5) I4→I5 `$t5` ⇒ **5 RAW hazards**!',
      { mode: 'pipeline', code: 'add $s0, $t0, $t1\nsub $t2, $s0, $t3\nlw $t4, 8($t2)\nadd $t5, $t4, $t2\nsw $t5, 0($s1)', forwarding: false, targetCycle: 4 }),

    q('t115-f34', 'test_115_final', 'isa', 'Practice Test 115 – Final Q34, Q35 & Q36 (Key: D, C, A)',
      'Kiểu dữ liệu mảng A, đọc 2 short bằng lw & Thời gian chạy vòng lặp 5 MHz',
      "Consider the following MIPS code. The base address of array A (with 67 elements) is in `$a0` and `$a1 = 10`:\n\n```mips\nloop: beq $t1, $a1, end\n      lw $t2, 0($a0)\n      add $t0, $t0, $t2\n      addi $a0, $a0, 4\n      addi $t1, $t1, 1\n      j loop\nend:  move $v0, $t0\n```\n\n**34.** What can be the data type of the elements in array A so that the program can run with no errors?\n**35.** If array A contains 67 short integers, what is the value of `$s0` when the instruction `lw $s0, 16($a0)` is executed?\n\n**36.** Assume that the sequence below is executed by a 5 MHz MIPS processor. The processor can process one instruction per cycle. What is the execution time of this sequence?\n\n```mips\n          addi $t1, $zero, 10\n          add $t2, $zero, $zero\nFindMean: addi $t1, $t1, -1\n          addi $t2, $t2, 1\n          beq $t1, $t2, Exit\n          j FindMean\nExit:\n```",
      ["Q34: All three are possible | Q35: 2¹⁶ × A[8] + A[9] | Q36: 4.2 µs","Q34: int | Q35: A[8] | Q36: 4.0 µs","Q34: int | Q35: Error, array A cannot contain short integers | Q36: 4.4 µs","Q34: short int | Q35: A[8] × A[9] | Q36: 4.2 µs"],
      0, "• **Q34**: Trong kiến trúc MIPS, bộ nhớ chỉ lưu dãy byte thô và `lw` đọc 4 byte/lần; mảng có 67 phần tử nên 10 lần lặp (40 byte) đều nằm gọn trong mảng bất kể phần tử là `char`, `short int` hay `int` ⇒ **All three are possible (D)**.\n• **Q35**: Mỗi `short int` = 2 byte ⇒ offset 16 trỏ tới `A[8]` (2 byte cao) và `A[9]` (2 byte thấp) theo chuẩn Big-Endian ⇒ `lw` đọc word 4 byte = $2^{16} \\times A[8] + A[9]$ (**C**).\n• **Q36**: Gồm 2 lệnh khởi tạo + 4 vòng lặp đầy đủ (mỗi vòng 4 lệnh) + vòng thứ 5 dừng tại `beq` (3 lệnh khi `$t1 = $t2 = 5`) = `2 + 16 + 3 = 21` lệnh/chu kỳ ⇒ `21 / 5 MHz = 4.2 µs` (**A**)!",
      { mode: 'single-cycle', code: 'addi $t1, $zero, 10\nadd $t2, $zero, $zero\nFindMean: addi $t1, $t1, -1\naddi $t2, $t2, 1\nbeq $t1, $t2, Exit\nj FindMean\nExit: nop', regPreset: 'zero', stage: 'ALL' }),

    // =========================================================================
    // FULL EXAM 4: PRACTICE TEST CODE 115 (MIDTERM SECTION — VERIFIED KEY!)
    // =========================================================================
    q('t115-m01', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q1, Q2 & Q3 (Key: B, A, B)',
      'Lệnh MIPS chuẩn, mã máy srl và thứ tự addi → lui → srl',
      "**1.** Which of the followings is a standard instruction in the MIPS instruction set?\n\nConsider the following MIPS code sequence:\n\n```mips\naddi $s0, $s0, 0xFACE\nlui $s0, 0xCAFE\nsrl $s0, $s0, 4\n```\n\n**2.** What is the 32-bit hexadecimal machine code representation of the last instruction?\n**3.** Assume `$s0` initially contains `0x00000000`. What is the final value stored in register `$s0` after the entire sequence is executed?",
      ["Q1: lw $s0, 1($t1) | Q2: 0x00108102 | Q3: 0x0CAFE000","Q1: add $t0, $t1, 0x1234 | Q2: 0x00010802 | Q3: 0x0CAFEFAC","Q1: sll $t0, $t1, 36 | Q2: 0x00108100 | Q3: 0x0000CAFE","Q1: jal $ra | Q2: 0x00108102 | Q3: 0xAFE00000"],
      0, "• **Q1**: `lw $s0, 1($t1)` đúng cú pháp lệnh chuẩn MIPS (nếu `$t1 = 3` thì `3 + 1 = 4` vẫn chia hết cho 4); `sll ... 36` sai vì `shamt` chỉ 5 bit (`0..31`), `add` không nhận hằng số, còn `jal` nhận nhãn chứ không nhận thanh ghi ⇒ **B**.\n• **Q2**: `srl $s0, $s0, 4` có `opcode=000000`, `rs=00000`, `rt=10000` (16), `rd=10000` (16), `shamt=00100` (4), `funct=000010` (2) ⇒ **`0x00108102`** (**A**).\n• **Q3**: `lui $s0, 0xCAFE` ghi đè toàn bộ `$s0 = 0xCAFE0000` (xóa kết quả `addi` trước đó!), sau đó `srl 4` dịch phải logic chèn `0` ⇒ **`0x0CAFE000`** (**B**)!",
      { mode: 'decoder', hex: '0x00108102', pc: 0x00400000 }),

    q('t115-m05', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q5, Q9 & Q17 (Key: A, B, D)',
      'Pop Stack, so sánh có dấu slti vs không dấu sltiu và ghi vào $zero',
      "**5.** Which of the following code sequences correctly \"pops\" a 32-bit word from the stack into register `$s0` and adjusts the stack pointer accordingly?\n\n**9.** Consider the following MIPS code sequence. Assume that register `$s0` initially contains the value `0x80000000`.\n\n```mips\nslti $t0, $s0, 69420\nsltiu $t1, $s0, 69420\n```\n\nAfter these two instructions execute, what are the values stored in registers `$t0` and `$t1`?\n\n**17.** Consider the MIPS instruction: `addi $zero, $zero, 1`. Which of the following statements correctly describes the result of executing this instruction?",
      ["Q5: lw $s0, 0($sp) / addi $sp, $sp, 4 | Q9: $t0=0x1, $t1=0x0 | Q17: The instruction executes normally, but the value of $zero remains 0.","Q5: addi $sp, $sp, -4 / lw $s0, 0($sp) | Q9: $t0=0x0, $t1=0x1 | Q17: A compile-time error occurs because register $zero is read-only.","Q5: addi $sp, $sp, 4 / lw $s0, 0($sp) | Q9: $t0=0x1, $t1=0x1 | Q17: A runtime error (exception) occurs because register $zero is read-only.","Q5: lw $s0, 0($sp) / addi $sp, $sp, -4 | Q9: $t0=0x0, $t1=0x0 | Q17: The instruction executes normally, and the value of $zero is now 1."],
      0, '• Pop: đọc đỉnh Stack trước (`lw $s0, 0($sp)`), rồi giải phóng (`addi $sp, $sp, 4`).\n• `0x80000000` là số âm nhỏ nhất ($-2^{31}$) khi có dấu (`slti` ⇒ `1`), nhưng là số dương rất lớn ($+2^{31}$) khi không dấu (`sltiu` ⇒ `0`).\n• `$zero` nối đất cứng nên `addi $zero, $zero, 1` không báo lỗi nhưng `$zero` vẫn luôn là `0`.',
      { mode: 'stack', step: 4 }),

    q('t115-m06', 'test_115_mid', 'perf', 'Practice Test 115 – Midterm Q6, Q7, Q28 & Q29 (Key: A, A, B, B)',
      'Weighted CPI (2.65) và Định luật Amdahl cho 30% lệnh FP tăng tốc 5×',
      "Assume a program consists of 4 instruction types with the following distribution and CPI:\n\n| Instruction Type | Distribution (%) | CPI |\n| :--- | :---: | :---: |\n| Floating Point (FP) | 35% | 3 |\n| Integer | 30% | 1 |\n| Data transfer | 20% | 5 |\n| Branch | 15% | 2 |\n\n**6.** Calculate the average CPI of the program.\n\nSuppose a processor spends 30% of its execution time on floating-point (FP) operations.\n\n**28.** A new design incorporates a high-performance FP unit that speeds up these FP instructions by a factor of 5. What is the overall speedup of the entire system?\n**29.** If the design team can only improve the execution time on FP operations, what is the maximum speedup for the entire system?",
      ["Q6: 2.65 | Q28: 1.32× | Q29: 1.43×","Q6: 2.85 | Q28: 1.25× | Q29: 1.67×","Q6: 2.45 | Q28: 1.36× | Q29: 1.50×","Q6: 2.25 | Q28: 1.17× | Q29: 1.40×"],
      0, '• `CPI = 0.35×3 + 0.30×1 + 0.20×5 + 0.15×2 = 1.05 + 0.30 + 1.00 + 0.30 = 2.65`.\n• Amdahl: $S_{all} = \\frac{1}{(1 - 0.3) + 0.3/5} = \\frac{1}{0.76} \\approx \\mathbf{1.32\\times}$; Max = $\\frac{1}{0.7} \\approx \\mathbf{1.43\\times}$.',
      { mode: 'amdahl', preset: 'exam201_2002' }),

    q('t115-m21', 'test_115_mid', 'isa', 'Practice Test 115 – Midterm Q22–27 (Key: B, B, B, C, A, D)',
      'Phân tích vòng lặp đếm gặp nhau (li $s0,6; li $s1,36) & Đổi 0x0000FACE → 0xFFFFFACE',
      "Consider the following MIPS assembly code sequence:\n\n```mips\n      li $s0, 6\n      li $s1, 36\nloop:\n      beq $s0, $s1, exit\n      addi $s0, $s0, 1\n      addi $s1, $s1, -1\n      j loop\nexit:\n```\n\nGiven that the first instruction is located at memory address `0x00400000`.\n\n**22.** What is the 16-bit immediate value of the `beq $s0, $s1, exit` instruction?\n**24.** How many times will the `j loop` instruction be executed?\n**25.** What is the value stored in register `$s0` after the execution of the code?\n**26.** What is the 32-bit hexadecimal machine code for the instruction `j loop`?\n\n**27.** Which of the following instructions can change the value of register `$t0` from `0x0000FACE` to `0xFFFFFACE`?",
      ["Q22: 0x0003 | Q24: 15 times | Q25: 21 | Q26: 0x08100002 | Q27: It cannot be done with one logical operation","Q22: 0x0002 | Q24: 14 times | Q25: 16 | Q26: 0x08100008 | Q27: ori $t0, $t0, 0xFFFF","Q22: 0x0004 | Q24: 16 times | Q25: 36 | Q26: 0x02100002 | Q27: xori $t0, $t0, 0xFFFF","Q22: 0x0003 | Q24: 15 times | Q25: 21 | Q26: 0x08400008 | Q27: andi $t0, $t0, 0xFFFF"],
      0, '• `loop` ở `0x00400008` ⇒ `addr26 = 0x00100002` ⇒ `j loop = 0x08100002`. `beq` nhảy qua 3 lệnh (`addi, addi, j`) ⇒ `imm = 0x0003`.\n• Sau 15 vòng: `$s0 = 6+15 = 21`, `$s1 = 36-15 = 21` ⇒ thoát.\n• `andi/ori/xori` đều mở rộng 0 ở 16 bit cao nên không thể đặt 16 bit cao thành `0xFFFF` chỉ bằng 1 lệnh logic!',
      { mode: 'decoder', hex: '0x08100002', pc: 0x00400014 }),

    // =========================================================================
    // FULL EXAM 5: ĐỀ CUỐI KỲ 151 (Đề 1) & ĐỀ CUỐI KỲ 142 (Đề 521)
    // =========================================================================
    q('e151-08', 'exam_151_142', 'cache', 'Đề 151 (Q8) & Đề 142 (Q7) (L.O.4)',
      'Lý thuyết bộ nhớ RAM DDR3-1333 / DDR3-1600 (SDRAM vs SRAM)',
      "Chọn phát biểu **đúng** về RAM ‘DDR3-1333’ (Đề 151 – Câu 8) và RAM ‘DDR3-1600’ (Đề 142 – Câu 7):",
      ["Đây là một loại RAM động đồng bộ (SDRAM), và thanh RAM DDR3-1333 có thể thay thế thanh RAM DDR3-1066","RAM này thuộc loại SRAM (RAM tĩnh) và có thời gian truy xuất dữ liệu nhanh hơn SRAM","Tần số xung nhịp lớn nhất cấp cho RAM DDR3-1600 là 1600 MHz (và cho DDR3-1333 là 1333 MHz)","RAM này cần chu kỳ làm tươi để bảo toàn mức luận lý 0 (hoặc không cần chu kỳ làm tươi)"],
      0, 'DDR3 thuộc họ **DRAM đồng bộ (SDRAM)**, cần refresh, chậm hơn SRAM, hoạt động theo Double Data Rate (xung clock I/O = 1/2 tốc độ truyền MT/s), và thanh DDR3 bus cao hơn tương thích ngược với bus thấp hơn cùng chuẩn DDR3.',
      { mode: 'cache-perf', preset: 'exam151' }),

    q('e151-17', 'exam_151_142', 'cache', 'Đề 151 – Câu 17, 18 & 19 (L.O.4)',
      'Cache 16KB, SRAM 32M×8 (25-bit), Block 32B: Direct-Mapped vs 4-way',
      "Thiết kế bộ nhớ đệm phần chứa dữ liệu có kích thước 16KB. Giả sử bộ nhớ chính sử dụng SRAM 32Mx8 và mỗi cache line chứa 32 byte. CPU mỗi lần truy xuất 1 byte.\n\n- **Câu 17:** Số lượng line của bộ nhớ đệm là?\n- **Câu 18:** Sử dụng kỹ thuật ánh xạ trực tiếp (direct-mapped), số bit biểu diễn các trường **offset, index, tag** lần lượt là?\n- **Câu 19:** Sử dụng kỹ thuật 4-way set associative, số bit biểu diễn các trường **offset, set_index, tag** lần lượt là?",
      ["512 lines | Direct: 5, 9, 11 | 4-way: 5, 7, 13","1024 lines | Direct: 5, 10, 12 | 4-way: 5, 8, 15","256 lines | Direct: 4, 9, 12 | 4-way: 4, 7, 15","512 lines | Direct: 4, 10, 11 | 4-way: 4, 8, 14"],
      0, '• RAM $32\\text{M}\\times 8 = 2^{25}$ byte ⇒ **25 bit địa chỉ**! Số line = 16KB / 32B = **512 lines** ($2^9$).\n• **Direct-Mapped**: Offset=5, Index=9, Tag = `25 − 9 − 5 = 11`.\n• **4-way**: 128 sets ($2^7$) ⇒ Offset=5, Set_Index=7, Tag = `25 − 7 − 5 = 13`!',
      { mode: 'cache', addrBits: 25, cacheSizeBytes: 16384, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '0x001020', traceAddrs: '0, 32, 64, 16384, 0' }),

    q('e151-20', 'exam_151_142', 'cache', 'Đề 151 (Q20–22) & Đề 142 (Q8–10) (Ch6/L.O.4)',
      'Giải mã địa chỉ Chip nhớ (CS1/CS2/CS3) tại địa chỉ 15128 (0x3B18)',
      "Giả sử mỗi địa chỉ bộ nhớ có kích thước 1 Byte trên không gian địa chỉ 16-bit (`A15..A0`). Cho sơ đồ mạch giải mã địa chỉ dùng bộ giải mã 2-sang-4 (`74139`, ngõ vào chọn `B = A15`, `A = A14`, cho phép `OE̅ = MREQ̅`, các ngõ ra tích cực mức 0):\n\n| Ngõ ra `74139` | Điều kiện `(A15, A14)` | Tín hiệu chọn chip |\n| --- | --- | --- |\n| `Y0̅` | `0, 0` | `CS1` |\n| `Y1̅` | `0, 1` | `CS2` |\n| `Y2̅` | `1, 0` | `CS3` |\n| `Y3̅` | `1, 1` | `CS4` |\n\n- **Câu 20 (Đề 151):** Cho biết không gian địa chỉ mà tín hiệu **CS1** quản lý?\n- **Câu 22 (Đề 151):** Khi CPU truy xuất ô nhớ có địa chỉ `15128` thì tín hiệu **CS** nào tích cực?",
      ["CS1 (không gian địa chỉ 0x0000 – 0x3FFF)","CS2 (không gian địa chỉ 0x4000 – 0x7FFF)","CS3 (không gian địa chỉ 0x8000 – 0xBFFF)","CS4 (không gian địa chỉ 0xC000 – 0xFFFF)"],
      0, 'Đổi `15128` sang thập lục phân: `15128 = 0x3B18` (2 bit cao `A15=0, A14=0`). Vì `0x0000 ≤ 0x3B18 ≤ 0x3FFF` nên tín hiệu **`CS1`** tích cực! Thử gõ các địa chỉ khác vào bộ giải mã CS bên phải.',
      { mode: 'cs-decoder', csAddr: '15128', csPreset: 'standard_16b' }),

    q('e151-23', 'exam_151_142', 'cache', 'Đề 151 – Câu 23, 24 & 25 (L.O.4)',
      'CPI bộ nhớ (RAM 61 CC, 22% L/S, D-Miss 11%, L2 3ns & 20% local miss)',
      "Giả sử thời gian truy xuất của bộ nhớ chính cần 61 chu kỳ xung nhịp, số lệnh truy xuất bộ nhớ chiếm 22% tổng số lệnh. Hệ thống bộ nhớ sử dụng bộ nhớ đệm dữ liệu L1 với tỉ lệ miss (miss rate) là 11%. Tần số hoạt động của CPU là 1GHz.\n\n- **Câu 23:** Giả sử CPI lý tưởng là 2.5, bộ nhớ đệm lệnh L1 có tỉ lệ hit là 100%, hỏi CPI trung bình trong trường hợp này là bao nhiêu?\n- **Câu 24:** Giả sử CPI lý tưởng là 2.5, giả sử không có bộ nhớ đệm dữ liệu và lệnh, hỏi CPI trung bình trong trường hợp trên là bao nhiêu?\n- **Câu 25:** Nếu chúng ta thiết kế thêm bộ nhớ đệm dữ liệu L2 với tỉ lệ miss (miss rate) là 20% và hit time là 3ns, bộ nhớ đệm lệnh L1 có tỉ lệ hit là 100%. Với CPI lý tưởng là 2.5, hỏi CPI trung bình là bao nhiêu?",
      ["Câu 23: 4 | Câu 24: 77 | Câu 25: 2.9","Câu 23: 3.8 | Câu 24: 64 | Câu 25: 3.1","Câu 23: 1.5 | Câu 24: 61 | Câu 25: 1.6","Câu 23: 3.9 | Câu 24: 74 | Câu 25: 3.8"],
      0, '• Chỉ L1: `2.5 + 22% × 11% × 61 = 3.976 ≈ 4.0`.\n• Không Cache: `2.5 + 61 + 22% × 61 = 76.92 ≈ 77`.\n• Thêm L2: `2.5 + 22% × 11% × (3 + 20% × 61) = 2.868 ≈ 2.9`!',
      { mode: 'cache-perf', preset: 'exam151' }),

    q('e142-03', 'exam_151_142', 'single-cycle', 'Đề 142 (Đề 521) – Câu 3, 4, 5 & 6 (L.O.3)',
      'Thiết kế thêm lệnh LWR Rd, Rt(Rs) và Chu kỳ Single/Multi-cycle',
      "Cho sơ đồ mô tả datapath của bộ xử lý MIPS đơn chu kỳ và chi tiết của bộ “Next PC”. Bộ “NextPC” được gọi tham gia vào datapath của một lệnh khi tín hiệu `PCSrc` = 1. Bỏ qua thời gian trễ cho bộ điều khiển. Thời gian trễ của các khối thuộc datapath: “bộ nhớ lệnh” (`I-Mem`), “bộ cộng” (`Add`, `PC₃₀+1`), “bộ hợp kênh” (`Mux`), “bộ tính toán số học luận lý” (`ALU`), “thanh ghi” (đọc/ghi `Regs`), “bộ nhớ dữ liệu” (`D-Mem`), “bộ mở rộng dấu” (`SE`), “bộ mở rộng dấu/không” (`E`) theo bảng sau:\n\n| I-Mem | Add, +1 | Mux | ALU | Regs | D-Mem | SE, E |\n| --- | --- | --- | --- | --- | --- | --- |\n| 220ps | 12ps | 5ps | 60ps | 25ps | 220ps | 5ps |\n\n- **Câu 3:** Giả sử bộ xử lý đơn chu kỳ này hỗ trợ thêm lệnh “LWR” (Load Word Register). Xác định giá trị các tín hiệu điều khiển **RegDst, ALUSrc, MemtoReg, PCSrc**. Lệnh LWR có cú pháp như sau:\n```mips\nLWR Rd, Rt(Rs)        # Reg[Rd] = Mem[Reg[Rt]+Reg[Rs]]\n```\n- **Câu 6:** Từ thiết kế trên, người ta sửa đổi sang dạng đa chu kỳ. Với thiết kế đa chu kỳ, mỗi chu kỳ sẽ thực thi một trong 5 công đoạn: nạp lệnh (`IF`), giải mã lệnh (`ID`), tính toán (`EX`), truy xuất bộ nhớ dữ liệu (`MEM`), ghi giá trị vào thanh ghi (`WB`). Chu kỳ xung nhịp ngắn nhất có thể của thiết kế đa chu kỳ là bao nhiêu?",
      ["LWR: 1 – 0 – 1 – 0 | Multi-Cycle clock = 220ps","LWR: 0 – 0 – 1 – 1 | Multi-Cycle clock = 247ps","LWR: 0 – 0 – 1 – 0 | Multi-Cycle clock = 440ps","LWR: 1 – 1 – 0 – 1 | Multi-Cycle clock = 220ps"],
      0, '• `LWR Rd, Rt(Rs)` ghi vào **`Rd`** (`RegDst=1`), cộng **2 thanh ghi** `Rt + Rs` (`ALUSrc=0`), lấy dữ liệu từ **Data Memory** (`MemtoReg=1`), không rẽ nhánh (`PCSrc=0`) ⇒ **`1 – 0 – 1 – 0`**.\n• Multi-Cycle clock = `max(220, 25, 60, 220, 25) = 220 ps`!',
      { mode: 'timing', delayPreset: 'test_115' }),

    q('e142-16', 'exam_151_142', 'pipeline', 'Đề 142 (Đề 521) – Câu 16, 17, 18 & 19 (L.O.3)',
      'Pipeline 6 lệnh Đề 142 (Không có Load-Use vì addi $t2 chen giữa lw và sw!)',
      "Cho đoạn chương trình hợp ngữ MIPS sau, ban đầu `$t3` = 1:\n```mips\nloop: addi $t1, $t1, 4\n      lw   $t4, 4($t1)\n      addi $t2, $t2, 4\n      sw   $t4, 0($t2)\n      addi $t3, $t3, -1\n      bne  $t3, $zero, loop\n```\n*(Biết trên bộ xử lý đa chu kỳ, CPI của các lệnh tương ứng là: `lw` = 5, `addi`/`sw` = 4, `bne` = 3.)*\n\n- **Câu 18:** Giả sử bộ xử lý là 5-stage pipeline, dùng phương pháp chèn stall và forwarding để giải quyết data hazards. Tính tổng số chu kỳ xung nhịp cho đoạn chương trình trên?\n- **Câu 19:** Tính speedup cho trường hợp bộ xử lý là 5-stage pipeline, sử dụng stall và forwarding với trường hợp bộ xử lý là đa chu kỳ cùng thực thi đoạn chương trình trên?",
      ["Câu 18: 10 chu kỳ | Câu 19: Speedup = 2.4","Câu 18: 11 chu kỳ | Câu 19: Speedup = 2.2","Câu 18: 12 chu kỳ | Câu 19: Speedup = 2.0","Câu 18: 13 chu kỳ | Câu 19: Speedup = 1.85"],
      0, 'Điểm cực hay của Đề 142: lệnh `addi $t2, $t2, 4` độc lập đã đứng xen giữa `lw $t4` và `sw $t4` nên **KHÔNG có Load-Use Stall**! Với Forwarding: `5 + (6 − 1) + 0 = 10 chu kỳ` ⇒ Speedup = `24 / 10 = 2.4×`!',
      { mode: 'pipeline', code: 'addi $t1, $t1, 4\nlw $t4, 4($t1)\naddi $t2, $t2, 4\nsw $t4, 0($t2)\naddi $t3, $t3, -1\nbne $t3, $zero, -5', forwarding: true, targetCycle: 5 }),

    q('e142-22', 'exam_151_142', 'cache', 'Đề 142 (Đề 521) – Câu 20, 21 & 22 (L.O.4)',
      'Bẫy đơn vị truy xuất 2 Byte (Halfword) trong 4-way Cache 4KB',
      "Thiết kế bộ nhớ đệm có kích thước phần chứa dữ liệu 4KB. Giả sử bộ nhớ chính có dung lượng 64Mx8, mỗi cache line phần dữ liệu có kích thước 4 byte.\n\n- **Câu 21:** CPU mỗi lần truy xuất 1 byte. Sử dụng kỹ thuật ánh xạ trực tiếp (direct-mapped), số bit của các trường **offset, index, tag** lần lượt là?\n- **Câu 22:** CPU mỗi lần truy xuất 2 byte. Sử dụng kỹ thuật 4-way set associative, số bit của các trường **offset, set_index, tag** lần lượt là?",
      ["Câu 21: 2, 10, 14 | Câu 22: 1, 8, 16","Câu 21: 2, 9, 15 | Câu 22: 2, 8, 16","Câu 21: 4, 8, 14 | Câu 22: 1, 10, 15","Câu 21: 2, 10, 14 | Câu 22: 2, 9, 15"],
      0, '• Số line = 4KB / 4B = `1024 = 2¹⁰`.\n• (1) 1-byte: 64M = $2^{26}$ addr ⇒ Offset=2, Index=10, Tag=`26−12=14`.\n• (2) 2-byte: 64MB/2B = $2^{25}$ addr! Mỗi line 4B chứa **2 phần tử** (2B) ⇒ **Offset = 1 bit**, 4-way có `1024/4 = 256` sets ⇒ **Index = 8 bit**, **Tag = `25 − 8 − 1 = 16 bit`**!',
      { mode: 'cache', addrBits: 25, cacheSizeBytes: 4096, blockSizeBytes: 4, accessUnitBytes: 2, mapping: '4-way', sampleAddr: '0x100', traceAddrs: '0, 1, 2, 3, 4' }),

    q('e142-29', 'exam_151_142', 'cache', 'Đề 142 (Đề 521) – Câu 28, 29 & 30 (L.O.4)',
      'Vòng lặp truy xuất 258 byte liên tiếp (5 lần) & Chuỗi 11 địa chỉ',
      "Một hệ thống máy tính MIPS, CPU định địa chỉ theo 1 byte. Bộ nhớ đệm có dung lượng 8KB, mỗi line có kích thước 32 byte.\n\n- **Câu 28:** Bộ nhớ đệm được thiết kế theo phương pháp **4-way set-associative**, độ rộng của các trường **tag, set-index, offset** là?\n- **Câu 29:** Bộ nhớ đệm được thiết kế theo phương pháp **4-way set-associative**, một đoạn chương trình thực thi vòng lặp 5 lần, trong mỗi vòng lặp CPU truy xuất 258 byte liên tiếp bắt đầu từ địa chỉ 0. Giả sử ban đầu bộ nhớ đệm rỗng, số lần **miss** là?\n- **Câu 30:** Giả sử bộ nhớ đệm được thiết kế theo phương pháp **direct mapping**, ban đầu bộ nhớ đệm rỗng, CPU truy xuất các ô nhớ có địa chỉ `100, 104, 112, 1060, 1064, 1096, 2007, 8254, 8255, 8256, 102`. **Hit rate** tương ứng chuỗi truy xuất trên là?",
      ["Câu 28: 21, 6, 5 (đề gốc ghi 19, 8, 5) | Câu 29: 9 lần miss | Câu 30: 5/11","Câu 28: 18, 9, 5 | Câu 29: 8 lần miss | Câu 30: 4/11","Câu 28: 18, 8, 6 | Câu 29: 25 lần miss | Câu 30: 6/11","Câu 28: 17, 9, 6 | Câu 29: 64 lần miss | Câu 30: 7/11"],
      0, "• **Câu 28 (4-way, 8KB, line 32B):** Tổng số line = `8192 / 32 = 256` lines; số Set = `256 / 4 = 64 = 2⁶` ⇒ `Offset = 5`, `Set-Index = 6`, `Tag = 32 − 6 − 5 = 21` (**21, 6, 5**). *(Lưu ý đề PDF gốc quên chia 4 nên in phương án `c. 19, 8, 5`.)*\n• **Câu 29:** 258 byte từ `0..257` trải trên `⌈258 / 32⌉ = 9` block (`0..255` là 8 block, dư `256, 257` ở block 8). Vì 9 block nằm gọn trong Cache 8KB 4-way nên 4 vòng lặp sau Hit 100% ⇒ chỉ có **9 lần miss**.\n• **Câu 30 (Direct-Mapped 8KB = 256 lines, line 32B):** Tính `Block = floor(addr / 32)`, `Index = Block mod 256`, `Tag = floor(Block / 256)`:\n  - `100` (B3, idx 3, tag 0: **MISS**), `104` (**HIT**), `112` (**HIT**)\n  - `1060` (B33, idx 33, tag 0: **MISS**), `1064` (**HIT**)\n  - `1096` (B34, idx 34, tag 0: **MISS**)\n  - `2007` (B62, idx 62, tag 0: **MISS**)\n  - `8254` (B257, idx 1, tag 1: **MISS**), `8255` (B257, idx 1, tag 1: **HIT**)\n  - `8256` (B258, idx 2, tag 1: **MISS**)\n  - `102` (B3, idx 3, tag 0 — line 3 chưa bị ghi đè: **HIT**)\n  ⇒ Tổng cộng **5/11** lần Hit!",
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 8192, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '100', traceAddrs: '100, 104, 112, 1060, 1064, 1096, 2007, 8254, 8255, 8256, 102' }),

    // =========================================================================
    // FULL EXAM 6: BÀI TẬP SLIDE CH1–CH6, QUIZZES & ĐỀ ANH TUẤN
    // =========================================================================
    q('s6-01', 'slides_ch1_6', 'cache', 'Đáp án Chương 6 – Bài 6.1 (Memory Banks & Mảng 2D)',
      'Băng nhớ (Memory Banks) 32-bit / 64-bit và Địa chỉ mảng 2 chiều B[3, 5]',
      "**Bài 6.1 (Chương 6).** Máy tính dùng **32 bit địa chỉ** để đánh địa chỉ cho bộ nhớ theo byte; bus dữ liệu để kết nối với bộ nhớ chính là **32 bit**. Hãy cho biết:\n- **b)** Byte nhớ có địa chỉ `0x0FE12C3D` được bố trí ở băng nhớ (Bank) nào?\n- **c)** Nếu bus dữ liệu **64 bit**, byte nhớ `0x0FE12C3D` nằm ở bank nhớ nào?\n- **f)** Cho mảng B hai chiều có kích thước `5×7`, với các phần tử là số nguyên 32-bit (lưu theo hàng). Địa chỉ cơ sở của mảng là `0x10018000`. Hãy xác định địa chỉ của phần tử `B[3, 5]`?",
      ["32-bit: Bank 1 | 64-bit: Bank 5 | B[3, 5] = 0x10018068","32-bit: Bank 3 | 64-bit: Bank 7 | B[3, 5] = 0x10018054","32-bit: Bank 2 | 64-bit: Bank 6 | B[3, 5] = 0x10018060","32-bit: Bank 1 | 64-bit: Bank 3 | B[3, 5] = 0x10018070"],
      0, '• Chữ số hex cuối là `D = 13`: `13 mod 4 = 1` (**Bank 1** ở bus 32-bit) và `13 mod 8 = 5` (**Bank 5** ở bus 64-bit).\n• `B[3, 5]` = `0x10018000 + (3×7 + 5)×4 = 0x10018000 + 104₁₀ = 0x10018000 + 0x68 = 0x10018068`!',
      { mode: 'banks', bankAddr: '0x0FE12C3D', busBits: 32 }),

    q('s6-03', 'slides_ch1_6', 'cache', 'Đáp án Chương 6 – Bài 6.3d (Khôi phục địa chỉ Block từ Line & Tag)',
      'Tìm địa chỉ Block từ Line 19 và Tag = 0x6D (RAM 64KiB, 32 lines, 8B/line)',
      "**Bài 6.3 (Chương 6).** Cho máy tính với **64 KiB** bộ nhớ chính được đánh địa chỉ theo byte, bộ nhớ cache gồm **32 lines** được tổ chức ánh xạ trực tiếp (Direct-Mapped), kích thước mỗi line là **8 bytes**.\n- **d)** Cho biết **Tag** ở **Line 19** có nội dung = `0x6D`. Hãy cho biết Block nào đang được nạp ở Line đó (viết theo số Hexa)?",
      ["0x6D98","0x6D19","0x6D9F","0x196D"],
      0, '• 64 KiB = 16 bit; 32 lines ⇒ Index = 5 bit (`19 = 10011₂`); 8B/line ⇒ Offset = 3 bit (`000₂`); Tag = 8 bit (`0x6D = 0110_1101₂`).\n• Ghép 16 bit: `0110_1101 | 10011 | 000 = 0110_1101_1001_1000₂ = 0x6D98`!',
      { mode: 'cache', addrBits: 16, cacheSizeBytes: 256, blockSizeBytes: 8, mapping: 'direct', sampleAddr: '0x6D98', traceAddrs: '0x6D98, 0x6D99, 0x6D9F' }),

    q('sat-02', 'slides_ch1_6', 'cache', 'Đề Anh Tuấn (L03) – Câu 2 (Word-Addressed Cache)',
      'Cache đánh địa chỉ theo Word: 16×1-word vs 8×2-word (Tổng số bit & Conflict Miss)',
      "**Đề 1 — Câu 2 (Nguyễn Trọng Anh Tuấn, L03):**\nCho danh sách địa chỉ **32-bit** truy xuất theo địa chỉ **word** như sau:\n`5, 172, 43, 4, 253, 88, 173, 14, 183, 44, 186, 252`\n- **a)** Dùng bộ nhớ cache Direct-mapped có **16 block**, mỗi block chứa **1 word**. Cho biết trạng thái Hit/Miss của chuỗi truy xuất trên.\n- **b)** Làm lại câu a) với bộ nhớ cache Direct-mapped có **8 block**, mỗi block chứa **2 word**.\n- **c)** Hãy xác định **tổng số bit** bộ nhớ cần dùng để xây dựng bộ nhớ cache trong cả 2 trường hợp. Biết rằng 1 phần tử cache sẽ chứa `1 bit V`, các bit `tag` và `dữ liệu`.",
      ["(a) 0 Hit / 12 Miss · 944 bits | (b) 1 Hit / 11 Miss · 728 bits","(a) 0 Hit / 12 Miss · 512 bits | (b) 3 Hit / 9 Miss · 512 bits","(a) 1 Hit / 11 Miss · 928 bits | (b) 3 Hit / 9 Miss · 712 bits","(a) 0 Hit / 12 Miss · 1024 bits | (b) 2 Hit / 10 Miss · 768 bits"],
      0, "• **Câu a (16 blocks × 1 word):** `Tag = 32 − 4 − 2 = 26 bits`, Data = `16 × 32 = 512 bits` ⇒ Tổng = `512 + 16 × (26 + 1) = 944 bits`. Cả 12 lượt truy cập đều là **Miss (0 Hit / 12 Miss)**.\n• **Câu b (8 blocks × 2 words):** `Index = 3 bits`, `Word-offset = 1 bit`, `Byte-offset = 2 bits` ⇒ `Tag = 32 − 3 − 1 − 2 = 26 bits`. Tổng = `512 + 8 × (26 + 1) = 728 bits`. Chỉ có đúng **1 Hit** là word `4` sau word `5` (cùng ở Index 2, Tag 0).\n• **⚠ Đính chính lỗi bảng giải gốc PDF:** File PDF gốc đánh nhầm lượt `#7` (`173`) và `#12` (`252`) là Hit (`3 Hit / 9 Miss`), nhưng thực tế tại **Index 6** chuỗi `172 (T=10) → 253 (T=15) → 173 (T=10) → 44 (T=2) → 252 (T=15)` liên tục đẩy nhau ra (Conflict Miss) nên đáp án đúng là **1 Hit / 11 Miss**!",
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 64, blockSizeBytes: 8, accessUnitBytes: 4, addrIsByteSpace: true, mapping: 'direct', sampleAddr: '172', traceAddrs: '5, 172, 43, 4, 253, 88, 173, 14, 183, 44, 186, 252' }),

    q('sch3-01', 'slides_ch1_6', 'ieee754', 'Chapter 3 – Slides 4–9 & Quizzes Q51–52 (Số học & Nhân dịch bit)',
      'Quy tắc tràn số (Overflow), dấu phép nhân và Phần cứng Nhân 4-bit (2 × 3)',
      "**KTMT Quizzes (Câu 51 & 52) + Chapter 3 (Slide 9):**\n- **Câu 52.** Trường hợp nào sau đây có thể xảy ra tràn số (Overflow)?\n- **Câu 51.** Dấu của phép nhân hai số nguyên có thể được tính bằng toán tử luận lý nào?\n- **Slide 9 (Ch3).** Phần cứng nhân dịch bit (Shift-Add Multiplier) cho số nguyên 4-bit cần thực hiện bao nhiêu vòng lặp?",
      ["Cộng hai số âm (hoặc hai số dương) | Toán tử XOR | 4 vòng lặp","Cộng số dương với số âm | Toán tử AND | 8 vòng lặp","Trừ hai số dương | Toán tử OR | 2 vòng lặp","Tất cả các trường hợp trên | Toán tử NOR | 16 vòng lặp"],
      0, '• Cộng khác dấu hoặc trừ cùng dấu **không bao giờ tràn số**; cộng hai số cùng dấu (2 âm hoặc 2 dương) mới có thể tràn!\n• Dấu tích = `Sign(A) XOR Sign(B)`.\n• Phần cứng Shift-Add Multiplier cho số $n$-bit chạy đúng **$n$ vòng lặp** (xem mô phỏng từng bước 2×3 bên phải!).',
      { mode: 'mult-hw', a: 2, b: 3 }),

    q('squiz-17', 'slides_ch1_6', 'isa', 'KTMT Quizzes – Câu 17, 18, 19 & 40 (Khởi tạo hằng số 32-bit & Đảo bit)',
      'Nạp hằng số 0x12345678 / 0xCA201800 & Đảo toàn bộ bit bằng nor',
      "**KTMT Quizzes (Câu 40 & Câu 18):**\n- **Câu 40.** Lệnh MIPS chuẩn nào sau đây gán giá trị `0xCA201800` vào thanh ghi `$a0`?\n- **Câu 18.** Muốn đảo tất cả các bit trong thanh ghi `$s1` (lưu vào `$s0`) thì cần thực hiện lệnh MIPS chuẩn nào sau đây?",
      ["lui $a0, 0xCA20 ; ori $a0, $a0, 0x1800 | nor $s0, $s1, $s1","ori $a0, $zero, 0x1800 ; lui $a0, 0xCA20 | andi $s0, $s1, -1","addi $a0, $zero, 0xCA201800 | not $s0, $s1","move $a0, 0xCA201800 | or $s0, $s1, $zero"],
      0, '• Phải chạy **`lui` trước** (nạp 16 bit cao và xóa 16 bit thấp về 0), sau đó mới **`ori`** để ghép 16 bit thấp! (Chạy `lui` sau sẽ xóa mất phần `ori`!).\n• MIPS không có lệnh máy `not`; thay vào đó dùng `nor $s0, $s1, $zero` hoặc `nor $s0, $s1, $s1` vì $\\overline{A \\lor 0} = \\overline{A \\lor A} = \\bar{A}$.',
      { mode: 'single-cycle', code: 'lui $a0, 0xCA20\nori $a0, $a0, 0x1800\nnor $s0, $a0, $zero', regPreset: 'zero', stage: 'ALL' }),

    q('squiz-37', 'slides_ch1_6', 'perf', 'KTMT Quizzes – Câu 37, 38 & 39 (So sánh hai máy tính A và B)',
      'So sánh thời gian chạy máy A (1.5M, 2GHz, CPI=1.5) vs máy B (2.0M, 3GHz, CPI=1.0)',
      "**Dữ liệu sau dùng cho ba câu hỏi tiếp theo (Câu 37, 38 & 39):** Một chương trình P được biên dịch trên hai hệ thống máy tính khác nhau và có các thông số như sau:\n\n| Thông số | Máy tính A | Máy tính B |\n|---|---|---|\n| **Số lượng lệnh** | $1.5 \\times 10^6$ | $2.0 \\times 10^6$ |\n| **Tần số hoạt động** | `2.0 GHz` | `3.0 GHz` |\n| **CPI trung bình** | `1.5` | `1.0` |\n\n- **Câu 37.** Thời gian thực thi đoạn chương trình trên trên máy A và B lần lượt là bao nhiêu?\n- **Câu 38.** Kết luận nào đúng về tỉ số tốc độ hai máy?\n- **Câu 39.** Cần thay đổi tần số của máy chậm hơn thành bao nhiêu để hiệu suất hai máy như nhau?",
      ["1.125 ms và 0.667 ms | Máy B nhanh hơn máy A xấp xỉ 1.69 lần | ≈ 3.375 GHz (Đề gốc ghi 3.373 GHz)","2.5 ms và 1.3 ms | Máy A nhanh hơn máy B 1.5 lần | 4.0 GHz","1.125 ms và 0.667 ms | Máy B nhanh hơn máy A 1.5 lần | 3.623 GHz","Chưa thể xác định"],
      0, '• $T_A = \\frac{1.5\\times 10^6 \\times 1.5}{2\\times 10^9} = \\mathbf{1.125\\text{ ms}}$; $T_B = \\frac{2\\times 10^6 \\times 1.0}{3\\times 10^9} = \\mathbf{0.667\\text{ ms}}$.\n• Speedup = `1.125 / 0.6667 = 1.6875×` ⇒ cần tăng `f_A = 2.0 × 1.6875 = 3.375 GHz`!',
      { mode: 'amdahl', preset: 'quiz_q8' }),

    // =========================================================================
    // FULL EXAM 7: ĐỀ CUỐI KỲ HK202, HK211 & HK182 (ĐỀ 1922) — ĐÃ KIỂM CHỨNG TOÁN HỌC
    // =========================================================================
    q('e202-01', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 1 (Tách Tag / Set-Index / Offset)',
      'Direct-Mapped 1 MB, 32 B/line: tách địa chỉ 241021 (32-bit)',
      "Một hệ thống máy tính MIPS 32-bit, CPU định địa chỉ theo 1 byte. Bộ nhớ đệm kiểu Direct Mapped, phần chứa dữ liệu có kích thước 1MB, mỗi line phần dữ liệu có kích thước 32 byte. Khi CPU truy xuất ô nhớ 241021, giá trị các trường tag, set-index, offset lần lượt là:",
      ["0; 7531; 29","2; 7531; 29","12; 15; 5","0; 2410; 21"],
      0, '• Số line $= 1\\text{ MB} / 32\\text{ B} = 32768 = 2^{15}$ ⇒ `Offset = 5 bit`, `Index = 15 bit`, `Tag = 12 bit`.\n• `Offset = 241021 mod 32 = 29`; `Block = floor(241021 / 32) = 7531`; `Index = 7531 mod 32768 = 7531`; `Tag = floor(7531 / 32768) = 0`!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 1048576, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '241021', traceAddrs: '241021, 241024, 241000' }),

    q('e202-06', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 6 (CPI với L1 I-Cache + D-Cache)',
      'Tính CPI trung bình: RAM 50 CC, 18% L/S, I-Miss 8%, D-Miss 10%, Base 1.8',
      "Giả sử thời gian truy xuất của bộ nhớ chính cần 50 chu kỳ xung nhịp, số lệnh truy xuất bộ nhớ dữ liệu chiếm 18% tổng số lệnh. Hệ thống bộ nhớ sử dụng bộ nhớ đệm dữ liệu L1 với tỉ lệ miss (miss rate) là 10%, bộ nhớ đệm lệnh L1 có tỉ lệ miss là 8%. Tần số hoạt động của CPU là 2GHz. CPI lý tưởng là 1.8 (cho cả việc nạp lệnh), hỏi CPI trung bình trong trường hợp trên là bao nhiêu:",
      ["6.7","5.0","6.9","4.9"],
      0, '• Combined Miss/Inst $= 0.08 + 0.18 \\times 0.10 = 0.098$ (`9.8%`).\n• $\\text{CPI}_{\\text{tb}} = 1.8 + 0.098 \\times 50 = 1.8 + 4.9 =$ **`6.7`**!',
      { mode: 'cache-perf', preset: 'exam202_q6' }),

    q('e202-09', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 9 (Trace Hit/Miss Direct-Mapped 1 MB)',
      'Đếm số lần Hit cho chuỗi 10 địa chỉ trên Direct-Mapped 1 MB (32 B/line)',
      "Một hệ thống máy tính MIPS 32-bit, CPU định địa chỉ theo 1 byte. Bộ nhớ đệm kiểu Direct Mapped, phần chứa dữ liệu có kích thước 1MB, mỗi line phần dữ liệu có kích thước 32 byte. CPU truy xuất các ô nhớ `100, 104, 256, 257, 96, 2021, 2020, 2022, 2410, 255`. Giả sử ban đầu bộ nhớ đệm rỗng, số lần hit:",
      ["7","6","5","4"],
      2, '• Chia nguyên cho 32 ra Block ID: `100(B3:M), 104(B3:H), 256(B8:M), 257(B8:H), 96(B3:H), 2021(B63:M), 2020(B63:H), 2022(B63:H), 2410(B75:M), 255(B7:M)`.\n• Tổng cộng có đúng **5 lần Hit** (bạn có thể bấm ▶ từng bước ở khung Cache Trace bên phải để kiểm chứng!).',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 1048576, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '100', traceAddrs: '100, 104, 256, 257, 96, 2021, 2020, 2022, 2410, 255' }),

    q('e202-13', 'exam_202_211_182', 'single-cycle', 'Đề cuối kỳ HK202 – Câu 13 (Single-Cycle Datapath)',
      'Phát biểu đúng khi thực thi addi $t0, $t1, 6 (với $t1 = -6)',
      "Chọn phát biểu **ĐÚNG** khi bộ xử lý MIPS đơn chu kỳ có data path chuẩn (gồm `PC`, `Add` +4, `Instruction memory`, `Control`, `Registers`, `Sign-extend`, `ALU`, `ALU control`, `Data memory`, và các `Mux`) thực thi lệnh:\n```mips\naddi $t0, $t1, 6    # giả sử $t1 = -6\n```",
      ["Cờ Zero = 1","RegDst = 1","PC = PC + 1","Giá trị thanh ghi $t0 = 6"],
      0, '• ALU tính `$t1 + 6 = (-6) + 6 = 0` ⇒ **Cờ `Zero = 1`** và `$t0` nhận `0`!\n• `addi` là I-type nên `RegDst = 0` (ghi vào `rt = $t0`), và `PC` luôn tăng `+4` chứ không phải `+1`.',
      { mode: 'single-cycle', code: 'addi $t0, $t1, 6', regPreset: 'zero', regOverrides: { '$t1': -6 }, stage: 'ALL' }),

    q('e202-17', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 17 (CPI L1 + L2 Local Miss Rate)',
      'Tính CPI với L1 D-Miss 10% + L2 Local Miss 15% (Hit 2ns @ 2GHz, RAM 50 CC)',
      "Giả sử thời gian truy xuất của bộ nhớ chính cần 50 chu kỳ xung nhịp, số lệnh truy xuất bộ nhớ dữ liệu chiếm 18% tổng số lệnh. Hệ thống bộ nhớ sử dụng bộ nhớ đệm dữ liệu L1 với tỉ lệ miss (miss rate) là 10% ; bộ nhớ đệm dữ liệu L2 có miss rate là 15% và hit time là 2ns; bộ nhớ đệm lệnh L1 và L2 có tỉ lệ hit là 100%. Tần số hoạt động của CPU là 2GHz. CPI lý tưởng là 3 (cho cả việc nạp lệnh), hỏi CPI trung bình trong trường hợp trên là bao nhiêu:",
      ["2.17","3.21","3.17","2.21"],
      1, '• L2 Hit $= 2\\text{ ns} \\times 2\\text{ GHz} = 4\\text{ CC}$.\n• $\\text{CPI} = 3 + 0.18 \\times 0.10 \\times (4 + 0.15 \\times 50) = 3 + 0.018 \\times 11.5 = 3.207 \\approx$ **`3.21`**!',
      { mode: 'cache-perf', preset: 'exam202_q17' }),

    q('e202-20', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 20 & 26 (Mạch 74139 + 7408 với Aliasing A16)',
      'Giải mã 74139 nối B=A17, A=A15 (bỏ trống A16): Không gian CS2 & chip kích hoạt tại 241021',
      "Giả sử mỗi địa chỉ bộ nhớ có kích thước 1 Byte, cho sơ đồ mạch giải mã địa chỉ của một bộ nhớ gồm IC giải mã 2-sang-4 `U1A (74139)` (ngõ ra tích cực mức 0) và cổng AND `U2A (7408)` nối dây như bảng sau *(đường địa chỉ `A16` không nối vào bộ giải mã)*:\n\n| Linh kiện | Chân / Ngõ vào | Kết nối |\n| --- | --- | --- |\n| `U1A (74139)` | `A` (chân 2), `B` (chân 3), `OE̅` (chân 1) | `A ← A15`, `B ← A17`, `OE̅ ← MREQ̅` |\n| `U1A (74139)` | `Y0̅` (chân 4), `Y2̅` (chân 6) | `Y0̅ → CS1`, `Y2̅ → CS2` |\n| `U2A (7408 AND)` | Chân 1, Chân 2 → Chân 3 | `Y1̅` (chân 5) AND `Y3̅` (chân 7) → `CS3` |\n\n- **Câu 20:** Không gian địa chỉ của tín hiệu `CS2` (tích cực mức 0) là?\n- **Câu 26:** Khi CPU truy xuất ô nhớ có địa chỉ `241021` thì tín hiệu `CS` nào tích cực?",
      ["CS2: 0x20000 – 0x27FFF và 0x30000 – 0x37FFF · Tại 241021 kích hoạt CS3","CS2: 0 – 0x7FFF và 0x10000 – 0x17FFF · Tại 241021 kích hoạt CS1","CS2: 0x10000 – 0x17FFF · Tại 241021 kích hoạt CS2","CS2: 0 – 0x7FFF · Tại 241021: Ngoài phạm vi truy xuất"],
      0, '• `CS2 = Y2` tích cực khi `B=A17=1, A=A15=0`; vì `A16` tự do (`0` hoặc `1`) nên bị **Aliasing** thành 2 vùng: `0x20000–0x27FFF` và `0x30000–0x37FFF`!\n• Địa chỉ `241021 = 0x3AD7D` có `A17=1, A16=1, A15=1` ⇒ chọn `Y3` ⇒ qua cổng AND kích hoạt **`CS3`**!',
      { mode: 'cs-decoder', csAddr: '241021', csPreset: 'exam202_74139' }),

    q('e202-23', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK202 – Câu 23 & 29 (RAM 32M×8 — Địa chỉ 25-bit!)',
      'Cache 16 KB, RAM 32M×8, 32 B/line: Số bit (Offset, Index, Tag) ở Direct-Mapped & Fully-Associative',
      "Thiết kế bộ nhớ đệm có kích thước phần chứa dữ liệu 16KB. Giả sử bộ nhớ chính có dung lượng 32Mx8, mỗi cache line phần dữ liệu có kích thước 32 byte, CPU định địa chỉ theo 1byte.\n\n- **Câu 29:** Sử dụng kỹ thuật Direct Mapped, số bit của các trường `offset`, `set_index`, `tag` lần lượt là?\n- **Câu 23:** Sử dụng kỹ thuật Fully-Associative, số bit của các trường `offset`, `set_index`, `tag` lần lượt là?",
      ["Direct: 5; 9; 11  |  Fully: 5; 0; 20","Direct: 5; 9; 18  |  Fully: 4; 0; 28","Direct: 4; 7; 14  |  Fully: 5; 1; 19","Direct: 4; 9; 12  |  Fully: 4; 1; 20"],
      0, '• Bẫy hay sót: RAM `32M × 8` $= 2^{25}$ byte ⇒ **địa chỉ dài 25 bit** (KHÔNG phải 32 bit!).\n• `32 B/line` ⇒ `Offset = 5 bit`; `16 KB / 32 B = 512 = 2⁹` lines.\n• **Direct-Mapped:** `Index = 9`, `Tag = 25 − 9 − 5 = 11` ⇒ **`5; 9; 11`**.\n• **Fully-Associative:** `Index = 0`, `Tag = 25 − 0 − 5 = 20` ⇒ **`5; 0; 20`**!',
      { mode: 'cache', addrBits: 25, cacheSizeBytes: 16384, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '241021', traceAddrs: '0, 32, 64, 0, 16384' }),

    q('e211-02', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK211 – Câu 2, 12, 15 & 24 (Cache 2048 blocks × 16 B)',
      'So sánh Direct-Mapped, 8-way và Fully-Associative (2048 blocks × 16 B, 32-bit)',
      "(L.O.4) Giả sử bộ xử lý MIPS có bộ nhớ đệm 2048 khối (block), mỗi khối chứa 16-byte dữ liệu, không gian địa chỉ 32-bit.\n\n- **Câu 12:** Tính tổng số bit nhớ thực tế cần dùng để hiện thực bộ nhớ đệm trên. Theo cấu hình ánh xạ trực tiếp (Direct Mapped)?\n- **Câu 2:** Tính tổng số bit nhớ thực tế cần dùng để hiện thực bộ nhớ đệm trên. Theo cấu hình ánh xạ toàn phần (Fully associative)?\n- **Câu 15:** Theo cấu hình ánh xạ trực tiếp (Direct Mapped). Giả sử bộ xử lý cần truy xuất byte nhớ có địa chỉ 14000 (byte address) trong bộ nhớ chính. Xác định xem địa chỉ này nếu tồn tại trong bộ nhớ đệm trên thì sẽ thuộc về khối có chỉ số (index) bao nhiêu?\n- **Câu 24:** Xác định kích thước tag, index và độ dời byte (byte offset). Theo cấu hình kết hợp 8 chiều (8-way Set Associative)?",
      ["Direct: 299,008 bit · Fully: 321,536 bit · Index(14000) = 875 · 8-way: 20-8-4","Direct: 256,007 bit · Fully: 256,116 bit · Index = 775 · 8-way: 21-7-4","Direct: 270,004 bit · Fully: 157,048 bit · Index = 475 · 8-way: 19-9-4","Direct: 260,006 bit · Fully: 94,288 bit · Index = 575 · 8-way: 18-10-4"],
      0, '• `Offset = 4 bit` (16B). Data/block = `128 bit`.\n• **Direct:** `Index = 11`, `Tag = 17` ⇒ `2048 × (128 + 17 + 1) = 299,008 bit`. Với `14000`: `Block = 14000 / 16 = 875` ⇒ **`Index = 875`**.\n• **Fully:** `Index = 0`, `Tag = 28` ⇒ `2048 × (128 + 28 + 1) = 321,536 bit`.\n• **8-way:** `2048 / 8 = 256 = 2⁸` sets ⇒ **`Tag=20, Index=8, Offset=4`**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 32768, blockSizeBytes: 16, mapping: 'direct', sampleAddr: '14000', traceAddrs: '14000, 14004, 14016, 14008' }),

    q('e211-14', 'exam_202_211_182', 'isa', 'Đề cuối kỳ HK211 – Câu 14 (Bẫy Zero-Extend của lệnh xori)',
      'Lệnh nào sau đây thực hiện đảo toàn bộ 32 bit thanh ghi $t0?',
      "(L.O.2) Lệnh nào sau đây thực hiện phép đảo bit thanh ghi `$t0` ?",
      ["andi $t0, $t0, 0xFFFF","xori $t0, $t0, 0xFFFF","ori $t0, $t0, 0xFFFF","Các câu khác đều sai."],
      3, '• Bẫy kinh điển HK211! Lệnh `xori` mở rộng hằng số 16-bit bằng **Zero-Extend** thành `0x0000FFFF`, nên `xori $t0, $t0, 0xFFFF` **chỉ đảo 16 bit thấp** và giữ nguyên 16 bit cao!\n• Để đảo cả 32 bit phải dùng `nor $t0, $t0, $zero`!',
      { mode: 'single-cycle', code: 'xori $t0, $t0, 0xFFFF\nnor $t1, $t0, $zero', regPreset: '2x', stage: 'ALL' }),

    q('e211-16', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK211 – Câu 16 (So sánh AMAT Direct-Mapped vs 4-Way)',
      'Speedup truy xuất bộ nhớ khi đổi Direct-Mapped (Miss 20%) sang 4-way (Miss 15%)',
      "(L.O.4) Thời gian truy xuất bộ nhớ đệm là 2ns, thời gian truy xuất bộ nhớ chính là 50ns, biết tỉ lệ miss của bộ nhớ đệm với cấu hình (A) direct-mapped là 20%. Tỉ lệ miss của bộ nhớ đệm với cấu hình (B) 4-way set associative là 15%. Xác định speedup khi truy xuất bộ nhớ đệm (B) so với (A).",
      ["~ 1.26 lần.","~ 4 lần.","~1.29 lần.","~1.33 lần."],
      0, '• $\\text{AMAT}_A = 2 + 0.20 \\times 50 = \\mathbf{12\\text{ ns}}$.\n• $\\text{AMAT}_B = 2 + 0.15 \\times 50 = \\mathbf{9.5\\text{ ns}}$.\n• $\\text{Speedup} = 12 / 9.5 \\approx$ **`1.263×`**!',
      { mode: 'cache-perf', preset: 'exam211_q31' }),

    q('e211-31', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK211 – Câu 31 (CPI Pipeline với I-Miss & D-Miss)',
      'Tính CPI trung bình: Base=1, I-Miss 5%, D-Miss 10%, 120/1000 lệnh L/S, RAM 50 CC',
      "(L.O.1) Cho pipeline CPU có CPI cơ bản = 1, tỉ lệ miss bộ nhớ đệm lệnh là 5%, tỉ lệ miss bộ nhớ đệm dữ liệu là 10%. Chương trình thực thi 1000 lệnh, trong đó có 120 lệnh load và store. Hãy tính CPI trung bình của chương trình. Cho biết thời gian truy xuất bộ nhớ chính là 50 chu kỳ clock.",
      ["8.5","4.1","6.3","2.8"],
      1, '• Tỉ lệ Load/Store $= 120 / 1000 = 12\\%$.\n• $\\text{CPI}_{\\text{tb}} = 1 + (0.05 + 0.12 \\times 0.10) \\times 50 = 1 + 0.062 \\times 50 = 1 + 3.1 =$ **`4.1`**!',
      { mode: 'cache-perf', preset: 'exam211_q31' }),

    q('e211-32', 'exam_202_211_182', 'decoder', 'Đề cuối kỳ HK211 – Câu 32 (Mã hóa lệnh I-type xori)',
      'Dịch lệnh xori $s2, $t0, 13 sang mã máy 32-bit dạng Hex',
      "(L.O.2) Cho biết `REG[$t0]=8`, `REG[$s2]=18`, opcode lệnh `xori` như sau:\n\n| Bit | 31..26 | 25..21 | 20..16 | 15..0 |\n| --- | --- | --- | --- | --- |\n| Trường | `XORI` (`001110`) | `rs` | `rt` | `immediate` |\n| Độ rộng (bit) | 6 | 5 | 5 | 16 |\n\nhãy dịch lệnh `xori $s2,$t0,13` ra mã máy.",
      ["0x3A12000D","0x3A48000D","0x3948000D","0x3912000D"],
      3, '• I-type: `op=001110`, `rs=$t0=01000 (8)`, `rt=$s2=10010 (18)`, `imm=13=0x000D`.\n• Ghép 32 bit: `0011 1001 0001 0010 0000 0000 0000 1101₂ =` **`0x3912000D`**!',
      { mode: 'decoder', hex: '0x3912000D' }),

    q('e182-05', 'exam_202_211_182', 'timing', 'Đề cuối kỳ HK182 (Đề 1922) – Câu 2, 5 & 6 (Critical Path Single vs Multi)',
      'Đề 1922: Tính chu kỳ ngắn nhất của Single-Cycle, Multi-Cycle & lệnh beq',
      "Cho sơ đồ mô tả datapath của bộ xử lý MIPS đơn chu kỳ chuẩn (gồm `PC`, `Add` +4, `Instruction memory`, `Control`, `Registers`, `Sign-extend`, `Shift left 2`, `Add` nhánh, cổng `AND`, 2 `Mux` chọn PC (`Branch`, `Jump`), `Mux RegDst`, `Mux ALUSrc`, `ALU`, `ALU control`, `Data memory`, `Mux MemtoReg`).\n\nThời gian trễ của các khối “bộ nhớ lệnh” (`I-Mem`), “bộ nhớ dữ liệu” (`D-Mem`), “bộ cộng” (`Add`), “bộ hợp kênh” (`Mux`), “bộ tính toán số học luận lý” (`ALU`), “bộ thanh ghi” (`Regs`), “bộ mở rộng dấu” (`SE`), “bộ dịch trái 2” (`SL2`), “bộ điều khiển chính” (`M-Ctrl`), “bộ điều khiển ALU” (`ALU-Ctrl`) được cho theo bảng sau (các thời gian trễ khác không đáng kể):\n\n| I-Mem | D-Mem | Add | Mux | ALU | Regs | SE | SL2 | M-Ctrl | ALU-Ctrl |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| 200ps | 220ps | 20ps | 3ps | 80ps | 100ps | 5ps | 3ps | 2ps | 2ps |\n\n- **Câu 5:** Chu kỳ xung nhịp ngắn nhất có thể của thiết kế đơn chu kỳ này là?\n- **Câu 6:** Từ thiết kế trên, người ta sửa đổi sang dạng đa chu kỳ. Với thiết kế đa chu kỳ, mỗi chu kỳ sẽ thực thi một trong 5 công đoạn: nạp lệnh (`IF`), giải mã lệnh (`ID`), tính toán (`EX`), truy xuất bộ nhớ dữ liệu (`MEM`), ghi giá trị vào thanh ghi (`WB`). Chu kỳ xung nhịp ngắn nhất có thể của thiết kế đa chu kỳ là?",
      ["Câu 5 (Đơn chu kỳ): 606ps | Câu 6 (Đa chu kỳ): 220ps","Câu 5 (Đơn chu kỳ): 555ps | Câu 6 (Đa chu kỳ): 247ps","Câu 5 (Đơn chu kỳ): 583ps | Câu 6 (Đa chu kỳ): 180ps","Câu 5 (Đơn chu kỳ): 603ps | Câu 6 (Đa chu kỳ): 315ps"],
      0, '• **Multi-Cycle / Pipeline** bị chặn bởi khối lớn nhất: $\\max(200, 100, 80, 220, 100) =$ **`220 ps`** (`D-Mem`).\n• Trong Đề 1922, tổng chuỗi `I-Mem(200) + Regs(100) + Mux(3) + ALU(80) + D-Mem(220) + Mux(3) = 606 ps` (cộng thêm Regs WB `100ps` theo P&H ra `706 ps`).',
      { mode: 'timing', delayPreset: 'exam_1922' }),

    q('e182-16', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK182 (Đề 1922) – Câu 14, 15 & 16 (74139 + 7408 Chip Select)',
      'Đề 1922: 74139 (B=A15, A=A14) + 7408 (Y1·Y3 → CS3) tại địa chỉ 19128',
      "Giả sử mỗi địa chỉ bộ nhớ có kích thước 1 Byte, cho sơ đồ mạch giải mã địa chỉ của một bộ nhớ gồm IC giải mã 2-sang-4 `U1A (74139)` (ngõ ra tích cực mức 0) và cổng AND `U2A (7408)` nối dây như bảng sau:\n\n| Linh kiện | Chân / Ngõ vào | Kết nối |\n| --- | --- | --- |\n| `U1A (74139)` | `A` (chân 2), `B` (chân 3), `OE̅` (chân 1) | `A ← A14`, `B ← A15`, `OE̅ ← MREQ̅` |\n| `U1A (74139)` | `Y0̅` (chân 4), `Y2̅` (chân 6) | `Y0̅ → CS1`, `Y2̅ → CS2` |\n| `U2A (7408 AND)` | Chân 1, Chân 2 → Chân 3 | `Y1̅` (chân 5) AND `Y3̅` (chân 7) → `CS3` |\n\n- **Câu 14:** Tổng kích thước vùng nhớ mà CPU có thể sử dụng?\n- **Câu 15:** Không gian địa chỉ của tín hiệu `CS1`?\n- **Câu 16:** Khi CPU truy xuất ô nhớ có địa chỉ `19128` thì tín hiệu `CS` nào tích cực?",
      ["64KB · CS1: 0 – 0x3FFF · Tại 19128 kích hoạt CS3","32KB · CS1: 0 – 0x1FFF · Tại 19128 kích hoạt CS2","64KB · CS1: 0 – 0x3FFF · Tại 19128 kích hoạt CS2","16KB · CS1: 0 – 0x4000 · Tại 19128: Ngoài phạm vi truy xuất"],
      0, '• Cả 4 ngõ ra `Y0..Y3` đều được dùng (`CS1=16KB`, `CS2=16KB`, `CS3=32KB`) ⇒ tổng **`64 KB`**; `CS1 (A15=0, A14=0)` là `0x0000–0x3FFF`.\n• `19128 = 0x4AB8 = 0100_1010_1011_1000₂` có `A15=0, A14=1` ⇒ chọn `Y1` ⇒ qua cổng `7408` kích hoạt **`CS3`**!',
      { mode: 'cs-decoder', csAddr: '19128', csPreset: 'exam1922_74139' }),

    q('e182-23', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK182 (Đề 1922) – Câu 23 (L1 + L2 Local Miss Rate)',
      'Đề 1922: Tính CPI với L1 D-Miss 5% + L2 Local Miss 20% (Hit 3ns @ 2GHz)',
      "Giả sử thời gian truy xuất của bộ nhớ chính cần 50 chu kỳ xung nhịp, số lệnh truy xuất bộ nhớ dữ liệu chiếm 20% tổng số lệnh. Hệ thống bộ nhớ sử dụng bộ nhớ đệm dữ liệu L1 với tỉ lệ miss (miss rate) là 5%. Tần số hoạt động của CPU là 2GHz.\n\n**Câu 23:** Nếu chúng ta thiết kế thêm bộ nhớ đệm dữ liệu L2 với tỉ lệ miss (miss rate) là 20% và hit time là 3ns, bộ nhớ đệm lệnh có tỉ lệ hit là 100%. Với CPI lý tưởng là 2 (cho cả việc nạp lệnh), hỏi CPI trung bình là bao nhiêu?",
      ["2.16","2.18","2.78","2.12"],
      0, '• L2 Hit $= 3\\text{ ns} \\times 2\\text{ GHz} = 6\\text{ CC}$.\n• $\\text{CPI} = 2 + 0.20 \\times 0.05 \\times (6 + 0.20 \\times 50) = 2 + 0.01 \\times 16 =$ **`2.16`**!',
      { mode: 'cache-perf', preset: 'exam1922_q23' }),

    q('e182-25', 'exam_202_211_182', 'cache', 'Đề cuối kỳ HK182 (Đề 1922) – Câu 25 (4-way 16 KB tách 562019)',
      'Đề 1922: Cache 4-way 16 KB (32 B/line), tách địa chỉ 562019 (32-bit)',
      "Một hệ thống máy tính MIPS, CPU định địa chỉ theo 1 byte. Bộ nhớ đệm có dung lượng 16KB, mỗi line có kích thước 32 byte.\n\n**Câu 25:** Bộ nhớ đệm được thiết kế theo phương pháp 4-way set-associative, khi CPU truy xuất ô nhớ địa chỉ 562019 giá trị của các trường tag, set-index, offset là:",
      ["137, 27, 3","274, 29, 3","275, 28, 4","20, 7, 5"],
      0, '• Số block $= 16384 / 32 = 512$, số Set $= 512 / 4 = 128 = 2^7$ ⇒ `Offset = 5`, `Index = 7`, `Tag = 20`.\n• `562019 mod 32 = 3`; `Block = floor(562019 / 32) = 17563`; `Index = 17563 mod 128 = 27`; `Tag = floor(17563 / 128) = 137` ⇒ **`137, 27, 3`**!',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 16384, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '562019', traceAddrs: '562019, 562020, 562048' }),

    // =========================================================================
    // FULL EXAM 8: CHUYÊN SÂU MỞ RỘNG (Branch, VM/TLB/Belady, Booth, FP Add, CS, Banks, I/O & Multicore)
    // =========================================================================
    q('tb-br-01', 'topic_boost', 'branch', 'Chuyên sâu Ch4 – Control Hazard & Bộ dự đoán 2-bit',
      'So sánh 2-bit vs 1-bit Predictor trên vòng lặp lồng nhau T,T,T,N,T,T,T,N',
      'Một nhánh vòng lặp có chuỗi kết quả thực tế `T, T, T, N, T, T, T, N` (2 lượt lặp, mỗi lượt chạy 3 lần rồi thoát). Khởi tạo 2-bit ở **`11` (Strongly Taken)** và 1-bit ở **`1` (Taken)**. Số lần đoán SAI của 2-bit và 1-bit lần lượt là:',
      ['2-bit sai 2 lần (75%) · 1-bit sai 3 lần (62.5%)', '2-bit sai 4 lần (50%) · 1-bit sai 4 lần (50%)', '2-bit sai 1 lần (87.5%) · 1-bit sai 2 lần (75%)', '2-bit sai 3 lần (62.5%) · 1-bit sai 2 lần (75%)'],
      0, '• Khi gặp `N` ở cuối vòng lặp thứ nhất (bước #4): **1-bit** lật ngay về `0` nên bước #5 (`T`) đoán SAI thêm lần nữa (sai kép!), tổng **3 lần sai**.\n• **2-bit** chỉ lùi từ `11 → 10` (vẫn đoán `T`!), nên bước #5 đoán ĐÚNG — chỉ sai đúng **2 lần** tại các lần thoát vòng lặp!',
      { mode: 'branch', outcomes: 'T,T,T,N,T,T,T,N', initState: 3 }),

    q('tb-br-02', 'topic_boost', 'branch', 'Chuyên sâu Ch4 – Chi phí Flush nhánh tại tầng ID vs MEM',
      'Tính CPI tăng thêm do Branch Misprediction khi quyết định nhánh ở ID vs MEM',
      'Một chương trình có **20%** lệnh rẽ nhánh (`beq/bne`), bộ dự đoán 2-bit đạt độ chính xác **90%** (tức miss **10%**). Nếu chuyển bộ so sánh nhánh từ tầng **MEM** (phạt 3 CC/sai) lên tầng **ID** (phạt 1 CC/sai), mức CPI tiết kiệm được nhờ giảm phạt nhánh là:',
      ['Giảm 0.04 CPI (từ +0.06 xuống +0.02)', 'Giảm 0.40 CPI (từ +0.60 xuống +0.20)', 'Giảm 0.02 CPI (từ +0.04 xuống +0.02)', 'Không đổi vì độ chính xác 90% không đổi'],
      0, '• Tỉ lệ nhánh đoán sai trên mỗi lệnh $= 20\\% \\times 10\\% = 0.02$.\n• Ở **MEM** (3 CC/sai): phạt $+0.02 \\times 3 = +0.06$ CPI. Ở **ID** (1 CC/sai): phạt $+0.02 \\times 1 = +0.02$ CPI ⇒ **tiết kiệm `0.04 CPI`**!',
      { mode: 'branch', outcomes: 'T,T,T,T,T,T,T,T,T,N', initState: 3 }),

    q('tb-br-03', 'topic_boost', 'branch', 'Chuyên sâu Ch4 – Trạng thái bão hòa yếu 01/10 của 2-bit FSM',
      'Chuỗi xen kẽ T,N,T,N,T,N khởi tạo ở Weakly Taken (10)',
      'Nếu bộ dự đoán 2-bit khởi tạo ở trạng thái **`10` (Weakly Taken)** và gặp chuỗi nhánh luân phiên `N, T, N, T, N, T`, độ chính xác của bộ dự đoán 2-bit là bao nhiêu?',
      ['0% (đoán sai tất cả 6/6 nhánh!)', '50% (đoán đúng 3/6 nhánh)', '66.7% (đoán đúng 4/6 nhánh)', '100% (đoán đúng 6/6 nhánh)'],
      0, '• Bẫy kinh điển của 2-bit counter ở biên `01 ↔ 10`: bắt đầu ở `10` (đoán `T`) gặp `N` → SAI, lùi về `01` (đoán `N`) gặp `T` → SAI, tiến lên `10`... Cứ thế dao động qua lại và **đoán sai 100% (`0/6`)**! Hãy trace từng bước ở khung FSM bên phải!',
      { mode: 'branch', outcomes: 'N,T,N,T,N,T', initState: 2 }),

    q('tb-br-04', 'topic_boost', 'branch', 'Chuyên sâu Ch4 – Delayed Branch (Branch Delay Slot)',
      'Kỹ thuật Branch Delay Slot trong MIPS giảm Control Hazard như thế nào?',
      'Trong kỹ thuật **Delayed Branch (khe trễ rẽ nhánh)** của MIPS cổ điển, câu lệnh đặt ngay sau lệnh rẽ nhánh `beq` (trong *delay slot*) có đặc điểm gì?',
      ['Luôn luôn được thực thi bất kể nhánh có nhảy hay không (compiler chọn lệnh độc lập phía trước đưa vào)', 'Chỉ được thực thi khi điều kiện nhánh ĐÚNG', 'Luôn bị hủy (flush) thành NOP trong mọi trường hợp', 'Bắt buộc phải là lệnh lw hoặc sw'],
      0, '• Phần cứng luôn thực thi lệnh nằm trong **Branch Delay Slot** ngay sau lệnh nhánh trong khi đang tính địa chỉ đích ở tầng ID, giúp **không mất chu kỳ stall/flush** nếu compiler tìm được 1 lệnh hữu ích độc lập để lấp vào khe này!',
      { mode: 'branch', outcomes: 'T,T,T,N,T,T,T,N', initState: 3 }),

    q('tb-br-05', 'topic_boost', 'branch', 'Chuyên sâu Ch4 – Dự đoán tĩnh Always Not-Taken vs Always Taken',
      'Khi nào Static Predict Always-Taken vượt trội Always-Not-Taken?',
      'Xét một nhánh rẽ ngược về đầu vòng lặp (*backward branch*) chạy **100 lần** (`99` lần `T`, `1` lần thoát `N`). Độ chính xác của dự đoán tĩnh **Always Taken** vs **Always Not-Taken** lần lượt là:',
      ['Always Taken = 99% · Always Not-Taken = 1%', 'Always Taken = 50% · Always Not-Taken = 50%', 'Always Taken = 1% · Always Not-Taken = 99%', 'Cả hai đều đạt 99%'],
      0, '• Nhánh lùi của vòng lặp hầu như luôn nhảy (`Taken`), nên **Always Taken** đoán đúng `99/100 = 99%` (chỉ sai đúng 1 lần thoát vòng), còn **Always Not-Taken** chỉ đúng `1/100 = 1%`!',
      { mode: 'branch', outcomes: 'T,T,T,T,T,T,T,T,T,N', initState: 3 }),

    q('tb-vm-01', 'topic_boost', 'cache', 'Chuyên sâu Ch5 – Nghịch lý Belady (FIFO vs OPT / LRU)',
      'Nghịch lý Belady xảy ra với thuật toán thay trang nào trên chuỗi 1,2,3,4,1,2,5,1,2,3,4,5?',
      'Xét chuỗi truy trang `1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5`. Khi tăng số khung trang vật lý (Physical Frames) từ **3 lên 4**, hiện tượng **Nghịch lý Belady** (tăng RAM nhưng Page Fault lại TĂNG từ `9` lên `10`) xảy ra với thuật toán nào?',
      ['FIFO (First-In First-Out) — còn LRU và OPT không bao giờ dính Belady', 'LRU (Least Recently Used)', 'OPT (Thuật toán tối ưu Belady)', 'Cả FIFO, LRU và OPT đều dính'],
      0, '• **FIFO** không có tính chất bao hàm (*Stack Property*): với chuỗi trên, `3 frames → 9 faults` nhưng `4 frames → 10 faults`! Trong khi đó **LRU** và **OPT** là *Stack Algorithms* nên tăng số khung trang **không bao giờ** làm tăng Page Fault.',
      { mode: 'vm', pages: '1,2,3,4,1,2,5,1,2,3,4,5', frames: 4, algo: 'FIFO', vmTab: 'replace' }),

    q('tb-vm-02', 'topic_boost', 'cache', 'Chuyên sâu Ch5 – Thuật toán Thay trang Tối ưu (OPT)',
      'Nguyên tắc chọn trang nạn nhân (victim) của thuật toán tối ưu OPT',
      'Trên chuỗi truy trang `7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3` với **3 Physical Frames**, thuật toán tối ưu **OPT** (chọn đuổi trang sẽ xuất hiện lại **trễ nhất trong tương lai**) gây ra bao nhiêu **Page Faults**?',
      ['7 Page Faults (ít hơn LRU = 9 và FIFO = 10)', '9 Page Faults', '10 Page Faults', '5 Page Faults'],
      0, '• Chạy **OPT** với 3 frames: nạp `7, 0, 1` (3 faults); gặp `2` đuổi `7` (không dùng lại nữa → 4); `0` HIT; gặp `3` đuổi `1` (không dùng lại → 5); `0` HIT; gặp `4` đuổi `0` hoặc `3`? `0` dùng bước 11, `2` bước 9, `3` bước 10 ⇒ đuổi `0` (6); `2` HIT, `3` HIT; gặp `0` đuổi `4` (7); `3` HIT ⇒ **chỉ 7 Page Faults**! *(Mở tab OPT bên phải để trace từng bước!)*',
      { mode: 'vm', pages: '7,0,1,2,0,3,0,4,2,3,0,3', frames: 3, algo: 'OPT', vmTab: 'replace' }),

    q('tb-vm-03', 'topic_boost', 'cache', 'Chuyên sâu Ch5 – Luồng dịch VA → TLB → Page Table → PA → Cache',
      'Phân biệt TLB Miss + Page Table Hit với Page Fault trong chuỗi dịch địa chỉ',
      'Khi CPU phát ra địa chỉ ảo `0x00007120` (Page Size = `4 KiB`), tra **TLB bị MISS**, nhưng xuống RAM kiểm tra **Page Table[0x00007]** thấy **`Valid = 1, PPN = 0x52`**. Kết luận nào ĐÚNG?',
      ['KHÔNG xảy ra Page Fault; ghép PA = 0x00052120 (Page Offset 0x120 giữ nguyên) rồi cập nhật TLB và tra Cache', 'Xảy ra Page Fault phải đọc từ ổ đĩa cứng', 'Page Offset 0x120 bị thay đổi theo PPN', 'CPU bỏ qua bước tra Cache và dừng chương trình'],
      0, '• **TLB Miss KHÔNG đồng nghĩa Page Fault!** Vì `Page Table.Valid = 1`, trang vẫn nằm sẵn trong RAM tại khung `PPN = 0x52`. Ghép với `Page Offset = 0x120` (12 bit thấp không bao giờ đổi!) được `PA = 0x00052120`!',
      { mode: 'vm', vmTab: 'translate', vmScen: 'tlb_miss_pt_hit' }),

    q('tb-vm-04', 'topic_boost', 'cache', 'Chuyên sâu Ch5 – Kích thước Bảng trang 1 cấp vs 2 cấp (Multi-level Page Table)',
      'Tính dung lượng Single-Level Page Table (32-bit VA, 4 KiB Page, 4 B/PTE) & lợi ích 2 cấp',
      'Hệ thống có địa chỉ ảo **32-bit**, kích thước trang **4 KiB**, mỗi mục bảng trang (PTE) chiếm **4 byte**. Dung lượng của **Bảng trang 1 cấp (Single-Level)** cho MỖI tiến trình là bao nhiêu, và tại sao hệ điều hành dùng **Bảng trang 2 cấp (10-10-12)**?',
      ['4 MiB/tiến trình · Bảng 2 cấp chỉ cấp phát bảng L2 cho vùng nhớ thực sự dùng (tiết kiệm hàng trăm lần RAM!)', '4 KiB/tiến trình · Bảng 2 cấp để giảm số lần đọc RAM khi TLB Miss', '16 MiB/tiến trình · Bảng 2 cấp giúp loại bỏ hoàn toàn TLB', '1 MiB/tiến trình · Bảng 2 cấp tăng kích thước trang lên 4 MiB'],
      0, '• `Offset = 12 bit`, `VPN = 32 − 12 = 20 bit` ⇒ $2^{20}$ mục × `4 B` = **`4 MiB`** liên tục cho *mỗi* tiến trình! Chia 2 cấp (`L1=10b` → `4 KiB`, mỗi `L2=10b` → `4 KiB`) chỉ cấp bảng L2 cho vài vùng đang dùng (code/data/heap/stack ≈ `20 KiB`, tiết kiệm **>200×**!).',
      { mode: 'vm', vmTab: 'ptsize' }),

    q('tb-vm-05', 'topic_boost', 'cache', 'Chuyên sâu Ch5 – Chính sách Ghi khi Cache Miss (Write-Allocate vs No-Write-Allocate)',
      'Phân biệt cặp chính sách phổ biến: Write-Back + Write-Allocate vs Write-Through + No-Write-Allocate',
      'Khi xảy ra **Write Miss** (CPU ghi dữ liệu nhưng khối nhớ chưa có trong Cache), chiến lược **Write-Allocate** khác **No-Write-Allocate (Write-Around)** ở điểm nào?',
      ['Write-Allocate nạp block từ RAM lên Cache rồi mới ghi (thường đi với Write-Back); No-Write-Allocate ghi thẳng xuống RAM mà không nạp lên Cache (thường đi với Write-Through)', 'Write-Allocate bỏ qua ghi RAM mãi mãi; No-Write-Allocate luôn cần bit Dirty', 'Cả hai đều không nạp block vào Cache', 'Write-Allocate chỉ dùng cho Instruction Cache'],
      0, '• **Write-Allocate (Fetch-on-Write):** Nạp block vào Cache rồi cập nhật trong Cache (cặp đôi chuẩn với **Write-Back** để các lần ghi tiếp theo trong cùng block đều HIT!).\n• **No-Write-Allocate:** Ghi thẳng xuống bộ nhớ cấp dưới, không nạp vào Cache (thường đi với **Write-Through**).',
      { mode: 'cache', addrBits: 32, cacheSizeBytes: 1024, blockSizeBytes: 16, mapping: '2-way', writePolicy: 'write-back', sampleAddr: '64', traceAddrs: '0, 64, 0, 128, 0, 64' }),

    q('tb-hw-01', 'topic_boost', 'ieee754', 'Chuyên sâu Ch3 – Thuật toán Nhân có dấu Booth (4-bit)',
      'Quy tắc cặp bit (Q₀, Q₋₁) trong Thuật toán Booth khi nhân (−5) × (+3)',
      'Trong **Thuật toán Booth** nhân hai số nguyên có dấu Bù 2 (`A, Q, Q₋₁`), khi kiểm tra cặp 2 bit `(Q₀, Q₋₁)` lần lượt là **`10`**, **`01`** và **`00 / 11`**, phần cứng thực hiện thao tác gì trước khi dịch phải số học **ASR**?',
      ['10 → A ← A − M  |  01 → A ← A + M  |  00/11 → Không cộng/trừ (chỉ ASR)', '10 → A ← A + M  |  01 → A ← A − M  |  00/11 → Dịch trái', '10 → A ← A + M  |  01 → Không làm gì  |  11 → A ← A − M', 'Booth chỉ dùng cho số không dấu'],
      0, '• Nhờ mã hóa chuỗi bit `1` liên tiếp thành `2^k − 2^j`, Booth chỉ **trừ `M` khi gặp `10`** (đầu chuỗi 1), **cộng `M` khi gặp `01`** (cuối chuỗi 1), bỏ qua `00`/`11`, rồi **dịch phải số học ASR** giữ bit dấu! Với `(−5) × (+3)` thu đúng **`−15` (`11110001₂`)** — trace ngay từng vòng ở khung bên phải!',
      { mode: 'mult-hw', a: -5, b: 3, hwMode: 'booth' }),

    q('tb-hw-02', 'topic_boost', 'ieee754', 'Chuyên sâu Ch3 – Thuật toán Booth với Hai Số Âm (−6) × (−4)',
      'Kết quả nhị phân 8-bit Bù 2 khi nhân (−6) × (−4) bằng Thuật toán Booth 4-bit',
      'Khi nhân hai số nguyên có dấu 4-bit **`(−6) × (−4)`** bằng thuật toán Booth (4 vòng lặp), kết quả 8-bit cuối cùng trong cặp `(A, Q)` là:',
      ['00011000₂ (+24)', '11101000₂ (−24)', '00010100₂ (+20)', '10011000₂ (−104)'],
      0, '• `(−6) × (−4) = +24 = 00011000₂`. Điểm mạnh của Booth là nhân trực tiếp số âm ở dạng **Bù 2** mà không cần đổi sang dấu–độ lớn trước!',
      { mode: 'mult-hw', a: -6, b: -4, hwMode: 'booth' }),

    q('tb-hw-03', 'topic_boost', 'ieee754', 'Chuyên sâu Ch3 – Phần cứng Chia Phục hồi (Restoring Division 4-bit)',
      'Chia phần cứng Restoring Division 4-bit cho 13 ÷ 3: Thương Q, Dư R và số vòng lặp',
      'Khi dùng mạch **Chia phục hồi (Restoring Division)** 4-bit để tính **`13 ÷ 3`**, số vòng lặp thực hiện và cặp kết quả `(Thương Q, Số dư R)` lần lượt là:',
      ['5 vòng lặp (n + 1) · Q = 4 (0100₂), R = 1 (0001₂)', '4 vòng lặp · Q = 3, R = 4', '5 vòng lặp · Q = 1, R = 4', '8 vòng lặp · Q = 4, R = 0'],
      0, '• Khởi tạo `Divisor` ở nửa cao (dịch trái `n` bit) ⇒ cần **`n + 1 = 5` vòng lặp** thử trừ `Rem − Div` (phục hồi nếu âm). Với `13 ÷ 3`: **`Q = 4` (`0100₂`)**, **`R = 1`**!',
      { mode: 'mult-hw', a: 13, b: 3, hwMode: 'div' }),

    q('tb-fp-01', 'topic_boost', 'ieee754', 'Chuyên sâu Ch3 – Phép Cộng Số thực IEEE 754 từng bước',
      'Trình tự 4 bước chuẩn khi cộng 1.5 + 0.75 theo chuẩn IEEE 754 32-bit',
      'Khi phần cứng thực hiện phép cộng số thực IEEE 754 **`1.5 + 0.75`** (`1.1₂ × 2⁰ + 1.1₂ × 2⁻¹`), thứ tự 4 bước đúng và kết quả dạng Hex 32-bit là:',
      ['Căn mũ (dịch phải 0.75 về 2⁰) → Cộng định trị (10.01₂) → Chuẩn hóa (1.001₂ × 2¹) → Làm tròn ⇒ 0x40100000 (+2.25)', 'Cộng thẳng 2 trường Exponent → Cộng 2 trường Fraction ⇒ 0x40080000', 'Chuẩn hóa trước → Căn mũ về số mũ nhỏ hơn → Làm tròn ⇒ 0x40100000', 'Đảo dấu B → Trừ Exponent ⇒ 0x3F900000'],
      0, '• **Bước 1:** `1.5 = 1.100₂×2⁰`, `0.75 = 1.100₂×2⁻¹`.\n• **Bước 2 (Align):** Đổi `0.75 = 0.110₂×2⁰`.\n• **Bước 3 (Add):** `1.100₂ + 0.110₂ = 10.010₂ × 2⁰`.\n• **Bước 4 (Normalize):** Dịch phải 1 bit ⇒ `1.001₂ × 2¹ = 2.25` ⇒ `S=0, Exp=128, Frac=0010...` = **`0x40100000`**! *(Bấm ▶ bên phải để trace đủ 5 bước!)*',
      { mode: 'fp-arith', fpA: 1.5, fpB: 0.75, fpOp: 'add' }),

    q('tb-fp-02', 'topic_boost', 'ieee754', 'Chuyên sâu Ch3 – Phép Trừ Số thực IEEE 754 & Tính không kết hợp',
      'Thực hiện 12.625 − 3.25 và giải thích vì sao phép cộng IEEE 754 KHÔNG có tính kết hợp',
      '1) Kết quả chuẩn IEEE 754 32-bit của **`12.625 − 3.25`** là bao nhiêu?\n2) Vì sao `(A + B) + C` có thể **KHÁC** `A + (B + C)` trên phần cứng IEEE 754?',
      ['9.375 (0x41160000) · Vì căn mũ (dịch phải) và làm tròn hữu hạn 23 bit Fraction có thể làm mất các bit nhỏ khi cộng số rất lớn với số rất nhỏ', '9.250 (0x41140000) · Vì phần cứng dùng số bù 2 cho Exponent', '9.375 (0xC1160000) · Vì thanh ghi $f0 luôn bằng 0', 'Phép cộng IEEE 754 luôn có tính kết hợp tuyệt đối'],
      0, '• `12.625 − 3.25 = 9.375 = 1001.011₂ = 1.001011₂ × 2³` ⇒ `Exp = 130`, `Frac = 0010110...` = **`0x41160000`**.\n• Ví dụ kinh điển: `(-10³⁰ + 10³⁰) + 1.0 = 1.0`, nhưng `-10³⁰ + (10³⁰ + 1.0) = 0.0` (do `1.0` bị dịch rơi hết khỏi 23 bit khi căn mũ với `10³⁰`) ⇒ **KHÔNG kết hợp**!',
      { mode: 'fp-arith', fpA: 12.625, fpB: 3.25, fpOp: 'sub' }),

    q('tb-bk-01', 'topic_boost', 'cache', 'Chuyên sâu Ch6 – Memory Banks Bus 64-bit (8 Băng nhớ)',
      'Xác định Bank và Offset cho địa chỉ 0x0FE12C3D trên hệ thống Bus 64-bit',
      'Trên hệ thống bộ nhớ dùng bus dữ liệu **64-bit** tổ chức thành **8 Memory Banks** (`Bank 0..7`), byte nhớ tại địa chỉ `0x0FE12C3D` nằm tại Bank nào?',
      ['Bank 5', 'Bank 1', 'Bank 3', 'Bank 7'],
      0, '• Bus 64-bit = `64 / 8 = 8` băng nhớ ⇒ chỉ cần nhìn chữ số hex cuối `0xD = 13`: `13 mod 8 =` **`Bank 5`**!',
      { mode: 'banks', bankAddr: '0x0FE12C3D', busBits: 64 }),

    q('tb-bk-02', 'topic_boost', 'cache', 'Chuyên sâu Ch6 – Interleaved Memory Banks & Truy xuất Mảng 2D',
      'Tính địa chỉ và Bank của phần tử B[2, 4] trong mảng int B[4][6] (Row-Major)',
      'Mảng 2 chiều `int B[4][6]` (4 hàng, 6 cột, mỗi phần tử 4 byte, lưu theo hàng) bắt đầu tại `0x10018000` trên bus 32-bit (4 Banks). Địa chỉ byte đầu tiên của **`B[2, 4]`** là:',
      ['0x10018040 (nằm bắt đầu ở Bank 0)', '0x10018038 (Bank 0)', '0x10018028 (Bank 0)', '0x10018044 (Bank 0)'],
      0, '• Vị trí tuyến tính: `2 × 6 + 4 = 16` phần tử ⇒ độ lệch $= 16 \\times 4 = 64_{10} = \\text{0x40}$ ⇒ **`0x10018040`** (`0x40 mod 4 = Bank 0`, và 4 byte của word `int` này nằm song song trên cả 4 Bank `0, 1, 2, 3` để đọc trọn trong 1 chu kỳ!).',
      { mode: 'banks', bankAddr: '0x10018040', busBits: 32 }),

    q('tb-io-01', 'topic_boost', 'cache', 'Chuyên sâu Ch6 – Hệ thống I/O: Polling, Interrupt-Driven I/O & DMA',
      'So sánh Polling, Interrupt và DMA khi truyền khối dữ liệu lớn từ Đĩa cứng vào RAM',
      'Trong 3 cơ chế giao tiếp I/O (**Polling**, **Interrupt-driven I/O**, **DMA — Direct Memory Access**), cơ chế nào giải phóng CPU hiệu quả nhất khi truyền khối dữ liệu lớn (VD vài MB từ SSD/HDD vào RAM)?',
      ['DMA — Bộ điều khiển DMA tự chuyển dữ liệu trực tiếp giữa Thiết bị I/O ↔ RAM và chỉ ngắt (Interrupt) CPU 1 lần khi xong cả khối', 'Polling — CPU liên tục hỏi vòng trạng thái thiết bị giúp nhanh nhất', 'Interrupt-driven I/O — CPU tự copy từng byte mỗi khi có ngắt', 'Cả 3 cơ chế tốn thời gian CPU như nhau'],
      0, '• **Polling:** CPU lãng phí chu kỳ đứng hỏi cờ *Ready* liên tục.\n• **Interrupt:** Chỉ gọi CPU khi thiết bị sẵn sàng, nhưng CPU vẫn phải copy từng word/byte.\n• **DMA:** CPU chỉ khởi tạo `(địa chỉ nguồn, đích, kích thước)`, rồi **DMA Controller** tự làm chủ Bus chép cả khối vào RAM và phát 1 Interrupt báo xong!',
      { mode: 'cache-perf', preset: 'exam201_clc' }),

    q('tb-io-02', 'topic_boost', 'cache', 'Chuyên sâu Ch6 – Memory-Mapped I/O (MMIO) & RAID 0 / 1 / 5',
      'Phân biệt Memory-Mapped I/O và các mức RAID 0, RAID 1, RAID 5',
      'Chọn phát biểu **ĐÚNG** về **Memory-Mapped I/O (MMIO)** trong MIPS và các mức đĩa **RAID 0 / 1 / 5**:',
      ['MMIO ánh xạ thanh ghi thiết bị I/O vào chung không gian địa chỉ bộ nhớ (dùng ngay lw/sw); RAID 0 không chịu lỗi (Striping), RAID 1 sao gương (Mirroring), RAID 5 phân tán Parity chịu hỏng 1 đĩa', 'MIPS dùng lệnh IN/OUT riêng biệt cho I/O; RAID 0 chịu được hỏng 1 đĩa', 'RAID 1 chỉ tốn thêm 1 đĩa Parity bất kể số đĩa; RAID 5 tốn gấp đôi dung lượng', 'MMIO chỉ dùng cho đĩa mềm và không thể dùng lệnh lw/sw'],
      0, '• **MMIO (MIPS):** Không cần lệnh I/O riêng — gán một dải địa chỉ cao (VD `0xFFFF0000..`) cho thanh ghi điều khiển/dữ liệu I/O và truy cập bằng chính `lw`/`sw`.\n• **RAID:** `RAID 0` (Striping — nhanh, 0 chịu lỗi), `RAID 1` (Mirroring — tốn 50% dung lượng, chịu lỗi tốt), `RAID 5` (Block-interleaved Distributed Parity — dung lượng hữu dụng `(N-1)/N`, chịu hỏng 1 đĩa, không nghẽn đĩa Parity riêng như RAID 4).',
      { mode: 'banks', bankAddr: '0xFFFF0004', busBits: 32 }),

    q('tb-mc-01', 'topic_boost', 'perf', 'Chuyên sâu Ch1 & Ch5 – Multicore, Cache Coherence & SIMD',
      'Bài toán nhất quán Cache (Cache Coherence) trên CPU Đa nhân và song song mức dữ liệu SIMD',
      'Trên bộ xử lý **Đa nhân (Multicore)** mỗi nhân có L1 Cache riêng dùng chung RAM, hiện tượng hai nhân đọc cùng một địa chỉ nhưng thấy giá trị khác nhau gọi là gì, và **SIMD (Subword Parallelism)** tăng tốc bài toán nào nhất?',
      ['Vấn đề Cache Coherence (giải quyết bằng giao thức Snooping / MESI); SIMD thực thi 1 lệnh trên nhiều dữ liệu cùng lúc (rất mạnh cho xử lý ảnh/âm thanh/vector)', 'Vấn đề Belady Anomaly; SIMD chỉ tăng tốc lệnh rẽ nhánh if-else', 'Vấn đề Structural Hazard; SIMD chạy nhiều tiến trình độc lập khác lệnh (MIMD)', 'Vấn đề Clock Skew; SIMD giảm dung lượng RAM'],
      0, '• **Cache Coherence:** Đảm bảo mọi nhân đều thấy giá trị mới nhất của cùng một ô nhớ (giao thức **Snooping / MESI**: *Modified, Exclusive, Shared, Invalid* — khi 1 nhân ghi, phát tín hiệu *Invalidate* hoặc *Update* bản sao ở cache nhân khác).\n• **SIMD** (*Single Instruction, Multiple Data*): 1 lệnh xử lý song song 4–16 phần tử vector (multimedia/AI).',
      { mode: 'amdahl', preset: 'exam201_clc' }),

    q('tb-ex-01', 'topic_boost', 'pipeline', 'Chuyên sâu Ch4 – Xử lý Ngoại lệ (Exception: EPC, Cause) & Clock Skew',
      'Vai trò của thanh ghi EPC, Cause khi xảy ra Exception trong Pipeline và tác động của Clock Skew',
      'Khi một lệnh trong MIPS Pipeline gây ra **Exception** (VD: `add` tràn số hoặc `Undefined Opcode`), phần cứng Coprocessor 0 làm gì để hệ điều hành xử lý chính xác (*Precise Exception*)?',
      ['Lưu địa chỉ lệnh gây lỗi vào EPC, ghi mã nguyên nhân vào thanh ghi Cause, flush các lệnh phía sau và nhảy PC tới Exception Handler (VD 0x80000180)', 'Dừng nguồn điện CPU ngay lập tức và xóa sạch toàn bộ Register File', 'Lưu địa chỉ vào $ra và dùng lệnh jr $ra để thoát', 'Bỏ qua lệnh gây lỗi mà không cập nhật EPC hay Cause'],
      0, '• **Precise Exception:** Hoàn tất các lệnh trước lệnh lỗi, **flush** lệnh lỗi cùng các lệnh đi sau, ghi `PC` lệnh lỗi vào **`EPC`** (*Exception Program Counter*), ghi lý do vào **`Cause`**, rồi nhảy vào địa chỉ trình xử lý của OS (OS đọc qua `mfc0`).\n• *Lưu ý thêm về **Clock Skew** (lệch pha xung nhịp):* làm giảm biên độ an toàn nên có thể buộc phải kéo dài chu kỳ clock tối thiểu!',
      { mode: 'pipeline', code: 'add $t0, $s0, $s1\nsw $t0, 0($s2)\nadd $t1, $t2, $t3', forwarding: true, targetCycle: 4 }),

    q('tb-cs-01', 'topic_boost', 'cache', 'Chuyên sâu Ch6 – Mạch Giải mã 2-to-4 Chuẩn (4 Chip × 16 KiB)',
      'Xác định Chip Select tích cực khi dùng 2-to-4 Decoder (A15, A14) tại địa chỉ 0x9A20',
      'Hệ thống 16-bit dùng bộ giải mã 2-to-4 chuẩn nhận `(A15, A14)` để chọn 4 chip RAM 16 KiB: `CS1 (00)`, `CS2 (01)`, `CS3 (10)`, `CS4 (11)`. Khi CPU truy xuất địa chỉ **`0x9A20`**, tín hiệu nào tích cực?',
      ['CS3 (0x8000 – 0xBFFF, vì A15=1, A14=0)', 'CS2 (0x4000 – 0x7FFF)', 'CS4 (0xC000 – 0xFFFF)', 'CS1 (0x0000 – 0x3FFF)'],
      0, '• `0x9A20` có nibble đầu `9 = 1001₂` ⇒ **`A15 = 1, A14 = 0`** ⇒ rơi vào dải `0x8000–0xBFFF` ⇒ kích hoạt **`CS3`**!',
      { mode: 'cs-decoder', csAddr: '0x9A20', csPreset: 'standard_16b' })
  ];

  if (global.ExamBank) {
    global.ExamBank.EXAM_SETS = EXAM_SETS;
    global.ExamBank.QUESTIONS = global.ExamBank.QUESTIONS.concat(EXTRA_QUESTIONS);
  }
})(window);
