/* ==========================================================================
   Computer Architecture Visual Studio — Optional Advanced Mastery Track
   27 Architecture & Hardware Design Challenges (9 Modules × 3 Challenges)
   STRICTLY SEPARATE from core CO2007/CO2008 4-stream basic progress!
   Uses dedicated localStorage key: hcmut_cpu_sim_challenges_done_v1.
   Covers Patterson & Hennessy challenges, HCMUT deep design problems,
   and HDLBits Verilog hardware synthesis parallels (100% offline-safe).
   Zero-build, 100% file:// safe IIFE exposing window.CAChallengesData.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'hcmut_cpu_sim_challenges_done_v1';

  const CHALLENGES = [
    /* ===================== 1. PERFORMANCE & AMDAHL ===================== */
    {
      id: 'ch-perf-1', num: 1, moduleId: 'perf', difficulty: 'Trung bình',
      tag: 'P&H Ch1 · Power Wall', source: 'Patterson & Hennessy Ex 1.11',
      title: 'Hiệu ứng Bức tường Công suất: Giảm điện áp V xuống 15% & Tăng tần số',
      prompt: 'Công suất động của CPU tuân theo $P = C \\cdot V^2 \\cdot f$. Nếu một thế hệ vi xử lý mới giảm điện áp $V$ đi **15%** (còn $0.85V$) nhưng giữ nguyên điện dung $C$ và công suất tối đa $P$, ta có thể tăng tần số xung nhịp $f$ tối đa lên bao nhiêu lần?',
      hint: 'Giữ nguyên $P = C V^2 f = C (0.85V)^2 f_{\\text{mới}} \\Rightarrow f_{\\text{mới}} / f = 1 / 0.85^2$.',
      solution: 'Ta có $0.85^2 = 0.7225$, nên $f_{\\text{mới}} = f / 0.7225 \\approx \\mathbf{1.384\\times}$ (+38.4% xung nhịp mà không vượt trần nhiệt!). Đây là lý do khi điện áp $V$ chạm sàn (~0.8–1.0 V), ngành chip phải chuyển sang kiến trúc đa nhân (Multicore).'
    },
    {
      id: 'ch-perf-2', num: 2, moduleId: 'perf', difficulty: 'Trung bình',
      tag: 'Đa nhân & Amdahl', source: 'P&H Ch1 · Multicore Scaling',
      title: 'Tìm phần song song hóa f cần thiết để 8 nhân tăng tốc được 4 lần',
      prompt: 'Muốn một hệ thống **8 nhân** (tăng tốc phần song song lên $8\\times$) đạt được hệ số tăng tốc tổng thể đúng **$4.0\\times$** theo Định luật Amdahl, tỉ lệ thời gian chương trình có thể song song hóa ($f$) tối thiểu phải bằng bao nhiêu phần trăm?',
      hint: 'Giải phương trình $\\frac{1}{(1 - f) + f / 8} = 4$.',
      solution: '$(1 - f) + f/8 = 0.25 \\Rightarrow 1 - \\frac{7}{8}f = 0.25 \\Rightarrow \\frac{7}{8}f = 0.75 \\Rightarrow f = \\frac{6}{7} \\approx \\mathbf{85.7\\%}$! Chỉ 14.3% mã tuần tự đã ăn mất một nửa tiềm năng của 8 nhân.'
    },
    {
      id: 'ch-perf-3', num: 3, moduleId: 'perf', difficulty: 'Nâng cao',
      tag: 'Geometric Mean vs Weighted', source: 'SPEC CPU Benchmark',
      title: 'Tại sao SPEC CPU dùng Trung bình Nhân (Geometric Mean) thay vì Trung bình Cộng?',
      prompt: 'Khi chuẩn hóa tốc độ của Máy A và Máy B trên 2 bài test (Test 1: A nhanh gấp 10× B; Test 2: B nhanh gấp 10× A), chứng minh rằng Trung bình Cộng của tỉ số phụ thuộc vào việc chọn máy làm chuẩn, còn Trung bình Nhân thì bất biến!',
      hint: 'Tính trung bình cộng khi lấy B làm chuẩn `(10 + 0.1)/2` rồi đổi lại lấy A làm chuẩn `(0.1 + 10)/2`!',
      solution: 'Nếu lấy B làm chuẩn, trung bình cộng tỉ số của A là $(10 + 0.1)/2 = 5.05 > 1$ (tưởng A nhanh hơn!). Nhưng nếu lấy A làm chuẩn, trung bình cộng tỉ số của B cũng bằng $5.05 > 1$ (mâu thuẫn!). Trong khi đó, Trung bình Nhân $\\sqrt{10 \\times 0.1} = \\mathbf{1.0}$ luôn nhất quán bất kể chọn máy chuẩn nào.'
    },

    /* ===================== 2. MIPS ISA & MEMORY ===================== */
    {
      id: 'ch-isa-1', num: 4, moduleId: 'isa', difficulty: 'Cơ bản',
      tag: 'MIPS Calling Convention', source: 'MARS / P&H Ch2',
      title: 'Thiết kế Khung Stack cho hàm đệ quy Fibonacci fib(n)',
      prompt: 'Hàm `int fib(int n)` (khi $n \\ge 2$ trả về `fib(n-1) + fib(n-2)`) phải lưu tối thiểu bao nhiêu thanh ghi lên Stack ở đầu mỗi lần gọi để bảo toàn trạng thái qua **2 lệnh `jal` liên tiếp**?',
      hint: 'Sau `jal fib(n-1)`, ta cần dùng lại giá trị `n` gốc để gọi `fib(n-2)`, đồng thời phải giữ kết quả của `fib(n-1)` trong lúc gọi `fib(n-2)`!',
      solution: 'Cần lưu tối thiểu **3 thanh ghi (12 byte Stack)**: `$ra` (để `jr $ra`), `$a0` hoặc `$s0` (giữ `n`), và `$s1` (lưu kết quả trung gian của `fib(n-1)` trong lúc gọi `fib(n-2)` để không bị ghi đè `$v0`).'
    },
    {
      id: 'ch-isa-2', num: 5, moduleId: 'isa', difficulty: 'Trung bình',
      tag: 'Mảng 2D & Con trỏ', source: 'P&H Ch2 Ex 2.39',
      title: 'Tối ưu vòng lặp xóa mảng bằng Con trỏ thay vì Chỉ số i',
      prompt: 'So sánh số lệnh trong thân vòng lặp xóa mảng `A[0..n-1] = 0` giữa phiên bản dùng **chỉ số `i`** (phải nhân 4 cộng gốc mỗi vòng) và phiên bản dùng **con trỏ `p`** (`addi $t0, $t0, 4`). Mỗi vòng lặp tiết kiệm được bao nhiêu lệnh?',
      hint: 'Phiên bản chỉ số cần `sll $t1, $t0, 2` + `add $t2, $a0, $t1` + `sw` + `addi $t0, $t0, 1` + `slt` + `bne`.',
      solution: 'Dùng con trỏ giảm thân vòng lặp từ **6 lệnh xuống chỉ còn 3 lệnh** (`sw $zero, 0($t0)`, `addi $t0, $t0, 4`, `bne $t0, $t1, loop`) — giảm ngay **50% số lệnh thực thi ($IC$)**!'
    },
    {
      id: 'ch-isa-3', num: 6, moduleId: 'isa', difficulty: 'Nâng cao',
      tag: 'Atomic Sync (LL/SC)', source: 'P&H Ch2.11 Synchronization',
      title: 'Cơ chế khóa đồng bộ đa luồng trong MIPS bằng cặp lệnh ll / sc',
      prompt: 'Trên hệ thống đa nhân, tại sao không thể cài đặt khóa mutex bằng `lw` + `sw` bình thường, và cặp lệnh **Load Linked (`ll`) / Store Conditional (`sc`)** của MIPS giải quyết Race Condition như thế nào?',
      hint: 'Nghĩ xem chuyện gì xảy ra nếu 2 lõi CPU cùng đọc `lock == 0` tại cùng 1 thời điểm trước khi ghi `1`.',
      solution: '`ll` nạp giá trị đồng thời đánh dấu theo dõi địa chỉ ô nhớ đó. Khi `sc` ghi lại, phần cứng chỉ cho phép ghi (và trả về `1`) nếu **chưa có lõi nào khác ghi vào ô nhớ đó kể từ lúc `ll`**; ngược lại `sc` hủy ghi và trả về `0` để luồng thử lại (atomic compare-and-swap).'
    },

    /* ===================== 3. MACHINE CODE & DECODER ===================== */
    {
      id: 'ch-dec-1', num: 7, moduleId: 'decoder', difficulty: 'Cơ bản',
      tag: 'Constant Synthesis', source: 'P&H Ch2 · 32-bit Immediate',
      title: 'Nạp hằng số 32-bit âm 0x1234ABCD vào $t0 bằng đúng 2 lệnh thực',
      prompt: 'Vì lệnh I-type chỉ chứa tối đa 16-bit immediate, hãy viết đúng 2 lệnh MIPS thực (không dùng pseudo-instruction `li`) để nạp trọn `0x1234ABCD` vào `$t0` và giải thích tại sao phải dùng `ori` thay vì `addi`!',
      hint: 'Nửa trên dùng `lui $t0, 0x1234`. Thử nghĩ chuyện gì xảy ra nếu dùng `addi` với `0xABCD` (có bit 15 = 1)!',
      solution: '`lui $t0, 0x1234` rồi `ori $t0, $t0, 0xABCD`. Bắt buộc phải dùng **`ori`** (Zero-Extend thành `0x0000ABCD`); nếu dùng `addi` thì `0xABCD` bị Sign-Extend thành số âm `0xFFFFABCD` làm giảm mất nửa trên đi `1` thành `0x1233ABCD`!'
    },
    {
      id: 'ch-dec-2', num: 8, moduleId: 'decoder', difficulty: 'Trung bình',
      tag: 'Long Branch Synthesis', source: 'P&H Ch2 Ex 2.38',
      title: 'Rẽ nhánh có điều kiện tới đích cách xa hơn 128 KB',
      prompt: 'Lệnh `beq $s0, $s1, FarLabel` không mã hóa nổi nếu `FarLabel` cách xa `200 KB` (vượt giới hạn ±128 KB của 16-bit offset). Trình hợp dịch Assembler biến đổi nó thành 2 lệnh nào?',
      hint: 'Đảo điều kiện nhảy gần qua 1 lệnh `j FarLabel`!',
      solution: 'Biến thành:\n```mips\nbne $s0, $s1, Skip\nj   FarLabel\nSkip:\n```\nNhánh `bne` chỉ cần nhảy qua đúng 1 lệnh (`imm = 1`), còn `j` phủ tầm xa lên tới 256 MB!'
    },
    {
      id: 'ch-dec-3', num: 9, moduleId: 'decoder', difficulty: 'Nâng cao',
      tag: 'HDLBits · Bit Slicing', source: 'Verilog / HDLBits Vector Practice',
      title: 'Viết mạch giải mã trường lệnh MIPS 32-bit bằng Verilog',
      prompt: 'Cho bus đầu vào `input [31:0] instr`, hãy viết các dây cắt bit (wire slicing) trong Verilog để trích đồng thời `opcode`, `rs`, `rt`, `rd`, `shamt`, `funct` và mở rộng dấu `sign_ext_imm` sang 32 bit.',
      hint: 'Mở rộng dấu trong Verilog chỉ cần toán tử lặp bit `{16{instr[15]}, instr[15:0]}`!',
      solution: '```verilog\nwire [5:0]  opcode = instr[31:26];\nwire [4:0]  rs     = instr[25:21];\nwire [4:0]  rt     = instr[20:16];\nwire [4:0]  rd     = instr[15:11];\nwire [4:0]  shamt  = instr[10:6];\nwire [5:0]  funct  = instr[5:0];\nwire [31:0] sign_ext_imm = {{16{instr[15]}}, instr[15:0]};\n```',
      hdlUrl: 'https://hdlbits.01xz.net/wiki/Vector0'
    },

    /* ===================== 4. ARITHMETIC & IEEE 754 ===================== */
    {
      id: 'ch-arith-1', num: 10, moduleId: 'ieee754', difficulty: 'Trung bình',
      tag: 'HDLBits · Ripple/CLA Adder', source: 'P&H Ch3 & HDLBits Adder',
      title: 'Tại sao Carry-Lookahead Adder (CLA) phá vỡ độ trễ O(n) của Ripple-Carry?',
      prompt: 'Bộ cộng nối tiếp Ripple-Carry 32-bit mất độ trễ tỷ lệ với 32 tầng cổng. Hãy viết công thức tạo nhớ `Generate` ($G_i$) và truyền nhớ `Propagate` ($P_i$) giúp tính đồng thời $C_4$ mà không cần chờ $C_1, C_2, C_3$.',
      hint: '$G_i = A_i \\cdot B_i$ và $P_i = A_i + B_i$ (hoặc $A_i \\oplus B_i$), khi đó $C_{i+1} = G_i + P_i C_i$.',
      solution: 'Khai triển đệ quy: $C_4 = G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0$. Mọi bit nhớ được tính song song chỉ qua 2 tầng cổng AND–OR, hạ độ trễ cộng từ $O(n)$ xuống $O(\\log n)$!',
      hdlUrl: 'https://hdlbits.01xz.net/wiki/Adder100i'
    },
    {
      id: 'ch-arith-2', num: 11, moduleId: 'ieee754', difficulty: 'Trung bình',
      tag: 'IEEE 754 Precision Trap', source: 'P&H Ch3.5 Floating-Point Associativity',
      title: 'Chứng minh phép cộng IEEE 754 KHÔNG có tính kết hợp: (A + B) + C ≠ A + (B + C)',
      prompt: 'Với chuẩn IEEE 754 Single Precision (23 bit fraction, tức khoảng 7 chữ số thập phân), xét $A = -1.5 \\times 10^{10}$, $B = 1.5 \\times 10^{10}$, $C = 1.0$. Tính $(A + B) + C$ so với $A + (B + C)$!',
      hint: 'Khi cộng $1.5 \\times 10^{10}$ với $1.0$, phần lẻ `1.0` bị dịch phải quá 23 bit và rơi mất sạch khi làm tròn!',
      solution: '• $(A + B) + C = (-1.5\\times 10^{10} + 1.5\\times 10^{10}) + 1.0 = 0 + 1.0 = \\mathbf{1.0}$.\n• $A + (B + C) = -1.5\\times 10^{10} + (1.5\\times 10^{10} + 1.0) = -1.5\\times 10^{10} + 1.5\\times 10^{10} = \\mathbf{0.0}$!\nVì vậy Compiler không được tự ý đổi thứ tự ngoặc phép cộng số thực.'
    },
    {
      id: 'ch-arith-3', num: 12, moduleId: 'ieee754', difficulty: 'Nâng cao',
      tag: 'Booth Multiplication', source: 'P&H Ch3 · Signed Multiply',
      title: 'Ý tưởng cốt lõi của Thuật toán Nhân Booth cho số có dấu Bù 2',
      prompt: 'Tại sao nhân trực tiếp 2 số âm Bù 2 bằng mạch Shift-Add không dấu lại ra sai, và Thuật toán Booth tận dụng chuỗi bit `1111` ($2^k - 1 = 2^k - 2^0$) như thế nào?',
      hint: 'Mỗi khi gặp cặp bit `(Q0, Q-1)` là `10` thì trừ số bị nhân, `01` thì cộng số bị nhân, `00` hoặc `11` thì chỉ dịch phải số học!',
      solution: 'Thay vì thực hiện 4 phép cộng cho `011110₂` (= 30), Booth chỉ làm **1 phép trừ ở đầu chuỗi `1` (`10`) và 1 phép cộng ở cuối chuỗi `1` (`01`)** ($32 - 2 = 30$), vừa xử lý đúng trực tiếp số âm Bù 2 vừa giảm số phép cộng.'
    },

    /* ===================== 5. SINGLE-CYCLE DATAPATH ===================== */
    {
      id: 'ch-sc-1', num: 13, moduleId: 'single-cycle', difficulty: 'Trung bình',
      tag: 'Datapath Extension', source: 'HCMUT Final / P&H Ch4 Ex 4.2',
      title: 'Bổ sung lệnh jal (Jump and Link) vào MIPS Single-Cycle Datapath',
      prompt: 'Để bộ xử lý Single-Cycle hỗ trợ thêm lệnh **`jal`** (vừa nhảy tới đích, vừa lưu `PC + 4` vào thanh ghi `$ra = $31`), bạn cần nâng cấp chính xác những bộ MUX nào trên Datapath?',
      hint: 'Cần đưa hằng số `31` vào ngõ chọn thanh ghi ghi (`Write Register`) và đưa `PC + 4` vào ngõ chọn dữ liệu ghi (`Write Data`)!',
      solution: '1. Mở rộng MUX `RegDst` từ 2-to-1 lên **3-to-1** (thêm ngõ vào cố định `5\'d31` cho `$ra`).\n2. Mở rộng MUX `MemtoReg` từ 2-to-1 lên **3-to-1** (thêm ngõ vào nối từ bộ cộng `PC + 4`).\n3. Bật `Jump = 1` và `RegWrite = 1`.'
    },
    {
      id: 'ch-sc-2', num: 14, moduleId: 'single-cycle', difficulty: 'Trung bình',
      tag: 'Datapath Extension', source: 'P&H Ch4 · Adding jr & lui',
      title: 'Thêm lệnh jr $rs vào Datapath cần chèn thêm bộ MUX nào ở ngõ vào PC?',
      prompt: 'Lệnh `jr $ra` (R-type, `opcode = 0, funct = 0x08`) nạp giá trị đọc từ thanh ghi `rs` (`Read Data 1`) thẳng vào thanh ghi `PC`. Hãy chỉ rõ vị trí chèn MUX mới và tín hiệu điều khiển của nó.',
      hint: 'Nối thêm 1 MUX 2-to-1 ngay sau MUX `Jump`, với ngõ vào 1 lấy từ dây `Read Data 1` của Register File!',
      solution: 'Chèn một bộ MUX 2-to-1 ngay trước ngõ vào `PC` với tín hiệu `JumpReg` (sinh ra từ ALU Control khi `ALUOp = 10` và `funct = 0x08`): khi `JumpReg = 1`, `PC` nhận trực tiếp `Read Data 1` (từ `$rs`) và `RegWrite` phải bị chặn về `0`!'
    },
    {
      id: 'ch-sc-3', num: 15, moduleId: 'single-cycle', difficulty: 'Nâng cao',
      tag: 'HDLBits · Control FSM', source: 'Verilog ALU & Control Unit',
      title: 'Viết khối tổ hợp Verilog cho ALU Control Unit (ALUOp + funct → ALUCtrl)',
      prompt: 'Hãy viết khối `always @(*)` trong Verilog ánh xạ `(ALUOp[1:0], funct[5:0])` sang 4-bit `ALUCtrl` cho đầy đủ 5 phép toán (`AND, OR, ADD, SUB, SLT`).',
      hint: 'Dùng `case (ALUOp)` bên ngoài và `case (funct)` bên trong nhánh `2\'b10`.',
      solution: '```verilog\nalways @(*) begin\n  case (ALUOp)\n    2\'b00: ALUCtrl = 4\'b0010; // ADD (lw/sw)\n    2\'b01: ALUCtrl = 4\'b0110; // SUB (beq)\n    2\'b10: case (funct)\n      6\'h20: ALUCtrl = 4\'b0010; // add\n      6\'h22: ALUCtrl = 4\'b0110; // sub\n      6\'h24: ALUCtrl = 4\'b0000; // and\n      6\'h25: ALUCtrl = 4\'b0001; // or\n      6\'h2A: ALUCtrl = 4\'b0111; // slt\n      default: ALUCtrl = 4\'b0010;\n    endcase\n    default: ALUCtrl = 4\'b0010;\n  endcase\nend\n```',
      hdlUrl: 'https://hdlbits.01xz.net/wiki/Always_case'
    },

    /* ===================== 6. CRITICAL PATH & PIPELINE ===================== */
    {
      id: 'ch-pipe-1', num: 16, moduleId: 'timing', difficulty: 'Trung bình',
      tag: 'Superpipelining Trade-off', source: 'P&H Ch4 · Pipeline Depth',
      title: 'Tại sao chia CPU thành 50 tầng Pipeline không làm máy nhanh gấp 50 lần?',
      prompt: 'Giả sử tổng logic thực thi là `1000 ps` và mỗi thanh ghi đường ống tốn cố định `T_reg = 25 ps`. So sánh chu kỳ $T_{\\text{pipe}}$ khi chia làm 5 tầng, 20 tầng và 50 tầng!',
      hint: 'Áp dụng $T_{\\text{pipe}}(k) = \\frac{1000}{k} + 25$ và nhớ rằng tăng $k$ cũng làm tăng mạnh Branch Penalty!',
      solution: '• $k = 5$: $200 + 25 = 225\\text{ ps}$.\n• $k = 20$: $50 + 25 = 75\\text{ ps}$ (độ trễ thanh ghi chiếm 33% chu kỳ!).\n• $k = 50$: $20 + 25 = 45\\text{ ps}$ (hơn nửa chu kỳ chỉ để chốt flip-flop, cộng thêm Branch Penalty có thể lên 20–30 chu kỳ — bài học thực tế từ Intel Pentium 4 Prescott 31 tầng!).'
    },
    {
      id: 'ch-pipe-2', num: 17, moduleId: 'timing', difficulty: 'Trung bình',
      tag: 'Pipeline Register Sizing', source: 'HCMUT CO2007 Midterm/Final',
      title: 'Tính chính xác độ rộng (số bit) tối thiểu của thanh ghi đường ống ID/EX',
      prompt: 'Một CPU MIPS 32-bit lưu trong `ID/EX`: `PC+4` (32b), `RD1` (32b), `RD2` (32b), `SignExt(imm)` (32b), 3 chỉ số thanh ghi `rs, rt, rd` (mỗi chỉ số 5b), cùng `9 bit` tín hiệu điều khiển (`EX: 4b, MEM: 3b, WB: 2b`). Hỏi `ID/EX` rộng bao nhiêu bit?',
      hint: 'Cộng 4 trường 32-bit + 3 trường 5-bit + 9 bit điều khiển.',
      solution: '$4 \\times 32 + 3 \\times 5 + 9 = 128 + 15 + 9 = \\mathbf{152\\text{ bits}}$! Đây là thanh ghi đường ống béo nhất trong 4 thanh ghi của MIPS.'
    },
    {
      id: 'ch-pipe-3', num: 18, moduleId: 'timing', difficulty: 'Nâng cao',
      tag: 'Precise Exceptions', source: 'P&H Ch4.9 Exceptions in Pipeline',
      title: 'Xử lý Ngoại lệ Chính xác (Precise Exception) khi 2 lệnh cùng gây lỗi trong Pipeline',
      prompt: 'Nếu lệnh đi trước (đang ở tầng `MEM`) gặp lỗi truy cập bộ nhớ và lệnh đi sau (đang ở tầng `EX`) cùng lúc gặp lỗi tràn số `add`, CPU Pipeline phải xử lý ngoại lệ nào trước để đảm bảo tính chính xác?',
      hint: 'Thứ tự chương trình (Program Order) luôn ưu tiên lệnh đi TRƯỚC (già hơn trong đường ống)!',
      solution: 'CPU bắt buộc xử lý ngoại lệ của **lệnh đi trước (tầng `MEM`)**, lưu địa chỉ của nó vào thanh ghi `EPC`, ghi mã lỗi vào thanh ghi `Cause`, **Flush toàn bộ các lệnh đứng sau nó** (kể cả lệnh ở `EX`), và nhảy sang địa chỉ trình xử lý ngoại lệ `0x80000180`.'
    },

    /* ===================== 7. FORWARDING & LOAD-USE ===================== */
    {
      id: 'ch-fwd-1', num: 19, moduleId: 'pipeline', difficulty: 'Trung bình',
      tag: 'Branch-in-ID Forwarding', source: 'P&H Ch4 Ex 4.21',
      title: 'Data Hazard mới nảy sinh khi dời bộ so sánh beq lùi về tầng ID!',
      prompt: 'Khi dời bộ so sánh `beq $s0, $s1, L` từ tầng `EX` lùi sớm về tầng **`ID`**, nếu ngay trước `beq` là lệnh `add $s0, $t0, $t1` (hoặc `lw $s0, 0($t0)`), cần bao nhiêu chu kỳ Stall dù đã có Forwarding tới tầng `ID`?',
      hint: 'Lệnh `add` tính xong cuối `EX`, nhưng `beq` cần so sánh ngay trong `ID` → lệch nhau 1 chu kỳ!',
      solution: '• Nếu trước `beq` là **`add`** (R-type): cần **1 Stall** (để `add` xong `EX` rồi forward từ `EX/MEM` về bộ so sánh ở `ID`).\n• Nếu trước `beq` là **`lw`**: cần tới **2 Stalls** (để `lw` xong `MEM` rồi forward từ `MEM/WB` về `ID`)!'
    },
    {
      id: 'ch-fwd-2', num: 20, moduleId: 'pipeline', difficulty: 'Trung bình',
      tag: 'Loop Unrolling', source: 'P&H Ch4 · Compiler Optimization',
      title: 'Kỹ thuật Mở vòng lặp (Loop Unrolling) + Đổi tên thanh ghi phá Load-Use',
      prompt: 'Trong vòng lặp `for (i=0; i<n; i++) A[i] = A[i] + s;`, mỗi lần lặp chỉ có 4 lệnh (`lw → addi → sw → bne`) nên không đủ lệnh độc lập để lấp khe Load-Use! Làm sao Compiler đạt 0 Stall?',
      hint: 'Gộp 4 lần lặp thành 1 lần lặp lớn, dùng 4 thanh ghi khác nhau `$t0, $t1, $t2, $t3` và gom 4 lệnh `lw` lên đầu!',
      solution: 'Mở vòng lặp (Loop Unrolling 4×) và đổi tên thanh ghi thành `lw $t0, 0` · `lw $t1, 4` · `lw $t2, 8` · `lw $t3, 12` → rồi mới `add`/`sw` lần lượt. Kết quả: **triệt tiêu 100% Load-Use Stall** đồng thời giảm 75% số lệnh `bne` kiểm tra vòng lặp!'
    },
    {
      id: 'ch-fwd-3', num: 21, moduleId: 'pipeline', difficulty: 'Nâng cao',
      tag: 'Tomasulo / Out-of-Order', source: 'Modern CPU Microarchitecture',
      title: 'Tại sao CPU Thực thi Ngoài thứ tự (Out-of-Order) lại phải giải quyết WAR và WAW?',
      prompt: 'Ở Bài 7 ta biết MIPS 5 tầng theo thứ tự không bao giờ bị WAR và WAW. Khi nâng cấp lên CPU Superscalar Out-of-Order (như Intel Core / Apple M-series), cơ chế **Register Renaming (Đổi tên thanh ghi)** xóa WAR và WAW như thế nào?',
      hint: 'WAR và WAW chỉ là "phụ thuộc giả" do nhiều biến phải dùng chung một cái tên thanh ghi kiến trúc (`$t0`)!',
      solution: 'CPU hiện đại có hàng trăm thanh ghi vật lý ẩn (`P0..P255`) nhiều hơn 32 thanh ghi kiến trúc. Khi lệnh sau ghi đè `$t0`, phần cứng ánh xạ nó sang một thanh ghi vật lý mới (`P47` thay vì `P12`), khiến mọi phụ thuộc giả **WAR và WAW biến mất hoàn toàn**!'
    },

    /* ===================== 8. BRANCH PREDICTION ===================== */
    {
      id: 'ch-br-1', num: 22, moduleId: 'branch', difficulty: 'Cơ bản',
      tag: 'Delayed Branch Slot', source: 'Classic MIPS Architecture',
      title: 'Kỹ thuật Branch Delay Slot trong kiến trúc MIPS nguyên bản',
      prompt: 'Trong thiết kế MIPS cổ điển (trước thời kỳ BTB lớn), lệnh nằm ngay sau lệnh `beq` (gọi là **Branch Delay Slot**) **luôn luôn được thực thi** bất kể nhánh có nhảy hay không. Compiler khai thác khe này thế nào?',
      hint: 'Tìm một lệnh độc lập nằm TRƯỚC `beq` (luôn cần chạy bất kể kết quả so sánh) và đẩy nó xuống ngay sau `beq`!',
      solution: 'Nếu Compiler kéo được 1 lệnh hữu ích từ phía trên xuống đặt vào Delay Slot (không ảnh hưởng điều kiện so sánh của `beq`), CPU vừa chạy lệnh đó trong lúc tính `BranchTarget` → đạt **0 chu kỳ Flush** mà không tốn thêm phần cứng dự đoán!'
    },
    {
      id: 'ch-br-2', num: 23, moduleId: 'branch', difficulty: 'Trung bình',
      tag: 'Correlating Predictor', source: 'P&H Ch4 · (m, n) Predictor',
      title: 'Cách Bộ dự đoán Tương quan (2-bit Global History) đoán đúng 100% nhánh phụ thuộc',
      prompt: 'Xét đoạn mã: `if (d == 0) d = 1; if (d == 1) ...`. Tại sao bộ dự đoán 2-bit cục bộ thường đoán sai nhánh 2, còn **Correlating Predictor** (nhớ thêm 1 bit kết quả của nhánh liền trước) lại đoán đúng gần như tuyệt đối?',
      hint: 'Nếu nhánh 1 vừa Taken (tức `d == 0` rồi bị gán thành `1`), thì nhánh 2 (`d == 1`) chắc chắn 100% là Taken!',
      solution: 'Bộ dự đoán tương quan `(1, 2)` dùng bit lịch sử toàn cục của nhánh trước để chọn giữa 2 bảng 2-bit riêng biệt (1 bảng khi nhánh trước vừa `T`, 1 bảng khi vừa `N`), nắm bắt được mối liên hệ logic giữa các nhánh kế tiếp nhau.'
    },
    {
      id: 'ch-br-3', num: 24, moduleId: 'branch', difficulty: 'Nâng cao',
      tag: 'HDLBits · 2-bit Saturating FSM', source: 'HDLBits · history_shift / branch FSM',
      title: 'Viết mạch Verilog hoàn chỉnh cho Bộ đếm Bão hòa 2-bit (Saturating Counter)',
      prompt: 'Viết module Verilog cho bộ dự đoán 2-bit `state[1:0]` cập nhật theo xung nhịp `clk` khi có tín hiệu `train_valid` và kết quả thực tế `train_taken`, với `areset` đưa về `2\'b01` (Weakly Not-Taken).',
      hint: 'Khi `train_taken == 1`, nếu `state != 2\'b11` thì cộng 1; khi `train_taken == 0`, nếu `state != 2\'b00` thì trừ 1.',
      solution: '```verilog\nalways @(posedge clk or posedge areset) begin\n  if (areset) state <= 2\'b01;\n  else if (train_valid) begin\n    if (train_taken) state <= (state == 2\'b11) ? 2\'b11 : state + 2\'b01;\n    else             state <= (state == 2\'b00) ? 2\'b00 : state - 2\'b01;\n  end\nend\nassign predict_taken = state[1]; // Bit MSB!\n```',
      hdlUrl: 'https://hdlbits.01xz.net/wiki/Cs450/counter_2bc'
    },

    /* ===================== 9. CACHE, AMAT, VM & CS ===================== */
    {
      id: 'ch-cache-1', num: 25, moduleId: 'cache', difficulty: 'Trung bình',
      tag: 'Cache-Friendly Code', source: 'P&H Ch5 · Loop Interchange',
      title: 'Tối ưu Duyệt Ma trận 2 chiều trong C: Hàng trước vs Cột trước (Row-Major)',
      prompt: 'Ngôn ngữ C lưu mảng 2D `int A[1024][1024]` theo **hàng (Row-Major)**. Khi Cache Block rộng 64 byte (16 số `int`), tại sao duyệt theo hàng (`A[i][j]` với `j` ở vòng trong) lại đạt Miss Rate chỉ **6.25%**, còn duyệt theo cột (`A[j][i]`) bị **100% Miss**?',
      hint: 'Khoảng cách giữa `A[i][j]` và `A[i][j+1]` là 4 byte (nằm chung 1 Block 64 B), còn giữa `A[j][i]` và `A[j+1][i]` là `4096 byte`!',
      solution: 'Duyệt theo hàng khai thác tối đa **Spatial Locality**: 1 lần Miss tải 16 phần tử liên tiếp, 15 phần tử sau HIT hoàn toàn (`1/16 = 6.25%` miss). Duyệt theo cột nhảy bước `4 KB` vượt khỏi Block nên mỗi lần truy cập đều Miss (chậm hơn tới 10–20 lần trên CPU thật!).'
    },
    {
      id: 'ch-cache-2', num: 26, moduleId: 'cache', difficulty: 'Trung bình',
      tag: 'Multi-level Page Table', source: 'P&H Ch5.7 Virtual Memory',
      title: 'Tại sao Hệ điều hành phải dùng Bảng trang Đa cấp (2-level Page Table)?',
      prompt: 'Với không gian địa chỉ ảo 32-bit, kích thước trang `4 KB` (`2¹² B`), mỗi mục bảng trang (PTE) chiếm `4 byte`. Nếu dùng bảng trang 1 cấp phẳng cho **100 tiến trình đang mở**, riêng bảng trang sẽ chiếm bao nhiêu MB RAM?',
      hint: 'Số trang = $2^{32} / 2^{12} = 2^{20} = 1\\text{ triệu trang}$. Mỗi tiến trình tốn $1\\text{M} \\times 4\\text{ B} = 4\\text{ MB}$!',
      solution: 'Mỗi tiến trình tốn cứng **4 MB** liên tục → 100 tiến trình ngốn **400 MB RAM** chỉ để lưu bảng trang trống! Bảng trang 2 cấp (Page Directory 10b + Page Table 10b + Offset 12b) chỉ cấp phát bảng cấp 2 cho các vùng nhớ thực sự được sử dụng, tiết kiệm trên 95% RAM.'
    },
    {
      id: 'ch-cache-3', num: 27, moduleId: 'cache', difficulty: 'Nâng cao',
      tag: 'VIPT Cache Trick', source: 'P&H Ch5 · Fast Address Translation',
      title: 'Kỹ thuật VIPT (Virtually Indexed, Physically Tagged): Tra TLB và Cache SONG SONG!',
      prompt: 'Bình thường phải dịch địa chỉ qua TLB xong mới có địa chỉ vật lý để tra Cache (mất 2 bước nối tiếp). Điều kiện kích thước nào cho phép Cache dùng thẳng bit `Index` từ **Địa chỉ Ảo** để tra song song với TLB?',
      hint: 'Các bit `Page Offset` (12 bit thấp với trang 4 KB) giống hệt nhau giữa Địa chỉ Ảo và Địa chỉ Vật lý!',
      solution: 'Chỉ cần **`IndexBits + OffsetBits <= PageOffsetBits`** (tức dung lượng mỗi Way $\\frac{C}{K} \\le \\text{PageSize}$, ví dụ Cache L1 32 KB kiểu **8-way** có $32\\text{ KB} / 8 = 4\\text{ KB} = \\text{PageSize}$)! Khi đó Cache đọc Set song song với TLB dịch `VPN → PPN`, rồi so sánh `Tag` vật lý ngay lập tức!'
    }
  ];

  function getSolvedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function saveSolvedSet(setObj) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...setObj])); } catch (_) {}
  }
  function toggleSolved(id) {
    const s = getSolvedSet();
    let nowDone = false;
    if (s.has(id)) s.delete(id);
    else { s.add(id); nowDone = true; }
    saveSolvedSet(s);
    if (global.ProgressTreeUI && typeof global.ProgressTreeUI.refresh === 'function') {
      global.ProgressTreeUI.refresh();
    }
    return nowDone;
  }
  function getByModule(modId) {
    return CHALLENGES.filter(c => c.moduleId === modId);
  }
  function getAll() {
    return CHALLENGES.slice();
  }

  global.CAChallengesData = {
    STORAGE_KEY,
    CHALLENGES,
    getByModule,
    getAll,
    getSolvedSet,
    toggleSolved
  };
})(window);
