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
      prompt: "**Chapter 4 – Slide 22 (Exercise):**\nAssume that registers store values of two times their numbers, for instance `$s1` stores value of $17 \\times 2 = 34$ (ví dụ `$t1` = `$9` = `18`, `$t2` = `$10` = `20`).\n\nPlease identify (1) functional units contributing, (2) ALU result, and (3) values of control signals (`RegDst`, `ALUSrc`, `MemtoReg`, `RegWrite`, `MemRead`, `MemWrite`, `Branch`, `ALUOp`) when processing the following instruction on a Single-Cycle MIPS CPU:\n```mips\nadd $t0, $t1, $t2\n```",
      choices: [
        "RegDst=1, ALUSrc=0, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10; ALU=38",
        "RegDst=0, ALUSrc=1, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=00; ALU=38",
        "RegDst=1, ALUSrc=0, MemtoReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=10; ALU=18",
        "RegDst=1, ALUSrc=1, MemtoReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=01; ALU=38"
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
      prompt: "**The following 32-bit datapath diagram of the standard MIPS processor (Figure 2 — P&H 5th ed.) is used for Question 18 to Question 23:**\n\n*(Sơ đồ Single-Cycle MIPS 32-bit chuẩn gồm: `PC`, `Instruction memory`, `Registers`, `Sign-extend`, `Shift left 2`, `ALU`, `ALU control`, `Data memory`, 4 bộ `MUX` [`RegDst`, `ALUSrc`, `MemtoReg`, `PCSrc`], và khối `Control` phát các tín hiệu `RegDst`, `Branch`, `MemRead`, `MemtoReg`, `ALUOp`, `MemWrite`, `ALUSrc`, `RegWrite`.)*\n\n**Question 23:** Assume that `lw $t0, 0($t1)` is executing, which control signals are `0`?",
      choices: [
        "RegDst, Branch, ALUOp (=00), MemWrite",
        "RegWrite, MemRead, ALUSrc, MemtoReg",
        "RegDst, ALUSrc, MemWrite, MemtoReg",
        "Branch, MemRead, RegWrite, ALUOp"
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
      prompt: "Cho sơ đồ mô tả datapath của bộ xử lý MIPS đơn chu kỳ và chi tiết của bộ “Next PC” (bộ “Next PC” nhận `Imm26`, `Imm16`, cờ `Zero`, và các tín hiệu `J`, `Beq`, `Bne` để tạo tín hiệu `PCSrc` và địa chỉ đích rẽ nhánh/nhảy).\n\n**Câu 3 (Đề 151 – Đề 1):** Hỏi khi thực hiện lệnh:\n```mips\nBEQ $1, $2, ABC\n```\nvới `$1` = `0x00FE`, `$2` = `0x00FE`. Các tín hiệu điều khiển `ALUSrc – Zero – MemWrite – PCSrc` lần lượt là:",
      choices: [
        "1 – 0 – 1 – 0",
        "0 – 1 – 0 – 1",
        "0 – 1 – 1 – 0",
        "1 – 1 – 0 – 1"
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
      prompt: "Cho sơ đồ mô tả datapath của bộ xử lý MIPS đơn chu kỳ và chi tiết của bộ “Next PC” (gồm `PC` và bộ cộng `+1`, `Instruction Memory`, `Registers`, 3 bộ hợp kênh `Mux` lần lượt có tín hiệu điều khiển `RegDst`, `ALUSrc`, `MemtoReg`, bộ mở rộng dấu/không `E`, `ALU`, `Data Memory`, và bộ `Next PC`).\n\n**Câu 1 (Đề 151 – Đề 1):** Các khối chức năng (thuộc datapath) nào **không** tham gia vào lệnh:\n```mips\nADD Rd, Rs, Rt        # Reg[Rd] = Reg[Rs] ADD Reg[Rt]\n```",
      choices: [
        "Mux thứ nhất có tín hiệu điều khiển là RegDst",
        "Mux thứ hai có tín hiệu điều khiển là ALUSrc",
        "Mux thứ ba có tín hiệu điều khiển là MemtoReg",
        "Bộ mở rộng dấu/không (E)"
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
      prompt: "Refer to the standard MIPS single-cycle datapath architecture (for R-type, I-type, and J-type instructions).\n\nConsider the MIPS assembly code below. Assume the first instruction is stored at address `0x00400000` and every register contains a decimal value equal to **three times** its register number (e.g., register `$s0`, which is register 16, contains the value 16 × 3 = 48).\n\n```mips\n        add $t0, $s1, $s2\n        lw $t2, 4($s0)\n        sw $t1, 8($s0)\nlabel:  addi $t1, $t1, 1\n        beq $t0, $t1, label\n```\n\nDuring the execution of the first instruction, what are the inputs to the `Data Memory` block for `Address` and `Write Data`?",
      choices: [
        "Address: 105 - Write Data: 54",
        "It is unknown because the Data Memory block does not work",
        "Address: 105 - Write Data: 0",
        "Address: 99 - Write Data: 51"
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
      prompt: "**Thông tin sau dùng cho các câu hỏi từ 11 đến 16**\n\nCho sơ đồ bộ xử lý MIPS đơn chu kỳ (hình trong tờ giấy tham khảo):\n\nThời gian trễ của các khối được cho theo bảng sau (các thời gian trễ khác không đáng kể):\n\n| I-Mem | Regs | ALU | DM | Mux | SE | SL2 |\n| :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n| `200ps` | `140ps` | `100ps` | `240ps` | `20ps` | `15ps` | `10ps` |\n\n```mips\n      addi $t1, $zero, 9\n      addi $t2, $zero, 1\n      addi $t0, $zero, 1\nloop: beq  $t2, $t1,   exit\n      add  $t0, $t0,   $t2\n      addi $t2, $t2,   2\n      j    loop\nexit:\n```\n\n- **Câu 13 (L.O.2):** Xác định những tín hiệu ở đầu ra khối Control mà không bằng `1` lần nào khi chạy đoạn chương trình trên.\n- **Câu 15 (L.O.2):** Khi MIPS thực hiện lệnh `beq $t2, $t1, exit` khi `$t2 = 3`, chọn phát biểu đúng:",
      choices: [
        "Câu 13: RegDst, MemRead | Câu 15: Zero=1, RegDst=1",
        "Câu 13: MemRead, MemWrite | Câu 15: Zero=0, Branch=1",
        "Câu 13: RegWrite, MemWrite | Câu 15: Zero=1, Branch=1",
        "Câu 13: A, B, C đều sai | Câu 15: Zero=1, RegWrite=1"
      ],
      correct: 1,
      explanation: "• **Câu 13:** Toàn bộ đoạn chương trình chỉ dùng `addi`, `beq`, `add`, `j` (không có lệnh đọc/ghi bộ nhớ dữ liệu `lw`/`sw`), do đó hai tín hiệu **`MemRead` và `MemWrite`** không bao giờ bằng `1`!\n• **Câu 15:** Lệnh `beq` luôn bật **`Branch = 1`** (và `RegWrite = 0`). Khi `$t2 = 3` và `$t1 = 9`, ALU thực hiện phép trừ `3 - 9 = -6 ≠ 0` ⇒ cờ **`Zero = 0`**, nên `PCSrc = Branch & Zero = 0` (không rẽ nhánh). *(Ghi chú: ở đề gốc phương án D câu 15 ghi `Zero=0, RegWrite=0` nhưng đáp án chuẩn chọn B: `Zero=0, Branch=1`.)*",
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
      prompt: "A MIPS program is currently executing an instruction located at memory address `0x00400000` with the machine code `0x124BFFFC`.\n\n**13.** What is this instruction format type?\n**14.** What are the `ALUOp` control signal and the ALU operation performed by the hardware?\n**16.** What is the value of the program counter (`PC`) (branch target address if the branch is taken)?",
      choices: [
        "I-type (beq $s2, $t3, -4); ALUOp = 01 (ALU subtracts); Branch Target = 0x003FFFF4",
        "R-type (sub $s2, $t3, $zero); ALUOp = 10 (ALU subtracts); PC = 0x00400004",
        "I-type (lw $t3, -4($s2)); ALUOp = 00 (ALU adds); PC = 0x00400004",
        "J-type (j 0x092FFFF0); ALUOp = XX; Target = 0x00400010"
      ],
      correct: 0,
      explanation: "Chuyển `0x124BFFFC` sang nhị phân 32-bit: Opcode[31:26] = `000100` (4 → lệnh `beq`, **I-type** — Q13: B); rs[25:21] = `10010` (18 = `$s2`); rt[20:16] = `01011` (11 = `$t3`); imm[15:0] = `0xFFFC` = `-4` (bù 2).\n• Với `beq`: `ALUOp = 01` (**ALU subtracts** — Q14: A); cả `RegWrite` và `MemWrite` đều bằng `0` (Q15: B).\n• Địa chỉ rẽ nhánh đích (khi nhánh thỏa điều kiện): `Branch Target = (PC + 4) + (-4 << 2) = 0x00400004 - 16 = 0x003FFFF4` *(Lưu ý: nếu nhánh không rẽ thì `PC = PC + 4 = 0x00400004`, cũng là đáp án A trong Answer Key gốc của Q16)*.",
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
      prompt: "**Câu 28.** Lệnh máy của lệnh hợp ngữ MIPS sau là gì?\n```mips\nlw $t0, -32($s1)\n```",
      choices: [
        "0x8E280020",
        "0x8E28FFE0",
        "0x8D11FFE0",
        "0x8D110020"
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
      prompt: "In the MIPS instruction set, a `nop` (no operation, machine code `0x00000000`) is used to create timing delays or resolve pipeline hazards. The instruction that it encodes is:",
      choices: [
        "add $zero, $zero, $zero",
        "sll $zero, $zero, 0",
        "sub $zero, $zero, $zero",
        "or $zero, $zero, $zero"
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
      prompt: "Cho sơ đồ mô tả datapath của bộ xử lý MIPS đơn chu kỳ và chi tiết của bộ “Next PC”. Bỏ qua thời gian trễ cho bộ điều khiển. Bộ “Next PC” được gọi là tham gia vào lệnh nếu tín hiệu `PCSrc` = 1. Thời gian trễ của các khối thuộc datapath: “bộ nhớ lệnh” (`I-Mem`), “bộ cộng” (`Add`, `PC₃₀+1`), “bộ hợp kênh” (`Mux`), “bộ tính toán số học luận lý” (`ALU`), “thanh ghi” (đọc/ghi `Regs`), “bộ nhớ dữ liệu” (`D-Mem`), “bộ mở rộng dấu” (`SE`), “bộ mở rộng dấu/không” (`E`) theo bảng sau:\n\n| I-Mem | Add, +1 | Mux | ALU | Regs | D-Mem | SE, E |\n| --- | --- | --- | --- | --- | --- | --- |\n| 200ps | 50ps | 10ps | 80ps | 40ps | 250ps | 15ps |\n\n- **Câu 5:** Chu kỳ xung nhịp ngắn nhất có thể của thiết kế đơn chu kỳ này là bao nhiêu?\n- **Câu 6:** Từ thiết kế trên, người ta sửa đổi sang dạng đa chu kỳ. Với thiết kế đa chu kỳ, mỗi chu kỳ sẽ thực thi một trong 5 công đoạn: nạp lệnh (`IF`), giải mã lệnh (`ID`), tính toán (`EX`), truy xuất bộ nhớ dữ liệu (`MEM`), ghi giá trị vào thanh ghi (`WB`). Chu kỳ xung nhịp ngắn nhất có thể của thiết kế đa chu kỳ là bao nhiêu?",
      choices: [
        "Single-Cycle = 620ps; Multi-Cycle = 250ps",
        "Single-Cycle = 580ps; Multi-Cycle = 200ps",
        "Single-Cycle = 605ps; Multi-Cycle = 250ps",
        "Single-Cycle = 380ps; Multi-Cycle = 200ps"
      ],
      correct: 0,
      explanation: "• **Câu 5 (Đơn chu kỳ):** Chu kỳ xung nhịp ngắn nhất quyết định bởi critical path của lệnh chậm nhất là `lw`. Sau `I-Mem` (`200ps`), nhánh đọc `Regs` (`40ps`) chạy song song với nhánh `E` (`15ps`) + `Mux ALUSrc` (`10ps`) = `25ps`, lấy `max(40, 25) = 40ps` (vì `lw` chọn ngõ vào từ `E`). Do đó critical path của `lw` là: `I-Mem(200) + Regs(40) + ALU(80) + D-Mem(250) + Mux_MemtoReg(10) + Regs_ghi(40) =` **620ps**! *(Lưu ý: `380ps` ở phương án D là độ trễ của lệnh `add` ở Câu 4: `200 + 40 + 10 + 80 + 10 + 40 = 380ps`.)*\n• **Câu 6 (Đa chu kỳ):** Chu kỳ xung nhịp ngắn nhất bằng độ trễ của công đoạn chậm nhất: `max(IF=200, ID=40, EX=80, MEM=250, WB=40) =` **250ps** (giới hạn bởi `D-Mem`).",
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
      prompt: "**Following data is used for Question 16 to Question 17:**\n\nA pipeline MIPS processor consists of five stages: Instruction Decode (`ID`), Instruction Fetch (`IF`), Instruction Execution (`EX`), Memory Access (`MEM`), and Write Back (`WB`). Assume that the `ID` *(lỗi in đề gốc, hiểu là `IF`)*, `EX`, and `MEM` stages need `200 ns` while the `ID` and `WB` stage require only `150 ns`.\n\n**Question 17:** What is speed-up of a program consisting of `1.000.000` instructions processed by the pipeline processor when compared to the single cycle processor?",
      choices: [
        "≈ 4.50",
        "5.00",
        "4.00",
        "3.75"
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
      prompt: "Refer to the MIPS 5-stage pipelined architecture (Instruction Fetch (IF), Decode (ID), Execute (EX), Memory (MEM), and Write-Back (WB) stages with pipeline registers separating each stage).\n\nIgnore the delay of the control unit. The delay times for the datapath components: \"instruction memory\" (I-Mem), \"adder\" (Add), \"multiplexer\" (Mux), \"arithmetic logic unit\" (ALU), \"registers\" (read/write Regs), \"data memory\" (D-Mem), \"sign extend\" (SE), and \"sign/zero extend\" (E) are shown in the following table:\n\n| I-Mem | Add | Mux | ALU | Regs | D-Mem | SE, E |\n| :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n| 220ps | 12ps | 5ps | 60ps | 25ps | 220ps | 5ps |\n\nWhat is the maximum clock frequency of this processor?",
      choices: [
        "16.7 GHz",
        "4.55 GHz",
        "1.67 GHz",
        "200 GHz"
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
      prompt: "**The following MIPS instructions sequence, started executing at the first cycle, is used for Question 25 to Question 29:**\n\n```mips\nlw   $t0, 100($s0)\nadd  $t0, $t0, $t1\nsw   $t1, 100($t0)\nadd  $t0, $t1, $t0\nlw   $t1, 100($t0)\nadd  $t0, $t0, $t1\n```\n\n- **Question 25:** If the Forwarding technique is **NOT** applied, how many data hazards are there in the sequence?\n- **Question 26:** If the Forwarding technique is **NOT** applied, how many cycles does the sequence need to finish?",
      choices: [
        "4 data hazards; 12 cycles",
        "5 data hazards; 15 cycles",
        "5 data hazards; 18 cycles",
        "6 data hazards; 21 cycles"
      ],
      correct: 2,
      explanation: "• **Question 25 (Key chuẩn 201 CLC: `5`):** Khi KHÔNG có Forwarding, các cặp phụ thuộc dữ liệu RAW trong đoạn 6 lệnh (tính theo đáp án chuẩn đề 201 CLC) gồm 5 hazard (`I1→I2` thanh ghi `$t0`, `I2→I3` thanh ghi `$t0`, `I2→I4` thanh ghi `$t0`, `I4→I5` thanh ghi `$t0`, `I5→I6` thanh ghi `$t1`).\n• **Question 26 (Key chuẩn 201 CLC: `18`):** Không có Forwarding (RegFile đọc/ghi cùng chu kỳ), 4 cặp phụ thuộc liền kề mỗi cặp phải chèn 2 Stall để tầng ID của lệnh sau trùng WB của lệnh trước: `I1→I2` (+2), `I2→I3` (+2), `I4→I5` (+2), `I5→I6` (+2) ⇒ tổng 8 stall (các phụ thuộc khoảng cách 2 như `I2→I4`, `I4→I6` tự hết nhờ các stall trước đó). Tổng chu kỳ = `5 + (6 - 1) + 8 = 18` chu kỳ!",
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
      prompt: "**The following MIPS instructions sequence, started executing at the first cycle, is used for Question 25 to Question 29:**\n\n```mips\nlw   $t0, 100($s0)\nadd  $t0, $t0, $t1\nsw   $t1, 100($t0)\nadd  $t0, $t1, $t0\nlw   $t1, 100($t0)\nadd  $t0, $t0, $t1\n```\n\n- **Question 27:** If the Forwarding technique is applied, how many cycles does the sequence need to finish?\n- **Question 28:** At cycle number 5, what are values for Forwarding units (`ForwardA` and `ForwardB` signals)?",
      choices: [
        "12 cycles; at cycle 5: ForwardA = 01, ForwardB = 00",
        "12 cycles; at cycle 5: ForwardA = 10, ForwardB = 00",
        "10 cycles; at cycle 5: ForwardA = 01, ForwardB = 01",
        "14 cycles; at cycle 5: ForwardA = 00, ForwardB = 10"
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
      prompt: "Cho đoạn chương trình hợp ngữ MIPS sau:\n```mips\nlw   $t4, 0($t1)\nadd  $t2, $t1, $t4\naddi $t2, $t2, 4\nadd  $t3, $t2, $t4\nsw   $t3, 0($t2)\n```\n- **Câu 15:** Giả sử bộ xử lý là 5-stage pipeline, dùng phương pháp chèn stall và forwarding để giải quyết data hazards. Tính tổng số chu kỳ xung nhịp cho đoạn chương trình trên?\n- **Câu 16:** Tính speedup cho trường hợp bộ xử lý là 5-stage pipeline, sử dụng stall và forwarding với trường hợp bộ xử lý là đa chu kỳ cùng thực thi đoạn chương trình trên?",
      choices: [
        "10 chu kỳ; Speedup = 21 / 10 = 2.1",
        "9 chu kỳ; Speedup = 21 / 9 = 2.33",
        "11 chu kỳ; Speedup = 21 / 11 = 1.91",
        "12 chu kỳ; Speedup = 21 / 12 = 1.75"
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
      prompt: "Refer to the MIPS 5-stage pipelined architecture (IF, ID, EX, MEM, WB stages with Hazard Detection and Forwarding).\n\nConsider the MIPS assembly code below. Assume the program starts at clock cycle 1.\n\n```mips\nadd $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10\n```\n\n**40.** If the forwarding technique is not used, how many total clock cycles are required to execute the program above?\n**41.** Calculate the speed-up in execution time if the forwarding technique is used.",
      choices: [
        "Q40: 21 clock cycles | With forwarding: 13 clock cycles | Q41: 1.62×",
        "Q40: 20 clock cycles | With forwarding: 12 clock cycles | Q41: 1.67×",
        "Q40: 22 clock cycles | With forwarding: 13 clock cycles | Q41: 1.69×",
        "Q40: 20 clock cycles | With forwarding: 13 clock cycles | Q41: 1.54×"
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
      prompt: "Refer to the MIPS 5-stage pipelined architecture (IF, ID, EX, MEM, WB stages with Hazard Detection and Forwarding).\n\nTable 1 defines the control signals for the ALU multiplexers used to resolve data hazards via forwarding.\n\n| Mux values | Source | Explanation |\n| :---: | :---: | :--- |\n| `00` | `ID/EX` | The ALU operand comes from the register file. |\n| `10` | `EX/MEM` | The ALU operand is forwarded from the prior ALU result. |\n| `01` | `MEM/WB` | The ALU operand is forwarded from data memory or an earlier ALU result. |\n\nConsider the MIPS assembly code below. Assume the program starts at clock cycle 1 (with forwarding enabled).\n\n```mips\nadd $t0, $s1, $s2\nsub $t1, $t0, $s3\nand $t2, $s0, $t1\nlw $t3, 0($t1)\nor $t4, $t3, $s1\nxor $t5, $t4, $t2\nsw $t2, 4($s0)\naddi $t6, $t5, 10\n```\n\n**42.** At clock cycle number 5, what are the values of the control signals `ForwardA` and `ForwardB`?\n**43.** At clock cycle number 6, what are the values of the control signals `ForwardA` and `ForwardB`?\n**44.** At clock cycle number 6, what is the value of the `Read register 1`?\n**45.** At clock cycle number 7, which are the value of the control signals from the `MEM/WB` pipeline register?",
      choices: [
        "Q42: ForwardA = 00; ForwardB = 10 | Q43: ForwardA = 01; ForwardB = 00 | Q44: 11 ($t3) | Q45: RegWrite = 1; MemtoReg = 0",
        "Q42: ForwardA = 10; ForwardB = 00 | Q43: ForwardA = 10; ForwardB = 10 | Q44: 16 ($s0) | Q45: RegWrite = 1; MemtoReg = 1",
        "Q42: ForwardA = 01; ForwardB = 10 | Q43: ForwardA = 01; ForwardB = 00 | Q44: 8 ($t0) | Q45: RegWrite = 0; MemtoReg = 0",
        "Q42: ForwardA = 00; ForwardB = 01 | Q43: ForwardA = 00; ForwardB = 01 | Q44: 17 ($s1) | Q45: RegWrite = 0; MemtoReg = 1"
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
      prompt: "**Chapter 4 – Slide 45 (Exercise):**\nGiven the following MIPS sequence:\n```mips\nlw  $s0, 20($s1)\nsub $t2, $s2, $s3\nadd $t3, $s3, $s4\nlw  $t4, 24($s1)\nadd $t5, $s5, $s6\n```\nAssume that the sequence is executed by a 5-stage pipelined MIPS processor.\n- **a)** Identify values of control signals in **cycle 5** at the **functional units** (`MemtoReg` ở WB, `MemWrite` ở MEM, `ALUSrc` ở EX).\n- **b)** Identify which instruction is at WB, MEM, EX, ID, IF in cycle 5.",
      choices: [
        "WB: lw $s0 (MemtoReg=1) | MEM: sub (MemWrite=0) | EX: add $t3 (ALUSrc=0)",
        "WB: add $t5 (MemtoReg=0) | MEM: lw $t4 (MemWrite=0) | EX: add $t3 (ALUSrc=1)",
        "WB: lw $s0 (MemtoReg=0) | MEM: sub (MemWrite=1) | EX: add $t3 (ALUSrc=0)",
        "WB: sub $t2 (MemtoReg=0) | MEM: lw $s0 (MemWrite=0) | EX: lw $t4 (ALUSrc=1)"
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
      prompt: "**Chapter 4 – Slide 64 (MEM Hazard Conditions):**\nConsider the following MIPS sequence of instructions:\n```mips\n1: add $s0, $s0, $s1\n2: add $s0, $s0, $s2\n3: add $s0, $s0, $s3\n```\nBoth EX and MEM hazards seem to occur at cycle 5 (khi lệnh 3 ở tầng EX, lệnh 2 ở MEM, lệnh 1 ở WB, cả `EX/MEM.rd` và `MEM/WB.rd` đều bằng `$s0`). Forwarding Unit phải chọn giá trị nào cho `ForwardA`?",
      choices: [
        "ForwardA = 10 (lấy từ EX/MEM của lệnh 2 — giá trị mới nhất)",
        "ForwardA = 01 (lấy từ MEM/WB của lệnh 1)",
        "ForwardA = 00 (lấy từ Registers File)",
        "Chèn 1 Stall vì xảy ra xung đột 2 nguồn Forward"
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
      prompt: "**Thông tin sau dùng cho các câu hỏi từ 35 đến 40**\n\nCho đoạn chương trình hợp ngữ MIPS sau, ban đầu `$t3 = 1`:\n\n```mips\nloop: addi $t1, $t1, 4\n      lw   $t2, 0($t1)\n      addi $t2, $t2, 2\n      sw   $t2, 100($t1)\n      sll  $t2, $t2, 1\n      addi $t3, $t3, -1\n      bne  $t3, $zero, loop\n```\n\n**Giả sử chạy trên bộ xử lý đường ống**\n\n- **Câu 37 (L.O.2):** Dùng phương pháp chèn stall và forwarding để giải quyết data hazards. Tính số chu kỳ xung nhịp cho đoạn chương trình trên?\n- **Câu 39 (L.O.2):** Dùng phương pháp chèn stall và forwarding để giải quyết data hazards. Nếu đoạn chương trình trên được sắp xếp lại, tính số chu kỳ xung nhịp nhỏ nhất có thể cho đoạn chương trình trên?",
      choices: [
        "Câu 37: 12 chu kỳ | Câu 39 (sắp xếp lại): 11 chu kỳ",
        "Câu 37: 11 chu kỳ | Câu 39 (sắp xếp lại): 10 chu kỳ",
        "Câu 37: 14 chu kỳ | Câu 39 (sắp xếp lại): 12 chu kỳ",
        "Câu 37: 13 chu kỳ | Câu 39 (sắp xếp lại): 11 chu kỳ"
      ],
      correct: 0,
      explanation: "• **Câu 37:** Với 7 lệnh (`$t3 = 1`, lặp 1 lần) và có Forwarding, chỉ duy nhất cặp Load-Use `lw $t2, 0($t1)` → `addi $t2, $t2, 2` bị 1 Stall ⇒ `5 + (7 - 1) + 1 = 12` chu kỳ.\n• **Câu 39:** Nếu dời lệnh độc lập `addi $t3, $t3, -1` lên chen vào ngay sau `lw $t2, 0($t1)` (trước `addi $t2, $t2, 2`), Load-Use Stall biến mất hoàn toàn ⇒ số chu kỳ nhỏ nhất còn `5 + (7 - 1) = 11` chu kỳ!\n• *(Ghi chú Câu 35: đoạn mã có 4 cặp RAW liền kề gây stall khi không có forwarding là `I1→I2 ($t1)`, `I2→I3 ($t2)`, `I3→I4 ($t2)`, `I6→I7 ($t3)`, cộng thêm cặp phụ thuộc tĩnh khoảng cách 2 là `I3→I5 ($t2)`.)*",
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
      prompt: "**Ôn tập CO2008 (Mục 3.3) & Chapter 4 (Slide 70–71 — Branch Hazards):**\nXét đoạn chương trình MIPS chạy trên Pipeline 5 tầng (quyết định rẽ nhánh tại tầng **MEM**):\n```mips\n    beq $s1, $s2, L1\n    and $s1, $s2, $s3\n    add $t3, $s3, $s4\n    sub $s3, $s3, $s4\nL1: lw  $t4, 24($s1)\n```\nNếu dùng chiến lược \"luôn đoán không rẽ nhánh (Predict Not-Taken)\" và nhánh thực tế **CÓ xảy ra (Taken)**, phải hủy bỏ (Flush) bao nhiêu lệnh đã nạp nhầm? Và bộ dự đoán động **2-bit** ưu việt hơn bộ **1-bit** ở điểm nào?",
      choices: [
        "Flush 3 lệnh (IF, ID, EX); Bộ 2-bit phải đoán sai 2 lần liên tiếp mới đổi hướng dự đoán (giảm lỗi lặp vòng)",
        "Flush 1 lệnh; Bộ 2-bit tốn ít phần cứng hơn bộ 1-bit",
        "Flush 4 lệnh; Bộ 2-bit không bao giờ đoán sai",
        "Không cần Flush vì Forwarding Unit tự xử lý được Control Hazard"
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
      prompt: "**Review Final (Trần Ngọc Thịnh) — Pipelining Q1 & Q2:**\nTrong các kiểu phụ thuộc dữ liệu giữa hai lệnh: **RAW** (Read-After-Write), **WAR** (Write-After-Read), **WAW** (Write-After-Write), và **RAR** (Read-After-Read) — ví dụ chuỗi lệnh:\n```mips\nsub $s2, $s1, $s3\nand $s7, $s2, $s5\nor  $s8, $s6, $s2\nadd $s0, $s2, $s2\n```\nLoại nào **KHÔNG** bao giờ là Hazard, và trong MIPS Pipeline 5 tầng thực thi theo thứ tự (in-order), loại nào thực sự gây Data Hazard?",
      choices: [
        "RAR không bao giờ là hazard; trong MIPS 5-stage in-order chỉ có RAW gây Data Hazard (WAR/WAW là phụ thuộc tên)",
        "RAW không phải hazard; chỉ có WAW gây Data Hazard",
        "Cả RAW, WAR, WAW và RAR đều gây Data Hazard trên MIPS 5 tầng",
        "WAR không thể loại bỏ bằng đổi tên thanh ghi (Register Renaming)"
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
      prompt: "**Thông tin sau dùng cho các câu hỏi từ 3 đến 4**\n\nMột hệ thống máy tính có CPU quản lý không gian bộ nhớ `32 bits`, sử dụng `128 KB` bộ nhớ đệm với block có kích thước `32 bytes`. Cấu hình theo `4-way set associative`.\n\n- **Câu 3 (L.O.4):** Xác định độ rộng của trường tag, index, offset:\n- **Câu 4 (L.O.4):** Khi CPU truy xuất ô nhớ tại địa chỉ `19012021` (DEC) xác định giá trị của trường tag, index, offset:",
      choices: [
        "Câu 3: 17-10-5 | Câu 4: 580, 205, 21",
        "Câu 3: 17-12-3 | Câu 4: 190, 120, 21",
        "Câu 3: 15-12-5 | Câu 4: 580, 822, 5",
        "Câu 3: 19-10-3 | Câu 4: 12802, 257, 1"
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
      prompt: "**The following values are used for Question 30 to Question 37:**\n\nAssume that a main memory has 32-bit byte address. A `64 KB` cache consists of `4-word` blocks.\n\n- **Question 31:** If the cache uses “direct mapped”, how many bits are the tag field?\n- **Question 32:** How many memory bits do we need to use to build in the direct mapped cache?\n- **Question 37:** How many memory bits do we need to use to build the 4-way set associative cache? *(và số bit trường Tag của 4-way)*",
      choices: [
        "Direct-Mapped: Tag=16, 593,920 bits (580 Kbit) | 4-way: Tag=18, 602,112 bits (588 Kbit)",
        "Direct-Mapped: Tag=14, 524,288 bits (512 Kbit) | 4-way: Tag=16, 593,920 bits (580 Kbit)",
        "Direct-Mapped: Tag=16, 643,072 bits (628 Kbit) | 4-way: Tag=28, 643,072 bits (628 Kbit)",
        "Direct-Mapped: Tag=17, 598,016 bits (584 Kbit) | 4-way: Tag=19, 606,208 bits (592 Kbit)"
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
      prompt: "Một hệ thống máy tính MIPS 32bit, CPU định địa chỉ theo 1 byte, mỗi lần truy xuất 4 byte, tần số hoạt động 2GHz. Bộ nhớ đệm có dung lượng 1MB, mỗi line có kích thước 64 byte.\n\n**Câu 32:** Giả sử bộ nhớ đệm được thiết kế theo phương pháp direct-mapped, ban đầu bộ nhớ đệm rỗng, CPU truy xuất các ô nhớ có địa chỉ `100, 104, 112, 160, 164, 196, 207, 208, 220, 222`. **Hit rate** tương ứng chuỗi truy xuất trên:",
      choices: [
        "7/10 (70%)",
        "6/10 (60%)",
        "5/10 (50%)",
        "4/10 (40%)"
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
      prompt: "Consider a system with a 32-bit memory address. The system has a cache with a total capacity of 16 KB and a block size of 32 bytes.\n\nIn a 4-way set associative cache, if the processor accesses memory location `0x00401A5C`, what is the value of the `Index` field?",
      choices: [
        "18",
        "82",
        "210",
        "128"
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
      prompt: "**The following parameters are used for the three last questions of the test:**\n\nA CPU functions at `4 GHz` with a base CPI `1`. Assume that the L1 cache miss rate per instruction is `2%`. The accessing time of the main memory is `100 ns`. The L2 cache miss rate per instruction is `0.5%` while accessing time of L2 is `5ns`.\n\n- **Question 38:** What is the average CPI if the L2 cache is removed?\n- **Question 39:** What is the L2 miss penalty?\n- **Question 40:** What is the average CPI when both L1 and L2 are used?",
      choices: [
        "Q38: CPI = 9 | Q39: 400 cycles | Q40: CPI = 3.4",
        "Q38: CPI = 5 | Q39: 200 cycles | Q40: CPI = 2.4",
        "Q38: CPI = 9 | Q39: 400 cycles | Q40: CPI = 1.4",
        "Q38: CPI = 8 | Q39: 400 cycles | Q40: CPI = 3.0"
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
      prompt: "**Thông tin sau dùng cho các câu hỏi từ 5 đến 6**\n\nMột bộ xử lý hoạt động với xung clock có tần số `4 GHz`, sử dụng bộ nhớ đệm lệnh có tỉ lệ trật là `5%`, bộ nhớ đệm dữ liệu có tỉ lệ trật là `10%`. Cho biết CPI khi trúng `100%` là `2`, các lệnh truy xuất dữ liệu chiếm tỉ lệ `25%`, thao tác chép một khối từ bộ nhớ chính vào đệm tiêu tốn mất `40.5 ns`.\n\n- **Câu 5 (L.O.4):** Tính CPI trung bình khi không dùng bộ nhớ đệm\n- **Câu 6 (L.O.4):** Tính CPI trung bình khi dùng bộ nhớ đệm.",
      choices: [
        "Câu 5 (không dùng bộ nhớ đệm): 204.5 | Câu 6 (dùng bộ nhớ đệm): 14.15",
        "Câu 5 (không dùng bộ nhớ đệm): 162 | Câu 6 (dùng bộ nhớ đệm): 14.15",
        "Câu 5 (không dùng bộ nhớ đệm): 204.5 | Câu 6 (dùng bộ nhớ đệm): 52.625",
        "Câu 5 (không dùng bộ nhớ đệm): 162 | Câu 6 (dùng bộ nhớ đệm): 52.625"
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
      prompt: "**Review Final (Trần Ngọc Thịnh) — Virtual Memory (Q5–Q9):**\nTrong hệ thống bộ nhớ ảo (Virtual Memory), chức năng chính của **TLB** (Translation Lookaside Buffer) là gì, và khi xảy ra **TLB Miss** thì có chắc chắn xảy ra **Page Fault** không?",
      choices: [
        "TLB tăng tốc dịch địa chỉ ảo → vật lý; khi TLB Miss thì CÓ THỂ hoặc KHÔNG xảy ra Page Fault",
        "TLB tăng tốc truy xuất đĩa cứng; khi TLB Miss chắc chắn xảy ra Page Fault",
        "TLB lưu dữ liệu của trang vật lý; khi TLB Miss không bao giờ xảy ra Page Fault",
        "TLB là tên gọi khác của L2 Cache; Page Fault chính là Cache Miss"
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
      prompt: "**Following data is used for questions from 9 to 10:**\n\nGiven the following memory locations/cells, as depicted in Figure 1, used in a standard MIPS-based system:\n\n| Address | `8` | `9` | `10` | `11` |\n| :--- | :---: | :---: | :---: | :---: |\n| **Memory (8..11)** | `0x12` | `0x34` | `0x56` | `0x78` |\n| **Memory (12..15)** | `0x9A` | `0xBC` | `0xDE` | `0xF0` |\n| **Address** | `12` | `13` | `14` | `15` |\n\nAssume that the `$s0` register stores value of `8`.\n\n- **Question 9:** What is the value of the `$t0` register after the instruction `lb $t0, 6($s0)` is executed?\n- **Question 10:** What is the value of the `$t1` register after the instruction `lui $t1, 4($s0)` is executed?",
      choices: [
        "$t0 = 0xFFFFFFDE; lui $t1, 4($s0) → Compile error",
        "$t0 = 0x000000DE; $t1 = 0x9ABC0000",
        "$t0 = 0xFFFFFFF0; lui $t1, 4($s0) hợp lệ",
        "$t0 = 0x0000DEF0; lỗi thực thi vì lệch biên"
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
      prompt: "**Dữ liệu sau dùng cho các câu hỏi từ 20 đến 22:** Cho hình ảnh một số ô nhớ trong bộ nhớ của kiến trúc MIPS chuẩn (Big-Endian) như sau:\n\n| Địa chỉ | 8 | 9 | 10 | 11 |\n|---|---|---|---|---|\n| **Giá trị** | `0x12` | `0x34` | `0x56` | `0x78` |\n\n| Địa chỉ | 12 | 13 | 14 | 15 |\n|---|---|---|---|---|\n| **Giá trị** | `0x9A` | `0xBC` | `0xDE` | `0xF0` |\n\nBiết rằng thanh ghi `$s0` mang giá trị `8`.\n- **Câu 20.** Hãy cho biết giá trị thanh ghi `$t0` là bao nhiêu sau khi thực thi lệnh `lh $t0, 6($s0)`?\n- **Câu 21.** Hãy cho biết giá trị thanh ghi `$t0` là bao nhiêu sau khi thực thi lệnh `lw $t0, 6($s0)`?",
      choices: [
        "Câu 20: 0xFFFFDEF0 | Câu 21: Lệnh trên bị lỗi vì $s0 + 6 không chia hết cho 4",
        "Câu 20: 0x0000F0DE | Câu 21: 0xDEF0",
        "Câu 20: Lệnh trên bị lỗi vì $s0 + 6 không chia hết cho 4 | Câu 21: 0xFFFFDEF0",
        "Câu 20: 0x0000DEF0 | Câu 21: Chưa thể xác định vì chưa biết giá trị hai ô nhớ có địa chỉ 16 và 17"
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
      prompt: "**Câu 31 (L.O.2):** Cho biết giá trị `0x00CA2021` lưu tại địa chỉ `0x10000000` theo kiểu little-endian. Hỏi giá trị tại ô nhớ có địa chỉ `0x10000003` là bao nhiêu?",
      choices: [
        "0x00",
        "0xCA",
        "0x20",
        "0x21"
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
      prompt: "**Đoạn chương trình sau dùng cho các câu hỏi từ 28 đến 30**\n\n```mips\n0x40000000        jal  funcX\n0x40000004        addi $v0, $zero, 10   # terminate program\n0x40000008        syscall\n0x4000000C funcX: addi $a0, $a0, 1\n0x40000010        jr   $ra\n```\n\nBiết rằng đoạn code trên bắt đầu từ địa chỉ `0x40000000`.\n\n- **Câu 28 (L.O.2):** Xác định giá trị thanh ghi `$ra` khi chương trình thực thi xong lệnh ở dòng thứ 1?\n- **Câu 29 (L.O.2):** Xác định giá trị thanh ghi `PC` (program counter) khi chương trình thực thi xong lệnh ở dòng thứ 1?\n- **Câu 30 (L.O.2):** Xác định giá trị thanh ghi `PC` (program counter) khi chương trình thực thi xong lệnh ở dòng thứ 5?",
      choices: [
        "Câu 28: $ra = 0x40000004 | Câu 29: PC = 0x4000000C | Câu 30: PC = 0x40000004",
        "Câu 28: $ra = 0x40000000 | Câu 29: PC = 0x4000000C | Câu 30: PC = 0x40000008",
        "Câu 28: $ra = 0x40000004 | Câu 29: PC = 0x40000004 | Câu 30: PC = 0x40000010",
        "Câu 28: $ra = 0x4000000C | Câu 29: PC = 0x40000004 | Câu 30: PC = 0x40000000"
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
      prompt: "- **Question 13:** Which is decimal value of the IEEE 754 single precision `0x40C80000`?\n- **Question 14:** Which is the IEEE 754 single precision representation of `12.625`?",
      choices: [
        "0x40C80000 = 6.25 | 12.625 = 0x414A0000",
        "0x40C80000 = 6.50 | 12.625 = 0x41480000",
        "0x40C80000 = 3.125 | 12.625 = 0x40CA0000",
        "0x40C80000 = 12.5 | 12.625 = 0x414A8000"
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
      prompt: "- **Câu 23 (L.O.3):** Lưu trữ 64 bit nào sau đây không phải của số chính xác kép IEEE-754 hợp lệ (NaN - not a number):\n- **Câu 24 (L.O.3):** Lưu trữ dạng chính xác đơn IEEE-754 của số `20` là:\n- **Câu 25 (L.O.3):** Phép toán nào tương đương với việc đổi dấu số chính xác đơn IEEE-754 ?",
      choices: [
        "Câu 23: 0x7FFF7FFF7FFF7FFF | Câu 24: 0x41A00000 | Câu 25: XOR 0x80000000",
        "Câu 23: 0x001F001F001F001F | Câu 24: 0x40A00000 | Câu 25: OR 0x80000000",
        "Câu 23: 0x3FFF3FFF3FFF3FFF | Câu 24: 0x20000000 | Câu 25: NOR 0x7FFFFFFF",
        "Câu 23: A, B, C đều sai | Câu 24: 0x41A00000 | Câu 25: A, B, C đều sai"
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
      prompt: "**Following data is used for questions from 11 to 12:**\n\nExecute the following MIPS instructions with a MIPS processor:\n\n```mips\nlui  $t0, 0\nori  $t0, $t0, 7\nlui  $t1, 0\nori  $t1, $t1, 2\ndiv  $t0, $t1\nmfhi $s0\nmflo $s1\n```\n\n- **Question 11:** What is the value of the `$s0` register?\n- **Question 12:** What is the value of the `$s1` register?",
      choices: [
        "$s0 = 1 (số dư từ HI), $s1 = 3 (thương từ LO)",
        "$s0 = 3 (thương từ HI), $s1 = 1 (số dư từ LO)",
        "$s0 = 3, $s1 = 5",
        "$s0 = 0, $s1 = 3"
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
      prompt: "**Thông tin sau dùng cho các câu hỏi từ 19 đến 22**\n\nĐoạn chương trình gồm `1000` lệnh trong đó lệnh load/store chiếm `40%`, lệnh jump chiếm `20%`, `10%` lệnh rẽ nhánh, còn lại là các lệnh về đại số. Biết CPI của lệnh load/store là `3.5`, lệnh jump là `1`, lệnh rẽ nhánh là `2.5` và lệnh đại số là `3`. Biết máy tính có tần số hoạt động là `2 GHz`.\n\n- **Câu 19 (L.O.1):** Tính thời gian thực thi của đoạn chương trình trên?\n- **Câu 20 (L.O.1):** Phải cải tiến CPI của lệnh load/store thành bao nhiêu để chương trình chạy nhanh gấp `2.5x` ?\n- **Câu 21 (L.O.1):** Tính CPI trung bình của đoạn chương trình trên?\n- **Câu 22 (L.O.1):** Người ta tiến hành cải tiến lệnh load/store sao cho CPI của nó giảm đi một nửa. Tính speedup của hệ thống (speedup được tính bằng tỉ lệ giữa thời gian thực thi cũ và mới)?",
      choices: [
        "Câu 19: 1375 ns | Câu 20: Tất cả đều sai (không khả thi, CPI mới < 0) | Câu 21: 2.75 | Câu 22: ≈ 1.34",
        "Câu 19: 2750 ns | Câu 20: 1.5 | Câu 21: 2.35 | Câu 22: ≈ 1.75",
        "Câu 19: 2750 ns | Câu 20: 2.0 | Câu 21: 2.75 | Câu 22: ≈ 1.34",
        "Câu 19: 1375 ns | Câu 20: 2.5 | Câu 21: 1.75 | Câu 22: ≈ 1.00"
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
      prompt: "**The following values are used for Question 3 to Question 5:**\n\nAssume that a program consists of $200 \\times 10^6$ floating point (FP) instructions, $100 \\times 10^6$ integer instructions, $80 \\times 10^6$ data transfer instructions, and $40 \\times 10^6$ branch instructions. CPIs of instruction types are `2`, `1`, `4`, and `2`, respectively.\n\n- **Question 3:** What is average CPI of the above program?\n- **Question 4:** By how much must we improve the CPI of FP instructions if we want the program to run `1.5×` faster?",
      choices: [
        "Q3: ≈ 2.14 (15/7) | Q4: newCPI(FP) = 0.5",
        "Q3: 2.25 | Q4: newCPI(FP) = 1.0",
        "Q3: ≈ 2.14 (15/7) | Q4: newCPI(FP) = 1.25",
        "Q3: 2.50 | Q4: Không thể đạt 1.5×"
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
