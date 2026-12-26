/* ==========================================================================
   Computer Architecture Visual Studio — 18 Hands-on MIPS-32 Practice Exercises
   (2 Exercises × 9 Modules × 5 Testcases = 90 Automated Testcases!)
   Runs offline directly on window.MIPSCore (Single-Cycle & 5-Stage Pipeline).
   Verifies output registers, Data Memory words, HI/LO, instruction budgets,
   and 0-Stall Pipeline Code Scheduling!
   Zero-build, 100% file:// safe IIFE exposing window.MIPSPracticeExercises.
   ========================================================================== */
(function (global) {
  'use strict';

  const SOLVED_KEY = 'hcmut_cpu_sim_mips_solved_v1';
  const DRAFT_KEY = 'hcmut_cpu_sim_mips_drafts_v1';

  const PROBLEMS = [
    /* ======================== BÀI 1: PERFORMANCE & IC ======================== */
    {
      id: 'mips-perf-1', moduleId: 'perf', difficulty: 'Cơ bản',
      source: 'Ch1 · Tối ưu IC & Strength Reduction',
      title: 'Tính 5·x + 3·y bằng Dịch bit (≤ 6 lệnh, KHÔNG dùng mult)',
      badge: 'Tối ưu IC',
      forbidOps: ['mult'],
      prompt: 'Cho `$a0 = x` và `$a1 = y`. Để giảm số chu kỳ $CPI$ và số lệnh $IC$ (thay lệnh `mult` đắt đỏ bằng dịch trái `sll` và `add`), hãy tính:\n$$\\$v0 = 5x + 3y$$\n**Yêu cầu:** Không sử dụng lệnh `mult`, và thực thi hoàn tất trong **tối đa 6 lệnh**.',
      hint: 'Tận dụng $5x = 4x + x = (x \\ll 2) + x$ (`sll $t0, $a0, 2` rồi `add $t0, $t0, $a0`), và $3y = 2y + y = (y \\ll 1) + y$!',
      starter: '# Đầu vào: $a0 = x, $a1 = y\n# Đầu ra:  $v0 = 5*x + 3*y (không dùng mult, <= 6 lệnh)\n',
      solution: 'sll $t0, $a0, 2\nadd $t0, $t0, $a0\nsll $t1, $a1, 1\nadd $t1, $t1, $a1\nadd $v0, $t0, $t1',
      testCases: [
        { label: 'Cơ bản (2, 3)', initRegs: { $a0: 2, $a1: 3 }, expectRegs: { $v0: 19 }, maxDynamicInsts: 6 },
        { label: 'Bằng 0 (0, 7)', initRegs: { $a0: 0, $a1: 7 }, expectRegs: { $v0: 21 }, maxDynamicInsts: 6 },
        { label: 'Số lớn (10, 20)', initRegs: { $a0: 10, $a1: 20 }, expectRegs: { $v0: 110 }, maxDynamicInsts: 6 },
        { label: 'Số âm (-4, 5)', initRegs: { $a0: -4, $a1: 5 }, expectRegs: { $v0: -5 }, maxDynamicInsts: 6 },
        { label: 'Cả hai âm (-3, -2)', initRegs: { $a0: -3, $a1: -2 }, expectRegs: { $v0: -21 }, maxDynamicInsts: 6 }
      ]
    },
    {
      id: 'mips-perf-2', moduleId: 'perf', difficulty: 'Cơ bản',
      source: 'Ch1 · Vòng lặp & Đếm Dynamic IC',
      title: 'Tính tổng S = 1 + 2 + ... + n bằng vòng lặp MIPS gọn nhẹ',
      badge: 'Dynamic IC',
      prompt: 'Cho số nguyên không âm `$a0 = n` ($n \\ge 0$). Hãy viết đoạn mã MIPS tính tổng:\n$$\\$v0 = 1 + 2 + \\dots + n$$\n*(Mẹo giảm $IC$ động: đếm ngược `$a0` về `0` chỉ tốn đúng 3 lệnh mỗi vòng lặp!)*',
      hint: 'Khởi tạo `addi $v0, $zero, 0`. Ở đầu vòng lặp: `beq $a0, $zero, done`, cộng `$v0 = $v0 + $a0`, giảm `$a0 = $a0 - 1`, rồi `j loop` (hoặc `bne $a0, $zero, loop` ở cuối vòng).',
      starter: '# Đầu vào: $a0 = n (n >= 0)\n# Đầu ra:  $v0 = 1 + 2 + ... + n\naddi $v0, $zero, 0\n',
      solution: 'addi $v0, $zero, 0\nloop:\nbeq $a0, $zero, done\nadd $v0, $v0, $a0\naddi $a0, $a0, -1\nj loop\ndone:\nnop',
      testCases: [
        { label: 'n = 5 → 15', initRegs: { $a0: 5 }, expectRegs: { $v0: 15 } },
        { label: 'n = 1 → 1', initRegs: { $a0: 1 }, expectRegs: { $v0: 1 } },
        { label: 'n = 0 → 0', initRegs: { $a0: 0 }, expectRegs: { $v0: 0 } },
        { label: 'n = 10 → 55', initRegs: { $a0: 10 }, expectRegs: { $v0: 55 } },
        { label: 'n = 20 → 210', initRegs: { $a0: 20 }, expectRegs: { $v0: 210 } }
      ]
    },

    /* ======================== BÀI 2: MIPS ISA & MEMORY ======================== */
    {
      id: 'mips-isa-1', moduleId: 'isa', difficulty: 'Cơ bản',
      source: 'Ch2 · Slide Hoán đổi Swap(v, k)',
      title: 'Hoán đổi 2 Word liền kề A[0] và A[1] trong Data Memory',
      badge: 'Load / Store',
      mustUseOps: ['lw', 'sw'],
      prompt: 'Địa chỉ gốc của mảng `int A[]` (mỗi phần tử 4 byte) nằm trong **`$a0`**. Hãy viết mã MIPS **hoán đổi** giá trị hai ô nhớ `A[0]` (tại `0($a0)`) và `A[1]` (tại `4($a0)`).',
      hint: 'Đọc `lw $t0, 0($a0)` và `lw $t1, 4($a0)` vào 2 thanh ghi tạm, sau đó ghi chéo lại: `sw $t1, 0($a0)` và `sw $t0, 4($a0)`!',
      starter: '# Đầu vào: $a0 = địa chỉ gốc mảng A[]\n# Yêu cầu: Đổi chỗ Mem[$a0 + 0] và Mem[$a0 + 4]\n',
      solution: 'lw $t0, 0($a0)\nlw $t1, 4($a0)\nsw $t1, 0($a0)\nsw $t0, 4($a0)',
      testCases: [
        { label: 'Đổi 10 và 25', initRegs: { $a0: 100 }, initMem: { 100: 10, 104: 25 }, expectMem: { 100: 25, 104: 10 } },
        { label: 'Đổi số âm -7 và 99', initRegs: { $a0: 200 }, initMem: { 200: -7, 204: 99 }, expectMem: { 200: 99, 204: -7 } },
        { label: 'Đổi 0 và 42', initRegs: { $a0: 0 }, initMem: { 0: 0, 4: 42 }, expectMem: { 0: 42, 4: 0 } },
        { label: 'Hai số bằng nhau', initRegs: { $a0: 64 }, initMem: { 64: 8, 68: 8 }, expectMem: { 64: 8, 68: 8 } },
        { label: 'Địa chỉ vùng data', initRegs: { $a0: 4096 }, initMem: { 4096: 123, 4100: -456 }, expectMem: { 4096: -456, 4100: 123 } }
      ]
    },
    {
      id: 'mips-isa-2', moduleId: 'isa', difficulty: 'Cơ bản',
      source: 'Ch2 · Truy cập Mảng Word-Aligned',
      title: 'Truy cập A[k] theo chỉ số động $a1 và lưu gấp đôi vào A[k+1]',
      badge: 'Address Offset ×4',
      prompt: 'Cho `$a0` là địa chỉ gốc của mảng `int A[]` (4 byte/phần tử) và `$a1 = k` là chỉ số. Hãy đọc `A[k]`, nhân đôi nó (`2 * A[k]`), lưu kết quả vào cả thanh ghi **`$v0`** lẫn ô nhớ **`A[k+1]`**.',
      hint: 'Tính độ lệch byte bằng `sll $t0, $a1, 2`, cộng gốc `add $t0, $a0, $t0`. Khi đó `A[k]` nằm ở `0($t0)` còn `A[k+1]` nằm ở `4($t0)`!',
      starter: '# $a0 = base của A[], $a1 = k\n# Tính $v0 = 2 * A[k] và ghi $v0 vào A[k+1]\n',
      solution: 'sll $t0, $a1, 2\nadd $t0, $a0, $t0\nlw $t1, 0($t0)\nadd $v0, $t1, $t1\nsw $v0, 4($t0)',
      testCases: [
        { label: 'k = 0 (A[0]=7 → A[1]=14)', initRegs: { $a0: 100, $a1: 0 }, initMem: { 100: 7, 104: 0 }, expectRegs: { $v0: 14 }, expectMem: { 104: 14 } },
        { label: 'k = 2 (A[2]=15 → A[3]=30)', initRegs: { $a0: 100, $a1: 2 }, initMem: { 108: 15, 112: 0 }, expectRegs: { $v0: 30 }, expectMem: { 112: 30 } },
        { label: 'k = 1 số âm (-9 → -18)', initRegs: { $a0: 40, $a1: 1 }, initMem: { 44: -9, 48: 5 }, expectRegs: { $v0: -18 }, expectMem: { 48: -18 } },
        { label: 'k = 3 (A[3]=0 → 0)', initRegs: { $a0: 0, $a1: 3 }, initMem: { 12: 0, 16: 99 }, expectRegs: { $v0: 0 }, expectMem: { 16: 0 } },
        { label: 'k = 4 (A[4]=50 → 100)', initRegs: { $a0: 200, $a1: 4 }, initMem: { 216: 50, 220: 1 }, expectRegs: { $v0: 100 }, expectMem: { 220: 100 } }
      ]
    },

    /* ======================== BÀI 3: MACHINE CODE & BIT MASKING ======================== */
    {
      id: 'mips-dec-1', moduleId: 'decoder', difficulty: 'Cơ bản',
      source: 'Ch2/4 · Giải mã trường bit MIPS 32-bit',
      title: 'Giải mã trường rs (bits 25:21) từ mã máy 32-bit bằng srl & andi',
      badge: 'Bit Masking',
      mustUseOps: ['srl', 'andi'],
      prompt: 'Thanh ghi **`$a0`** chứa một mã máy lệnh MIPS 32-bit hoàn chỉnh (ví dụ `0x01309020`). Hãy dùng phép dịch phải logic `srl` và mặt nạ bit `andi` để trích đúng **5 bit của trường `rs` (bits 25:21)** vào **`$v0`**.',
      hint: 'Dịch phải 21 bit (`srl $t0, $a0, 21`) để đưa `rs` xuống vị trí 5 bit thấp nhất, rồi giữ 5 bit bằng mặt nạ `0x1F` (`31`): `andi $v0, $t0, 0x1F`!',
      starter: '# $a0 = mã máy 32-bit của 1 lệnh MIPS\n# Đầu ra: $v0 = trường rs (bits 25:21, giá trị 0..31)\n',
      solution: 'srl $t0, $a0, 21\nandi $v0, $t0, 0x1F',
      testCases: [
        { label: 'add $s2,$t1,$s0 → rs=9', initRegs: { $a0: 0x01309020 | 0 }, expectRegs: { $v0: 9 } },
        { label: 'lw $t2,24($s3) → rs=19', initRegs: { $a0: 0x8E6A0018 | 0 }, expectRegs: { $v0: 19 } },
        { label: 'sw $t0,-8($sp) → rs=29', initRegs: { $a0: 0xAFA8FFF8 | 0 }, expectRegs: { $v0: 29 } },
        { label: 'sll $t3,$s1,4 → rs=0', initRegs: { $a0: 0x00115900 | 0 }, expectRegs: { $v0: 0 } },
        { label: 'beq $t0,$t1,6 → rs=8', initRegs: { $a0: 0x11090006 | 0 }, expectRegs: { $v0: 8 } }
      ]
    },
    {
      id: 'mips-dec-2', moduleId: 'decoder', difficulty: 'Trung bình',
      source: 'Ch2/4 · Hardware Decoder Simulation',
      title: 'Giải mã đồng thời Opcode (bits 31:26) và Funct (bits 5:0)',
      badge: 'Opcode + Funct',
      prompt: 'Thanh ghi **`$a0`** chứa một mã máy MIPS 32-bit. Hãy trích:\n- **`$v0`** = trường **`opcode`** (6 bit cao nhất `bits 31:26`, giá trị `0..63`)\n- **`$v1`** = trường **`funct`** (6 bit thấp nhất `bits 5:0`, giá trị `0..63`)',
      hint: '`opcode` chỉ cần dịch phải logic 26 bit (`srl $v0, $a0, 26` — tự động chèn 0 bên trái!). `funct` dùng mặt nạ 6 bit `0x3F` (`63`): `andi $v1, $a0, 0x3F`.',
      starter: '# $a0 = mã máy 32-bit\n# $v0 = opcode (bits 31:26), $v1 = funct (bits 5:0)\n',
      solution: 'srl $v0, $a0, 26\nandi $v1, $a0, 0x3F',
      testCases: [
        { label: 'add (op=0, funct=32)', initRegs: { $a0: 0x01309020 | 0 }, expectRegs: { $v0: 0, $v1: 32 } },
        { label: 'sub (op=0, funct=34)', initRegs: { $a0: 0x02514022 | 0 }, expectRegs: { $v0: 0, $v1: 34 } },
        { label: 'lw (op=35, low6=24)', initRegs: { $a0: 0x8E6A0018 | 0 }, expectRegs: { $v0: 35, $v1: 24 } },
        { label: 'sw (op=43, low6=56)', initRegs: { $a0: 0xAFA8FFF8 | 0 }, expectRegs: { $v0: 43, $v1: 56 } },
        { label: 'beq (op=4, low6=6)', initRegs: { $a0: 0x11090006 | 0 }, expectRegs: { $v0: 4, $v1: 6 } }
      ]
    },

    /* ======================== BÀI 4: ARITHMETIC & BÙ 2 ======================== */
    {
      id: 'mips-arith-1', moduleId: 'ieee754', difficulty: 'Cơ bản',
      source: 'Ch3 · Số nguyên Có dấu Bù 2',
      title: 'Tính trị tuyệt đối |x| của số nguyên 32-bit Bù 2 (không dùng mult)',
      badge: 'Two\'s Complement',
      forbidOps: ['mult'],
      prompt: 'Cho số nguyên có dấu 32-bit trong **`$a0`**. Hãy tính giá trị tuyệt đối **`$v0 = |$a0|`** mà không dùng `mult`.\n*(Gợi ý: Số đối trong hệ bù 2 là `sub $v0, $zero, $a0` hoặc đảo bit + 1!)*',
      hint: 'Dùng `slt $t0, $a0, $zero` để kiểm tra `$a0 < 0`. Nếu `$t0 == 0` thì giữ nguyên `add $v0, $a0, $zero`; ngược lại tính `sub $v0, $zero, $a0`!',
      starter: '# Đầu vào: $a0 (số nguyên có dấu 32-bit)\n# Đầu ra:  $v0 = |$a0|\n',
      solution: 'slt $t0, $a0, $zero\nbeq $t0, $zero, pos\nsub $v0, $zero, $a0\nj done\npos:\nadd $v0, $a0, $zero\ndone:\nnop',
      testCases: [
        { label: 'Số âm (-42 → 42)', initRegs: { $a0: -42 }, expectRegs: { $v0: 42 } },
        { label: 'Số dương (17 → 17)', initRegs: { $a0: 17 }, expectRegs: { $v0: 17 } },
        { label: 'Số 0 (0 → 0)', initRegs: { $a0: 0 }, expectRegs: { $v0: 0 } },
        { label: 'Số âm lớn (-1024 → 1024)', initRegs: { $a0: -1024 }, expectRegs: { $v0: 1024 } },
        { label: 'Số -1 → 1', initRegs: { $a0: -1 }, expectRegs: { $v0: 1 } }
      ]
    },
    {
      id: 'mips-arith-2', moduleId: 'ieee754', difficulty: 'Cơ bản',
      source: 'Ch3 · Quy ước Thanh ghi HI / LO',
      title: 'Phép chia nguyên MIPS: Đọc Thương ($v0) và Số dư ($v1) từ LO / HI',
      badge: 'div + HI/LO',
      mustUseOps: ['div', 'mflo', 'mfhi'],
      prompt: 'Cho `$a0` (số bị chia) và `$a1` (số chia, khác 0). Hãy dùng lệnh chia phần cứng `div` cùng `mflo`, `mfhi` để lưu **Thương (Quotient)** vào **`$v0`** và **Số dư (Remainder)** vào **`$v1`**.',
      hint: 'Gọi `div $a0, $a1`, rồi nhớ quy ước MIPS: **`LO` chứa Thương (`mflo $v0`)** và **`HI` chứa Số dư (`mfhi $v1`)**!',
      starter: '# $a0 = dividend, $a1 = divisor\n# $v0 = thương (LO), $v1 = số dư (HI)\n',
      solution: 'div $a0, $a1\nmflo $v0\nmfhi $v1',
      testCases: [
        { label: '23 / 5 → Q=4, R=3', initRegs: { $a0: 23, $a1: 5 }, expectRegs: { $v0: 4, $v1: 3 } },
        { label: '100 / 10 → Q=10, R=0', initRegs: { $a0: 100, $a1: 10 }, expectRegs: { $v0: 10, $v1: 0 } },
        { label: '7 / 2 → Q=3, R=1', initRegs: { $a0: 7, $a1: 2 }, expectRegs: { $v0: 3, $v1: 1 } },
        { label: '5 / 9 → Q=0, R=5', initRegs: { $a0: 5, $a1: 9 }, expectRegs: { $v0: 0, $v1: 5 } },
        { label: '-17 / 4 → Q=-4, R=-1', initRegs: { $a0: -17, $a1: 4 }, expectRegs: { $v0: -4, $v1: -1 } }
      ]
    },

    /* ======================== BÀI 5: SINGLE-CYCLE DATAPATH ======================== */
    {
      id: 'mips-sc-1', moduleId: 'single-cycle', difficulty: 'Cơ bản',
      source: 'Ch4 · Rẽ nhánh slt + beq trên Datapath',
      title: 'Tìm số lớn nhất max($a0, $a1) bằng slt và beq',
      badge: 'Branch Control',
      mustUseOps: ['slt'],
      prompt: 'Cho 2 số nguyên có dấu trong `$a0` và `$a1`. Hãy dùng lệnh so sánh **`slt`** kết hợp rẽ nhánh (`beq`/`bne`) để đưa giá trị lớn hơn vào **`$v0`**.',
      hint: '`slt $t0, $a0, $a1` sẽ đặt `$t0 = 1` nếu `$a0 < $a1`. Nếu `$t0 == 0` thì chọn `$a0`, ngược lại chọn `$a1`!',
      starter: '# $a0, $a1: 2 số nguyên có dấu\n# Đầu ra: $v0 = max($a0, $a1)\n',
      solution: 'slt $t0, $a0, $a1\nbeq $t0, $zero, a0_win\nadd $v0, $a1, $zero\nj done\na0_win:\nadd $v0, $a0, $zero\ndone:\nnop',
      testCases: [
        { label: 'max(10, 25) = 25', initRegs: { $a0: 10, $a1: 25 }, expectRegs: { $v0: 25 } },
        { label: 'max(40, 12) = 40', initRegs: { $a0: 40, $a1: 12 }, expectRegs: { $v0: 40 } },
        { label: 'max(-5, -2) = -2', initRegs: { $a0: -5, $a1: -2 }, expectRegs: { $v0: -2 } },
        { label: 'max(7, 7) = 7', initRegs: { $a0: 7, $a1: 7 }, expectRegs: { $v0: 7 } },
        { label: 'max(-100, 0) = 0', initRegs: { $a0: -100, $a1: 0 }, expectRegs: { $v0: 0 } }
      ]
    },
    {
      id: 'mips-sc-2', moduleId: 'single-cycle', difficulty: 'Cơ bản',
      source: 'Ch2/4 · Hàm lá P&H Leaf Example',
      title: 'Tính f = (g + h) - (i + j) và ghi kết quả xuống Data Memory',
      badge: 'Datapath Flow',
      prompt: 'Cho 4 tham số `g = $a0`, `h = $a1`, `i = $a2`, `j = $a3` và địa chỉ lưu trữ ở `$s0`. Hãy tính:\n$$\\$v0 = (g + h) - (i + j)$$\nvà đồng thời lưu `$v0` vào ô nhớ `0($s0)`.',
      hint: 'Dùng `add $t0, $a0, $a1`, `add $t1, $a2, $a3`, `sub $v0, $t0, $t1` và `sw $v0, 0($s0)`!',
      starter: '# g=$a0, h=$a1, i=$a2, j=$a3, addr=$s0\n# Tính $v0 = (g + h) - (i + j) và lưu vào 0($s0)\n',
      solution: 'add $t0, $a0, $a1\nadd $t1, $a2, $a3\nsub $v0, $t0, $t1\nsw $v0, 0($s0)',
      testCases: [
        { label: '(10+20)-(5+3) = 22', initRegs: { $a0: 10, $a1: 20, $a2: 5, $a3: 3, $s0: 100 }, expectRegs: { $v0: 22 }, expectMem: { 100: 22 } },
        { label: '(1+2)-(10+5) = -12', initRegs: { $a0: 1, $a1: 2, $a2: 10, $a3: 5, $s0: 64 }, expectRegs: { $v0: -12 }, expectMem: { 64: -12 } },
        { label: 'Tất cả bằng 0', initRegs: { $a0: 0, $a1: 0, $a2: 0, $a3: 0, $s0: 0 }, expectRegs: { $v0: 0 }, expectMem: { 0: 0 } },
        { label: 'Số âm (-4+-6)-(-2+-3)=-5', initRegs: { $a0: -4, $a1: -6, $a2: -2, $a3: -3, $s0: 200 }, expectRegs: { $v0: -5 }, expectMem: { 200: -5 } },
        { label: '(50+50)-(25+75) = 0', initRegs: { $a0: 50, $a1: 50, $a2: 25, $a3: 75, $s0: 32 }, expectRegs: { $v0: 0 }, expectMem: { 32: 0 } }
      ]
    },

    /* ======================== BÀI 6: TIMING & PIPELINE ======================== */
    {
      id: 'mips-time-1', moduleId: 'timing', difficulty: 'Trung bình',
      source: 'Ch4 · Pipeline Lý tưởng 0 RAW Hazard',
      title: 'Viết 4 lệnh độc lập đạt 0 Stall NGAY CẢ KHI TẮT Forwarding!',
      badge: '0 Stall (No Fwd)',
      pipelineCheck: { forwarding: false, maxStalls: 0 },
      prompt: 'Cho 4 giá trị đầu vào trong `$a0, $a1, $a2, $a3`. Hãy tính:\n- `$t0 = $a0 + $a1`\n- `$t1 = $a2 - $a3`\n- `$t2 = $a0 + $a2`\n- `$t3 = $a1 + $a3`\n**Thử thách Pipeline:** Sắp xếp để chuỗi lệnh chạy trên **Pipeline 5 tầng TẮT Forwarding với đúng `0` Stall** (tuyệt đối không tạo phụ thuộc RAW giữa 4 lệnh)!',
      hint: 'Vì cả 4 biểu thức chỉ đọc `$a0..$a3` và ghi vào 4 thanh ghi đích hoàn toàn khác nhau `$t0, $t1, $t2, $t3`, chỉ cần dùng đúng 4 lệnh R-type độc lập nhau là đạt 0 Stall (8 CC)!',
      starter: '# $a0..$a3 đầu vào -> tính $t0=$a0+$a1, $t1=$a2-$a3, $t2=$a0+$a2, $t3=$a1+$a3\n# Yêu cầu: 0 Stall ngay cả khi TẮT Forwarding!\n',
      solution: 'add $t0, $a0, $a1\nsub $t1, $a2, $a3\nadd $t2, $a0, $a2\nadd $t3, $a1, $a3',
      testCases: [
        { label: '(5, 3, 10, 4)', initRegs: { $a0: 5, $a1: 3, $a2: 10, $a3: 4 }, expectRegs: { $t0: 8, $t1: 6, $t2: 15, $t3: 7 } },
        { label: '(0, 0, 1, 9)', initRegs: { $a0: 0, $a1: 0, $a2: 1, $a3: 9 }, expectRegs: { $t0: 0, $t1: -8, $t2: 1, $t3: 9 } },
        { label: '(-2, 8, -5, -1)', initRegs: { $a0: -2, $a1: 8, $a2: -5, $a3: -1 }, expectRegs: { $t0: 6, $t1: -4, $t2: -7, $t3: 7 } },
        { label: '(100, 50, 20, 10)', initRegs: { $a0: 100, $a1: 50, $a2: 20, $a3: 10 }, expectRegs: { $t0: 150, $t1: 10, $t2: 120, $t3: 60 } },
        { label: '(7, 7, 7, 7)', initRegs: { $a0: 7, $a1: 7, $a2: 7, $a3: 7 }, expectRegs: { $t0: 14, $t1: 0, $t2: 14, $t3: 14 } }
      ]
    },
    {
      id: 'mips-time-2', moduleId: 'timing', difficulty: 'Cơ bản',
      source: 'Ch4 · Cấu trúc if / else MIPS',
      title: 'Cài đặt rẽ nhánh if ($a0 == $a1) $v0 = $a2 + 10 else $v0 = $a2 - 10',
      badge: 'If / Else',
      prompt: 'Cho `$a0`, `$a1`, `$a2`. Hãy viết đoạn mã MIPS thực hiện:\n```c\nif (a0 == a1) v0 = a2 + 10;\nelse          v0 = a2 - 10;\n```',
      hint: 'Dùng `bne $a0, $a1, else_part`; trong nhánh đúng tính `addi $v0, $a2, 10` rồi nhớ `j end_if` để không trượt xuống nhánh `else`!',
      starter: '# if ($a0 == $a1) $v0 = $a2 + 10; else $v0 = $a2 - 10;\n',
      solution: 'bne $a0, $a1, else_lbl\naddi $v0, $a2, 10\nj end_lbl\nelse_lbl:\naddi $v0, $a2, -10\nend_lbl:\nnop',
      testCases: [
        { label: 'Bằng nhau (5==5, a2=20 → 30)', initRegs: { $a0: 5, $a1: 5, $a2: 20 }, expectRegs: { $v0: 30 } },
        { label: 'Khác nhau (5!=6, a2=20 → 10)', initRegs: { $a0: 5, $a1: 6, $a2: 20 }, expectRegs: { $v0: 10 } },
        { label: 'Số âm bằng nhau (-3==-3, a2=0 → 10)', initRegs: { $a0: -3, $a1: -3, $a2: 0 }, expectRegs: { $v0: 10 } },
        { label: 'Khác nhau ra âm (1!=2, a2=4 → -6)', initRegs: { $a0: 1, $a1: 2, $a2: 4 }, expectRegs: { $v0: -6 } },
        { label: '0 == 0, a2 = -10 → 0', initRegs: { $a0: 0, $a1: 0, $a2: -10 }, expectRegs: { $v0: 0 } }
      ]
    },

    /* ======================== BÀI 7: FORWARDING & CODE SCHEDULING ======================== */
    {
      id: 'mips-pipe-1', moduleId: 'pipeline', difficulty: 'Trung bình',
      source: 'Ch4 Slide 70 · Code Scheduling Kinh điển',
      title: 'Lập lịch Mã (Code Scheduling): Triệt tiêu sạch 2 Load-Use Stalls xuống 0!',
      badge: '★ 0 Stall Pipeline',
      pipelineCheck: { forwarding: true, maxStalls: 0 },
      prompt: 'Cho địa chỉ nền ở **`$t0`**: `b` ở `0($t0)`, `e` ở `4($t0)`, `f` ở `8($t0)`. Hãy sắp xếp lại đoạn mã tính:\n- `a = b + e` lưu vào `12($t0)`\n- `c = b + f` lưu vào `16($t0)`\n**Yêu cầu bắt buộc:** Bộ chấm sẽ chạy mã của bạn trên **Pipeline 5 tầng có Forwarding** và kiểm tra **ĐÚNG KẾT QUẢ RAM** đồng thời **`Stalls == 0`**!',
      hint: 'Đừng để `add $t3, $t1, $t2` đứng ngay sau `lw $t2, 4($t0)`! Hãy kéo `lw $t4, 8($t0)` (tải `f`) lên chen ngay vào giữa để lấp trọn khe chờ của cả 2 lệnh `lw`!',
      starter: '# Đoạn mã gốc dưới đây bị 2 Load-Use Stalls -> Hãy sắp xếp lại để đạt 0 STALL!\nlw $t1, 0($t0)\nlw $t2, 4($t0)\nadd $t3, $t1, $t2\nsw $t3, 12($t0)\nlw $t4, 8($t0)\nadd $t5, $t1, $t4\nsw $t5, 16($t0)',
      solution: 'lw $t1, 0($t0)\nlw $t2, 4($t0)\nlw $t4, 8($t0)\nadd $t3, $t1, $t2\nsw $t3, 12($t0)\nadd $t5, $t1, $t4\nsw $t5, 16($t0)',
      testCases: [
        { label: 'b=10, e=5, f=7 → a=15, c=17 (0 Stall)', initRegs: { $t0: 100 }, initMem: { 100: 10, 104: 5, 108: 7 }, expectMem: { 112: 15, 116: 17 } },
        { label: 'b=-4, e=9, f=-6 → a=5, c=-10', initRegs: { $t0: 200 }, initMem: { 200: -4, 204: 9, 208: -6 }, expectMem: { 212: 5, 216: -10 } },
        { label: 'b=0, e=0, f=42 → a=0, c=42', initRegs: { $t0: 0 }, initMem: { 0: 0, 4: 0, 8: 42 }, expectMem: { 12: 0, 16: 42 } },
        { label: 'b=100, e=200, f=300', initRegs: { $t0: 64 }, initMem: { 64: 100, 68: 200, 72: 300 }, expectMem: { 76: 300, 80: 400 } },
        { label: 'b=1, e=-1, f=1 → a=0, c=2', initRegs: { $t0: 40 }, initMem: { 40: 1, 44: -1, 48: 1 }, expectMem: { 52: 0, 56: 2 } }
      ]
    },
    {
      id: 'mips-pipe-2', moduleId: 'pipeline', difficulty: 'Trung bình',
      source: 'Ch4 · Load-Use Scheduling nâng cao',
      title: 'Tải A[0], A[1], A[2] tính $v0 = A[0]+A[1] và $v1 = A[2]-A[0] với 0 Stall',
      badge: '★ 0 Stall Pipeline',
      pipelineCheck: { forwarding: true, maxStalls: 0 },
      prompt: 'Địa chỉ gốc mảng `A[]` nằm ở `$a0`. Hãy tải `A[0]`, `A[1]`, `A[2]` (tại offset `0, 4, 8`) rồi tính:\n- `$v0 = A[0] + A[1]`\n- `$v1 = A[2] - A[0]`\n**Yêu cầu:** Phải sắp xếp thứ tự lệnh sao cho **`Stalls == 0`** trên Pipeline có Forwarding!',
      hint: 'Nạp đủ cả 3 lệnh `lw` (`A[0]`, `A[1]`, `A[2]`) lên trước, rồi thực hiện `add $v0, ...` (dùng `A[0], A[1]` đã xong lâu rồi!) trước `sub $v1, ...` (dùng `A[2]` lúc này cũng đã sẵn sàng!).',
      starter: '# $a0 = địa chỉ gốc A[]\n# Tính $v0 = A[0] + A[1] và $v1 = A[2] - A[0] với ĐÚNG 0 STALL!\n',
      solution: 'lw $t0, 0($a0)\nlw $t1, 4($a0)\nlw $t2, 8($a0)\nadd $v0, $t0, $t1\nsub $v1, $t2, $t0',
      testCases: [
        { label: '[10, 20, 35] → v0=30, v1=25', initRegs: { $a0: 100 }, initMem: { 100: 10, 104: 20, 108: 35 }, expectRegs: { $v0: 30, $v1: 25 } },
        { label: '[-5, 5, 10] → v0=0, v1=15', initRegs: { $a0: 40 }, initMem: { 40: -5, 44: 5, 48: 10 }, expectRegs: { $v0: 0, $v1: 15 } },
        { label: '[8, 2, 3] → v0=10, v1=-5', initRegs: { $a0: 0 }, initMem: { 0: 8, 4: 2, 8: 3 }, expectRegs: { $v0: 10, $v1: -5 } },
        { label: '[0, 0, 0] → v0=0, v1=0', initRegs: { $a0: 64 }, initMem: { 64: 0, 68: 0, 72: 0 }, expectRegs: { $v0: 0, $v1: 0 } },
        { label: '[100, -40, 20] → v0=60, v1=-80', initRegs: { $a0: 200 }, initMem: { 200: 100, 204: -40, 208: 20 }, expectRegs: { $v0: 60, $v1: -80 } }
      ]
    },

    /* ======================== BÀI 8: BRANCH & LOOPS ======================== */
    {
      id: 'mips-br-1', moduleId: 'branch', difficulty: 'Trung bình',
      source: 'Ch4 · Vòng lặp & Nhánh điều kiện BTFNT',
      title: 'Đếm số phần tử dương (> 0) trong mảng A[0..n-1]',
      badge: 'Loop + Branch',
      prompt: 'Cho `$a0` là địa chỉ gốc của mảng `int A[]` và `$a1 = n` là số lượng phần tử ($n \\ge 0$). Hãy đếm xem có bao nhiêu phần tử **lớn hơn hẳn 0** (`A[i] > 0`) và trả kết quả vào **`$v0`**.',
      hint: 'Kiểm tra `0 < A[i]` bằng `slt $t2, $zero, $t1`: nếu `$t2 == 1` thì tăng `$v0` lên 1 (hoặc cộng thẳng `add $v0, $v0, $t2` để triệt tiêu hẳn 1 nhánh `if` — tránh Branch Misprediction!).',
      starter: '# $a0 = base A[], $a1 = số phần tử n\n# Đầu ra: $v0 = số lượng phần tử > 0\naddi $v0, $zero, 0\n',
      solution: 'addi $v0, $zero, 0\nloop:\nbeq $a1, $zero, done\nlw $t1, 0($a0)\nslt $t2, $zero, $t1\nadd $v0, $v0, $t2\naddi $a0, $a0, 4\naddi $a1, $a1, -1\nj loop\ndone:\nnop',
      testCases: [
        { label: '[3, -1, 0, 7, 2] → 3', initRegs: { $a0: 100, $a1: 5 }, initMem: { 100: 3, 104: -1, 108: 0, 112: 7, 116: 2 }, expectRegs: { $v0: 3 } },
        { label: 'Toàn âm [-5, -2, -9] → 0', initRegs: { $a0: 100, $a1: 3 }, initMem: { 100: -5, 104: -2, 108: -9 }, expectRegs: { $v0: 0 } },
        { label: 'Mảng rỗng (n=0) → 0', initRegs: { $a0: 100, $a1: 0 }, initMem: {}, expectRegs: { $v0: 0 } },
        { label: 'Toàn dương [1, 2, 3, 4] → 4', initRegs: { $a0: 40, $a1: 4 }, initMem: { 40: 1, 44: 2, 48: 3, 52: 4 }, expectRegs: { $v0: 4 } },
        { label: 'Chỉ có 0 [0, 0, 5] → 1', initRegs: { $a0: 0, $a1: 3 }, initMem: { 0: 0, 4: 0, 8: 5 }, expectRegs: { $v0: 1 } }
      ]
    },
    {
      id: 'mips-br-2', moduleId: 'branch', difficulty: 'Trung bình',
      source: 'Ch4 · Tìm cực trị mảng',
      title: 'Tìm phần tử lớn nhất (Max) trong mảng A[0..n-1]',
      badge: 'Array Max',
      prompt: 'Cho `$a0` là địa chỉ gốc của mảng `int A[]` có `$a1 = n` phần tử ($n \\ge 1$). Hãy duyệt mảng và lưu giá trị **lớn nhất** vào **`$v0`**.',
      hint: 'Khởi tạo `$v0 = A[0]` (`lw $v0, 0($a0)`), sau đó duyệt các phần tử còn lại: nếu `$v0 < A[i]` (`slt $t2, $v0, $t1`, `beq $t2, $zero, skip`) thì cập nhật `$v0 = $t1`!',
      starter: '# $a0 = base A[], $a1 = n (n >= 1)\n# Đầu ra: $v0 = max(A[0..n-1])\n',
      solution: 'lw $v0, 0($a0)\naddi $a0, $a0, 4\naddi $a1, $a1, -1\nloop:\nbeq $a1, $zero, done\nlw $t1, 0($a0)\nslt $t2, $v0, $t1\nbeq $t2, $zero, skip\nadd $v0, $t1, $zero\nskip:\naddi $a0, $a0, 4\naddi $a1, $a1, -1\nj loop\ndone:\nnop',
      testCases: [
        { label: '[4, 19, 7, 2] → 19', initRegs: { $a0: 100, $a1: 4 }, initMem: { 100: 4, 104: 19, 108: 7, 112: 2 }, expectRegs: { $v0: 19 } },
        { label: 'Toàn âm [-10, -3, -20] → -3', initRegs: { $a0: 100, $a1: 3 }, initMem: { 100: -10, 104: -3, 108: -20 }, expectRegs: { $v0: -3 } },
        { label: '1 phần tử [42] → 42', initRegs: { $a0: 40, $a1: 1 }, initMem: { 40: 42 }, expectRegs: { $v0: 42 } },
        { label: 'Max ở cuối [1, 2, 3, 99] → 99', initRegs: { $a0: 0, $a1: 4 }, initMem: { 0: 1, 4: 2, 8: 3, 12: 99 }, expectRegs: { $v0: 99 } },
        { label: 'Max ở đầu [50, -50, 0] → 50', initRegs: { $a0: 200, $a1: 3 }, initMem: { 200: 50, 204: -50, 208: 0 }, expectRegs: { $v0: 50 } }
      ]
    },

    /* ======================== BÀI 9: CACHE & MEMORY ======================== */
    {
      id: 'mips-cache-1', moduleId: 'cache', difficulty: 'Cơ bản',
      source: 'Ch5 · Spatial Locality (Stride-1 Traversal)',
      title: 'Cộng dồn mảng liên tiếp A[0..n-1] khai thác Spatial Locality',
      badge: 'Spatial Locality',
      prompt: 'Để đạt tỉ lệ **Cache Hit tối đa** nhờ tính cục bộ không gian (*Spatial Locality*), CPU nên duyệt mảng theo bước nhảy liên tiếp `stride = 1` (+4 byte mỗi bước). Cho `$a0 = base(A)` và `$a1 = n`, tính tổng toàn bộ mảng vào **`$v0`**.',
      hint: 'Dùng con trỏ `$a0` tăng đều `addi $a0, $a0, 4` mỗi vòng lặp, cộng từng phần tử `lw $t0, 0($a0)` vào `$v0` cho tới khi `$a1 == 0`.',
      starter: '# $a0 = base A[], $a1 = n\n# Tính tổng A[0] + A[1] + ... + A[n-1] vào $v0\naddi $v0, $zero, 0\n',
      solution: 'addi $v0, $zero, 0\nloop:\nbeq $a1, $zero, done\nlw $t0, 0($a0)\nadd $v0, $v0, $t0\naddi $a0, $a0, 4\naddi $a1, $a1, -1\nj loop\ndone:\nnop',
      testCases: [
        { label: '[10, 20, 30, 40] → 100', initRegs: { $a0: 100, $a1: 4 }, initMem: { 100: 10, 104: 20, 108: 30, 112: 40 }, expectRegs: { $v0: 100 } },
        { label: '[-5, 5, 12] → 12', initRegs: { $a0: 40, $a1: 3 }, initMem: { 40: -5, 44: 5, 48: 12 }, expectRegs: { $v0: 12 } },
        { label: 'n = 0 → 0', initRegs: { $a0: 100, $a1: 0 }, initMem: {}, expectRegs: { $v0: 0 } },
        { label: '[7] → 7', initRegs: { $a0: 0, $a1: 1 }, initMem: { 0: 7 }, expectRegs: { $v0: 7 } },
        { label: '[1, 2, 3, 4, 5] → 15', initRegs: { $a0: 200, $a1: 5 }, initMem: { 200: 1, 204: 2, 208: 3, 212: 4, 216: 5 }, expectRegs: { $v0: 15 } }
      ]
    },
    {
      id: 'mips-cache-2', moduleId: 'cache', difficulty: 'Trung bình',
      source: 'Ch5 · Mô phỏng Tách bit Địa chỉ Cache bằng MIPS',
      title: 'Tách trường Index (6b) và Tag (22b) từ địa chỉ 32-bit trong $a0',
      badge: 'Tag | Index | Off',
      mustUseOps: ['srl', 'andi'],
      prompt: 'Xét bộ Cache có kích thước khối **16 B** (`Offset = 4 bit`: bits `3:0`) và **64 Set** (`Index = 6 bit`: bits `9:4`), phần còn lại là **`Tag` (22 bit**: bits `31:10`).\nCho địa chỉ bộ nhớ 32-bit trong **`$a0`**, hãy viết mã MIPS tách:\n- **`$v0`** = **`Index`** (`bits 9:4`, giá trị `0..63`)\n- **`$v1`** = **`Tag`** (`bits 31:10`)',
      hint: '• `Index`: dịch phải `4` bit (`srl $t0, $a0, 4`) rồi dùng mặt nạ 6 bit `0x3F` (`andi $v0, $t0, 0x3F`).\n• `Tag`: dịch phải logic `10` bit (`srl $v1, $a0, 10`)!',
      starter: '# Cache: Offset = 4 bit (3:0), Index = 6 bit (9:4), Tag = 22 bit (31:10)\n# Đầu vào: $a0 = địa chỉ 32-bit -> Đầu ra: $v0 = Index, $v1 = Tag\n',
      solution: 'srl $t0, $a0, 4\nandi $v0, $t0, 0x3F\nsrl $v1, $a0, 10',
      testCases: [
        { label: 'Addr = 100 (0x64) → Idx=6, Tag=0', initRegs: { $a0: 100 }, expectRegs: { $v0: 6, $v1: 0 } },
        { label: 'Addr = 1024 (0x400) → Idx=0, Tag=1', initRegs: { $a0: 1024 }, expectRegs: { $v0: 0, $v1: 1 } },
        { label: 'Addr = 2500 → Idx=28, Tag=2', initRegs: { $a0: 2500 }, expectRegs: { $v0: 28, $v1: 2 } },
        { label: 'Addr = 0x00401234 → Idx=35, Tag=4100', initRegs: { $a0: 0x00401234 }, expectRegs: { $v0: 35, $v1: 4100 } },
        { label: 'Addr = 0 → Idx=0, Tag=0', initRegs: { $a0: 0 }, expectRegs: { $v0: 0, $v1: 0 } }
      ]
    }
  ];

  function getSolvedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(SOLVED_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function markSolved(id) {
    if (!id) return;
    const s = getSolvedSet();
    if (!s.has(id)) {
      s.add(id);
      try { localStorage.setItem(SOLVED_KEY, JSON.stringify([...s])); } catch (_) {}
      if (global.ProgressTreeUI && typeof global.ProgressTreeUI.refresh === 'function') {
        global.ProgressTreeUI.refresh();
      }
    }
  }
  function loadDraft(id) {
    try {
      const map = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      return (map && typeof map === 'object' && typeof map[id] === 'string') ? map[id] : null;
    } catch (_) { return null; }
  }
  function saveDraft(id, code) {
    try {
      const map = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      map[id] = String(code ?? '');
      localStorage.setItem(DRAFT_KEY, JSON.stringify(map));
    } catch (_) {}
  }
  function getByModule(modId) {
    return PROBLEMS.filter(p => p.moduleId === modId);
  }
  function getAll() {
    return PROBLEMS.slice();
  }

  global.MIPSPracticeExercises = {
    SOLVED_KEY,
    DRAFT_KEY,
    PROBLEMS,
    getByModule,
    getAll,
    getSolvedSet,
    markSolved,
    loadDraft,
    saveDraft
  };
})(window);
