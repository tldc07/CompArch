/* ==========================================================================
   Computer Architecture Visual Studio — 2 Full Gemini-Authored Mock Final Exams
   (2 × 30 = 60 Verified MCQ Questions across all 9 CO2007 / CO2008 Modules)
   Explicitly labeled as Gemini-generated practice papers (NOT official HCMUT exams).
   Every numeric, binary, hex, IEEE 754, Cache, Branch & Pipeline answer has been
   programmatically verified against MIPSCore, CacheMemoryEngine & ArithmeticPerfEngine.
   Zero-build, 100% file:// safe IIFE exposing window.GeminiMockExams.
   ========================================================================== */
(function (global) {
  'use strict';

  const MOCK_SETS = [
    {
      id: 'mock_gemini_1',
      name: '✨ Đề thi thử Cuối kỳ #1 — Chuẩn cấu trúc CO2007/2008 (Gemini tạo)',
      badge: '✨ Do Gemini tạo',
      durationMin: 75,
      description: '30 câu trắc nghiệm bao phủ cân đối toàn bộ 9 chuyên đề từ Chương 1 đến Chương 6 (Hiệu suất, MIPS ISA, Mã máy 32-bit, Bù 2/IEEE 754, Single-Cycle, Critical Path, Forwarding/Load-Use, Branch 2-bit, Cache/AMAT/VM/Chip Select).'
    },
    {
      id: 'mock_gemini_2',
      name: '✨ Đề thi thử Cuối kỳ #2 — Nâng cao & Bẫy tính toán (Gemini tạo)',
      badge: '✨ Do Gemini tạo',
      durationMin: 75,
      description: '30 câu trắc nghiệm chuyên sâu thiên về trace tay & các bẫy đề thi HCMUT (Amdahl cận trần, Little/Big-Endian, Stack Frame, Overflow, Double Data Hazard, Code Scheduling, 1-bit vs 2-bit, Cache L1+L2 Local/Global & Memory Banks).'
    }
  ];

  const S1 = '✨ Đề thi thử do Gemini biên soạn — Mock Final #1 (không phải đề thi thật HCMUT)';
  const S2 = '✨ Đề thi thử do Gemini biên soạn — Mock Final #2 Nâng cao (không phải đề thi thật HCMUT)';

  const MOCK_QUESTIONS = [
    /* ======================================================================
       MOCK FINAL #1 (30 QUESTIONS: m1-q01 .. m1-q30)
       ====================================================================== */
    {
      id: 'm1-q01', examSet: 'mock_gemini_1', topic: 'perf', lo: 'L.O.1',
      source: S1,
      title: 'Tính CPU Time từ IC, CPI trung bình và tần số xung nhịp',
      prompt: 'Một chương trình có tổng số lệnh thực thi $IC = 6\\times 10^8$, $CPI_{\\text{tb}} = 1.5$ chạy trên CPU có tần số $f = 3\\text{ GHz}$. Thời gian thực thi CPU ($T_{\\text{CPU}}$) của chương trình là:',
      choices: ['0.20 giây', '0.30 giây', '0.45 giây', '0.90 giây'],
      correct: 1,
      explanation: '$T_{\\text{CPU}} = \\frac{IC \\times CPI}{f} = \\frac{6\\times 10^8 \\times 1.5}{3\\times 10^9} = \\frac{9\\times 10^8}{3\\times 10^9} = \\mathbf{0.30\\text{ giây}}$.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_clc' }
    },
    {
      id: 'm1-q02', examSet: 'mock_gemini_1', topic: 'perf', lo: 'L.O.1',
      source: S1,
      title: 'Tính CPI có trọng số của hỗn hợp 3 nhóm lệnh',
      prompt: 'Một chương trình gồm **50% lệnh ALU** ($CPI = 1$), **30% lệnh Load/Store** ($CPI = 4$) và **20% lệnh rẽ nhánh** ($CPI = 2$). Giá trị $CPI$ trung bình của chương trình bằng:',
      choices: ['1.90', '2.10', '2.30', '2.50'],
      correct: 1,
      explanation: '$CPI_{\\text{tb}} = 0.50 \\times 1 + 0.30 \\times 4 + 0.20 \\times 2 = 0.5 + 1.2 + 0.4 = \\mathbf{2.10}$.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_clc' }
    },
    {
      id: 'm1-q03', examSet: 'mock_gemini_1', topic: 'perf', lo: 'L.O.1',
      source: S1,
      title: 'Áp dụng Định luật Amdahl tăng tốc bộ nhân phần cứng',
      prompt: 'Một chương trình chạy hết **100 giây**, trong đó các phép nhân chiếm **60 giây**. Nếu cải tiến bộ nhân chạy nhanh hơn **4 lần** (phần còn lại không đổi), thời gian chạy mới và hệ số tăng tốc toàn chương trình lần lượt là:',
      choices: ['55 giây · 1.82×', '40 giây · 2.50×', '65 giây · 1.54×', '25 giây · 4.00×'],
      correct: 0,
      explanation: '$T_{\\text{mới}} = (100 - 60) + \\frac{60}{4} = 40 + 15 = \\mathbf{55\\text{ s}}$. Hệ số tăng tốc $S = \\frac{100}{55} \\approx \\mathbf{1.82\\times}$.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_2002' }
    },
    {
      id: 'm1-q04', examSet: 'mock_gemini_1', topic: 'isa', lo: 'L.O.2',
      source: S1,
      title: 'Lưu trữ Word 32-bit theo chuẩn Little-Endian',
      prompt: 'Thanh ghi `$t0` chứa giá trị `0x12345678` và được ghi vào bộ nhớ tại địa chỉ `0x10010000` bằng lệnh `sw $t0, 0($s0)` trên máy **Little-Endian**. Giá trị 1 byte tại địa chỉ **`0x10010000`** và **`0x10010003`** lần lượt là:',
      choices: ['0x12 và 0x78', '0x78 và 0x12', '0x56 và 0x34', '0x78 và 0x56'],
      correct: 1,
      explanation: 'Theo **Little-Endian**, byte trọng số thấp nhất (**LSB = `0x78`**) nằm ở địa chỉ thấp nhất `0x10010000`, còn byte cao nhất (**MSB = `0x12`**) nằm ở địa chỉ cao nhất `0x10010003`.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'endian', wordHex: '0x12345678', baseAddr: '0x10010000', endian: 'little', wordEndian: 'little', op: 'lw', offset: 0 }
    },
    {
      id: 'm1-q05', examSet: 'mock_gemini_1', topic: 'isa', lo: 'L.O.2',
      source: S1,
      title: 'So sánh lbu (Zero-Extend) và lb (Sign-Extend)',
      prompt: 'Ô nhớ tại địa chỉ `0x10010000` lưu 1 byte là **`0x9A`**. Sau khi thực hiện lần lượt `lb $t1, 0($s0)` và `lbu $t2, 0($s0)` (với `$s0 = 0x10010000`), giá trị 32-bit trong `$t1` và `$t2` lần lượt là:',
      choices: [
        '`$t1 = 0x0000009A` và `$t2 = 0xFFFFFF9A`',
        '`$t1 = 0xFFFFFF9A` và `$t2 = 0x0000009A`',
        '`$t1 = 0xFFFFFF9A` và `$t2 = 0xFFFFFF9A`',
        '`$t1 = 0x0000009A` và `$t2 = 0x0000009A`'
      ],
      correct: 1,
      explanation: 'Byte `0x9A = 1001 1010₂` có bit dấu bằng `1`. Lệnh `lb` mở rộng dấu (**Sign-Extend**) nên chèn toàn bit `1` thành **`0xFFFFFF9A`**, còn `lbu` mở rộng số 0 (**Zero-Extend**) thành **`0x0000009A`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'endian', wordHex: '0x0000009A', baseAddr: '0x10010000', endian: 'little', wordEndian: 'little', op: 'lb', offset: 0 }
    },
    {
      id: 'm1-q06', examSet: 'mock_gemini_1', topic: 'isa', lo: 'L.O.2',
      source: S1,
      title: 'Quy ước sử dụng Stack khi hàm không phải lá gọi hàm con',
      prompt: 'Khi một hàm MIPS (non-leaf procedure) cần gọi tiếp một hàm con bằng lệnh `jal`, thanh ghi nào **bắt buộc phải được lưu vào Stack** trước khi gọi `jal` để sau đó có thể quay về hàm cha ban đầu?',
      choices: ['`$t0`', '`$v0`', '`$ra`', '`$zero`'],
      correct: 2,
      explanation: 'Lệnh `jal` luôn ghi đè địa chỉ trả về mới (`PC + 4`) vào thanh ghi **`$ra` (`$31`)**. Nếu hàm hiện tại không đẩy `$ra` cũ lên Stack trước khi gọi `jal`, nó sẽ mất vĩnh viễn địa chỉ quay về hàm cha!\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'stack', step: 0 }
    },
    {
      id: 'm1-q07', examSet: 'mock_gemini_1', topic: 'isa', lo: 'L.O.2',
      source: S1,
      title: 'Truy cập phần tử mảng số nguyên int A[k] trong MIPS',
      prompt: 'Cho mảng `int A[]` (mỗi phần tử 4 byte) có địa chỉ gốc lưu trong `$s0`, và chỉ số `k` lưu trong `$t0`. Đoạn lệnh MIPS nào tải đúng phần tử **`A[k]`** vào thanh ghi `$t1`?',
      choices: [
        '`add $t2, $s0, $t0` rồi `lw $t1, 0($t2)`',
        '`sll $t2, $t0, 2` → `add $t2, $s0, $t2` → `lw $t1, 0($t2)`',
        '`srl $t2, $t0, 2` → `add $t2, $s0, $t2` → `lw $t1, 0($t2)`',
        '`lw $t1, $t0($s0)`'
      ],
      correct: 1,
      explanation: 'Mỗi số `int` chiếm 4 byte nên độ lệch byte là `4 × k`, tính nhanh bằng **`sll $t2, $t0, 2`**, sau đó cộng địa chỉ gốc `$s0` rồi mới `lw $t1, 0($t2)`.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'endian', wordHex: '0x0000002A', baseAddr: '0x10010000', endian: 'little', wordEndian: 'little', op: 'lw', offset: 0 }
    },
    {
      id: 'm1-q08', examSet: 'mock_gemini_1', topic: 'decoder', lo: 'L.O.2',
      source: S1,
      title: 'Mã hóa lệnh R-type add $s2, $t1, $s0 sang hệ Hex 32-bit',
      prompt: 'Biết `$s0 = 16`, `$s2 = 18`, `$t1 = 9`, `opcode(add) = 0`, `funct(add) = 0x20 (32)`. Mã máy 32-bit dạng Hex của lệnh **`add $s2, $t1, $s0`** là:',
      choices: ['`0x01309020`', '`0x02124820`', '`0x01289020`', '`0x01309022`'],
      correct: 0,
      explanation: 'R-type: `op=000000 (0)`, `rs=$t1=01001 (9)`, `rt=$s0=10000 (16)`, `rd=$s2=10010 (18)`, `shamt=00000`, `funct=100000 (0x20)` → `0000 0001 0011 0000 1001 0000 0010 0000₂ =` **`0x01309020`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x01309020' }
    },
    {
      id: 'm1-q09', examSet: 'mock_gemini_1', topic: 'decoder', lo: 'L.O.2',
      source: S1,
      title: 'Giải mã lệnh I-type 0x8E6A0018 sang hợp ngữ MIPS',
      prompt: 'Biết `opcode = 0x23 (35)` là `lw`, `$s3 = 19`, `$t2 = 10`. Mã máy 32-bit **`0x8E6A0018`** tương ứng với lệnh MIPS nào?',
      choices: [
        '`sw $t2, 24($s3)`',
        '`lw $t2, 24($s3)`',
        '`lw $s3, 24($t2)`',
        '`lw $t2, 18($s3)`'
      ],
      correct: 1,
      explanation: '`0x8E6A0018 = 100011 | 10011 | 01010 | 0000000000011000`: `op = 0x23 (lw)`, `rs = 19 ($s3)`, `rt = 10 ($t2)`, `imm = 0x0018 = 24` ⇒ **`lw $t2, 24($s3)`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x8E6A0018' }
    },
    {
      id: 'm1-q10', examSet: 'mock_gemini_1', topic: 'decoder', lo: 'L.O.2',
      source: S1,
      title: 'Tính địa chỉ đích của lệnh beq theo PC-Relative Addressing',
      prompt: 'Lệnh `beq $t0, $t1, Loop` nằm tại địa chỉ **`PC = 0x00400020`** có trường `immediate = 6`. Nếu điều kiện nhánh đúng (`$t0 == $t1`), giá trị `PC` tiếp theo sẽ là:',
      choices: ['`0x00400026`', '`0x00400038`', '`0x0040003C`', '`0x0040002A`'],
      correct: 2,
      explanation: 'Công thức PC-Relative: $\\text{Target} = (PC + 4) + (\\text{imm} \\times 4) = \\text{0x00400024} + 24 = \\text{0x00400024} + \\text{0x18} =$ **`0x0040003C`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x11090006' }
    },
    {
      id: 'm1-q11', examSet: 'mock_gemini_1', topic: 'ieee754', lo: 'L.O.2',
      source: S1,
      title: 'Phát hiện tràn số (Overflow) trên số nguyên có dấu 8-bit Bù 2',
      prompt: 'Trên hệ số nguyên có dấu **8-bit Bù 2** (miền biểu diễn `[-128, +127]`), phép tính nào sau đây **GÂY RA TRÀN SỐ (Overflow)**?',
      choices: [
        '`(-90) + (+40)`',
        '`(-70) + (-65)`',
        '`(-90) - (-40)`',
        '`(+100) + (-50)`'
      ],
      correct: 1,
      explanation: '`(-70) + (-65) = -135 < -128` vượt biên âm 8-bit (cộng hai số âm nhưng kết quả bị đảo thành số dương `+121`), do đó **gây tràn số**! Ba phép còn lại đều cho kết quả nằm trong `[-128, +127]`.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'arith', title: 'Kiểm tra Tràn số 8-bit Bù 2', a: -70, b: -65, op: 'add', bits: 8 }
    },
    {
      id: 'm1-q12', examSet: 'mock_gemini_1', topic: 'ieee754', lo: 'L.O.2',
      source: S1,
      title: 'Biểu diễn số thực -18.625 theo chuẩn IEEE 754 Single Precision (32-bit)',
      prompt: 'Biểu diễn nhị phân 32-bit (dạng Hex) của số thực **`-18.625`** theo chuẩn **IEEE 754 Single Precision** là:',
      choices: ['`0xC1950000`', '`0x41950000`', '`0xC1940000`', '`0xC1850000`'],
      correct: 0,
      explanation: '• Dấu âm ⇒ `S = 1`.\n• $18.625_{10} = 10010.101_2 = 1.0010101_2 \\times 2^4$.\n• `Exp = 4 + 127 = 131 = 10000011₂`; `Frac = 0010101 0000...`.\n• Ghép 32 bit: `1 10000011 00101010000000000000000₂ =` **`0xC1950000`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'ieee754', decimal: -18.625, precision: 32 }
    },
    {
      id: 'm1-q13', examSet: 'mock_gemini_1', topic: 'ieee754', lo: 'L.O.2',
      source: S1,
      title: 'Giải mã chuỗi Hex IEEE 754 0x422E0000 sang thập phân',
      prompt: 'Số thực chuẩn IEEE 754 32-bit có mã Hex **`0x422E0000`** mang giá trị thập phân bằng:',
      choices: ['`+21.75`', '`+43.5`', '`+42.75`', '`-43.5`'],
      correct: 1,
      explanation: '`0x422E0000 = 0 | 10000100 | 010111000...`: `S = 0 (+)` · `Exp = 132 ⇒ e = 132 - 127 = 5` · `1.010111₂ × 2⁵ = 101011.1₂ = 32 + 8 + 2 + 1 + 0.5 =` **`+43.5`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'ieee754', hex: '0x422E0000' }
    },
    {
      id: 'm1-q14', examSet: 'mock_gemini_1', topic: 'ieee754', lo: 'L.O.2',
      source: S1,
      title: 'Thanh ghi HI và LO sau lệnh div trong MIPS',
      prompt: 'Giả sử `$s0 = 23` và `$s1 = 5`. Sau khi thực thi lệnh `div $s0, $s1`, muốn lấy **thương (`4`)** vào `$t0` và **số dư (`3`)** vào `$t1`, ta dùng cặp lệnh nào?',
      choices: [
        '`mfhi $t0` và `mflo $t1`',
        '`mflo $t0` và `mfhi $t1`',
        '`lw $t0, LO` và `lw $t1, HI`',
        '`add $t0, $lo, $zero` và `add $t1, $hi, $zero`'
      ],
      correct: 1,
      explanation: 'Theo quy ước phần cứng MIPS, lệnh `div` luôn lưu **Thương (Quotient)** vào **`LO`** (đọc bằng `mflo`) và **Số dư (Remainder)** vào **`HI`** (đọc bằng `mfhi`).\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'arith', title: 'Phép chia nguyên HI / LO', a: 23, b: 5, op: 'add', bits: 8 }
    },
    {
      id: 'm1-q15', examSet: 'mock_gemini_1', topic: 'single-cycle', lo: 'L.O.3',
      source: S1,
      title: 'Tổ hợp tín hiệu điều khiển của lệnh lw trên Single-Cycle Datapath',
      prompt: 'Trên bộ xử lý MIPS Single-Cycle chuẩn, khi thực thi lệnh **`lw $t0, 16($s1)`**, giá trị của bộ 7 tín hiệu `(RegDst, ALUSrc, MemtoReg, RegWrite, MemRead, MemWrite, Branch)` là:',
      choices: [
        '`(1, 0, 0, 1, 0, 0, 0)`',
        '`(0, 1, 1, 1, 1, 0, 0)`',
        '`(X, 1, X, 0, 0, 1, 0)`',
        '`(0, 1, 0, 1, 1, 0, 0)`'
      ],
      correct: 1,
      explanation: 'Với `lw`: ghi vào `rt` (`RegDst=0`), dùng offset 16-bit (`ALUSrc=1`), chọn dữ liệu từ Data Memory (`MemtoReg=1`), có ghi thanh ghi (`RegWrite=1`), có đọc RAM (`MemRead=1`), không ghi RAM (`MemWrite=0`), không rẽ nhánh (`Branch=0`).\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'single-cycle', code: 'lw $t0, 16($s1)' }
    },
    {
      id: 'm1-q16', examSet: 'mock_gemini_1', topic: 'single-cycle', lo: 'L.O.3',
      source: S1,
      title: 'Hỏng tín hiệu RegDst bị kẹt cố định ở 0 (Stuck-at-0)',
      prompt: 'Giả sử mạch Single-Cycle bị lỗi phần cứng làm tín hiệu **`RegDst` bị kẹt cố định ở `0`**. Nhóm lệnh nào sau đây bị **hỏng hoàn toàn** khi thực thi?',
      choices: [
        'Lệnh `lw`',
        'Lệnh `sw`',
        'Nhóm lệnh R-type (`add`, `sub`, `and`, `or`, `slt`)',
        'Lệnh `beq`'
      ],
      correct: 2,
      explanation: '`lw` vốn cần `RegDst = 0`, còn `sw` và `beq` có `RegWrite = 0` (`RegDst = X`) nên vẫn chạy đúng. Chỉ có **nhóm lệnh R-type** cần `RegDst = 1` để chọn thanh ghi đích `rd`; khi kẹt ở `0`, chúng sẽ ghi nhầm kết quả vào thanh ghi nguồn `rt`!\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'single-cycle', code: 'add $s2, $s0, $s1' }
    },
    {
      id: 'm1-q17', examSet: 'mock_gemini_1', topic: 'single-cycle', lo: 'L.O.3',
      source: S1,
      title: 'Giải mã 2 cấp: ALUOp và ALUCtrl của lệnh beq',
      prompt: 'Trong bộ điều khiển 2 cấp của MIPS Single-Cycle, khi gặp lệnh **`beq`**, Main Control xuất `ALUOp` bằng bao nhiêu và ALU Control xuất 4 bit `ALUCtrl` ứng với phép toán nào?',
      choices: [
        '`ALUOp = 00` → `ALUCtrl = 0010` (ADD)',
        '`ALUOp = 01` → `ALUCtrl = 0110` (SUB)',
        '`ALUOp = 10` → `ALUCtrl = 0111` (SLT)',
        '`ALUOp = 01` → `ALUCtrl = 0000` (AND)'
      ],
      correct: 1,
      explanation: 'Lệnh `beq` cần so sánh `$rs == $rt` bằng cách trừ hai thanh ghi và kiểm tra cờ `Zero == 1`, nên Main Control xuất **`ALUOp = 01`** và ALU Control xuất **`0110` (SUB)**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'single-cycle', code: 'beq $t0, $t1, 2' }
    },
    {
      id: 'm1-q18', examSet: 'mock_gemini_1', topic: 'timing', lo: 'L.O.3',
      source: S1,
      title: 'Tính chu kỳ Single-Cycle & Pipeline từ độ trễ 5 tầng phần cứng',
      prompt: 'Một CPU MIPS có độ trễ các khối: `I-Mem = 250 ps`, `Regs = 150 ps`, `ALU = 200 ps`, `D-Mem = 300 ps` (các khối khác `0 ps`). Chu kỳ đồng hồ tối thiểu của **Single-Cycle** và **Pipeline 5 tầng** lần lượt là:',
      choices: [
        '900 ps và 250 ps',
        '1050 ps và 300 ps',
        '900 ps và 300 ps',
        '1050 ps và 250 ps'
      ],
      correct: 1,
      explanation: '• Single-Cycle (theo Critical Path của `lw`): `250 (I-Mem) + 150 (Regs Read) + 200 (ALU) + 300 (D-Mem) + 150 (Regs WB) =` **`1050 ps`**.\n• Pipeline 5 tầng (theo tầng chậm nhất): $\\max(250, 150, 200, 300, 150) =$ **`300 ps`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'hcmut_ch4' }
    },
    {
      id: 'm1-q19', examSet: 'mock_gemini_1', topic: 'timing', lo: 'L.O.3',
      source: S1,
      title: 'Thời gian thực thi 100 lệnh trên Pipeline 5 tầng (không Hazard)',
      prompt: 'Một CPU Pipeline 5 tầng có chu kỳ $T_{\\text{pipe}} = 200\\text{ ps}$. Tổng thời gian để hoàn thành một chương trình gồm **100 lệnh độc lập** (0 Stall) là:',
      choices: ['20,000 ps', '20,800 ps', '21,000 ps', '100,000 ps'],
      correct: 1,
      explanation: 'Số chu kỳ cần thiết là $k + N - 1 = 5 + 100 - 1 = 104$ chu kỳ ⇒ Thời gian thực thi $= 104 \\times 200 =$ **`20,800 ps`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'hcmut_ch4' }
    },
    {
      id: 'm1-q20', examSet: 'mock_gemini_1', topic: 'timing', lo: 'L.O.3',
      source: S1,
      title: 'Phân biệt Latency và Throughput của Pipelining',
      prompt: 'Phát biểu nào sau đây là **CHÍNH XÁC** về tác dụng của kiến trúc Pipeline 5 tầng so với Single-Cycle?',
      choices: [
        'Pipeline giúp giảm độ trễ (Latency) của từng lệnh đơn lẻ xuống gấp 5 lần.',
        'Pipeline không giảm độ trễ của một lệnh đơn lẻ, mà làm tăng thông lượng (Throughput) lệnh hoàn thành.',
        'Pipeline loại bỏ hoàn toàn nhu cầu dùng thanh ghi đường ống giữa các tầng.',
        'Pipeline luôn nhanh hơn Single-Cycle ngay cả khi chỉ thực thi đúng 1 lệnh.'
      ],
      correct: 1,
      explanation: 'Pipelining cho nhiều lệnh gối đầu nhau nên tăng mạnh **Throughput** (số lệnh xong/giây), nhưng bản thân một lệnh đơn lẻ đi qua 5 nhịp cân bằng thường có **Latency** dài hơn cả Single-Cycle!\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'exam_201' }
    },
    {
      id: 'm1-q21', examSet: 'mock_gemini_1', topic: 'pipeline', lo: 'L.O.3',
      source: S1,
      title: 'Đếm số chu kỳ thực thi khi TẮT vs BẬT Forwarding',
      prompt: 'Xét đoạn mã 3 lệnh sau trên MIPS Pipeline 5 tầng (Register File ghi nửa đầu / đọc nửa sau chu kỳ):\n```mips\nadd $s0, $t0, $t1\nsub $t2, $s0, $t3\nand $t4, $t2, $s0\n```\nTổng số chu kỳ cần thiết khi **TẮT Forwarding** và khi **BẬT Forwarding** lần lượt là:',
      choices: ['9 CC và 7 CC', '11 CC và 7 CC', '11 CC và 8 CC', '10 CC và 7 CC'],
      correct: 1,
      explanation: '• **TẮT Forwarding:** `sub` chờ `$s0` tốn 2 Stall, `and` chờ `$t2` tốn thêm 2 Stall ⇒ tổng `4 Stalls`, hoàn thành trong `5 + 3 - 1 + 4 =` **`11 CC`**.\n• **BẬT Forwarding:** cả `$s0` và `$t2` đều được forward từ `EX/MEM` và `MEM/WB` ⇒ `0 Stall`, hoàn thành trong `5 + 3 - 1 =` **`7 CC`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'add $s0, $t0, $t1\nsub $t2, $s0, $t3\nand $t4, $t2, $s0', forwarding: false, targetCycle: 4 }
    },
    {
      id: 'm1-q22', examSet: 'mock_gemini_1', topic: 'forwarding', lo: 'L.O.3',
      source: S1,
      title: 'Xác định mã ForwardA / ForwardB cho EX Hazard và MEM Hazard',
      prompt: 'Trong đoạn mã `sub $s0, $t0, $t1` → `and $t2, $t3, $s0` → `or $t4, $s0, $t5` trên Pipeline có Forwarding, ở chu kỳ lệnh **`and`** đang ở tầng `EX` và chu kỳ lệnh **`or`** đang ở tầng `EX`, các tín hiệu Forwarding nào được bật lần lượt?',
      choices: [
        '`ForwardA = 10` (cho `and`) và `ForwardB = 01` (cho `or`)',
        '`ForwardB = 10` (cho `and`) và `ForwardA = 01` (cho `or`)',
        '`ForwardB = 01` (cho `and`) và `ForwardA = 10` (cho `or`)',
        '`ForwardA = 01` (cho `and`) và `ForwardB = 10` (cho `or`)'
      ],
      correct: 1,
      explanation: '• Trong `and $t2, $t3, $s0`, `$s0` là toán hạng thứ hai (`rt`) lấy từ `EX/MEM` ⇒ **`ForwardB = 10`**.\n• Trong `or $t4, $s0, $t5`, `$s0` là toán hạng thứ nhất (`rs`) lấy từ `MEM/WB` ⇒ **`ForwardA = 01`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'sub $s0, $t0, $t1\nand $t2, $t3, $s0\nor $t4, $s0, $t5', forwarding: true, targetCycle: 4 }
    },
    {
      id: 'm1-q23', examSet: 'mock_gemini_1', topic: 'pipeline', lo: 'L.O.3',
      source: S1,
      title: 'Số chu kỳ cho chuỗi có Load-Use Hazard khi đã bật Forwarding',
      prompt: 'Xét chuỗi 4 lệnh trên MIPS Pipeline 5 tầng **có Forwarding đầy đủ**:\n```mips\nlw  $t0, 0($s0)\nadd $t1, $t0, $s1\nsub $t2, $t1, $s2\nor  $t3, $t2, $t0\n```\nTổng số chu kỳ Stall và tổng số chu kỳ hoàn thành cả 4 lệnh là:',
      choices: ['0 Stall · 8 CC', '1 Stall · 9 CC', '2 Stalls · 10 CC', '1 Stall · 8 CC'],
      correct: 1,
      explanation: 'Cặp `lw $t0` → `add $t1, $t0, $s1` tạo ra đúng **1 Load-Use Stall** (sau đó `MEM/WB → EX` forward `$t0`). Các phụ thuộc còn lại (`$t1`, `$t2`) đều là R-type → R-type nên được forward với 0 Stall. Tổng: `5 + 4 - 1 + 1 =` **`9 CC`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'lw $t0, 0($s0)\nadd $t1, $t0, $s1\nsub $t2, $t1, $s2\nor $t3, $t2, $t0', forwarding: true, targetCycle: 4 }
    },
    {
      id: 'm1-q24', examSet: 'mock_gemini_1', topic: 'forwarding', lo: 'L.O.3',
      source: S1,
      title: 'Thao tác phần cứng của Hazard Detection Unit khi gặp Load-Use',
      prompt: 'Khi **Hazard Detection Unit** tại tầng `ID` phát hiện Load-Use Hazard, tổ hợp 3 tác động nào được thực hiện trong chu kỳ đó?',
      choices: [
        'Tăng `PC + 8`, xóa `IF/ID`, đặt `RegWrite = 1` vào `ID/EX`',
        'Đóng băng `PCWrite = 0`, đóng băng `IF/ID.Write = 0`, và đặt các tín hiệu điều khiển vào `ID/EX` bằng `0` (tạo `nop`)',
        'Flush sạch cả `IF/ID`, `ID/EX` và `EX/MEM`',
        'Dừng xung nhịp của tầng `MEM` và `WB` lại 1 chu kỳ'
      ],
      correct: 1,
      explanation: 'Để chèn 1 Bubble giữa `lw` (ở `EX`) và lệnh sau (ở `ID`), phần cứng giữ nguyên `PC` và `IF/ID` (`PCWrite = 0`, `IF/ID.Write = 0`), đồng thời bơm `0` vào các tín hiệu điều khiển của `ID/EX` để tạo bong bóng `nop` trong khi `lw` tiếp tục trôi sang `MEM`.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'lw $s0, 20($t1)\nand $t2, $s0, $t3', forwarding: true, targetCycle: 4 }
    },
    {
      id: 'm1-q25', examSet: 'mock_gemini_1', topic: 'branch', lo: 'L.O.3',
      source: S1,
      title: 'So sánh độ chính xác 2-bit vs 1-bit Branch Predictor trên chuỗi T,T,N,T,T,N,T,T',
      prompt: 'Xét chuỗi kết quả nhánh thực tế **`T, T, N, T, T, N, T, T`** (8 lần). Nếu bộ **2-bit** khởi tạo ở `11` (Strongly Taken) và bộ **1-bit** khởi tạo ở `1` (Taken), độ chính xác lần lượt của bộ 2-bit và 1-bit là:',
      choices: ['75% và 50%', '75% và 75%', '62.5% và 50%', '87.5% và 62.5%'],
      correct: 0,
      explanation: '• **2-bit (init `11`):** Chỉ sai đúng 2 lần gặp `N` (tụt `11 → 10` rồi lần kế gặp `T` đoán đúng ngay và lên `11`) ⇒ đúng **6/8 = 75%**.\n• **1-bit (init `1`):** Mỗi lần gặp `N` bị sai kép (sai ở `N` rồi lật sang `0` nên sai tiếp ở `T` ngay sau đó) ⇒ sai 4 lần, đúng **4/8 = 50%**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'branch', outcomes: 'T,T,N,T,T,N,T,T', bits: 2, initState: 3 }
    },
    {
      id: 'm1-q26', examSet: 'mock_gemini_1', topic: 'branch', lo: 'L.O.3',
      source: S1,
      title: 'Tác động của Branch Misprediction lên CPI thực tế',
      prompt: 'Một chương trình có **25% là lệnh rẽ nhánh**. Bộ dự đoán động đạt độ chính xác **88%** và mỗi lần đoán sai chịu phạt **2 chu kỳ** (Branch Penalty = 2). Nếu $CPI_{\\text{base}} = 1.0$, giá trị $CPI$ sau khi cộng phạt rẽ nhánh là:',
      choices: ['1.06', '1.12', '1.24', '1.44'],
      correct: 0,
      explanation: 'Tỉ lệ đoán sai $= 1 - 0.88 = 0.12$. Do đó $\\Delta CPI_{\\text{branch}} = 0.25 \\times 0.12 \\times 2 = 0.06$ ⇒ $CPI = 1.0 + 0.06 =$ **`1.06`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'branch', outcomes: 'T,T,T,T,N,T,T,T,T,N', bits: 2, initState: 3 }
    },
    {
      id: 'm1-q27', examSet: 'mock_gemini_1', topic: 'cache', lo: 'L.O.4',
      source: S1,
      title: 'Tách bit Tag | Index | Offset cho Cache Direct-Mapped 64 KB',
      prompt: 'Một bộ Cache **Direct-Mapped** dung lượng **64 KB**, kích thước khối **32 B**, dùng địa chỉ byte **32-bit**. Số bit của bộ `(Tag, Index, Offset)` lần lượt là:',
      choices: ['`(15, 12, 5)`', '`(16, 11, 5)`', '`(17, 10, 5)`', '`(16, 10, 6)`'],
      correct: 1,
      explanation: '• $C = 64\\text{ KB} = 2^{16}\\text{ B}$, $B = 32\\text{ B} = 2^5\\text{ B}$ ⇒ Số Block (= Số Set) $= 2^{16} / 2^5 = 2^{11}$.\n• `Offset = 5 bit`, `Index = 11 bit`, `Tag = 32 - 11 - 5 = 16 bit` ⇒ **`(16, 11, 5)`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'cache', addrBits: 32, cacheSizeBytes: 65536, blockSizeBytes: 32, mapping: 'direct', sampleAddr: '0x00123456', traceAddrs: '0,4,16,64,0,16' }
    },
    {
      id: 'm1-q28', examSet: 'mock_gemini_1', topic: 'cache', lo: 'L.O.4',
      source: S1,
      title: 'Trace Cache Direct-Mapped 64 B (Block 16 B) với chuỗi 6 địa chỉ',
      prompt: 'Cho Cache Direct-Mapped ban đầu rỗng, dung lượng **64 B**, kích thước khối **16 B** (gồm 4 Set: `0..3`). CPU truy xuất lần lượt các địa chỉ byte: **`0, 4, 16, 64, 0, 16`**. Tổng số lần **Hit** và **Miss** là:',
      choices: ['1 Hit · 5 Misses', '2 Hits · 4 Misses', '3 Hits · 3 Misses', '4 Hits · 2 Misses'],
      correct: 1,
      explanation: '• `0` (Set 0, Tag 0) → **MISS**\n• `4` (Set 0, Tag 0 — chung Block với 0!) → **HIT**\n• `16` (Set 1, Tag 0) → **MISS**\n• `64` (Set 0, Tag 1 — đẩy Block 0 ra!) → **MISS**\n• `0` (Set 0, Tag 0 — Conflict Miss!) → **MISS**\n• `16` (Set 1, Tag 0 — vẫn còn!) → **HIT**\n⇒ **2 Hits · 4 Misses**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'cache', addrBits: 32, cacheSizeBytes: 64, blockSizeBytes: 16, mapping: 'direct', sampleAddr: '64', traceAddrs: '0,4,16,64,0,16' }
    },
    {
      id: 'm1-q29', examSet: 'mock_gemini_1', topic: 'cache', lo: 'L.O.4',
      source: S1,
      title: 'Tính AMAT cho hệ thống Cache 1 cấp',
      prompt: 'Một hệ thống bộ nhớ có thời gian hit L1 là **1.5 ns**, tỉ lệ trượt L1 là **4%** và Miss Penalty từ RAM là **80 ns**. Giá trị **AMAT** (Average Memory Access Time) là:',
      choices: ['3.20 ns', '4.70 ns', '5.50 ns', '4.20 ns'],
      correct: 1,
      explanation: '$\\text{AMAT} = t_{\\text{hit}} + MR \\times \\text{Penalty} = 1.5 + 0.04 \\times 80 = 1.5 + 3.2 =$ **`4.70 ns`**.\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'cache-perf', preset: 'exam201_clc' }
    },
    {
      id: 'm1-q30', examSet: 'mock_gemini_1', topic: 'cache', lo: 'L.O.4',
      source: S1,
      title: 'So sánh số Page Fault của LRU với chuỗi truy cập trang (3 Frames)',
      prompt: 'Hệ thống Bộ nhớ Ảo có **3 khung trang vật lý (Frames)** ban đầu trống. Với chuỗi truy cập số trang **`2, 3, 2, 1, 5, 2, 4, 5, 3, 2, 5, 2`** (12 truy cập), thuật toán thay trang **LRU** gây ra bao nhiêu **Page Fault**?',
      choices: ['6 Page Faults', '7 Page Faults', '8 Page Faults', '9 Page Faults'],
      correct: 1,
      explanation: 'Lần vết 3 khung với LRU: `2(F) 3(F) 2(H) 1(F) 5(F,đổi 3) 2(H) 4(F,đổi 1) 5(H) 3(F,đổi 2) 2(F,đổi 4) 5(H) 2(H)` ⇒ **5 Hits và 7 Page Faults** (tốt hơn FIFO bị tới 9 Page Faults).\n\n*(Đề thi thử #1 do Gemini biên soạn.)*',
      simConfig: { mode: 'vm', pages: '2,3,2,1,5,2,4,5,3,2,5,2', frames: 3, algo: 'LRU' }
    },

    /* ======================================================================
       MOCK FINAL #2 — ADVANCED & EXAM TRAPS (30 QUESTIONS: m2-q01 .. m2-q30)
       ====================================================================== */
    {
      id: 'm2-q01', examSet: 'mock_gemini_2', topic: 'perf', lo: 'L.O.1',
      source: S2,
      title: 'Bẫy cận trần của Định luật Amdahl',
      prompt: 'Trong một chương trình, phần xử lý đồ họa chiếm **75%** tổng thời gian thực thi. Dù bạn nâng cấp GPU nhanh lên **vô cực lần ($s \\to \\infty$)** thì toàn bộ chương trình cũng **KHÔNG THỂ** chạy nhanh hơn quá bao nhiêu lần?',
      choices: ['2.5×', '4.0×', '5.0×', '7.5×'],
      correct: 1,
      explanation: 'Cận trần Amdahl khi $s \\to \\infty$: $S_{\\max} = \\frac{1}{1 - f} = \\frac{1}{1 - 0.75} = \\frac{1}{0.25} =$ **`4.0×`** (25% phần tuần tự không cải tiến được vẫn luôn nằm đó!).\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_2002' }
    },
    {
      id: 'm2-q02', examSet: 'mock_gemini_2', topic: 'perf', lo: 'L.O.1',
      source: S2,
      title: 'Bẫy so sánh hiệu suất giữa 2 trình biên dịch (Compiler A vs B)',
      prompt: 'Cùng chạy trên 1 CPU tần số $2\\text{ GHz}$: Compiler A sinh $10^9$ lệnh với $CPI = 1.2$; Compiler B sinh $0.8 \\times 10^9$ lệnh với $CPI = 1.6$. Nhận xét nào đúng?',
      choices: [
        'Compiler A nhanh hơn Compiler B (0.60 s so với 0.64 s)',
        'Compiler B nhanh hơn Compiler A vì sinh ít lệnh hơn 20%',
        'Hai trình biên dịch cho thời gian chạy hoàn toàn bằng nhau',
        'Không đủ dữ kiện để so sánh vì chưa biết ISA'
      ],
      correct: 0,
      explanation: '• Compiler A: $T_A = \\frac{10^9 \\times 1.2}{2\\times 10^9} = \\mathbf{0.60\\text{ s}}$.\n• Compiler B: $T_B = \\frac{0.8\\times 10^9 \\times 1.6}{2\\times 10^9} = \\mathbf{0.64\\text{ s}}$.\nBẫy kinh điển: Ít lệnh hơn chưa chắc nhanh hơn nếu $CPI$ tăng mạnh!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_clc' }
    },
    {
      id: 'm2-q03', examSet: 'mock_gemini_2', topic: 'perf', lo: 'L.O.1',
      source: S2,
      title: 'Tìm CPI mục tiêu để giữ thời gian chạy không đổi khi giảm xung nhịp',
      prompt: 'Một CPU giảm xung nhịp từ **4 GHz** xuống **3.2 GHz** để tiết kiệm điện (giữ nguyên số lệnh $IC$). Nếu $CPI$ ban đầu là **2.0**, thì $CPI$ mới tối đa phải giảm xuống bao nhiêu để **thời gian thực thi không bị chậm đi**?',
      choices: ['1.40', '1.60', '1.75', '1.80'],
      correct: 1,
      explanation: 'Để $T_{\\text{mới}} = T_{\\text{cũ}}$ với $IC$ không đổi: $\\frac{CPI_{\\text{mới}}}{3.2} = \\frac{2.0}{4.0} \\Rightarrow CPI_{\\text{mới}} = 2.0 \\times 0.8 =$ **`1.60`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'amdahl', preset: 'exam201_clc' }
    },
    {
      id: 'm2-q04', examSet: 'mock_gemini_2', topic: 'isa', lo: 'L.O.2',
      source: S2,
      title: 'Bẫy đọc lại cùng vùng nhớ theo Big-Endian vs Little-Endian',
      prompt: 'Bốn byte liên tiếp tại địa chỉ `0x1000..0x1003` lần lượt là `0xAA, 0xBB, 0xCC, 0xDD`. Nếu CPU **Big-Endian** và CPU **Little-Endian** cùng thực hiện `lw $t0, 0($s0)` (với `$s0 = 0x1000`), giá trị `$t0` trên hai máy lần lượt là:',
      choices: [
        '`0xAABBCCDD` (Big) và `0xDDCCBBAA` (Little)',
        '`0xDDCCBBAA` (Big) và `0xAABBCCDD` (Little)',
        '`0xAABBCCDD` trên cả hai máy',
        '`0xBBAA DDCC` (Big) và `0xCCDD AABB` (Little)'
      ],
      correct: 0,
      explanation: '• **Big-Endian** đặt byte ở địa chỉ nhỏ nhất (`0xAA`) làm MSB ⇒ **`0xAABBCCDD`**.\n• **Little-Endian** đặt byte ở địa chỉ nhỏ nhất (`0xAA`) làm LSB ⇒ **`0xDDCCBBAA`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'endian', wordHex: '0xAABBCCDD', baseAddr: '0x1000', endian: 'big', wordEndian: 'big', op: 'lw', offset: 0 }
    },
    {
      id: 'm2-q05', examSet: 'mock_gemini_2', topic: 'isa', lo: 'L.O.2',
      source: S2,
      title: 'Kiểm tra Alignment cho lệnh lw và lh trong MIPS',
      prompt: 'Trong kiến trúc MIPS có yêu cầu **Alignment (căn lề bộ nhớ)**, địa chỉ nào sau đây là **HỢP LỆ cho lệnh `lh` (load halfword 2 byte)** nhưng **GÂY LỖI Alignment cho lệnh `lw` (load word 4 byte)**?',
      choices: ['`0x10010000`', '`0x10010002`', '`0x10010003`', '`0x10010008`'],
      correct: 1,
      explanation: '`lh` đòi hỏi địa chỉ chia hết cho 2 (bit cuối = 0), còn `lw` đòi hỏi chia hết cho 4 (2 bit cuối = `00`). Địa chỉ **`0x10010002`** chia hết cho 2 nhưng không chia hết cho 4!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'endian', wordHex: '0x12345678', baseAddr: '0x10010000', endian: 'little', wordEndian: 'little', op: 'lh', offset: 2 }
    },
    {
      id: 'm2-q06', examSet: 'mock_gemini_2', topic: 'isa', lo: 'L.O.2',
      source: S2,
      title: 'Thay đổi của con trỏ Stack $sp khi gọi đệ quy 3 cấp',
      prompt: 'Một hàm đệ quy MIPS dành **12 byte** khung Stack ở đầu hàm (`addi $sp, $sp, -12`) để lưu `$ra`, `$a0`, `$s0`. Nếu `$sp` ban đầu bằng `0x7FFFF000` và hàm tự gọi đệ quy sâu **3 lần liên tiếp** (chưa `jr $ra`), giá trị `$sp` tại tầng sâu nhất là:',
      choices: ['`0x7FFFF024`', '`0x7FFFEFDC`', '`0x7FFFEFF4`', '`0x7FFFEFD0`'],
      correct: 1,
      explanation: 'Stack MIPS mọc xuống địa chỉ thấp! 3 lần trừ 12 byte $= 36\\text{ byte} = \\text{0x24}$ ⇒ `0x7FFFF000 - 0x24 =` **`0x7FFFEFDC`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'stack', step: 1 }
    },
    {
      id: 'm2-q07', examSet: 'mock_gemini_2', topic: 'isa', lo: 'L.O.2',
      source: S2,
      title: 'Phân biệt Caller-Saved ($t0-$t9) và Callee-Saved ($s0-$s7)',
      prompt: 'Theo quy ước gọi hàm chuẩn MIPS (Calling Convention), nếu hàm con (`callee`) muốn sử dụng tạm thời thanh ghi **`$s2`** bên trong thân hàm của nó thì ai có trách nhiệm lưu và khôi phục `$s2` qua Stack?',
      choices: [
        'Hàm gọi (`caller`) phải tự lưu `$s2` trước khi `jal`.',
        'Hàm con (`callee`) bắt buộc phải lưu `$s2` vào Stack ở đầu hàm và khôi phục lại trước khi `jr $ra`.',
        'Không ai cần lưu vì phần cứng tự sao lưu `$s0..$s7` khi gặp `jal`.',
        'Chỉ cần lưu nếu hàm con có lệnh đệ quy.'
      ],
      correct: 1,
      explanation: 'Nhóm `$s0..$s7` là **Callee-Saved (Saved Registers)**: hàm con nếu đụng tới chúng bắt buộc phải lưu vào Stack ở prologue và khôi phục ở epilogue để hàm gọi yên tâm giá trị `$s` được bảo toàn!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'stack', step: 0 }
    },
    {
      id: 'm2-q08', examSet: 'mock_gemini_2', topic: 'decoder', lo: 'L.O.2',
      source: S2,
      title: 'Bẫy mã hóa lệnh dịch trái sll $t3, $s1, 4 (chú ý trường rs = 0!)',
      prompt: 'Biết `$s1 = 17`, `$t3 = 11`, `opcode(sll) = 0`, `funct(sll) = 0`. Trong định dạng R-type của lệnh **`sll $t3, $s1, 4`**, nguồn `$s1` nằm ở trường nào và mã Hex 32-bit của lệnh là bao nhiêu?',
      choices: [
        'Trường `rs` · `0x02205900`',
        'Trường `rt` · `0x00115900`',
        'Trường `rt` · `0x00115804`',
        'Trường `rs` · `0x00115900`'
      ],
      correct: 1,
      explanation: 'Bẫy kinh điển của lệnh dịch `sll`/`srl`: trường `rs = 0`, thanh ghi nguồn `$s1 (17)` nằm ở **`rt`**, đích `$t3 (11)` ở `rd`, số bit dịch `4` ở `shamt` ⇒ `000000 | 00000 | 10001 | 01011 | 00100 | 000000 =` **`0x00115900`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x00115900' }
    },
    {
      id: 'm2-q09', examSet: 'mock_gemini_2', topic: 'decoder', lo: 'L.O.2',
      source: S2,
      title: 'Mã hóa hằng số âm trong lệnh I-type sw $t0, -8($sp)',
      prompt: 'Biết `opcode(sw) = 0x2B (43)`, `$sp = 29`, `$t0 = 8`. Mã máy 32-bit dạng Hex của lệnh **`sw $t0, -8($sp)`** là:',
      choices: ['`0xAFA80008`', '`0xAFA8FFF8`', '`0xAF08FFF8`', '`0x8FA8FFF8`'],
      correct: 1,
      explanation: '`op = 101011 (0x2B)`, `rs = $sp = 11101 (29)`, `rt = $t0 = 01000 (8)`, `imm = -8` (16-bit bù 2) `= 0xFFF8` ⇒ ghép lại: `1010 1111 1010 1000 1111 1111 1111 1000₂ =` **`0xAFA8FFF8`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0xAFA8FFF8' }
    },
    {
      id: 'm2-q10', examSet: 'mock_gemini_2', topic: 'decoder', lo: 'L.O.2',
      source: S2,
      title: 'Bẫy lệnh Jump (Pseudo-Direct Addressing) nối 4 bit cao của PC+4',
      prompt: 'Lệnh `j Target` nằm tại **`PC = 0x10000000`** có trường `addr26 = 0x00100020`. Địa chỉ đích 32-bit mà `PC` sẽ nhảy tới là:',
      choices: ['`0x00400080`', '`0x10400080`', '`0x10100020`', '`0x10400020`'],
      correct: 1,
      explanation: 'Công thức Pseudo-Direct: `(PC + 4)[31:28] || (addr26 << 2) = 0x1 || (0x00100020 << 2) = 0x1 || 0x0400080 =` **`0x10400080`**! Rất dễ quên nối 4 bit cao `0x1` của `PC + 4`.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x08100020' }
    },
    {
      id: 'm2-q11', examSet: 'mock_gemini_2', topic: 'ieee754', lo: 'L.O.2',
      source: S2,
      title: 'Sự khác biệt duy nhất giữa lệnh add và addu trong MIPS',
      prompt: 'Khi cộng hai thanh ghi `$s0` và `$s1`, sự khác biệt duy nhất giữa lệnh **`add`** và lệnh **`addu`** trong phần cứng MIPS là:',
      choices: [
        '`addu` không dùng mạch cộng bù 2 mà dùng mạch cộng dấu–độ lớn.',
        '`add` kích hoạt ngoại lệ (Exception) khi tràn số có dấu, còn `addu` bỏ qua tràn số.',
        '`addu` luôn xóa bit dấu (bit 31) của kết quả về 0.',
        '`addu` chạy nhanh hơn `add` 1 chu kỳ đồng hồ.'
      ],
      correct: 1,
      explanation: 'Cả `add` và `addu` đều dùng chung một mạch cộng nhị phân và sinh ra **cùng một dãy 32 bit kết quả**; điểm khác biệt duy nhất là `add` ném ngoại lệ tràn số (Overflow Exception) còn `addu` thì bỏ qua.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'arith', title: 'add vs addu & Tràn số', a: 80, b: 60, op: 'add', bits: 8 }
    },
    {
      id: 'm2-q12', examSet: 'mock_gemini_2', topic: 'ieee754', lo: 'L.O.2',
      source: S2,
      title: 'Biểu diễn số thực nhỏ -0.375 theo chuẩn IEEE 754 32-bit',
      prompt: 'Mã Hex 32-bit chuẩn IEEE 754 Single Precision của số **`-0.375`** là:',
      choices: ['`0x3EC00000`', '`0xBEC00000`', '`0xBF400000`', '`0xBE400000`'],
      correct: 1,
      explanation: '• $0.375 = \\frac{3}{8} = 0.011_2 = 1.1_2 \\times 2^{-2}$.\n• `S = 1`, `Exp = -2 + 127 = 125 = 01111101₂`, `Frac = 1000...`.\n• Ghép 32 bit: `1 01111101 1000000...₂ = 1011 1110 1100 0000 ... =` **`0xBEC00000`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'ieee754', decimal: -0.375, precision: 32 }
    },
    {
      id: 'm2-q13', examSet: 'mock_gemini_2', topic: 'ieee754', lo: 'L.O.2',
      source: S2,
      title: 'Nhận diện các trạng thái đặc biệt trong chuẩn IEEE 754',
      prompt: 'Trong chuẩn IEEE 754 32-bit, mã Hex **`0xFF800000`** và **`0x7FC00001`** lần lượt biểu diễn hai giá trị đặc biệt nào?',
      choices: [
        '`+∞` và `Denormalized`',
        '`-∞` và `NaN`',
        '`NaN` và `-∞`',
        '`-0.0` và `+∞`'
      ],
      correct: 1,
      explanation: '• `0xFF800000`: `S = 1`, `Exp = 255 (toàn 1)`, `Frac = 0` ⇒ **`-∞`**.\n• `0x7FC00001`: `S = 0`, `Exp = 255 (toàn 1)`, `Frac ≠ 0` ⇒ **`NaN` (Not a Number)**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'ieee754', hex: '0xFF800000' }
    },
    {
      id: 'm2-q14', examSet: 'mock_gemini_2', topic: 'ieee754', lo: 'L.O.2',
      source: S2,
      title: 'Bẫy dịch phải số học sra vs dịch phải logic srl cho số âm',
      prompt: 'Thanh ghi `$t0` đang chứa `-16` (`0xFFFFFFF0`). Muốn chia nhanh số có dấu `-16` cho `4` để thu được **`-4`**, ta phải dùng lệnh nào?',
      choices: [
        '`srl $t1, $t0, 2` (chèn bit 0 bên trái)',
        '`sra $t1, $t0, 2` (sao chép bit dấu bên trái)',
        '`sll $t1, $t0, 2`',
        'Cả `srl` và `sra` đều cho ra `-4`'
      ],
      correct: 1,
      explanation: '`srl` chèn bit `0` vào bên trái làm `-16` biến thành số dương khổng lồ `0x3FFFFFFC`! Chỉ có **`sra` (Shift Right Arithmetic)** giữ nguyên bit dấu `1` ở bên trái mới cho ra `0xFFFFFFFC = -4`.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'arith', title: 'Số học có dấu Bù 2', a: -16, b: 4, op: 'add', bits: 8 }
    },
    {
      id: 'm2-q15', examSet: 'mock_gemini_2', topic: 'single-cycle', lo: 'L.O.3',
      source: S2,
      title: 'Bẫy hỏng dây MemtoReg bị kẹt cố định ở 0 (Stuck-at-0)',
      prompt: 'Trên bộ xử lý MIPS Single-Cycle, nếu tín hiệu **`MemtoReg` bị kẹt cố định ở `0`**, lệnh nào sau đây bị **sai kết quả** khi chạy?',
      choices: [
        'Lệnh `add` và `sub`',
        'Lệnh `sw`',
        'Lệnh `lw` (ghi nhầm địa chỉ bộ nhớ vào thanh ghi thay vì dữ liệu từ RAM!)',
        'Lệnh `beq`'
      ],
      correct: 2,
      explanation: 'Khi `MemtoReg = 0`, bộ MUX cuối luôn nối thẳng đầu ra `ALU` về `Write Data` của Register File. Với `lw`, đầu ra ALU là **địa chỉ ô nhớ** chứ không phải dữ liệu đọc từ Data Memory nên `lw` bị sai hoàn toàn!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'single-cycle', code: 'lw $t0, 0($s0)' }
    },
    {
      id: 'm2-q16', examSet: 'mock_gemini_2', topic: 'single-cycle', lo: 'L.O.3',
      source: S2,
      title: 'Lệnh nào có giá trị Don\'t Care (X) ở CẢ RegDst lẫn MemtoReg?',
      prompt: 'Trong bảng chân trị Main Control của MIPS Single-Cycle, cặp lệnh nào có `RegDst = X` (Don\'t Care) **và đồng thời** `MemtoReg = X`?',
      choices: [
        '`add` và `lw`',
        '`sw` và `beq`',
        '`lw` và `sw`',
        '`add` và `beq`'
      ],
      correct: 1,
      explanation: 'Cả **`sw`** và **`beq`** đều có **`RegWrite = 0`** (không ghi vào Register File), nên ngõ ra của hai bộ MUX `RegDst` và `MemtoReg` hoàn toàn không được ghi nhận ⇒ đều là Don\'t Care (`X`).\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'single-cycle', code: 'sw $t0, 4($s0)' }
    },
    {
      id: 'm2-q17', examSet: 'mock_gemini_2', topic: 'single-cycle', lo: 'L.O.3',
      source: S2,
      title: 'Tại sao đường đi của lệnh ori phải mở rộng số 0 (Zero-Extend)?',
      prompt: 'Khác với `addi` và `lw` dùng khối Sign-Extend, lệnh logic tức thời **`ori $t0, $s0, 0x8001`** phải dùng **Zero-Extend** cho hằng số 16-bit là vì:',
      choices: [
        'Để tiết kiệm 16 cổng logic.',
        'Nếu Sign-Extend, bit 15 bằng `1` sẽ lan sang toàn bộ 16 bit cao thành `0xFFFF8001`, làm hỏng toàn bộ nửa trên của `$s0` khi OR!',
        'Vì lệnh `ori` thuộc định dạng J-type.',
        'Vì ALU không hỗ trợ phép OR 32-bit.'
      ],
      correct: 1,
      explanation: 'Với phép logic `ori`/`andi`, ta muốn giữ nguyên bản chất mặt nạ 16 bit thấp (`0x00008001`). Nếu mở rộng dấu sẽ tạo thành `0xFFFF8001`, khiến phép OR bật toàn bộ 16 bit cao của `$t0` lên `1`!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'decoder', hex: '0x340900FF' }
    },
    {
      id: 'm2-q18', examSet: 'mock_gemini_2', topic: 'timing', lo: 'L.O.3',
      source: S2,
      title: 'Bẫy cộng nhánh song song trong tầng ID',
      prompt: 'Tại tầng `ID`, quá trình đọc Register File mất `120 ps`, khối Control Unit giải mã `opcode` mất `60 ps` và khối Sign-Extend mất `20 ps` (ba khối hoạt động **song song** ngay sau `IF/ID`). Độ trễ tổng của tầng `ID` bằng:',
      choices: ['200 ps', '180 ps', '140 ps', '120 ps'],
      correct: 3,
      explanation: 'Vì cả 3 khối cùng nhận đầu vào từ `IF/ID` và chạy **đồng thời**, thời gian hoàn thành tầng `ID` lấy theo nhánh chậm nhất: $\\max(120, 60, 20) =$ **`120 ps`** (tuyệt đối không cộng dồn!).\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'test_115' }
    },
    {
      id: 'm2-q19', examSet: 'mock_gemini_2', topic: 'timing', lo: 'L.O.3',
      source: S2,
      title: 'Tính điểm hòa vốn N khi Pipeline có độ trễ thanh ghi đường ống',
      prompt: 'Một CPU Single-Cycle có $T_{\\text{single}} = 800\\text{ ps}$. Khi chuyển sang Pipeline 5 tầng với tầng chậm nhất `200 ps` và **độ trễ mỗi thanh ghi đường ống $T_{\\text{reg}} = 20\\text{ ps}$**, giá trị $T_{\\text{pipe}}$ và hệ số tăng tốc tiệm cận ($N \\to \\infty$) là:',
      choices: [
        '200 ps · 4.00×',
        '220 ps · 3.64×',
        '280 ps · 2.86×',
        '300 ps · 2.67×'
      ],
      correct: 1,
      explanation: '$T_{\\text{pipe}} = \\max(\\text{stages}) + T_{\\text{reg}} = 200 + 20 =$ **`220 ps`** ⇒ Speedup tiệm cận $= \\frac{800}{220} \\approx$ **`3.64×`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'exam_201' }
    },
    {
      id: 'm2-q20', examSet: 'mock_gemini_2', topic: 'timing', lo: 'L.O.3',
      source: S2,
      title: 'Cải tiến phần cứng nào giúp giảm T_pipe của Pipeline 5 tầng?',
      prompt: 'Cho độ trễ 5 tầng Pipeline lần lượt là `IF=250 ps`, `ID=150 ps`, `EX=200 ps`, `MEM=250 ps`, `WB=150 ps`. Nếu bạn **chỉ cải tiến riêng tầng `IF`** nhanh hơn `50 ps` (xuống `200 ps`), chu kỳ $T_{\\text{pipe}}$ mới sẽ bằng:',
      choices: ['200 ps', '225 ps', '250 ps (không giảm được ps nào!)', '150 ps'],
      correct: 2,
      explanation: 'Vì tầng **`MEM` vẫn đang mất `250 ps`**, nên $T_{\\text{pipe}} = \\max(200, 150, 200, 250, 150) =$ **`250 ps`**! Muốn giảm chu kỳ Pipeline, phải rút ngắn **tất cả** các tầng cùng đang giữ mức tối đa.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'timing', delayPreset: 'exam_151' }
    },
    {
      id: 'm2-q21', examSet: 'mock_gemini_2', topic: 'forwarding', lo: 'L.O.3',
      source: S2,
      title: 'Bẫy Double Data Hazard trong điều kiện RTL của Forwarding Unit',
      prompt: 'Xét 3 lệnh: `add $s1, $s1, $s2` → `add $s1, $s1, $s3` → `add $s1, $s1, $s4`. Khi lệnh thứ 3 ở tầng `EX`, cả `EX/MEM` lẫn `MEM/WB` đều có `RegWrite = 1` và `RegisterRd = $s1`. Forwarding Unit **bắt buộc** phải chọn:',
      choices: [
        '`ForwardA = 01` (lấy từ `MEM/WB`)',
        '`ForwardA = 10` (ưu tiên lấy từ `EX/MEM` — giá trị mới nhất)',
        '`ForwardA = 00` và chèn 1 Stall',
        'Cộng cả hai nguồn `EX/MEM` và `MEM/WB`'
      ],
      correct: 1,
      explanation: 'Trong **Double Data Hazard**, lệnh gần nhất đang ở `EX/MEM` giữ giá trị mới nhất của `$s1`, nên điều kiện RTL luôn ưu tiên **EX Hazard (`ForwardA = 10`)** và chặn MEM Hazard bằng vế `!(EX_MEM.RegWrite && ...)`.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'add $s1, $s1, $s2\nadd $s1, $s1, $s3\nadd $s1, $s1, $s4', forwarding: true, targetCycle: 5 }
    },
    {
      id: 'm2-q22', examSet: 'mock_gemini_2', topic: 'forwarding', lo: 'L.O.3',
      source: S2,
      title: 'Bẫy thiếu điều kiện RegisterRd != 0 trong Forwarding Unit',
      prompt: 'Nếu kỹ sư quên kiểm tra điều kiện **`EX_MEM.RegisterRd != 0`** trong Forwarding Unit, đoạn lệnh nào sau đây sẽ tính ra kết quả **SAI**?',
      choices: [
        '`add $t0, $s0, $s1` rồi `sub $t1, $t0, $s2`',
        '`addi $zero, $t0, 42` rồi `add $s1, $zero, $t1`',
        '`sw $t0, 0($s0)` rồi `lw $t1, 0($s0)`',
        '`beq $t0, $t1, L1` rồi `add $t2, $t3, $t4`'
      ],
      correct: 1,
      explanation: 'Lệnh `addi $zero, $t0, 42` có `RegWrite = 1` và kết quả ALU khác `0`. Nếu không chặn `RegisterRd != 0`, dây Forward sẽ bơm giá trị ALU đó vào lệnh sau khi nó đọc `$zero`, phá vỡ quy ước `$zero ≡ 0`!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'addi $zero, $t0, 42\nadd $s1, $zero, $t1', forwarding: true, targetCycle: 4 }
    },
    {
      id: 'm2-q23', examSet: 'mock_gemini_2', topic: 'pipeline', lo: 'L.O.3',
      source: S2,
      title: 'Tối ưu Code Scheduling triệt tiêu Load-Use Stall',
      prompt: 'Cho chuỗi: `(1) lw $t1, 0($s0)` · `(2) lw $t2, 4($s0)` · `(3) add $t3, $t1, $t2` · `(4) sw $t3, 8($s0)` · `(5) addi $s1, $s2, 10`. Đổi vị trí lệnh nào sau đây giúp **giảm từ 1 Stall xuống 0 Stall** mà vẫn đúng tuyệt đối logic?',
      choices: [
        'Đưa lệnh `(4) sw` lên đứng giữa `(2)` và `(3)`',
        'Đưa lệnh `(5) addi $s1, $s2, 10` lên đứng giữa `(2) lw $t2` và `(3) add $t3`',
        'Đổi chỗ `(1) lw $t1` và `(2) lw $t2`',
        'Đưa lệnh `(3) add` lên trước `(2) lw`'
      ],
      correct: 1,
      explanation: 'Lệnh `(5) addi $s1, $s2, 10` hoàn toàn **độc lập** với `$t1, $t2, $t3`. Đưa nó chen giữa `(2)` và `(3)` giúp lấp trọn khe chờ 1 chu kỳ của Load-Use Hazard, đưa Stall về **0**!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'lw $t1, 0($s0)\nlw $t2, 4($s0)\naddi $s1, $s2, 10\nadd $t3, $t1, $t2\nsw $t3, 8($s0)', forwarding: true, targetCycle: 5 }
    },
    {
      id: 'm2-q24', examSet: 'mock_gemini_2', topic: 'pipeline', lo: 'L.O.3',
      source: S2,
      title: 'Bẫy phụ thuộc lw → sw có cần Stall hay không?',
      prompt: 'Trên MIPS Pipeline 5 tầng có hỗ trợ **Forwarding từ `MEM/WB` sang ngõ dữ liệu ghi `D-Mem` của tầng `MEM` (MEM→MEM forwarding)**, xét 2 lệnh liên tiếp: `lw $t0, 0($s0)` theo sau bởi `sw $t0, 4($s0)`. Cần bao nhiêu chu kỳ Stall?',
      choices: [
        '0 Stall (vì `sw` chỉ cần giá trị `$t0` ở đầu tầng `MEM`, đúng lúc `lw` vừa đọc xong từ `MEM/WB`!)',
        '1 Stall giống như `lw` → `add`',
        '2 Stalls',
        '3 Stalls'
      ],
      correct: 0,
      explanation: 'Điểm tinh tế: `sw $t0, 4($s0)` dùng `$s0` ở `EX` để tính địa chỉ, còn giá trị **`$t0`** chỉ thực sự cần ở **tầng `MEM`** để ghi vào RAM — trùng khít thời điểm `lw` vừa có dữ liệu ở `MEM/WB` ⇒ chỉ cần 1 dây MEM→MEM forwarding là đạt **0 Stall**!\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'pipeline', code: 'lw $t0, 0($s0)\nsw $t0, 4($s0)', forwarding: true, targetCycle: 4 }
    },
    {
      id: 'm2-q25', examSet: 'mock_gemini_2', topic: 'branch', lo: 'L.O.3',
      source: S2,
      title: 'Trace bộ dự đoán 2-bit khởi tạo 01 trên chuỗi N,T,T,N,T,N,T,T',
      prompt: 'Một bộ dự đoán **2-bit Saturating Counter** khởi tạo ở trạng thái **`01` (Weakly Not-Taken)** gặp chuỗi thực tế **`N, T, T, N, T, N, T, T`** (8 lần). Số lần dự đoán đúng và trạng thái cuối cùng lần lượt là:',
      choices: [
        '2 lần đúng (25%) · Trạng thái cuối `11`',
        '4 lần đúng (50%) · Trạng thái cuối `11`',
        '3 lần đúng (37.5%) · Trạng thái cuối `10`',
        '5 lần đúng (62.5%) · Trạng thái cuối `11`'
      ],
      correct: 0,
      explanation: 'Trace từng bước từ `01`: `N(✓→00)`, `T(✕→01)`, `T(✕→10)`, `N(✕→01)`, `T(✕→10)`, `N(✕→01)`, `T(✕→10)`, `T(✓→11)` ⇒ Chỉ đúng **2/8 (25%)** và kết thúc ở trạng thái **`11`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'branch', outcomes: 'N,T,T,N,T,N,T,T', bits: 2, initState: 1 }
    },
    {
      id: 'm2-q26', examSet: 'mock_gemini_2', topic: 'branch', lo: 'L.O.3',
      source: S2,
      title: 'Vai trò của Branch Target Buffer (BTB) so với Branch History Table (BHT)',
      prompt: 'Tại sao một CPU có **BHT** đoán đúng nhánh `Taken` ngay ở tầng `IF` nhưng **không có BTB** vẫn không thể đạt `0` chu kỳ phạt?',
      choices: [
        'Vì BHT không thể lưu các nhánh có offset âm.',
        'Vì ở tầng `IF`, CPU chưa kịp giải mã offset để tính ra `BranchTarget`; phải có BTB lưu sẵn địa chỉ đích tương ứng với `PC` mới nạp ngay được lệnh đích ở chu kỳ kế tiếp!',
        'Vì BTB dùng để phát hiện Load-Use Hazard.',
        'Vì không có BTB thì không bật được tín hiệu `PCSrc`.'
      ],
      correct: 1,
      explanation: 'BHT chỉ trả lời **Nhảy hay Không nhảy**, còn **BTB** lưu sẵn **Địa chỉ đích nhảy (`BranchTarget`)** theo `PC` để tầng `IF` biết ngay địa chỉ cần nạp tiếp theo mà không phải chờ giải mã ở tầng `ID`.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'branch', outcomes: 'T,T,T,T,N,T,T,T,T,N', bits: 2, initState: 3 }
    },
    {
      id: 'm2-q27', examSet: 'mock_gemini_2', topic: 'cache', lo: 'L.O.4',
      source: S2,
      title: 'Tính tổng số bit phần cứng của Cache 4-way 32 KB (Write-Back)',
      prompt: 'Một bộ Cache **4-way Set-Associative** dung lượng dữ liệu **32 KB**, kích thước khối **64 B**, địa chỉ **32-bit**, dùng chính sách **Write-Back** (mỗi dòng có `1 bit Valid` + `1 bit Dirty`). Tổng số bit phần cứng của toàn bộ Cache là:',
      choices: ['271,872 bits', '272,384 bits', '272,896 bits', '262,144 bits'],
      correct: 2,
      explanation: '• $N_{\\text{blocks}} = 32768 / 64 = 512$, $N_{\\text{sets}} = 512 / 4 = 128 = 2^7$.\n• `Offset = 6`, `Index = 7`, `Tag = 32 - 7 - 6 = 19 bit`.\n• Mỗi dòng: `64 × 8 (512 data) + 19 (Tag) + 1 (Valid) + 1 (Dirty) = 533 bits`.\n• Tổng $= 512 \\times 533 =$ **`272,896 bits`**.\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'cache', addrBits: 32, cacheSizeBytes: 32768, blockSizeBytes: 64, mapping: '4-way', sampleAddr: '0x004012A8', traceAddrs: '0,64,128,0,64,192' }
    },
    {
      id: 'm2-q28', examSet: 'mock_gemini_2', topic: 'cache', lo: 'L.O.4',
      source: S2,
      title: 'Bẫy Local Miss Rate vs Global Miss Rate trên Cache 2 cấp L1 + L2',
      prompt: 'Một CPU có $CPI_{\\text{base}} = 1.0$, tỉ lệ trượt L1 là **5%** (phạt L1→L2 = **10 CC**), và tỉ lệ trượt **CỤC BỘ (Local Miss Rate)** của L2 là **20%** (phạt L2→RAM = **100 CC**). Giả sử mỗi lệnh truy xuất bộ nhớ 1 lần, giá trị $CPI_{\\text{total}}$ là:',
      choices: ['2.50', '3.50', '21.50', '2.00'],
      correct: 0,
      explanation: 'Vì `20%` là **Local Miss Rate** nên **Global Miss Rate L2** $= 0.05 \\times 0.20 = 0.01$ (1%).\n$CPI_{\\text{total}} = 1.0 + 0.05 \\times 10 + 0.01 \\times 100 = 1.0 + 0.5 + 1.0 =$ **`2.50`**! (Rất dễ sập bẫy cộng thẳng `0.20 × 100 = 20`!)\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'cache-perf', preset: 'mock_gemini_l2' }
    },
    {
      id: 'm2-q29', examSet: 'mock_gemini_2', topic: 'cache', lo: 'L.O.4',
      source: S2,
      title: 'Giải mã địa chỉ chọn Chip (Chip Select) cho hệ thống ghép chip 8 KiB + 8 KiB + 32 KiB',
      prompt: 'Hệ thống dùng mạch giải mã rút gọn 16-bit (Đề 151) quản lý 3 chip: `CS1` (8 KiB: `0x0000–0x1FFF`, `0..8191`), `CS2` (8 KiB: `0x2000–0x3FFF`, `8192..16383`), để trống vùng `0x4000–0x7FFF` (*Address Hole*), và `CS3` (32 KiB: `0x8000–0xFFFF`, `32768..65535`). Khi CPU truy cập địa chỉ byte **`15128`** (`0x3B18`), tín hiệu chọn chip nào được kích hoạt?',
      choices: ['`CS1`', '`CS2`', '`CS3`', 'Không chip nào (rơi vào Address Hole)'],
      correct: 1,
      explanation: 'Vì `15128 = 0x3B18` có $A_{15}=0, A_{14}=0, A_{13}=1$ ($8192 \\le 15128 \\le 16383$), địa chỉ rơi trọn vào vùng của chip **`CS2`** (`0x2000–0x3FFF`).\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'cs-decoder', csAddr: '15128', csPreset: 'exam151_overlap' }
    },
    {
      id: 'm2-q30', examSet: 'mock_gemini_2', topic: 'cache', lo: 'L.O.4',
      source: S2,
      title: 'Xác định Bank và Offset cho hệ thống RAM 4 Memory Banks (Bus 32-bit)',
      prompt: 'Trên hệ thống bộ nhớ dùng bus dữ liệu **32-bit** tổ chức thành **4 Memory Banks** song song (`Bank 0..3`, mỗi chip rộng 8-bit), byte ở địa chỉ thập phân **`103`** (`0x67`) nằm tại Bank nào và Offset (dòng) bao nhiêu bên trong chip?',
      choices: [
        'Bank 1 · Offset 25',
        'Bank 3 · Offset 25',
        'Bank 3 · Offset 26',
        'Bank 2 · Offset 25'
      ],
      correct: 1,
      explanation: 'Với 4 Memory Banks: $\\text{Bank} = 103 \\bmod 4 =$ **`3`**, và $\\text{Offset} = \\lfloor 103 / 4 \\rfloor =$ **`25`** (vì $25 \\times 4 + 3 = 103$).\n\n*(Đề thi thử #2 Nâng cao do Gemini biên soạn.)*',
      simConfig: { mode: 'banks', bankAddr: '103', busBits: 32 }
    }
  ];

  // Register mock sets cleanly into ExamBank if present so Tab 2 can also filter & practice them!
  if (global.ExamBank) {
    if (Array.isArray(global.ExamBank.EXAM_SETS)) {
      MOCK_SETS.forEach(ms => {
        if (!global.ExamBank.EXAM_SETS.some(s => s.id === ms.id)) {
          global.ExamBank.EXAM_SETS.push({ id: ms.id, name: ms.name });
        }
      });
    }
    if (Array.isArray(global.ExamBank.QUESTIONS)) {
      const existingIds = new Set(global.ExamBank.QUESTIONS.map(q => q.id));
      MOCK_QUESTIONS.forEach(q => {
        if (!existingIds.has(q.id)) global.ExamBank.QUESTIONS.push(q);
      });
    }
  }

  global.GeminiMockExams = {
    MOCK_SETS,
    MOCK_QUESTIONS
  };
})(window);
