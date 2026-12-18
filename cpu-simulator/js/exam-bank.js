/* ==========================================================================
   Authentic HCMUT Exam & Slide Question Bank (CO2007 / CO2008)
   Every question is linked to a live CPU visualization scenario!
   ========================================================================== */

(function (global) {
  'use strict';

  const EXAM_QUESTIONS = [
    // ==================== 1. SINGLE-CYCLE DATAPATH & CONTROL ====================
    {
      id: 'ch4-s22-add',
      topic: 'single-cycle',
      source: 'Chapter 4 – Slide 22 (HCMUT)',
      title: 'Tín hiệu điều khiển và khối hoạt động của lệnh add $t0, $t1, $t2',
      prompt: 'Giả sử mỗi thanh ghi lưu giá trị bằng 2 lần số thứ tự thanh ghi (ví dụ `$t1` = `$9` = 18, `$t2` = `$10` = 20). Khi CPU MIPS đơn chu kỳ thực thi lệnh:\n`add $t0, $t1, $t2`\nGiá trị các tín hiệu điều khiển (RegDst, ALUSrc, MemtoReg, RegWrite, MemRead, MemWrite, Branch, ALUOp) và kết quả ALU là bao nhiêu?',
      code: 'add $t0, $t1, $t2',
      choices: [
        'RegDst=1, ALUSrc=0, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10; ALU=38',
        'RegDst=0, ALUSrc=1, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=00; ALU=38',
        'RegDst=1, ALUSrc=0, MemtoReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=10; ALU=18',
        'RegDst=1, ALUSrc=1, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=01; ALU=38'
      ],
      correct: 0,
      explanation: 'Lệnh `add` thuộc định dạng R-type (opcode = 000000, funct = 100000). Do đó: RegDst=1 (ghi vào rd=$t0), ALUSrc=0 (toán hạng 2 lấy từ thanh ghi $t2), MemtoReg=0 (ghi kết quả ALU), RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10. Với $t1=18 và $t2=20, ALU tính 18 + 20 = 38. Quan sát sơ đồ bên phải: khối Sign-Extend, Shift Left 2, Data Memory đều bị làm mờ (không tham gia)!',
      simConfig: {
        mode: 'single-cycle',
        code: 'add $t0, $t1, $t2',
        regPreset: '2x',
        stage: 'ALL'
      }
    },
    {
      id: 'exam201clc-q23',
      topic: 'single-cycle',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 23',
      title: 'Các tín hiệu điều khiển bằng 0 khi thực thi lệnh lw $t0, 0($t1)',
      prompt: 'Xét bộ xử lý MIPS đơn chu kỳ 32-bit chuẩn. Khi lệnh `lw $t0, 0($t1)` đang được thực thi, tập hợp các tín hiệu điều khiển nào sau đây ĐỀU có giá trị bằng 0?',
      code: 'lw $t0, 0($t1)',
      choices: [
        'RegDst, Branch, ALUOp (=00), MemWrite',
        'RegWrite, MemRead, ALUSrc, MemtoReg',
        'RegDst, ALUSrc, MemWrite, MemtoReg',
        'Branch, MemRead, RegWrite, ALUOp'
      ],
      correct: 0,
      explanation: 'Với lệnh `lw` (Load Word): RegDst=0 (ghi vào rt=$t0), ALUSrc=1 (cộng với offset từ Sign-Extend), MemtoReg=1 (lấy dữ liệu từ Data Memory), RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=00 (ép ALU thực hiện phép cộng địa chỉ). Vậy các tín hiệu bằng 0 gồm: RegDst, Branch, ALUOp (00), và MemWrite (và Jump=0).',
      simConfig: {
        mode: 'single-cycle',
        code: 'lw $t0, 0($t1)',
        regPreset: '2x',
        stage: 'ALL'
      }
    },
    {
      id: 'exam151-q3',
      topic: 'single-cycle',
      source: 'Đề cuối kỳ 151 (Đề 1) – Câu 3',
      title: 'Tín hiệu điều khiển và cờ Zero khi thực thi lệnh BEQ thỏa điều kiện',
      prompt: 'Khi bộ xử lý MIPS đơn chu kỳ thực hiện lệnh `beq $1, $2, ABC` với `$1 = 0x00FE` và `$2 = 0x00FE`. Giá trị các tín hiệu `ALUSrc – Zero – MemWrite – PCSrc` lần lượt là:',
      code: 'beq $1, $2, 4\nadd $t0, $t1, $t2',
      choices: [
        '1 – 0 – 1 – 0',
        '0 – 1 – 0 – 1',
        '0 – 1 – 1 – 0',
        '1 – 1 – 0 – 1'
      ],
      correct: 1,
      explanation: 'Lệnh `beq` so sánh 2 thanh ghi `$1` và `$2` nên `ALUSrc = 0` (toán hạng 2 lấy từ thanh ghi `$2`). ALU thực hiện phép trừ `$1 - $2 = 0x00FE - 0x00FE = 0`, do đó cờ `Zero = 1`. Lệnh nhánh không ghi RAM nên `MemWrite = 0`. Vì `Branch = 1` và `Zero = 1`, qua cổng AND ta được `PCSrc = 1` (thực hiện rẽ nhánh).',
      simConfig: {
        mode: 'single-cycle',
        code: 'beq $1, $2, 4',
        regPreset: 'zero',
        regOverrides: { '$1': 0x00FE, '$2': 0x00FE },
        stage: 'ALL'
      }
    },
    {
      id: 'exam151-q1',
      topic: 'single-cycle',
      source: 'Đề cuối kỳ 151 (Đề 1) – Câu 1',
      title: 'Khối chức năng KHÔNG tham gia vào lệnh ADD Rd, Rs, Rt',
      prompt: 'Trên sơ đồ datapath MIPS đơn chu kỳ, khối chức năng nào sau đây KHÔNG tham gia vào quá trình thực thi lệnh `add $t0, $t1, $t2`?',
      code: 'add $t0, $t1, $t2',
      choices: [
        'MUX chọn thanh ghi đích có tín hiệu điều khiển RegDst',
        'MUX chọn toán hạng ALU có tín hiệu điều khiển ALUSrc',
        'MUX chọn dữ liệu ghi về thanh ghi có tín hiệu MemtoReg',
        'Bộ mở rộng dấu/không (Sign-Extend / Extender)'
      ],
      correct: 3,
      explanation: 'Lệnh R-type `add` cần dùng cả 3 MUX: RegDst (chọn 1 → rd), ALUSrc (chọn 0 → ReadData2), và MemtoReg (chọn 0 → ALU Result). Tuy nhiên lệnh `add` không dùng hằng số Immediate 16-bit nên khối Sign-Extend (bộ mở rộng dấu) và Data Memory không tham gia!',
      simConfig: {
        mode: 'single-cycle',
        code: 'add $t0, $t1, $t2',
        regPreset: '2x',
        stage: 'EX'
      }
    },
    {
      id: 'test115-q17-19',
      topic: 'single-cycle',
      source: 'Practice Test Code 115 – Câu 17 & 19',
      title: 'Giá trị các chân vào Data Memory và kết quả ALU (Reg[i] = 3 × i)',
      prompt: 'Cho quy ước mọi thanh ghi chứa giá trị bằng 3 lần số hiệu thanh ghi (ví dụ `$s0 = 16×3 = 48`, `$s1 = 51`, `$s2 = 54`, `$t1 = 27`). Xét đoạn lệnh:\n`add $t0, $s1, $s2`\n`lw $t2, 4($s0)`\n`sw $t1, 8($s0)`\nKhi thực thi lệnh thứ nhất (`add $t0, $s1, $s2`), giá trị điện áp đưa tới ngõ vào `Address` và `Write Data` của khối Data Memory (dù MemRead=MemWrite=0) là bao nhiêu?',
      code: 'add $t0, $s1, $s2\nlw $t2, 4($s0)\nsw $t1, 8($s0)',
      choices: [
        'Address: 105 – Write Data: 54',
        'Không xác định vì Data Memory không hoạt động',
        'Address: 105 – Write Data: 0',
        'Address: 99 – Write Data: 51'
      ],
      correct: 0,
      explanation: 'Dù Data Memory không đọc/ghi (`MemRead=0, MemWrite=0`), dây vật lý vẫn luôn nối: ngõ `Address` nối trực tiếp từ đầu ra `ALU Result` = `$s1 + $s2 = 51 + 54 = 105`; ngõ `Write Data` nối trực tiếp từ `Read data 2` = `$s2 = 54`. Nhìn vào khối Data Memory ở mô phỏng bên phải để thấy rõ `Addr: 105`, `WD: 54`!',
      simConfig: {
        mode: 'single-cycle',
        code: 'add $t0, $s1, $s2\nlw $t2, 4($s0)\nsw $t1, 8($s0)',
        regPreset: '3x',
        stepIndex: 0,
        stage: 'ALL'
      }
    },
    {
      id: 'exam201-q13-15',
      topic: 'single-cycle',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 13 & 15',
      title: 'Phân tích tín hiệu điều khiển trong vòng lặp MIPS',
      prompt: 'Cho vòng lặp MIPS:\n`addi $t1, $zero, 9`\n`addi $t2, $zero, 1`\n`addi $t0, $zero, 1`\n`loop: beq $t2, $t1, exit`\n`add $t0, $t0, $t2`\n`addi $t2, $t2, 2`\n`j loop`\nKhi thực thi lệnh `beq $t2, $t1, exit` lúc `$t2 = 3` (và `$t1 = 9`), phát biểu nào sau đây ĐÚNG?',
      code: 'addi $t1, $zero, 9\naddi $t2, $zero, 3\nbeq $t2, $t1, 3',
      choices: [
        'Zero = 1, RegDst = 1',
        'Zero = 0, Branch = 1',
        'Zero = 1, Branch = 1',
        'Zero = 1, RegWrite = 1'
      ],
      correct: 1,
      explanation: 'Lệnh `beq` luôn có `Branch = 1` và `RegWrite = 0`. Khi `$t2 = 3` và `$t1 = 9`, ALU thực hiện phép trừ `3 - 9 = -6 ≠ 0`, do đó cờ `Zero = 0` và `PCSrc = Branch & Zero = 0` (không rẽ nhánh). Đồng thời trong toàn bộ đoạn code trên không có `lw`/`sw` nên `MemRead` và `MemWrite` không bao giờ bằng 1!',
      simConfig: {
        mode: 'single-cycle',
        code: 'beq $t2, $t1, 3',
        regPreset: 'zero',
        regOverrides: { '$t1': 9, '$t2': 3 },
        stage: 'ALL'
      }
    },

    // ==================== 2. INSTRUCTION DECODING (R/I/J) ====================
    {
      id: 'test115-q13-16',
      topic: 'decoder',
      source: 'Practice Test Code 115 – Câu 13–16',
      title: 'Giải mã lệnh máy 32-bit 0x124BFFFC tại PC = 0x00400000',
      prompt: 'Một chương trình MIPS đang thực thi lệnh tại địa chỉ `PC = 0x00400000` có mã máy `0x124BFFFC`. Hãy xác định định dạng lệnh, tín hiệu `ALUOp`, và địa chỉ rẽ nhánh đích (nếu nhánh thỏa điều kiện):',
      code: '0x124BFFFC',
      choices: [
        'I-type (beq $s2, $t3, -4); ALUOp = 01 (ALU trừ); Branch Target = 0x003FFFF4',
        'R-type (sub $s2, $t3, $zero); ALUOp = 10 (ALU trừ); PC = 0x00400004',
        'I-type (lw $t3, -4($s2)); ALUOp = 00 (ALU cộng); PC = 0x00400004',
        'J-type (j 0x092FFFF0); ALUOp = XX; Target = 0x00400010'
      ],
      correct: 0,
      explanation: 'Chuyển `0x124BFFFC` sang nhị phân 32-bit: Opcode[31:26] = `000100` (4 → lệnh `beq`, I-type); rs[25:21] = `10010` (18 = `$s2`); rt[20:16] = `01011` (11 = `$t3`); imm[15:0] = `0xFFFC` = `-4` (bù 2). Với `beq`: `ALUOp = 01` (phép trừ), `Branch Target = (PC + 4) + (-4 << 2) = 0x00400004 - 16 = 0x003FFFF4`!',
      simConfig: {
        mode: 'decoder',
        hex: '0x124BFFFC',
        pc: 0x00400000
      }
    },
    {
      id: 'quiz-q28-lw',
      topic: 'decoder',
      source: 'KTMT Quizzes – Câu 28',
      title: 'Mã hóa lệnh MIPS I-type với offset âm: lw $t0, -32($s1)',
      prompt: 'Mã máy 32-bit dạng thập lục phân của lệnh hợp ngữ MIPS `lw $t0, -32($s1)` là gì? (Biết opcode của `lw` = 35 = 0x23, `$s1` = 17, `$t0` = 8)',
      code: 'lw $t0, -32($s1)',
      choices: [
        '0x8E280020',
        '0x8E28FFE0',
        '0x8D11FFE0',
        '0x8D110020'
      ],
      correct: 1,
      explanation: 'Opcode `lw` = 35 = `100011₂`; rs = `$s1` = 17 = `10001₂`; rt = `$t0` = 8 = `01000₂`; Immediate = `-32` viết dưới dạng bù 2 16-bit là `0xFFE0` (`1111_1111_1110_0000₂`). Ghép 32 bit: `1000_1110_0010_1000_1111_1111_1110_0000₂ = 0x8E28FFE0`.',
      simConfig: {
        mode: 'decoder',
        hex: '0x8E28FFE0',
        pc: 0x00400000
      }
    },
    {
      id: 'test115-q37-nop',
      topic: 'decoder',
      source: 'Practice Test Code 115 – Câu 37',
      title: 'Bản chất của lệnh nop (0x00000000) trong MIPS',
      prompt: 'Trong tập lệnh MIPS, lệnh `nop` (mã máy `0x00000000`) thường dùng để chèn độ trễ hoặc xử lý Pipeline Hazard. Thực chất mã máy `0x00000000` mã hóa cho lệnh MIPS chuẩn nào?',
      code: '0x00000000',
      choices: [
        'add $zero, $zero, $zero',
        'sll $zero, $zero, 0',
        'sub $zero, $zero, $zero',
        'or $zero, $zero, $zero'
      ],
      correct: 1,
      explanation: 'Tất cả 32 bit đều bằng 0 nghĩa là: Opcode = `000000` (R-type), rs=0, rt=0, rd=0 (`$zero`), shamt=0, và **funct = `000000` (0x00)** — đây chính là mã funct của lệnh `sll` (`sll $zero, $zero, 0`). Trong khi đó `add` có funct = 0x20!',
      simConfig: {
        mode: 'decoder',
        hex: '0x00000000',
        pc: 0x00400000
      }
    },

    // ==================== 3. CRITICAL PATH & PERFORMANCE ====================
    {
      id: 'exam151-q4-6',
      topic: 'timing',
      source: 'Đề cuối kỳ 151 (Đề 1) – Câu 4, 5, 6',
      title: 'Critical Path, Chu kỳ Single-Cycle và Multi-Cycle',
      prompt: 'Cho độ trễ các khối phần cứng: `I-Mem=200ps`, `Add=50ps`, `Mux=10ps`, `ALU=80ps`, `Regs=40ps`, `D-Mem=250ps`, `SE=15ps`. Hỏi chu kỳ xung nhịp ngắn nhất của thiết kế **Đơn chu kỳ (Single-Cycle)** và thiết kế **Đa chu kỳ (Multi-Cycle)** lần lượt là bao nhiêu?',
      code: 'lw $t0, 0($s0)',
      choices: [
        'Single-Cycle = 620ps; Multi-Cycle = 250ps',
        'Single-Cycle = 580ps; Multi-Cycle = 200ps',
        'Single-Cycle = 605ps; Multi-Cycle = 250ps',
        'Single-Cycle = 380ps; Multi-Cycle = 200ps'
      ],
      correct: 0,
      explanation: 'Trong thiết kế đơn chu kỳ, chu kỳ xung nhịp quyết định bởi lệnh dài nhất (`lw`): I-Mem(200) + Regs(40) + ALU(80) + D-Mem(250) + Mux(10) + Regs(40) = **620ps** (hoặc 630ps nếu tính thêm Mux ALUSrc). Trong thiết kế đa chu kỳ / pipeline 5 tầng, chu kỳ xung nhịp ngắn nhất = max độ trễ các tầng = `max(200, 40, 80, 250, 40) = 250ps` (bị giới hạn bởi D-Mem)!',
      simConfig: {
        mode: 'single-cycle',
        code: 'lw $t0, 0($s0)',
        regPreset: '2x',
        showCritPath: true,
        delayPreset: 'exam_151'
      }
    },
    {
      id: 'exam201clc-q17',
      topic: 'timing',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 17',
      title: 'Speedup của Pipeline 5 tầng so với Single-Cycle',
      prompt: 'Bộ xử lý MIPS Pipeline gồm 5 công đoạn IF, ID, EX, MEM, WB. Biết rằng các công đoạn IF, EX, MEM mất `200 ns`, còn ID và WB mất `150 ns`. Tính hệ số tăng tốc (Speedup) của chương trình gồm `1.000.000` lệnh trên Pipeline so với Single-Cycle?',
      code: 'lw $t0, 0($s0)\nadd $t1, $t2, $t3',
      choices: [
        '4.50 lần',
        '5.00 lần',
        '4.00 lần',
        '3.75 lần'
      ],
      correct: 0,
      explanation: 'Chu kỳ Single-Cycle = tổng 5 giai đoạn của lệnh `lw` = `200 + 150 + 200 + 200 + 150 = 900 ns`. Chu kỳ Pipeline = `max(200, 150, 200, 200, 150) = 200 ns`. Với N = 1.000.000 rất lớn, Speedup ≈ `T_single / T_pipe = 900 / 200 = 4.50` lần (không đạt 5 lần vì các công đoạn không cân bằng!).',
      simConfig: {
        mode: 'timing',
        delays: { IMem: 200, Regs: 150, ALU: 200, DMem: 200, Mux: 0, Add: 0, SE: 0, SL2: 0 }
      }
    },
    {
      id: 'test115-q38',
      topic: 'timing',
      source: 'Practice Test Code 115 – Câu 38',
      title: 'Tần số xung nhịp tối đa của bộ xử lý Pipeline 5 tầng',
      prompt: 'Cho bộ xử lý MIPS Pipeline 5 tầng với độ trễ: `I-Mem=220ps`, `Add=12ps`, `Mux=5ps`, `ALU=60ps`, `Regs=25ps`, `D-Mem=220ps`, `SE=5ps`. Tần số xung nhịp tối đa của bộ xử lý Pipeline này là bao nhiêu?',
      code: 'add $t0, $s1, $s2\nlw $t3, 0($t1)',
      choices: [
        '16.7 GHz',
        '4.55 GHz',
        '1.67 GHz',
        '200 GHz'
      ],
      correct: 1,
      explanation: 'Trong Pipeline 5 tầng, chu kỳ xung nhịp tối thiểu bằng độ trễ của công đoạn chậm nhất: `T_pipe = max(IF=220, ID=25, EX=65, MEM=220, WB=25) = 220 ps`. Do đó tần số tối đa `f_max = 1 / (220 × 10⁻¹² s) = 4.545... GHz ≈ 4.55 GHz`.',
      simConfig: {
        mode: 'timing',
        delayPreset: 'test_115'
      }
    },

    // ==================== 4. PIPELINE, DATA HAZARDS & FORWARDING ====================
    {
      id: 'exam201clc-q25-26',
      topic: 'pipeline',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 25 & 26',
      title: 'Đếm số Data Hazard và số chu kỳ khi KHÔNG có Forwarding',
      prompt: 'Cho đoạn mã MIPS chạy trên Pipeline 5 tầng (bắt đầu ở CC1):\n`lw $t0, 100($s0)`\n`add $t0, $t0, $t1`\n`sw $t1, 100($t0)`\n`add $t0, $t1, $t0`\n`lw $t1, 100($t0)`\n`add $t0, $t0, $t1`\nNếu **KHÔNG** dùng kỹ thuật Forwarding (chỉ chèn Stall, RegFile đọc/ghi cùng chu kỳ), cần bao nhiêu chu kỳ xung nhịp để hoàn thành đoạn mã trên?',
      code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
      choices: [
        '12 chu kỳ',
        '15 chu kỳ',
        '18 chu kỳ',
        '21 chu kỳ'
      ],
      correct: 2,
      explanation: 'Không có Forwarding, mỗi phụ thuộc RAW khoảng cách 1 lệnh phải chèn 2 Stall để ID của lệnh sau trùng WB của lệnh trước: I1→I2 ($t0: +2 stall), I2→I3 ($t0: +2 stall), I4→I5 ($t0: +2 stall), I5→I6 ($t1: +2 stall). Tổng số stall = 8. Tổng số chu kỳ = `5 + (6 - 1) + 8 = 18 chu kỳ`. Quan sát Gantt chart bên phải để kiểm chứng từng chu kỳ CC1 → CC18!',
      simConfig: {
        mode: 'pipeline',
        code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
        forwarding: false,
        targetCycle: 5
      }
    },
    {
      id: 'exam201clc-q27-28',
      topic: 'forwarding',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 27 & 28',
      title: 'Tổng số chu kỳ và tín hiệu ForwardA/ForwardB tại CC5 khi CÓ Forwarding',
      prompt: 'Vẫn với đoạn mã 6 lệnh của Đề 201 CLC:\n`lw $t0, 100($s0)`\n`add $t0, $t0, $t1`\n`sw $t1, 100($t0)`\n`add $t0, $t1, $t0`\n`lw $t1, 100($t0)`\n`add $t0, $t0, $t1`\nKhi **CÓ** kỹ thuật Forwarding (+ Load-Use Stall), tổng số chu kỳ là bao nhiêu và tại **chu kỳ 5 (CC5)**, giá trị `ForwardA` và `ForwardB` lần lượt là gì?',
      code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
      choices: [
        '12 chu kỳ; tại CC5: ForwardA = 01, ForwardB = 00',
        '12 chu kỳ; tại CC5: ForwardA = 10, ForwardB = 00',
        '10 chu kỳ; tại CC5: ForwardA = 01, ForwardB = 01',
        '14 chu kỳ; tại CC5: ForwardA = 00, ForwardB = 10'
      ],
      correct: 0,
      explanation: 'Với Forwarding, chỉ 2 cặp Load-Use (I1→I2 và I5→I6) phải chèn 1 Stall mỗi cặp → tổng = `5 + (6-1) + 2 = 12 chu kỳ`. Tại **CC5**: I1 (`lw $t0`) đang ở WB (thanh ghi `MEM/WB.rd = $t0`), EX/MEM là Bubble (do stall ở CC4), I2 (`add $t0, $t0, $t1`) đang ở EX cần `$t0` ở toán hạng đầu (`rs`). Do đó Forwarding Unit chuyển tiếp từ MEM/WB vào cổng A: **`ForwardA = 01`, `ForwardB = 00`**! Xem dây xanh cyan chạy từ MEM/WB về MUX A ở sơ đồ bên phải!',
      simConfig: {
        mode: 'pipeline',
        code: 'lw $t0, 100($s0)\nadd $t0, $t0, $t1\nsw $t1, 100($t0)\nadd $t0, $t1, $t0\nlw $t1, 100($t0)\nadd $t0, $t0, $t1',
        forwarding: true,
        targetCycle: 5
      }
    },
    {
      id: 'exam151-q15-16',
      topic: 'pipeline',
      source: 'Đề cuối kỳ 151 (Đề 1) – Câu 15 & 16',
      title: 'Pipeline Forwarding + Speedup so với Multi-Cycle',
      prompt: 'Cho đoạn chương trình MIPS:\n`lw $t4, 0($t1)` (Multi-cycle: 5 ck)\n`add $t2, $t1, $t4` (4 ck)\n`addi $t2, $t2, 4` (4 ck)\n`add $t3, $t2, $t4` (4 ck)\n`sw $t3, 0($t2)` (4 ck)\nKhi chạy trên Pipeline 5 tầng có **Stall + Forwarding**, tổng số chu kỳ là bao nhiêu và Speedup so với bộ xử lý Đa chu kỳ (Multi-cycle) bằng bao nhiêu?',
      code: 'lw $t4, 0($t1)\nadd $t2, $t1, $t4\naddi $t2, $t2, 4\nadd $t3, $t2, $t4\nsw $t3, 0($t2)',
      choices: [
        '10 chu kỳ; Speedup = 21 / 10 = 2.1',
        '9 chu kỳ; Speedup = 21 / 9 = 2.33',
        '11 chu kỳ; Speedup = 21 / 11 = 1.91',
        '12 chu kỳ; Speedup = 21 / 12 = 1.75'
      ],
      correct: 0,
      explanation: 'Với Forwarding, chỉ có 1 Load-Use Hazard duy nhất giữa I1 (`lw $t4`) và I2 (`add $t2, $t1, $t4`) → chèn 1 stall. Các phụ thuộc còn lại (I2→I3 `$t2`, I3→I4 `$t2`, I4→I5 `$t3`) đều được Forwarding giải quyết không tốn stall. Tổng chu kỳ Pipeline = `5 + (5 - 1) + 1 = 10 chu kỳ`. Multi-cycle cần `5 + 4 + 4 + 4 + 4 = 21 chu kỳ` (cùng chu kỳ xung nhịp). Speedup = `21 / 10 = 2.1`!',
      simConfig: {
        mode: 'pipeline',
        code: 'lw $t4, 0($t1)\nadd $t2, $t1, $t4\naddi $t2, $t2, 4\nadd $t3, $t2, $t4\nsw $t3, 0($t2)',
        forwarding: true,
        targetCycle: 5
      }
    },
    {
      id: 'test115-q40-41',
      topic: 'pipeline',
      source: 'Practice Test Code 115 – Câu 40 & 41',
      title: 'So sánh chu kỳ & Speedup giữa Không Forwarding và Có Forwarding',
      prompt: 'Cho chuỗi 8 lệnh MIPS:\n`add $t0, $s1, $s2`\n`sub $t1, $t0, $s3`\n`and $t2, $s0, $t1`\n`lw $t3, 0($t1)`\n`or $t4, $t3, $s1`\n`xor $t5, $t4, $t2`\n`sw $t2, 4($s0)`\n`addi $t6, $t5, 10`\nNếu KHÔNG dùng Forwarding cần bao nhiêu chu kỳ? Nếu CÓ Forwarding cần bao nhiêu chu kỳ và Speedup là bao nhiêu?',
      code: 'add $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10',
      choices: [
        'Không Fwd: 21 chu kỳ; Có Fwd: 13 chu kỳ; Speedup = 21/13 ≈ 1.62×',
        'Không Fwd: 20 chu kỳ; Có Fwd: 12 chu kỳ; Speedup = 20/12 ≈ 1.67×',
        'Không Fwd: 22 chu kỳ; Có Fwd: 13 chu kỳ; Speedup = 22/13 ≈ 1.69×',
        'Không Fwd: 20 chu kỳ; Có Fwd: 13 chu kỳ; Speedup = 20/13 ≈ 1.54×'
      ],
      correct: 0,
      explanation: 'Không Forwarding: tổng 9 stall (I1→I2: +2, I2→I3: +2, I4→I5: +2, I5→I6: +2, I6→I8: +1) → `5 + 7 + 9 = 21 chu kỳ`. Có Forwarding: chỉ có 1 Load-Use Hazard giữa I4 (`lw $t3`) và I5 (`or $t4, $t3, $s1`) → +1 stall → `5 + 7 + 1 = 13 chu kỳ`. Speedup = `21 / 13 = 1.615 ≈ 1.62×`!',
      simConfig: {
        mode: 'pipeline',
        code: 'add $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10',
        forwarding: true,
        targetCycle: 5
      }
    },
    {
      id: 'test115-q42-45',
      topic: 'forwarding',
      source: 'Practice Test Code 115 – Câu 42, 43, 44, 45',
      title: 'Phân tích chi tiết ForwardA/B ở CC5, CC6 và tín hiệu MEM/WB ở CC7',
      prompt: 'Với cùng chuỗi 8 lệnh của Practice Test Code 115 (chạy có Forwarding), hãy xác định:\n1) Tại **CC5**: `ForwardA`, `ForwardB`?\n2) Tại **CC6**: `ForwardA`, `ForwardB` và `Read register 1` ở tầng ID?\n3) Tại **CC7**: tín hiệu `RegWrite` và `MemtoReg` của thanh ghi `MEM/WB`?',
      code: 'add $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10',
      choices: [
        'CC5: (00, 10) | CC6: (01, 00), ReadReg1=11 ($t3) | CC7: RegWrite=1, MemtoReg=0',
        'CC5: (10, 00) | CC6: (10, 10), ReadReg1=16 ($s0) | CC7: RegWrite=1, MemtoReg=1',
        'CC5: (01, 10) | CC6: (01, 00), ReadReg1=8 ($t0)  | CC7: RegWrite=0, MemtoReg=0',
        'CC5: (00, 01) | CC6: (00, 01), ReadReg1=17 ($s1) | CC7: RegWrite=0, MemtoReg=1'
      ],
      correct: 0,
      explanation: '• **CC5**: I3 (`and $t2, $s0, $t1`) ở EX, I2 (`sub $t1`) ở MEM → chuyển `$t1` từ EX/MEM vào cổng B (`rt`) ⇒ `ForwardA=00, ForwardB=10`.\n• **CC6**: I4 (`lw $t3, 0($t1)`) ở EX, I2 (`sub $t1`) ở WB → chuyển `$t1` từ MEM/WB vào cổng A (`rs`) ⇒ `ForwardA=01, ForwardB=00`. Đồng thời I5 (`or $t4, $t3, $s1`) ở ID nên `Read register 1 = $t3 = 11`.\n• **CC7**: I3 (`and $t2`) ở WB ⇒ thanh ghi `MEM/WB` giữ tín hiệu `RegWrite = 1, MemtoReg = 0`. Click vào các cột CC5, CC6, CC7 ở bảng bên phải để thấy trực tiếp!',
      simConfig: {
        mode: 'pipeline',
        code: 'add $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10',
        forwarding: true,
        targetCycle: 6
      }
    },
    {
      id: 'ch4-s45-ctrl',
      topic: 'forwarding',
      source: 'Chapter 4 – Slide 35 & 45 (HCMUT)',
      title: 'Tín hiệu điều khiển tại các khối chức năng ở chu kỳ 5 (CC5)',
      prompt: 'Cho chuỗi 5 lệnh MIPS chạy trên Pipeline 5 tầng:\n`lw $s0, 20($s1)`\n`sub $t2, $s2, $s3`\n`add $t3, $s3, $s4`\n`lw $t4, 24($s1)`\n`add $t5, $s5, $s6`\nTại **chu kỳ thứ 5 (CC5)**, lệnh nào đang ở các tầng WB, MEM, EX, ID, IF và giá trị `MemtoReg` (WB), `MemWrite` (MEM), `ALUSrc` (EX) lần lượt là bao nhiêu?',
      code: 'lw $s0, 20($s1)\nsub $t2, $s2, $s3\nadd $t3, $s3, $s4\nlw $t4, 24($s1)\nadd $t5, $s5, $s6',
      choices: [
        'WB: lw $s0 (MemtoReg=1) | MEM: sub (MemWrite=0) | EX: add $t3 (ALUSrc=0)',
        'WB: add $t5 (MemtoReg=0) | MEM: lw $t4 (MemWrite=0) | EX: add $t3 (ALUSrc=1)',
        'WB: lw $s0 (MemtoReg=0) | MEM: sub (MemWrite=1) | EX: add $t3 (ALUSrc=0)',
        'WB: sub $t2 (MemtoReg=0) | MEM: lw $s0 (MemWrite=0) | EX: lw $t4 (ALUSrc=1)'
      ],
      correct: 0,
      explanation: 'Tại CC5, Pipeline đã nạp đầy 5 lệnh độc lập nhau (không có hazard): I5 (`add $t5`) ở IF, I4 (`lw $t4`) ở ID (Control Unit tạo tín hiệu của `lw`), I3 (`add $t3`) ở EX (`RegDst=1, ALUSrc=0, ALUOp=10`), I2 (`sub $t2`) ở MEM (`Branch=0, MemRead=0, MemWrite=0`), I1 (`lw $s0`) ở WB (`RegWrite=1, MemtoReg=1`).',
      simConfig: {
        mode: 'pipeline',
        code: 'lw $s0, 20($s1)\nsub $t2, $s2, $s3\nadd $t3, $s3, $s4\nlw $t4, 24($s1)\nadd $t5, $s5, $s6',
        forwarding: true,
        targetCycle: 5
      }
    },
    {
      id: 'ch4-s64-double',
      topic: 'forwarding',
      source: 'Chapter 4 – Slide 64 & 67 (HCMUT)',
      title: 'Double Data Hazard: Ưu tiên EX Hazard hơn MEM Hazard',
      prompt: 'Xét chuỗi lệnh kinh điển (Slide 64):\n`add $s0, $s0, $s1`\n`add $s0, $s0, $s2`\n`add $s0, $s0, $s3`\nTại chu kỳ 5 (khi lệnh 3 ở tầng EX, lệnh 2 ở MEM, lệnh 1 ở WB), CẢ `EX/MEM.rd` và `MEM/WB.rd` đều bằng `$s0`! Forwarding Unit phải chọn giá trị nào cho `ForwardA`?',
      code: 'add $s0, $s0, $s1\nadd $s0, $s0, $s2\nadd $s0, $s0, $s3',
      choices: [
        'ForwardA = 10 (lấy từ EX/MEM của lệnh 2 — giá trị mới nhất!)',
        'ForwardA = 01 (lấy từ MEM/WB của lệnh 1)',
        'ForwardA = 00 (lấy từ Registers File)',
        'Chèn 1 Stall vì xảy ra xung đột 2 nguồn Forward'
      ],
      correct: 0,
      explanation: 'Đây là **Double Data Hazard**. Lệnh 3 cần kết quả `$s0` **mới nhất** do lệnh 2 vừa tính (nằm trong `EX/MEM`), không phải giá trị cũ của lệnh 1 (nằm trong `MEM/WB`). Do đó điều kiện MEM hazard luôn có thêm vế `and not (EX/MEM.RegWrite and EX/MEM.rd != 0 and EX/MEM.rd == ID/EX.rs)` để luôn ưu tiên `ForwardA = 10`!',
      simConfig: {
        mode: 'pipeline',
        code: 'add $s0, $s0, $s1\nadd $s0, $s0, $s2\nadd $s0, $s0, $s3',
        forwarding: true,
        targetCycle: 5
      }
    },
    {
      id: 'exam201-q35-39',
      topic: 'pipeline',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 35–39',
      title: 'Tối ưu Pipeline bằng Forwarding và Sắp xếp lại mã (Code Rescheduling)',
      prompt: 'Cho đoạn mã vòng lặp (ban đầu `$t3 = 1`, chạy 1 lần):\n`addi $t1, $t1, 4`\n`lw $t2, 0($t1)`\n`addi $t2, $t2, 2`\n`sw $t2, 100($t1)`\n`sll $t2, $t2, 1`\n`addi $t3, $t3, -1`\n`bne $t3, $zero, loop`\nKhi dùng **Stall + Forwarding**, số chu kỳ cần thiết là bao nhiêu? Và nếu được phép **sắp xếp lại mã** (đưa lệnh độc lập vào sau `lw`), số chu kỳ tối thiểu giảm xuống còn bao nhiêu?',
      code: 'addi $t1, $t1, 4\nlw $t2, 0($t1)\naddi $t2, $t2, 2\nsw $t2, 100($t1)\nsll $t2, $t2, 1\naddi $t3, $t3, -1\nbne $t3, $zero, -6',
      choices: [
        'Giữ nguyên thứ tự: 12 chu kỳ; Sắp xếp lại mã: 11 chu kỳ',
        'Giữ nguyên thứ tự: 11 chu kỳ; Sắp xếp lại mã: 10 chu kỳ',
        'Giữ nguyên thứ tự: 14 chu kỳ; Sắp xếp lại mã: 12 chu kỳ',
        'Giữ nguyên thứ tự: 13 chu kỳ; Sắp xếp lại mã: 11 chu kỳ'
      ],
      correct: 0,
      explanation: 'Với 7 lệnh và có Forwarding, chỉ duy nhất cặp Load-Use `lw $t2, 0($t1)` → `addi $t2, $t2, 2` bị 1 Stall ⇒ `5 + (7 - 1) + 1 = 12 chu kỳ`. Nếu ta dời lệnh độc lập `addi $t3, $t3, -1` lên chen giữa `lw $t2` và `addi $t2, $t2, 2`, Load-Use Stall biến mất hoàn toàn ⇒ còn đúng `5 + (7 - 1) = 11 chu kỳ`!',
      simConfig: {
        mode: 'pipeline',
        code: 'addi $t1, $t1, 4\nlw $t2, 0($t1)\naddi $t2, $t2, 2\nsw $t2, 100($t1)\nsll $t2, $t2, 1\naddi $t3, $t3, -1\nbne $t3, $zero, -6',
        forwarding: true,
        targetCycle: 4
      }
    },

    // ==================== 5. CONTROL HAZARDS & BRANCH PREDICTION ====================
    {
      id: 'ontap-branch-33',
      topic: 'branch',
      source: 'Ôn tập CO2008 – Mục 3.3 & Chapter 4 Slide 70–71',
      title: 'Control Hazard: Chi phí Flush và Bộ dự đoán nhánh 2-bit',
      prompt: 'Trong kiến trúc MIPS Pipeline chuẩn (quyết định rẽ nhánh tại tầng MEM), nếu dùng chiến lược "luôn đoán không rẽ nhánh (Predict Not-Taken)" và nhánh thực tế CÓ xảy ra (Taken), phải hủy bỏ (Flush) bao nhiêu lệnh đã nạp nhầm? Và bộ dự đoán động **2-bit** ưu việt hơn bộ **1-bit** ở điểm nào?',
      code: 'beq $s1, $s2, 3\nand $s1, $s2, $s3\nadd $t3, $s3, $s4\nsub $s3, $s3, $s4',
      choices: [
        'Flush 3 lệnh (IF, ID, EX); Bộ 2-bit phải đoán sai 2 lần liên tiếp mới đổi hướng dự đoán (giảm lỗi lặp vòng)',
        'Flush 1 lệnh; Bộ 2-bit tốn ít phần cứng hơn bộ 1-bit',
        'Flush 2 lệnh; Bộ 2-bit luôn dự đoán chính xác 100% mọi vòng lặp',
        'Không cần Flush; Bộ 2-bit chuyển lệnh nhánh về tầng IF'
      ],
      correct: 0,
      explanation: 'Khi quyết định nhánh nằm ở tầng MEM (sau khi ALU so sánh ở EX), đã có 3 lệnh kế tiếp đi vào các tầng IF, ID, EX → nếu đoán sai phải Flush 3 lệnh (nếu chuyển bộ so sánh về tầng ID thì chỉ Flush 1 lệnh). Bộ dự đoán **2-bit (Saturating Counter)** khi ở trạng thái `11 (Strongly Taken)` gặp 1 lần thoát vòng lặp (`Not Taken`) sẽ chỉ lùi về `10 (Weakly Taken)`, nên lần vào vòng lặp kế tiếp vẫn đoán đúng `Taken` (chỉ sai 1 lần thay vì sai 2 lần như bộ 1-bit)!',
      simConfig: {
        mode: 'branch',
        outcomes: 'T,T,T,T,N,T,T,T,T,N',
        bits: 2,
        initState: 3
      }
    },
    {
      id: 'review-sad1-hazards',
      topic: 'pipeline',
      source: 'Review Final (Trần Ngọc Thịnh) – Pipelining Q1 & Q2',
      title: 'Phân biệt phụ thuộc dữ liệu RAW, WAR, WAW và RAR',
      prompt: 'Trong các kiểu phụ thuộc dữ liệu giữa hai lệnh: RAW (Read-After-Write), WAR (Write-After-Read), WAW (Write-After-Write), và RAR (Read-After-Read), loại nào **KHÔNG** bao giờ là Hazard, và trong MIPS Pipeline 5 tầng theo thứ tự (in-order), loại nào thực sự gây Data Hazard?',
      code: 'sub $s2, $s1, $s3\nand $s7, $s2, $s5\nor $s8, $s6, $s2\nadd $s0, $s2, $s2',
      choices: [
        'RAR không bao giờ là hazard; trong MIPS 5-stage in-order chỉ có RAW gây Data Hazard (WAR/WAW là phụ thuộc tên)',
        'RAW không phải hazard; chỉ có WAW gây Data Hazard',
        'Cả RAW, WAR, WAW và RAR đều gây Data Hazard trên MIPS 5 tầng',
        'WAR không thể loại bỏ bằng đổi tên thanh ghi (Register Renaming)'
      ],
      correct: 0,
      explanation: '• **RAR (Read-After-Read)**: hai lệnh chỉ đọc cùng thanh ghi, không làm đổi giá trị → không bao giờ là hazard.\n• **RAW (True Dependence)**: lệnh sau đọc giá trị mà lệnh trước chưa kịp ghi → gây Data Hazard thực sự trong MIPS 5 tầng!\n• **WAR & WAW (Name Dependence)**: chỉ trùng tên thanh ghi, có thể loại bỏ bằng Register Renaming (và trong pipeline 5 tầng in-order đọc ở ID, ghi ở WB nên WAR/WAW không xảy ra sai thứ tự).',
      simConfig: {
        mode: 'pipeline',
        code: 'sub $s2, $s1, $s3\nand $s7, $s2, $s5\nor $s8, $s6, $s2\nadd $s0, $s2, $s2',
        forwarding: true,
        targetCycle: 4
      }
    },

    // ==================== 6. CACHE & MEMORY HIERARCHY (CH5 - L.O.4) ====================
    {
      id: 'exam201-2002-q3-4',
      topic: 'cache',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 3 & 4 (L.O.4)',
      title: 'Tách trường Tag – Index – Offset (4-way 128KB Cache) tại địa chỉ 19012021',
      prompt: 'Một hệ thống máy tính có CPU quản lý không gian bộ nhớ 32 bit, sử dụng **128 KB** bộ nhớ đệm (Cache) với kích thước block **32 bytes**, cấu hình **4-way set associative**. Xác định độ rộng các trường `Tag – Index – Offset` và giá trị của chúng khi CPU truy xuất ô nhớ tại địa chỉ `19012021` (DEC):',
      choices: [
        'Độ rộng: 17 – 10 – 5 bit; Giá trị tại 19012021: Tag = 580, Index = 205, Offset = 21',
        'Độ rộng: 17 – 12 – 3 bit; Giá trị tại 19012021: Tag = 190, Index = 120, Offset = 21',
        'Độ rộng: 15 – 12 – 5 bit; Giá trị tại 19012021: Tag = 580, Index = 822, Offset = 5',
        'Độ rộng: 19 – 10 – 3 bit; Giá trị tại 19012021: Tag = 12802, Index = 257, Offset = 1'
      ],
      correct: 0,
      explanation: '• Block = 32 B = $2^5$ ⇒ **Offset = 5 bit**.\n• Tổng số block = 128 KB / 32 B = 4096 blocks. Vì 4-way ⇒ số set = 4096 / 4 = 1024 = $2^{10}$ ⇒ **Index = 10 bit**.\n• **Tag = 32 − 10 − 5 = 17 bit**.\n• Với địa chỉ `19012021`: `Offset = 19012021 mod 32 = 21`; `Index = ⌊19012021 / 32⌋ mod 1024 = 594125 mod 1024 = 205`; `Tag = ⌊19012021 / 32768⌋ = 580`!',
      simConfig: {
        mode: 'cache',
        addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way',
        sampleAddr: '19012021',
        traceAddrs: '19012021, 19012024, 19012030, 19012064'
      }
    },
    {
      id: 'exam201clc-q31-37',
      topic: 'cache',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 31–37 (L.O.4)',
      title: 'Tính tổng số bit bộ nhớ phần cứng cần thiết để xây dựng Cache 64KB',
      prompt: 'Cho bộ nhớ chính địa chỉ byte 32-bit, Cache dung lượng **64 KB** gồm các block **4 words** (16 bytes). Tính độ rộng trường `Tag` và **tổng số bit lưu trữ thực tế** (gồm Data + Tag + 1 Valid bit) trong trường hợp **Direct-Mapped** và **4-way Set Associative**:',
      choices: [
        'Direct-Mapped: Tag=16, 593,920 bits (580 Kbit) | 4-way: Tag=18, 602,112 bits (588 Kbit)',
        'Direct-Mapped: Tag=14, 524,288 bits (512 Kbit) | 4-way: Tag=16, 593,920 bits (580 Kbit)',
        'Direct-Mapped: Tag=16, 643,072 bits (628 Kbit) | 4-way: Tag=28, 643,072 bits (628 Kbit)',
        'Direct-Mapped: Tag=17, 598,016 bits (584 Kbit) | 4-way: Tag=19, 606,208 bits (592 Kbit)'
      ],
      correct: 0,
      explanation: '• Số block = 64 KB / 16 B = **4,096 blocks**, Offset = 4 bit.\n• **Direct-Mapped**: Index = 12 bit, Tag = 32−12−4 = **16 bit**. Mỗi block cần `16×8 (data) + 16 (tag) + 1 (valid) = 145 bit` ⇒ Tổng = `4096 × 145 = 593,920 bit = 580 Kbit`.\n• **4-way**: 1024 sets ⇒ Index = 10 bit, Tag = **18 bit**. Mỗi block cần `128 + 18 + 1 = 147 bit` ⇒ Tổng = `4096 × 147 = 602,112 bit = 588 Kbit`!',
      simConfig: {
        mode: 'cache',
        addrBits: 32, cacheSizeBytes: 65536, blockSizeBytes: 16, mapping: 'direct',
        sampleAddr: '0x00001234',
        traceAddrs: '0, 4, 8, 16, 20, 65536'
      }
    },
    {
      id: 'exam151-q32-trace',
      topic: 'cache',
      source: 'Đề cuối kỳ 151 (Đề 1) – Câu 32 (L.O.4)',
      title: 'Mô phỏng Hit Rate Direct-Mapped Cache (Block 64B) trên chuỗi 10 địa chỉ',
      prompt: 'Một Cache ánh xạ trực tiếp (Direct-Mapped) dung lượng **1 MB**, kích thước mỗi block **64 bytes**, ban đầu rỗng. CPU lần lượt truy xuất 10 địa chỉ byte:\n`100, 104, 112, 160, 164, 196, 207, 208, 220, 222`\nTính **Hit Rate** của chuỗi truy xuất này:',
      choices: [
        '7/10 (70%)',
        '6/10 (60%)',
        '5/10 (50%)',
        '4/10 (40%)'
      ],
      correct: 0,
      explanation: 'Vì mỗi block dài **64 bytes**, ta chia địa chỉ cho 64 để biết Block ID:\n• Block 1 (`64..127`): `100 (MISS)`, `104 (HIT)`, `112 (HIT)`\n• Block 2 (`128..191`): `160 (MISS)`, `164 (HIT)`\n• Block 3 (`192..255`): `196 (MISS)`, `207 (HIT)`, `208 (HIT)`, `220 (HIT)`, `222 (HIT)`\nTổng cộng 3 Miss (Compulsory) và **7 Hit** ⇒ Hit rate = **7/10 (70%)**! Xem bảng mô phỏng từng bước bên phải.',
      simConfig: {
        mode: 'cache',
        addrBits: 32, cacheSizeBytes: 1048576, blockSizeBytes: 64, mapping: 'direct',
        sampleAddr: '100',
        traceAddrs: '100, 104, 112, 160, 164, 196, 207, 208, 220, 222'
      }
    },
    {
      id: 'test115-q33-cache',
      topic: 'cache',
      source: 'Practice Test Code 115 – Câu 28, 29 & 33 (L.O.4)',
      title: 'Tìm trường Index của địa chỉ 0x00401A5C trong 4-way 16KB Cache',
      prompt: 'Cho hệ thống 32-bit, Cache dung lượng **16 KB**, kích thước block **32 bytes**, cấu hình **4-way set associative**. Khi CPU truy xuất địa chỉ `0x00401A5C`, giá trị thập phân của trường **Index** là bao nhiêu?',
      choices: [
        '18',
        '82',
        '210',
        '128'
      ],
      correct: 1,
      explanation: '• Tổng block = 16 KB / 32 B = 512 blocks. Vì 4-way ⇒ Số set = 512 / 4 = **128 sets** ($2^7$) ⇒ Index = **7 bit**, Offset = **5 bit**.\n• Dịch phải 5 bit để bỏ Offset: `0x00401A5C >> 5 = 0x000200D2`.\n• Lấy 7 bit thấp (mod 128): `0xD2 & 0x7F = 0x52 = 82`!',
      simConfig: {
        mode: 'cache',
        addrBits: 32, cacheSizeBytes: 16384, blockSizeBytes: 32, mapping: '4-way',
        sampleAddr: '0x00401A5C',
        traceAddrs: '0x00401A5C, 0x00401A40, 0x00401A60'
      }
    },
    {
      id: 'exam201clc-q38-40',
      topic: 'cache',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 38, 39, 40 (L.O.4)',
      title: 'Tính CPI thực tế khi có L1 Cache và khi bổ sung thêm L2 Cache',
      prompt: 'Một CPU hoạt động ở tần số **4 GHz** với `Base CPI = 1`. Biết tỉ lệ miss L1 mỗi lệnh là **2%**, thời gian truy xuất RAM chính là **100 ns**. Khi bổ sung thêm L2 Cache có thời gian truy xuất **5 ns** và tỉ lệ miss toàn cục (global miss rate) **0.5%**. Tính CPI trung bình khi **không có L2** và khi **có cả L1 + L2**:',
      choices: [
        'Không L2: CPI = 9.0 | Có L1 + L2: CPI = 3.4 (Miss penalty RAM = 400 chu kỳ)',
        'Không L2: CPI = 5.0 | Có L1 + L2: CPI = 2.4 (Miss penalty RAM = 200 chu kỳ)',
        'Không L2: CPI = 9.0 | Có L1 + L2: CPI = 1.4 (Miss penalty RAM = 400 chu kỳ)',
        'Không L2: CPI = 8.0 | Có L1 + L2: CPI = 3.0 (Miss penalty RAM = 400 chu kỳ)'
      ],
      correct: 0,
      explanation: '• Tại 4 GHz (chu kỳ 0.25 ns): RAM 100 ns = `100 × 4 = 400 chu kỳ`, L2 5 ns = `5 × 4 = 20 chu kỳ`.\n• **Chỉ có L1:** `CPI = 1 + 2% × 400 = 1 + 8 = 9.0`.\n• **Có L1 + L2:** `CPI = 1 + 2% × 20 + 0.5% × 400 = 1 + 0.4 + 2.0 = 3.4` (tăng tốc `9.0 / 3.4 ≈ 2.65×`!).',
      simConfig: {
        mode: 'cache-perf',
        preset: 'exam201_clc'
      }
    },
    {
      id: 'exam201-2002-q5-6',
      topic: 'cache',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 5 & 6 (L.O.4)',
      title: 'So sánh CPI trung bình khi Không dùng Cache và Có dùng I-Cache + D-Cache',
      prompt: 'CPU xung nhịp **4 GHz**, `CPI lý tưởng = 2`, lệnh truy xuất dữ liệu chiếm **25%**, thời gian chép 1 khối từ RAM lên Cache là **40.5 ns**. Biết I-Cache miss rate = **5%**, D-Cache miss rate = **10%**. Tính CPI trung bình khi **không dùng Cache** và khi **có dùng Cache**:',
      choices: [
        'Không Cache: 204.5 | Có Cache: 14.15',
        'Không Cache: 162.0 | Có Cache: 14.15',
        'Không Cache: 204.5 | Có Cache: 52.625',
        'Không Cache: 164.0 | Có Cache: 12.15'
      ],
      correct: 0,
      explanation: '• Miss penalty = `40.5 ns × 4 GHz = 162 chu kỳ`.\n• **Không Cache** (mọi lệnh đều miss nạp lệnh 100% + 25% lệnh miss dữ liệu): `CPI = 2 + (1 + 0.25) × 162 = 2 + 202.5 = 204.5`.\n• **Có Cache**: `CPI = 2 + (5% + 25% × 10%) × 162 = 2 + 0.075 × 162 = 2 + 12.15 = 14.15`!',
      simConfig: {
        mode: 'cache-perf',
        preset: 'exam201_2002_q5'
      }
    },
    {
      id: 'review-vm-tlb',
      topic: 'cache',
      source: 'Review Final (Trần Ngọc Thịnh) – Virtual Memory Q5–9',
      title: 'Bộ nhớ ảo: TLB, Page Fault & Thuật toán thay trang LRU vs FIFO',
      prompt: 'Trong hệ thống bộ nhớ ảo (Virtual Memory), chức năng chính của **TLB** là gì, và khi xảy ra **TLB Miss** thì có chắc chắn xảy ra **Page Fault** không?',
      choices: [
        'TLB tăng tốc dịch địa chỉ ảo → vật lý; khi TLB Miss thì CÓ THỂ hoặc KHÔNG xảy ra Page Fault',
        'TLB tăng tốc truy xuất đĩa cứng; khi TLB Miss chắc chắn xảy ra Page Fault',
        'TLB lưu dữ liệu của trang vật lý; khi TLB Miss không bao giờ xảy ra Page Fault',
        'TLB là tên gọi khác của L2 Cache; Page Fault chính là Cache Miss'
      ],
      correct: 0,
      explanation: '• **TLB (Translation Lookaside Buffer)** là bộ đệm nhỏ, cực nhanh lưu các ánh xạ gần đây từ Page Table nhằm tăng tốc dịch Virtual Address → Physical Address.\n• Khi **TLB Miss**, phần cứng/OS tra tiếp trong Page Table ở RAM: nếu trang đó đang nằm trong RAM (`Valid = 1`) thì **không** bị Page Fault; chỉ khi trang đó chưa có trong RAM (`Valid = 0`, đang ở ổ đĩa) mới phát sinh **Page Fault**!',
      simConfig: {
        mode: 'vm',
        pages: '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3',
        frames: 3,
        algo: 'LRU'
      }
    },

    // ==================== 7. ISA, ENDIANNESS & STACK (CH2 - L.O.2) ====================
    {
      id: 'exam201clc-q9-10',
      topic: 'isa',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 9 & 10 (L.O.2)',
      title: 'Đọc Byte có dấu (lb) và Mở rộng dấu trong bộ nhớ MIPS',
      prompt: 'Cho các ô nhớ liên tiếp từ địa chỉ 8..15 chứa: `0x12, 0x34, 0x56, 0x78, 0x9A, 0xBC, 0xDE, 0xF0`. Biết `$s0 = 8`. Sau khi thực thi lệnh `lb $t0, 6($s0)`, giá trị của `$t0` là bao nhiêu? Và lệnh `lui $t1, 4($s0)` cho kết quả gì?',
      choices: [
        '$t0 = 0xFFFFFFDE; lệnh lui $t1, 4($s0) bị lỗi biên dịch (Compile Error)',
        '$t0 = 0x000000DE; $t1 = 0x9ABC0000',
        '$t0 = 0xFFFFFFF0; lệnh lui hợp lệ',
        '$t0 = 0x0000DEF0; lỗi thực thi vì lệch biên'
      ],
      correct: 0,
      explanation: '• Địa chỉ truy xuất = `$s0 + 6 = 8 + 6 = 14`, chứa byte `0xDE` (`1101_1110₂`). Vì `lb` (load byte có dấu) mở rộng bit dấu (bit 7 = `1`) lên 24 bit cao ⇒ **`$t0 = 0xFFFFFFDE`**.\n• Lệnh `lui` chỉ nhận hằng số 16-bit (`lui $rt, imm`), KHÔNG dùng toán hạng bộ nhớ `4($s0)` ⇒ **Compile Error**!',
      simConfig: {
        mode: 'endian',
        preset: 'exam201_clc',
        op: 'lb',
        offset: 6
      }
    },
    {
      id: 'quiz-q20-21-align',
      topic: 'isa',
      source: 'KTMT Quizzes – Câu 20 & 21 (L.O.2)',
      title: 'Big-Endian lh 6($s0) và Lỗi căn lề (Alignment Error) của lw 6($s0)',
      prompt: 'Với cùng bản đồ bộ nhớ MIPS chuẩn Big-Endian (địa chỉ 8..15 = `0x12, 0x34, 0x56, 0x78, 0x9A, 0xBC, 0xDE, 0xF0`, `$s0 = 8`), kết quả của `lh $t0, 6($s0)` và `lw $t0, 6($s0)` lần lượt là gì?',
      choices: [
        'lh → 0xFFFFDEF0; lw → Lỗi thực thi vì địa chỉ 14 không chia hết cho 4!',
        'lh → 0x0000F0DE; lw → 0xDEF00000',
        'lh → Lỗi vì không chia hết cho 4; lw → 0xFFFFDEF0',
        'lh → 0x0000DEF0; lw → Chưa xác định vì thiếu ô nhớ 16, 17'
      ],
      correct: 0,
      explanation: '• `lh` yêu cầu địa chỉ chia hết cho 2 (`14 % 2 = 0` → hợp lệ!). Đọc 2 byte tại 14 (`0xDE`) và 15 (`0xF0`) theo Big-Endian tạo `0xDEF0`, có bit dấu = 1 ⇒ Sign-Extend thành **`0xFFFFDEF0`**.\n• `lw` yêu cầu địa chỉ word phải **chia hết cho 4** (`14 % 4 = 2 ≠ 0`) ⇒ **Lỗi căn lề (Address Alignment Error)**! Thử bấm chuyển `lh` ↔ `lw` ở cửa sổ bên phải để thấy ngay.',
      simConfig: {
        mode: 'endian',
        preset: 'exam201_clc',
        op: 'lh',
        offset: 6
      }
    },
    {
      id: 'exam201-q31-little',
      topic: 'isa',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 31 (L.O.2)',
      title: 'Lưu trữ Little-Endian của word 0x00CA2021 tại 0x10000000',
      prompt: 'Giá trị 32-bit `0x00CA2021` được lưu tại địa chỉ `0x10000000` theo chuẩn **Little-Endian** (như x86). Hỏi giá trị tại ô nhớ có địa chỉ `0x10000003` là bao nhiêu?',
      choices: [
        '0x00',
        '0xCA',
        '0x20',
        '0x21'
      ],
      correct: 0,
      explanation: 'Trong **Little-Endian**, byte ít trọng số nhất (**LSB**) nằm ở địa chỉ thấp nhất, còn byte trọng số lớn nhất (**MSB**) nằm ở địa chỉ cao nhất:\n• `0x10000000`: `0x21` (LSB)\n• `0x10000001`: `0x20`\n• `0x10000002`: `0xCA`\n• `0x10000003`: **`0x00`** (MSB)!',
      simConfig: {
        mode: 'endian',
        preset: 'exam201_q31',
        op: 'lb',
        offset: 3
      }
    },
    {
      id: 'exam201-q28-30-jal',
      topic: 'isa',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 28–30 & Đề 201 CLC Câu 8 (L.O.2)',
      title: 'Cơ chế Stack ($sp), gọi hàm jal và trở về bằng jr $ra',
      prompt: 'Cho đoạn chương trình bắt đầu tại `0x40000000`:\n`0x40000000: jal funcX`\n`0x40000004: addi $v0, $zero, 10`\n`0x40000008: syscall`\n`0x4000000C: funcX: addi $a0, $a0, 1`\n`0x40000010: jr $ra`\nSau khi thực thi xong dòng 1 (`jal funcX`), giá trị `($ra, PC)` là bao nhiêu? Và sau khi thực thi xong dòng 5 (`jr $ra`), `PC` mang giá trị nào?',
      choices: [
        'Sau jal: $ra = 0x40000004, PC = 0x4000000C | Sau jr $ra: PC = 0x40000004',
        'Sau jal: $ra = 0x40000000, PC = 0x4000000C | Sau jr $ra: PC = 0x40000008',
        'Sau jal: $ra = 0x40000004, PC = 0x40000004 | Sau jr $ra: PC = 0x40000010',
        'Sau jal: $ra = 0x4000000C, PC = 0x40000004 | Sau jr $ra: PC = 0x40000000'
      ],
      correct: 0,
      explanation: '• `jal funcX` thực hiện đồng thời 2 việc: lưu địa chỉ trả về **`$ra = PC + 4 = 0x40000004`** và nhảy **`PC = 0x4000000C`** (đầu hàm `funcX`).\n• Khi kết thúc hàm, `jr $ra` nạp lại **`PC = $ra = 0x40000004`** để tiếp tục chạy lệnh `addi $v0, $zero, 10`. Xem mô phỏng từng bước Stack & PC bên phải!',
      simConfig: {
        mode: 'stack',
        step: 0
      }
    },

    // ==================== 8. IEEE 754 & ARITHMETIC (CH3 - L.O.2/3) ====================
    {
      id: 'exam201clc-q13-14',
      topic: 'ieee754',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 13 & 14 (L.O.2)',
      title: 'Chuyển đổi chuẩn số thực IEEE 754 Single Precision (0x40C80000 & 12.625)',
      prompt: 'Xác định giá trị thập phân của số thực chính xác đơn IEEE 754 `0x40C80000` và biểu diễn thập lục phân IEEE 754 (32-bit) của số `12.625`:',
      choices: [
        '0x40C80000 = 6.25 | 12.625 = 0x414A0000',
        '0x40C80000 = 6.50 | 12.625 = 0x41480000',
        '0x40C80000 = 3.125 | 12.625 = 0x40CA0000',
        '0x40C80000 = 12.5 | 12.625 = 0x414A8000'
      ],
      correct: 0,
      explanation: '• `0x40C80000` = `0 | 10000001 (129) | 1001000...` ⇒ $E = 129 - 127 = 2$, $1.1001_2 \times 2^2 = 110.01_2 = 6.25$.\n• `12.625` = $1100.101_2 = 1.100101_2 \times 2^3$ ⇒ Sign=`0`, Exp=`127+3 = 130` (`10000010`), Frac=`10010100...` ⇒ **`0x414A0000`**!',
      simConfig: {
        mode: 'ieee754',
        precision: 32,
        hex: '0x40C80000'
      }
    },
    {
      id: 'exam201-q23-25-fp',
      topic: 'ieee754',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 23, 24 & 25 (L.O.3)',
      title: 'Nhận diện NaN (64-bit), biểu diễn số 20 và phép toán đổi dấu IEEE 754',
      prompt: '1) Giá trị 64-bit nào là **NaN (Not a Number)** trong chuẩn IEEE 754?\n2) Biểu diễn 32-bit của số `20` là gì?\n3) Phép toán bit nào tương đương việc **đổi dấu** một số IEEE 754 chính xác đơn?',
      choices: [
        'NaN: 0x7FFF7FFF7FFF7FFF | Số 20: 0x41A00000 | Đổi dấu: XOR 0x80000000',
        'NaN: 0x001F001F001F001F | Số 20: 0x40A00000 | Đổi dấu: OR 0x80000000',
        'NaN: 0x3FFF3FFF3FFF3FFF | Số 20: 0x20000000 | Đổi dấu: NOR 0x7FFFFFFF',
        'NaN: 0x7FF0000000000000 | Số 20: 0x41A00000 | Đổi dấu: AND 0x80000000'
      ],
      correct: 0,
      explanation: '• **NaN (Double 64-bit)**: 11 bit Exponent đều bằng 1 (`0x7FF...`) VÀ Fraction ≠ 0 ⇒ `0x7FFF7FFF7FFF7FFF` là NaN (còn `0x7FF0000000000000` là `+∞`).\n• `20 = 10100₂ = 1.01₂ × 2⁴` ⇒ Exp = `127 + 4 = 131` (`10000011`), Frac = `0100...` ⇒ **`0x41A00000`**.\n• Vì số dương và âm IEEE 754 chỉ khác nhau đúng **bit dấu MSB (bit 31)**, lật bit 31 dùng phép **`XOR 0x80000000`**!',
      simConfig: {
        mode: 'ieee754',
        precision: 64,
        hex: '0x7FFF7FFF7FFF7FFF'
      }
    },
    {
      id: 'exam201clc-q11-12-div',
      topic: 'ieee754',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 11 & 12 (L.O.2)',
      title: 'Phép chia nguyên MIPS div và hai thanh ghi chuyên dụng HI / LO',
      prompt: 'Sau khi thực thi đoạn mã MIPS:\n`ori $t0, $zero, 7`\n`ori $t1, $zero, 2`\n`div $t0, $t1`\n`mfhi $s0`\n`mflo $s1`\nGiá trị của thanh ghi `$s0` và `$s1` lần lượt là bao nhiêu?',
      choices: [
        '$s0 = 1 (số dư từ HI), $s1 = 3 (thương từ LO)',
        '$s0 = 3 (thương từ HI), $s1 = 1 (số dư từ LO)',
        '$s0 = 3, $s1 = 5',
        '$s0 = 0, $s1 = 3'
      ],
      correct: 0,
      explanation: 'Trong MIPS, lệnh `div $rs, $rt` lưu **thương (Quotient)** vào thanh ghi **`LO`** (`7 / 2 = 3`) và **số dư (Remainder)** vào thanh ghi **`HI`** (`7 % 2 = 1`). Do đó `mfhi $s0` → `$s0 = 1` và `mflo $s1` → `$s1 = 3`!',
      simConfig: {
        mode: 'arith',
        a: 7, b: 2, op: 'add', bits: 8
      }
    },

    // ==================== 9. PERFORMANCE & AMDAHL'S LAW (CH1 - L.O.1) ====================
    {
      id: 'exam201-2002-q19-22',
      topic: 'perf',
      source: 'Đề cuối kỳ 201 (Mã 2002) – Câu 19, 20, 21 & 22 (L.O.1)',
      title: 'Tính CPI trung bình, CPU Time, Speedup & Bài toán ngược Amdahl',
      prompt: 'Chương trình 1000 lệnh chạy trên CPU **2 GHz**: 40% Load/Store (CPI=3.5), 20% Jump (CPI=1), 10% Branch (CPI=2.5), 30% Đại số (CPI=3). Tính: (1) `CPI trung bình`, (2) `Thời gian thực thi`, (3) Speedup khi giảm một nửa CPI của Load/Store, và (4) Có thể đạt Speedup `2.5×` chỉ bằng cách giảm CPI Load/Store không?',
      choices: [
        'CPI = 2.75 | Time = 1375 ns | Speedup (giảm 1/2 L/S) ≈ 1.34× | Không khả thi đạt 2.5× (CPI mới < 0)',
        'CPI = 2.35 | Time = 2750 ns | Speedup ≈ 1.75× | Cần CPI mới = 1.5',
        'CPI = 2.75 | Time = 2750 ns | Speedup ≈ 1.34× | Cần CPI mới = 2.0',
        'CPI = 1.75 | Time = 1375 ns | Speedup ≈ 1.00× | Cần CPI mới = 2.5'
      ],
      correct: 0,
      explanation: '• `CPI_tb = 0.4×3.5 + 0.2×1 + 0.1×2.5 + 0.3×3 = 1.4 + 0.2 + 0.25 + 0.9 = 2.75`.\n• `CPU Time = (1000 × 2.75) / (2 × 10⁹) = 1375 ns`.\n• Giảm 1/2 CPI L/S (từ 3.5 → 1.75): `CPI_new = 2.75 − 0.4×1.75 = 2.05` ⇒ `Speedup = 2.75 / 2.05 ≈ 1.34×`.\n• Để nhanh `2.5×`, cần `CPI_new = 2.75 / 2.5 = 1.1`, nhưng chỉ riêng 3 nhóm còn lại đã chiếm `1.35 > 1.1` ⇒ **Bất khả thi theo Định luật Amdahl** (Đáp án câu 20: Tất cả đều sai)!',
      simConfig: {
        mode: 'amdahl',
        preset: 'exam201_2002'
      }
    },
    {
      id: 'exam201clc-q3-5',
      topic: 'perf',
      source: 'Đề cuối kỳ 201 CLC (Code 201F01) – Câu 3 & 4 (L.O.1)',
      title: 'Cải tiến CPI của lệnh Floating Point để tăng tốc chương trình 1.5×',
      prompt: 'Chương trình gồm $200\\times 10^6$ lệnh FP (CPI=2), $100\\times 10^6$ lệnh Integer (CPI=1), $80\\times 10^6$ lệnh Data Transfer (CPI=4), $40\\times 10^6$ lệnh Branch (CPI=2). Tính `CPI trung bình` và giá trị `CPI mới của lệnh FP` cần đạt để toàn chương trình chạy nhanh gấp **1.5 lần**:',
      choices: [
        'CPI trung bình ≈ 2.14 (15/7) | Cần CPI mới của FP = 0.5',
        'CPI trung bình = 2.25 | Cần CPI mới của FP = 1.0',
        'CPI trung bình ≈ 2.14 (15/7) | Cần CPI mới của FP = 1.25',
        'CPI trung bình = 2.50 | Không thể đạt 1.5×'
      ],
      correct: 0,
      explanation: '• Tổng lệnh = $420\\times 10^6$. Tổng chu kỳ = `(200×2 + 100×1 + 80×4 + 40×2)×10⁶ = 900×10⁶` ⇒ `CPI_tb = 900 / 420 = 15/7 ≈ 2.143`.\n• Muốn nhanh `1.5×`, tổng chu kỳ mới = `900 / 1.5 = 600×10⁶`. Các lệnh khác chiếm `500×10⁶` chu kỳ ⇒ lệnh FP chỉ còn `100×10⁶` chu kỳ ⇒ `newCPI(FP) = 100 / 200 = 0.5`!',
      simConfig: {
        mode: 'amdahl',
        preset: 'exam201_clc'
      }
    }
  ];

  global.ExamBank = {
    QUESTIONS: EXAM_QUESTIONS
  };
})(window);
