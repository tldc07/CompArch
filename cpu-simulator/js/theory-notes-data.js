/* ==========================================================================
   Comprehensive Systematic Theory, Formula Sheet & Slide Exercises (Ch1–Ch6)
   Powers the Collapsible Theory Slide-Over Drawer for all 9 Theory Sub-Labs!
   Aligned 100% with HCMUT CO2007 / CO2008 Slides & Final Exams
   ========================================================================== */

(function (global) {
  'use strict';

  const THEORY_SECTIONS = {
    'perf': {
      title: '1. Công nghệ, Hiệu suất CPU & Định luật Amdahl (Chương 1)',
      shortLabel: 'Hiệu suất & Amdahl (Ch1)',
      examTopics: ['perf'],
      theory: `### 1. Kiến thức nền tảng Chương 1 (Slide 1–14)
- **Mức trừu tượng giảm dần:** Ngôn ngữ cấp cao (C/Java) → Hợp ngữ (Assembly) → Ngôn ngữ máy (Binary).
- **Lịch sử công nghệ bán dẫn (từ cũ đến mới):** Bóng đèn chân không (*Vacuum Tube*) → Bóng bán dẫn (*Transistor*) → Mạch tích hợp (*IC*) → *VLSI / ULSI*.
- **Định luật Moore:** Số lượng bóng bán dẫn trên chip tăng gấp đôi sau mỗi ~18–24 tháng.
- **Bức tường công suất (Power Wall — năm 2004):** Tần số xung nhịp Intel ngừng tăng/giảm từ năm 2004 vì công suất động $P = C \\cdot V^2 \\cdot f$ tăng quá nóng, không thể tản nhiệt thêm ⇒ chuyển sang kiến trúc **đa nhân (Multicore)**.

### 2. Các khái niệm Đo lường Hiệu suất (Slide 17–25)
- **Response Time (Execution Time):** Thời gian hoàn thành **1 tác vụ**.
- **Throughput (Bandwidth):** Tổng số tác vụ hoàn thành trong **1 đơn vị thời gian**.
  - Thay CPU nhanh hơn ⇒ giảm Response Time VÀ tăng Throughput.
  - Thêm nhiều CPU giống nhau ⇒ **tăng Throughput**, Response Time của 1 tác vụ đơn lẻ không đổi.
- **Elapsed Time vs CPU Time:** Elapsed Time tính cả thời gian chờ I/O, hệ điều hành (OS) và thời gian rảnh; CPU Time chỉ tính thời gian CPU thực sự xử lý chương trình.
- **3 yếu tố quyết định CPU Time:**
  1. **Instruction Count ($IC$):** phụ thuộc giải thuật, ngôn ngữ lập trình, trình biên dịch (*Compiler*) và tập lệnh (*ISA*).
  2. **CPI (Cycles Per Instruction):** phụ thuộc *ISA*, *Compiler* và *Vi kiến trúc phần cứng*.
  3. **Clock Cycle Time ($T_{\\text{clk}} = 1/f$):** phụ thuộc công nghệ phần cứng và thiết kế mạch.

### 3. Định luật Amdahl & Bài toán Ngược (Cực hay ra thi!)
- Cải tiến một thành phần chỉ chiếm tỉ lệ $F$ thời gian thực thi sẽ **bị chặn trên** bởi phần không được cải tiến $(1 - F)$: ngay cả khi phần đó chạy nhanh vô cực ($S \\to \\infty$), Speedup tối đa chỉ đạt $\\frac{1}{1 - F}$!
- **Bẫy đề thi (Đề 201 Câu 20):** Nếu đề yêu cầu tăng tốc toàn chương trình lên $K$ lần bằng cách chỉ giảm CPI của 1 nhóm lệnh, hãy tính $\\text{CPI}_{\\text{mục tiêu}} = \\text{CPI}_{\\text{cũ}} / K$. Nếu tổng đóng góp của **các nhóm lệnh khác** đã lớn hơn hoặc bằng $\\text{CPI}_{\\text{mục tiêu}}$ ⇒ bài toán **BẤT KHẢ THI** ($\\text{newCPI} \\le 0$)!

### 4. Multicore, Tính nhất quán Cache (Cache Coherence) & SIMD (Mở rộng Ch1/Ch5)
- **Multicore & Cache Coherence:** Khi nhiều nhân CPU cùng có L1 Cache riêng và chia sẻ RAM, hai nhân có thể giữ hai bản sao khác nhau của cùng ô nhớ ⇒ giải quyết bằng giao thức **Snooping / MESI** (*Modified, Exclusive, Shared, Invalid*): khi 1 nhân ghi, phát tín hiệu **Invalidate** xóa bản sao cũ ở cache nhân khác.
- **SIMD / Subword Parallelism:** Một lệnh thao tác đồng thời trên nhiều phần tử dữ liệu ngắn (VD 4 số float 32-bit trong thanh ghi 128-bit), tăng tốc mạnh cho đồ họa, âm thanh và AI.`,
      formulas: `### Toàn bộ Công thức Đánh giá Hiệu suất (L.O.1)
- **Hiệu suất & Tỉ lệ tăng tốc (Speedup):**
$$\\text{Performance}_X = \\frac{1}{T_X} \\qquad \\text{Speedup} = \\frac{\\text{Performance}_X}{\\text{Performance}_Y} = \\frac{T_Y}{T_X}$$
- **Phương trình Hiệu suất CPU cơ bản (Iron Law):**
$$T_{\\text{CPU}} = \\text{Clock Cycles} \\times T_{\\text{clk}} = \\frac{\\text{IC} \\times \\text{CPI}}{f}$$
- **CPI trung bình có trọng số:**
$$\\text{CPI}_{\\text{avg}} = \\frac{\\sum (\\text{IC}_i \\times \\text{CPI}_i)}{\\text{IC}_{\\text{total}}} = \\sum_{i} (f_i \\times \\text{CPI}_i)$$
- **Định luật Amdahl (Thuận & Giới hạn trần):**
$$\\text{Speedup} = \\frac{1}{(1 - F) + \\frac{F}{S}} \\qquad \\text{Speedup}_{\\max} = \\frac{1}{1 - F}$$
- **Công suất động & Năng lượng tiêu thụ:**
$$P_{\\text{dynamic}} = C \\times V^2 \\times f \\qquad \\text{Energy} = P \\times T_{\\text{exec}}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Phương trình Hiệu suất Cơ bản (CPU Time, Clock Cycles & Speedup 2 máy)',
          tag: 'Rất hay thi • Slide Ch1 (20–22), Đề 201',
          method: '1. Ghi nhớ phương trình sắt: $T_{\\text{CPU}} = \\text{Clock Cycles} \\times T_{\\text{clk}} = \\frac{\\text{IC} \\times \\text{CPI}}{f}$.\n2. Khi so sánh 2 máy chạy **cùng 1 chương trình** (cùng $IC$), lập tỉ số trực tiếp: $\\frac{T_A}{T_B} = \\frac{\\text{CPI}_A / f_A}{\\text{CPI}_B / f_B}$.\n3. Khi tìm tần số mục tiêu $f_B$ để rút ngắn thời gian: tính $\\text{Cycles}_A = T_A \\times f_A$, nhân hệ số chu kỳ ra $\\text{Cycles}_B$, rồi $f_B = \\text{Cycles}_B / T_B$.',
          example: 'Máy A chạy ở 2 GHz mất 10s để thực thi chương trình P. Kỹ sư thiết kế Máy B muốn chạy P trong **6s**, nhưng thiết kế mới khiến số chu kỳ tăng gấp **1.2 lần**. Tìm tần số xung nhịp tối thiểu của Máy B.',
          solution: '• $\\text{Cycles}_A = T_A \\times f_A = 10\\text{ s} \\times 2 \\times 10^9\\text{ Hz} = 20 \\times 10^9\\text{ chu kỳ}$.\n• $\\text{Cycles}_B = 1.2 \\times \\text{Cycles}_A = 24 \\times 10^9\\text{ chu kỳ}$.\n• Tần số cần đạt: $f_B = \\frac{24 \\times 10^9}{6\\text{ s}} = \\mathbf{4.0\\text{ GHz}}$.',
          relatedExamId: 'c201-05'
        },
        {
          name: 'Dạng 2: Tính CPI Trung bình có Trọng số & So sánh 2 Trình biên dịch (Compiler)',
          tag: 'Chắc chắn có thi • Đề 201 CLC (Q3), Slide Ch1 (23)',
          method: '1. Nếu đề cho **số lượng lệnh từng nhóm** ($IC_i$): tính tổng $IC = \\sum IC_i$, tổng chu kỳ $\\text{Cycles} = \\sum (IC_i \\times \\text{CPI}_i)$, rồi $\\text{CPI}_{\\text{avg}} = \\text{Cycles} / IC$.\n2. Nếu đề cho **tỉ lệ phần trăm** ($f_i$): $\\text{CPI}_{\\text{avg}} = \\sum (f_i \\times \\text{CPI}_i)$.\n3. **Lưu ý khi so sánh 2 Compiler trên cùng 1 CPU:** Đừng vội kết luận trình biên dịch nào ít lệnh hơn thì nhanh hơn — phải so **tổng số chu kỳ** ($\\text{Cycles} = IC \\times \\text{CPI}_{\\text{avg}}$)!',
          example: 'Một chương trình có 200M lệnh FP (CPI=3), 100M lệnh INT (CPI=2), 80M lệnh L/S (CPI=4) và 40M lệnh Branch (CPI=2) chạy trên CPU 2 GHz. Tính $\\text{CPI}_{\\text{avg}}$ và thời gian thực thi.',
          solution: '• Tổng số lệnh: $IC = 200 + 100 + 80 + 40 = \\mathbf{420\\text{M lệnh}}$.\n• Tổng chu kỳ: $\\text{Cycles} = 200\\times 3 + 100\\times 2 + 80\\times 4 + 40\\times 2 = 600 + 200 + 320 + 80 = \\mathbf{1200\\text{M chu kỳ}}$.\n• $\\text{CPI}_{\\text{avg}} = \\frac{1200}{420} \\approx \\mathbf{2.857}$.\n• Thời gian thực thi: $T_{\\text{CPU}} = \\frac{1200 \\times 10^6}{2 \\times 10^9} = \\mathbf{0.60\\text{ s}}$.',
          relatedExamId: 'c201-03'
        },
        {
          name: 'Dạng 3: Định luật Amdahl — Bài toán Thuận & Bài toán Nghịch (Kiểm tra Bất khả thi!)',
          tag: 'Cực hay thi • Đề 201 CLC (Q4), Đề 201 (Q20), Review Final',
          method: '1. **Bài toán thuận:** Tìm Speedup tổng thể khi cải tiến phần chiếm tỉ lệ thời gian $F$ nhanh lên $S$ lần:\n   $$\\text{Speedup} = \\frac{1}{(1 - F) + \\frac{F}{S}}$$\n   *(Cải tiến nhiều phần độc lập $F_1, F_2$: $\\text{Speedup} = \\frac{1}{(1 - F_1 - F_2) + F_1/S_1 + F_2/S_2}$)*.\n2. **Bài toán nghịch (Tìm CPI mới để tăng tốc $K$ lần):**\n   - Tính $\\text{Cycles}_{\\text{mục tiêu}} = \\text{Cycles}_{\\text{cũ}} / K$.\n   - Lấy $\\text{Cycles}_{\\text{mục tiêu}}$ trừ đi chu kỳ của **tất cả các nhóm không đổi**.\n   - Nếu hiệu $\\le 0$ ⇒ **BẤT KHẢ THI** (không tồn tại CPI dương thỏa mãn!).',
          example: 'Với dữ liệu Ví dụ Dạng 2 (`200M FP × 3`, `100M INT × 2`, `80M L/S × 4`, `40M Branch × 2`, tổng `1200M CC`), cần giảm CPI của nhóm **FP** xuống bao nhiêu để chương trình chạy nhanh gấp: (a) **1.5×** và (b) **2.5×**?',
          solution: '• Chu kỳ cố định của 3 nhóm còn lại (INT + L/S + Branch) = $200 + 320 + 80 = \\mathbf{600\\text{M CC}}$.\n• **(a) Mục tiêu 1.5×:** $\\text{Cycles}_{\\text{mục tiêu}} = 1200 / 1.5 = 800\\text{M CC}$ ⇒ phần dành cho FP = $800 - 600 = 200\\text{M CC}$ ⇒ $\\text{CPI}_{\\text{FP mới}} = 200 / 200 = \\mathbf{1.0}$ (khả thi!).\n• **(b) Mục tiêu 2.5×:** $\\text{Cycles}_{\\text{mục tiêu}} = 1200 / 2.5 = 480\\text{M CC} < 600\\text{M CC}$ ⇒ **BẤT KHẢ THI!** (Ngay cả khi FP chạy mất 0 chu kỳ, Speedup tối đa chỉ đạt $1200 / 600 = 2.0\\times$).',
          relatedExamId: 'exam201clc-q3-5'
        },
        {
          name: 'Dạng 4: Công suất Động ($P = C V^2 f$), Năng lượng & Lý thuyết Power Wall',
          tag: 'Hay thi • Đề 201 CLC (Q1–2), Đề 201 (Q17)',
          method: '1. Tỉ lệ công suất động giữa 2 thế hệ chip: $\\frac{P_{\\text{new}}}{P_{\\text{old}}} = \\frac{C_{\\text{new}}}{C_{\\text{old}}} \\times \\left(\\frac{V_{\\text{new}}}{V_{\\text{old}}}\\right)^2 \\times \\frac{f_{\\text{new}}}{f_{\\text{old}}}$.\n2. Nhớ phân biệt **Công suất ($P$, Watt)** vs **Năng lượng ($E = P \\times T_{\\text{exec}}$, Joule)**: 1 tác vụ tiêu thụ ít năng lượng hơn khi giảm $P$ hoặc giảm thời gian chạy $T$.\n3. Lý thuyết chắc chắn nhớ: Thêm nhiều CPU giống nhau tăng **Throughput**, không giảm **Response Time** của 1 tác vụ đơn lẻ; từ năm 2004 tần số xung nhịp chững lại do **Power Wall**.',
          example: 'Thế hệ CPU mới giảm điện áp nguồn $V$ đi **15%** và giảm tần số $f$ đi **15%** (điện dung tải $C$ không đổi). Công suất động giảm bao nhiêu phần trăm?',
          solution: '• $\\frac{P_{\\text{new}}}{P_{\\text{old}}} = 1 \\times (0.85)^2 \\times 0.85 = (0.85)^3 = \\mathbf{0.6141}$ (chỉ còn 61.4% công suất cũ).\n• Mức công suất tiết kiệm được: $1 - 0.6141 = \\mathbf{38.6\\%}$!',
          relatedExamId: 'c201-02'
        }
      ]
    },

    'isa': {
      title: '2. Tập lệnh MIPS, Endianness, Byte Memory & Stack (Chương 2)',
      shortLabel: 'Endian, Bộ nhớ & Stack (Ch2)',
      examTopics: ['isa'],
      theory: `### 1. Quy ước Tập 32 Thanh ghi MIPS (Đề thi 201 CLC Trang 6)
| Tên thanh ghi | Số hiệu | Công dụng chính | Bảo toàn qua lời gọi hàm? |
| :--- | :---: | :--- | :---: |
| \`$zero\` | \`0\` | Hằng số \`0\` (nối đất cứng, ghi vào không đổi) | N.A. |
| \`$at\` | \`1\` | Thanh ghi tạm cho Assembler (mở rộng lệnh giả) | Không |
| \`$v0–$v1\` | \`2–3\` | Giá trị trả về của hàm / mã syscall | Không |
| \`$a0–$a3\` | \`4–7\` | 4 tham số truyền vào hàm | Không |
| \`$t0–$t7, $t8–$t9\` | \`8–15, 24–25\` | Biến tạm thời (Caller-saved) | Không |
| \`$s0–$s7\` | \`16–23\` | Biến lưu trữ cục bộ (Callee-saved) | **Có** |
| \`$gp / $sp / $fp\` | \`28 / 29 / 30\` | Global Pointer / Stack Pointer / Frame Pointer | **Có** |
| \`$ra\` | \`31\` | Return Address (được cập nhật bởi \`jal\`) | **Có** |

### 2. Thứ tự Byte (Big-Endian vs Little-Endian) & Căn lề (Alignment)
- **Big-Endian (MIPS chuẩn):** Byte trọng số lớn nhất (**MSB**) nằm ở **địa chỉ nhỏ nhất**. VD: \`0x12345678\` tại địa chỉ \`8..11\` ⇒ \`[8]=0x12, [9]=0x34, [10]=0x56, [11]=0x78\`.
- **Little-Endian (x86):** Byte trọng số nhỏ nhất (**LSB**) nằm ở **địa chỉ nhỏ nhất**. VD: \`0x00CA2021\` tại \`0x10000000\` ⇒ \`[+0]=0x21, [+1]=0x20, [+2]=0xCA, [+3]=0x00\`.
- **Quy tắc căn lề (Alignment Restrictions):**
  - \`lw / sw\` (4 bytes): địa chỉ hiệu dụng **bắt buộc chia hết cho 4**.
  - \`lh / lhu / sh\` (2 bytes): địa chỉ hiệu dụng **bắt buộc chia hết cho 2**.
  - \`lb / lbu / sb\` (1 byte): mọi địa chỉ đều hợp lệ.
- **Mở rộng dấu vs không dấu khi nạp:** \`lb / lh\` **Sign-Extend** (lặp lại bit dấu lên các bit cao); \`lbu / lhu\` **Zero-Extend** (điền \`0\` vào các bit cao).

### 3. Stack (\`$sp\`) & Cơ chế Gọi hàm (\`jal\` / \`jr $ra\`)
- Stack trong MIPS mọc từ **địa chỉ cao xuống địa chỉ thấp**:
  - **Push 1 word:** \`addi $sp, $sp, -4\` rồi \`sw $reg, 0($sp)\`.
  - **Pop 1 word:** \`lw $reg, 0($sp)\` rồi \`addi $sp, $sp, 4\`.
- **Gọi hàm \`jal func\`:** Lưu \`$ra = PC + 4\` và nhảy \`PC = func\`.
- **Trở về \`jr $ra\`:** Gán \`PC = $ra\`.

### 4. Mẹo thao tác Bit & Nạp hằng số 32-bit
- **Nạp số 32-bit \`0x12345678\`:** Bắt buộc **\`lui $t0, 0x1234\`** TRƯỚC rồi mới **\`ori $t0, $t0, 0x5678\`**!
- **Xóa 16 bit cao (\`0xFFFFCA16 → 0x0000CA16\`):** Dùng \`andi $s0, $s0, 0xFFFF\` (vì \`andi\` mở rộng \`0\` ở 16 bit cao!).
- **Đảo toàn bộ bit (NOT):** \`nor $s0, $s1, $zero\` hoặc \`nor $s0, $s1, $s1\`.`,
      formulas: `### Công thức Địa chỉ & Tầm với Nhảy/Rẽ nhánh
- **Tầm với rẽ nhánh có điều kiện (\`beq / bne\`):**
$$\\text{Branch Range} = \\pm 2^{15}\\text{ lệnh} = \\pm 2^{17}\\text{ bytes tính từ } (\\text{PC} + 4)$$
- **Vùng nhảy không điều kiện (\`j / jal\`):**
$$\\text{Jump Segment} = 2^{26}\\text{ lệnh} = 2^{28}\\text{ bytes} = 256\\text{ MB (cố định 4 bit cao của PC+4)}$$
- **Địa chỉ phần tử mảng nguyên 32-bit:**
$$\\text{Addr}(A[i]) = \\text{Base} + 4 \\times i$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Đọc/Ghi Big-Endian vs Little-Endian (`lb/lbu/lh/lw/sw`) & Lỗi Căn biên (Alignment)',
          tag: 'Chắc chắn có thi • Đề 201 CLC (Q9–10), Quiz 20–22',
          method: '1. Tính địa chỉ hiệu dụng $\\text{EA} = \\text{Reg}[rs] + \\text{offset}$.\n2. **Kiểm tra căn biên TRƯỚC KHI ĐỌC:** `lw/sw` bắt buộc $\\text{EA} \\bmod 4 = 0$; `lh/lhu/sh` bắt buộc $\\text{EA} \\bmod 2 = 0$. Vi phạm ⇒ **Alignment Error (Lỗi thực thi)**!\n3. **Xếp thứ tự byte:** Big-Endian đặt MSB tại địa chỉ nhỏ nhất; Little-Endian đặt LSB tại địa chỉ nhỏ nhất.\n4. **Mở rộng lên 32 bit:** `lb/lh` **Sign-Extend** (nhìn chữ số Hex đầu tiên: `≥ 8` thì điền toàn `F`, `< 8` thì điền `0`); `lbu/lhu` luôn **Zero-Extend** (điền `0`).',
          example: 'Bộ nhớ MIPS **Big-Endian** tại địa chỉ `8..15` chứa `0x12, 0x34, 0x56, 0x78, 0x9A, 0xBC, 0xDE, 0xF0`, với `$s0 = 8`. Tìm kết quả: (a) `lb $t0, 6($s0)`, (b) `lh $t0, 6($s0)`, (c) `lw $t0, 6($s0)`.',
          solution: '• Địa chỉ hiệu dụng $\\text{EA} = 8 + 6 = \\mathbf{14}$.\n• **(a) `lb $t0, 6($s0)`:** Đọc 1 byte tại `[14] = 0xDE` (`D = 1101₂`, bit dấu = `1`) ⇒ Sign-Extend thành **`0xFFFFFFDE`**.\n• **(b) `lh $t0, 6($s0)`:** $14 \\bmod 2 = 0$ (hợp lệ), Big-Endian đọc 2 byte `[14]=0xDE`, `[15]=0xF0` thành `0xDEF0` ⇒ Sign-Extend thành **`0xFFFFDEF0`**.\n• **(c) `lw $t0, 6($s0)`:** $14 \\bmod 4 = 2 \\neq 0$ ⇒ **Lỗi thực thi (Alignment Error)**!',
          relatedExamId: 'quiz-q20-21-align'
        },
        {
          name: 'Dạng 2: Dịch Mã C (Mảng, Vòng lặp, Thao tác Bit) ↔ Hợp ngữ MIPS',
          tag: 'Rất hay thi • Đề 201 CLC (Q6–7), Slide Ch2',
          method: '1. Truy cập mảng số nguyên 32-bit `A[i]`: dịch trái chỉ số `i` đi 2 bit (`sll $t0, $s3, 2` tương đương `× 4`), cộng vào địa chỉ nền `Base`, rồi `lw` / `sw`.\n2. Nạp hằng 32-bit bất kỳ: bắt buộc **`lui` trước, `ori` sau** (nếu làm ngược `lui` sẽ xóa sạch 16 bit thấp!).\n3. Mặt nạ bit: xóa bit dùng **`andi`** (nhớ `andi` Zero-Extend 16 bit cao nên `andi $s0, $s0, 0xFFFF` xóa sạch 16 bit cao!), bật bit dùng **`ori`**, đảo bit dùng **`nor $rd, $rs, $zero`**.',
          example: '(a) Viết lệnh xóa 16 bit cao của `$s0 = 0xFFFFCA16` thành `0x0000CA16`.\n(b) Dịch câu lệnh C `A[i] = h + A[i]` sang MIPS biết `h` ở `$s2`, `i` ở `$s3`, địa chỉ nền mảng `A` ở `$s6`.',
          solution: '• **(a)** Chỉ cần 1 lệnh duy nhất: **`andi $s0, $s0, 0xFFFF`** (vì `andi` mở rộng không 16 bit cao thành `0x0000FFFF`!).\n• **(b)**\n```mips\nsll  $t0, $s3, 2      # $t0 = 4 * i\nadd  $t0, $s6, $t0    # $t0 = &A[i]\nlw   $t1, 0($t0)      # $t1 = A[i]\nadd  $t1, $s2, $t1    # $t1 = h + A[i]\nsw   $t1, 0($t0)      # A[i] = $t1\n```',
          relatedExamId: 'c201-07'
        },
        {
          name: 'Dạng 3: Truy vết Gọi Thủ tục (`jal`, `jr $ra`) & Thao tác Ngăn xếp (`$sp`)',
          tag: 'Rất hay thi • Đề 201 (Q28–30), Đề 201 CLC (Q8)',
          method: '1. Khi gặp `jal func` tại địa chỉ `PC`: CPU đồng thời gán **`$ra = PC + 4`** và nhảy **`PC = func`**.\n2. Quy ước Stack mọc từ cao xuống thấp:\n   - **Mở khung Stack (Push $k$ words):** `addi $sp, $sp, -4k` rồi `sw` lần lượt vào `0($sp), 4($sp)...`.\n   - **Trả khung Stack (Pop $k$ words):** `lw` khôi phục các thanh ghi callee-saved (`$s0..$s7`, `$ra`) rồi `addi $sp, $sp, 4k`.\n3. Khi gặp `jr $ra`: gán `PC = $ra` quay về ngay lệnh đứng sau `jal`.',
          example: 'Cho đoạn mã:\n`0x40000000: jal funcX`\n`0x40000004: addi $v0, $zero, 10`\n`0x4000000C: funcX: addi $sp, $sp, -4`\n`0x40000010: sw $s0, 0($sp)`\n`0x40000014: addi $a0, $a0, 1`\n`0x40000018: lw $s0, 0($sp)`\n`0x4000001C: addi $sp, $sp, 4`\n`0x40000020: jr $ra`\nTìm `$ra` và `PC` sau lệnh đầu tiên (`jal`) và `PC` sau lệnh cuối (`jr $ra`).',
          solution: '• Sau lệnh `0x40000000: jal funcX`: **`$ra = 0x40000004`**, **`PC = 0x4000000C`**.\n• Cặp `addi $sp, -4 / sw` cất thanh ghi `$s0` vào Stack trước khi dùng và cặp `lw / addi $sp, +4` khôi phục lại `$s0` + `$sp`.\n• Sau lệnh `jr $ra`: CPU nhảy về **`PC = 0x40000004`** (`addi $v0, $zero, 10`).',
          relatedExamId: 'exam201-q28-30-jal'
        },
        {
          name: 'Dạng 4: Kiểm tra Tầm với Nhảy / Rẽ nhánh (`beq` vs `j`) & Xử lý Nhảy xa',
          tag: 'Hay ra câu phân loại • Slide Ch2',
          method: '1. `beq / bne` dùng offset 16-bit có dấu tính theo **word** ⇒ chỉ nhảy được trong phạm vi $\\pm 2^{15}\\text{ lệnh} = \\pm 128\\text{ KB}$ quanh `PC + 4`.\n2. `j / jal` dùng 26-bit word ⇒ nhảy được trong vùng **256 MB** có cùng **4 bit cao** với `PC + 4`.\n3. Nếu đích của `beq $s0, $s1, far` vượt quá $\\pm 128\\text{ KB}$, trình biên dịch tự đảo điều kiện thành:\n   `bne $s0, $s1, next` theo sau bởi `j far`.',
          example: 'Lệnh `beq $t0, $t1, target` tại `PC = 0x00400000` có thể nhảy trực tiếp đến `target = 0x00440000` không? Nếu không, khắc phục thế nào?',
          solution: '• Khoảng cách: `0x00440000 - 0x00400004 = 0x3FFFC ≈ 256 KB` (> giới hạn `+128 KB` của `beq`) ⇒ **KHÔNG thể** nhảy trực tiếp bằng 1 lệnh `beq`!\n• Cách khắc phục: đảo thành 2 lệnh:\n```mips\nbne $t0, $t1, skip\nj   target         # Cùng 4 bit cao 0x0 nên j nhảy tới được!\nskip:\n```',
          relatedExamId: 'c201-06'
        }
      ]
    },

    'decoder': {
      title: '3. Giải mã & Mã hóa Lệnh MIPS 32-bit (Chương 2 & 4)',
      shortLabel: 'Giải mã lệnh 32-bit',
      examTopics: ['decoder'],
      theory: `### 1. Ba khuôn dạng lệnh chuẩn 32-bit của MIPS
Mọi lệnh MIPS đều có chiều dài cố định đúng **32 bit (4 byte)** nhằm đơn giản hóa phần cứng nạp và giải mã:
| Khuôn dạng | \`opcode\` \`[31:26]\` | Các trường bit còn lại \`[25:0]\` | Lệnh tiêu biểu |
| :--- | :---: | :--- | :--- |
| **R-type** | \`0x00\` (6b) | \`rs\` (5b) · \`rt\` (5b) · \`rd\` (5b) · \`shamt\` (5b) · \`funct\` (6b) | \`add, sub, and, or, slt, sll, srl, jr, mult, div\` |
| **I-type** | 6 bit ≠ 0 | \`rs\` (5b) · \`rt\` (5b) · \`immediate\` (16 bit) | \`addi, andi, ori, lui, lw, sw, lb, lh, beq, bne\` |
| **J-type** | \`0x02 / 0x03\` | \`address\` (26 bit) | \`j\` (\`0x02\`), \`jal\` (\`0x03\`) |

### 2. Bảng mã Opcode / Funct hay ra thi nhất
- **R-type (\`opcode = 0x00\`):** \`sll=0x00\`, \`srl=0x02\`, \`jr=0x08\`, \`mfhi=0x10\`, \`mflo=0x12\`, \`mult=0x18\`, \`div=0x1A\`, \`add=0x20\`, \`addu=0x21\`, \`sub=0x22\`, \`and=0x24\`, \`or=0x25\`, \`xor=0x26\`, \`nor=0x27\`, \`slt=0x2A\`.
- **I-type:** \`beq=0x04\`, \`bne=0x05\`, \`addi=0x08\`, \`addiu=0x09\`, \`slti=0x0A\`, \`andi=0x0C\`, \`ori=0x0D\`, \`xori=0x0E\`, \`lui=0x0F\`, \`lb=0x20\`, \`lh=0x21\`, \`lw=0x23\`, \`sb=0x28\`, \`sh=0x29\`, \`sw=0x2B\`.
- **J-type:** \`j=0x02\`, \`jal=0x03\`.

### 3. Quy tắc mở rộng Immediate 16-bit & Lệnh giả (Pseudo-instructions)
- **Sign-Extend (Mở rộng dấu):** \`addi, addiu, slti, lw, sw, lb, lh, beq, bne\`.
- **Zero-Extend (Mở rộng không):** \`andi, ori, xori\` (16 bit cao luôn điền \`0\`).
- **\`nop\` (\`0x00000000\`):** Chính là lệnh \`sll $zero, $zero, 0\` (KHÔNG phải \`add $zero, $zero, $zero\` vì \`add\` có \`funct = 0x20\`!).
- **Lệnh giả phổ biến:**
  - \`li $t0, 10\` $\\rightarrow$ \`addi $t0, $zero, 10\` hoặc \`ori $t0, $zero, 10\`.
  - \`move $t0, $t1\` $\\rightarrow$ \`add $t0, $t1, $zero\`.
  - \`blt $t0, $s1, loop\` $\\rightarrow$ \`slt $at, $t0, $s1\` + \`bne $at, $zero, loop\`.
  - \`la $s0, label\` $\\rightarrow$ \`lui $at, upper\` + \`ori $s0, $at, lower\` (chiếm **2 từ lệnh = 8 byte**!).`,
      formulas: `### Công thức Mã hóa & Giải mã
- **Ghép từ máy 32-bit R-type:**
$$\\text{Word}_R = (\\text{op} \\ll 26) \\mid (rs \\ll 21) \\mid (rt \\ll 16) \\mid (rd \\ll 11) \\mid (\\text{shamt} \\ll 6) \\mid \\text{funct}$$
- **Immediate cho lệnh rẽ nhánh (\`beq / bne\`):**
$$\\text{imm}_{16} = \\frac{\\text{TargetAddr} - (\\text{PC} + 4)}{4} \\quad \\in [-32768,\\; +32767]$$
- **Trường 26-bit cho lệnh nhảy (\`j / jal\`):**
$$\\text{addr}_{26} = (\\text{TargetAddr} \\gg 2) \\;\\&\\; \\texttt{0x03FFFFFF}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Mã hóa Lệnh Hợp ngữ MIPS → Mã máy 32-bit (R-type, I-type, J-type)',
          tag: 'Rất hay thi • Quiz 26–28, Ôn tập Ch2',
          method: '1. Xác định khuôn dạng lệnh (`R`, `I`, hay `J`) và tra mã `opcode` (6 bit) + `funct` (6 bit nếu R-type).\n2. **Cẩn thận thứ tự thanh ghi trong mã máy khác cú pháp hợp ngữ:**\n   - R-type `add $rd, $rs, $rt` ⇒ mã máy sắp: `opcode | rs | rt | rd | shamt | funct`.\n   - I-type `lw $rt, imm($rs)` hoặc `addi $rt, $rs, imm` ⇒ mã máy sắp: `opcode | rs | rt | imm16`.\n   - Riêng `beq $rs, $rt, offset` giữ đúng thứ tự `rs` trước `rt`.\n3. Nếu `imm` là **số âm** (VD `-32`), đổi sang **bù 2 16-bit** rồi nhóm 4 bit một thành 8 chữ số Hex.',
          example: 'Chuyển hai lệnh sau sang mã máy Hex 32-bit: (a) `add $t0, $s1, $s2` và (b) `lw $t0, -32($s1)`.',
          solution: '• **(a) `add $t0, $s1, $s2` (R-type):** `op=0 (000000)`, `rs=$s1=17 (10001)`, `rt=$s2=18 (10010)`, `rd=$t0=8 (01000)`, `shamt=0 (00000)`, `funct=32 (100000)`.\n  Ghép 32-bit: `0000_0010_0011_0010_0100_0000_0010_0000₂` = **`0x02324020`**.\n• **(b) `lw $t0, -32($s1)` (I-type):** `op=35 (100011)`, `rs=$s1=17 (10001)`, `rt=$t0=8 (01000)`, `imm = -32 = 0xFFE0` (`1111_1111_1110_0000₂`).\n  Ghép 32-bit: `1000_1110_0010_1000_1111_1111_1110_0000₂` = **`0x8E28FFE0`**.',
          relatedExamId: 'quiz-q28-lw'
        },
        {
          name: 'Dạng 2: Giải mã ngược từ Hex 32-bit → Hợp ngữ & Tính địa chỉ đích `beq` / `j`',
          tag: 'Cực hay thi • Test 115 (Q13–16), Ôn tập 1.1',
          method: '1. Đổi 8 ký tự Hex → 32 bit nhị phân.\n2. Đọc **6 bit đầu `[31:26]`** để nhận diện khuôn dạng:\n   - `000000` (0) → **R-type**: đọc 6 bit cuối `funct` để biết tên lệnh (`0x20=add, 0x22=sub, 0x18=mult, 0x00=sll...`).\n   - `000010` (`0x02`) → `j`; `000011` (`0x03`) → `jal` (**J-type**).\n   - Các mã khác → **I-type** (`0x04=beq, 0x05=bne, 0x08=addi, 0x23=lw, 0x2B=sw...`).\n3. Tính địa chỉ nhảy:\n   - `beq / bne`: $\\text{Target} = (\\text{PC} + 4) + (\\text{SignExt}(\\text{imm}_{16}) \\times 4)$.\n   - `j / jal`: lấy **4 bit cao của `PC + 4`** ghép `addr26` ghép `00₂`.',
          example: 'Giải mã lệnh `0x124BFFFC` nằm tại `PC = 0x00400000` và tính địa chỉ đích nếu rẽ nhánh thành công.',
          solution: '• Nhị phân: `000100 | 10010 | 01011 | 1111_1111_1111_1100₂`.\n• `opcode = 000100₂ = 4` ⇒ lệnh **`beq`** (I-type).\n• `rs = 18 ($s2)`, `rt = 11 ($t3)`, `imm16 = 0xFFFC = -4` (số bù 2 âm!).\n• Lệnh hợp ngữ: **`beq $s2, $t3, -4`**.\n• Địa chỉ đích: $\\text{Target} = (\\texttt{0x00400000} + 4) + (-4 \\times 4) = \\texttt{0x00400004} - 16 = \\texttt{0x003FFFF4}$!',
          relatedExamId: 'test115-q13-16'
        },
        {
          name: 'Dạng 3: Phân biệt Lệnh thật vs Lệnh giả (Pseudo-instructions) & Bản chất `nop`',
          tag: 'Hay ra câu bẫy lý thuyết • Test 115, Đề 201',
          method: '1. Ghi nhớ các lệnh giả KHÔNG có trong phần cứng MIPS (Assembler sẽ tự dịch thành 1 hoặc 2 lệnh thật dùng thanh ghi `$at`):\n   - 1 lệnh thật: `move $t0, $t1` → `add $t0, $t1, $zero`; `li $t0, 10` → `addi/ori $t0, $zero, 10`; `nop` (`0x00000000`) → **`sll $zero, $zero, 0`**.\n   - 2 lệnh thật (8 byte): `la $s0, label` → `lui $at, upper` + `ori $s0, $at, lower`; `blt $t0, $t1, L` → `slt $at, $t0, $t1` + `bne $at, $zero, L`.\n2. Khi đếm số lệnh hoặc tính địa chỉ nhãn, luôn bung hết lệnh giả thành lệnh thật trước khi cộng `4 byte / lệnh`!',
          example: 'Tại sao mã máy `0x00000000` tương ứng với `nop`, và đoạn code gồm `la $s0, arr` theo sau bởi `blt $t0, $t1, loop` chiếm bao nhiêu byte bộ nhớ?',
          solution: '• Với `0x00000000`: `opcode = 0` (R-type), `rs=rt=rd=shamt=0`, **`funct = 0`** ⇒ tra bảng R-type đó là lệnh **`sll $zero, $zero, 0`** (dịch `$zero` đi 0 bit rồi ghi lại vào `$zero`, không làm đổi bất kỳ trạng thái CPU nào!).\n• `la $s0, arr` bung thành **2 lệnh** (`lui` + `ori`), `blt` bung thành **2 lệnh** (`slt` + `bne`) ⇒ tổng cộng **4 lệnh thật = 16 byte**!',
          relatedExamId: 'test115-q37-nop'
        }
      ]
    },

    'ieee754': {
      title: '4. Số học Máy tính & Chuẩn Số thực IEEE 754 (Chương 3)',
      shortLabel: 'IEEE 754 & Số học (Ch3)',
      examTopics: ['ieee754'],
      theory: `### 1. Số nguyên Bù 2 & Quy tắc Tràn số (Overflow — Ch3 Slide 4–6)
| Phép toán | Toán hạng A | Toán hạng B | Điều kiện xảy ra **Overflow** |
| :--- | :---: | :---: | :--- |
| \`A + B\` | Dương (+) | Dương (+) | Kết quả có bit dấu = \`1\` (Âm) |
| \`A + B\` | Âm (−) | Âm (−) | Kết quả có bit dấu = \`0\` (Dương) |
| \`A + B\` | Khác dấu | Khác dấu | **Không bao giờ tràn số** |
| \`A − B\` | Dương (+) | Âm (−) | Kết quả có bit dấu = \`1\` (Âm) |
| \`A − B\` | Âm (−) | Dương (+) | Kết quả có bit dấu = \`0\` (Dương) |
| \`A − B\` | Cùng dấu | Cùng dấu | **Không bao giờ tràn số** |

- **Xử lý tràn số trong MIPS:** \`add, addi, sub\` phát sinh **Overflow Exception** (lưu PC vào thanh ghi \`EPC\`, lấy bằng \`mfc0\`); còn \`addu, addiu, subu\` **bỏ qua tràn số** (ngôn ngữ C dùng nhóm lệnh này).

### 2. Phép Nhân, Chia Phần cứng & Thanh ghi \`HI / LO\` (Slide 7–19)
- **Dấu tích:** $\\text{Sign}(A \\times B) = \\text{Sign}(A) \\oplus \\text{Sign}(B)$ (**XOR**).
- **Nhân dịch bit (Shift-Add Multiplier):** Nhân 2 số không dấu $n$-bit cho tích $2n$-bit sau đúng $n$ vòng lặp: nếu bit LSB \`m0 = 1\` thì \`Product += Multiplicand\`, rồi dịch trái \`Multiplicand\` 1 bit và dịch phải \`Multiplier\` 1 bit.
- **Thuật toán Booth (Nhân số có dấu Bù 2):** Dùng cặp bit \`(Q₀, Q₋₁)\` trên thanh ghi \`(A, Q, Q₋₁)\` trong đúng $n$ vòng lặp: \`10\` ⇒ \`A ← A − M\`, \`01\` ⇒ \`A ← A + M\`, \`00/11\` ⇒ không cộng/trừ; sau đó **dịch phải số học (ASR)** giữ nguyên bit dấu của \`A\`! *(Lưu ý: phần cứng thực thêm 1 bit bảo vệ dấu ở \`A\` để tránh tràn khi \`M = -2^{n-1}\`, VD \`-8\` ở 4-bit.)*
- **Chia phục hồi (Restoring Division):** Lấy \`Remainder − Divisor\`; nếu \`≥ 0\` dịch trái \`Quotient\` chèn \`1\`, ngược lại cộng lại \`Divisor\` (phục hồi \`Remainder\`) và dịch trái \`Quotient\` chèn \`0\`, sau đó dịch phải \`Divisor\`.
- **Phép Cộng / Trừ IEEE 754 (5 bước):** (1) Giải mã dạng chuẩn hóa \`1.frac × 2^e\` → (2) **Căn chỉnh số mũ** (*Align*: dịch phải định trị của số có mũ nhỏ hơn) → (3) Cộng/trừ phần định trị có dấu → (4) **Chuẩn hóa** (*Normalize*: dịch trái/phải chỉnh mũ) → (5) **Làm tròn** (*Round to Nearest Even*, dùng bit Guard/Round/Sticky). *(Vì căn mũ và làm tròn hữu hạn nên phép cộng IEEE 754 **không có tính kết hợp**!)*
- **Lệnh MIPS:** \`mult / multu\` lưu 64-bit vào \`{HI, LO}\`; \`div / divu\` lưu **Thương vào \`LO\`** và **Số dư vào \`HI\`**. Dùng \`mfhi\` / \`mflo\` để đọc ra.

### 3. Chuẩn Số thực IEEE 754 (Single 32-bit & Double 64-bit)
| Chuẩn | Sign ($S$) | Exponent ($E$) | Fraction ($F$) | **Bias** |
| :--- | :---: | :---: | :---: | :---: |
| **Single Precision (32-bit)** | 1 bit \`[31]\` | 8 bit \`[30:23]\` | 23 bit \`[22:0]\` | **127** |
| **Double Precision (64-bit)** | 1 bit \`[63]\` | 11 bit \`[62:52]\` | 52 bit \`[51:0]\` | **1023** |

- **Các trường hợp đặc biệt của trường Exponent:**
  - $E = 0$ và $F = 0$ $\\Rightarrow$ **Zero** ($\\pm 0.0$).
  - $E = 0$ và $F \\neq 0$ $\\Rightarrow$ **Denormalized** (số siêu nhỏ dưới chuẩn).
  - $E = \\text{all } 1$ (\`255\` hoặc \`2047\`) và $F = 0$ $\\Rightarrow$ **Vô cực ($\\pm\\infty$)**.
  - $E = \\text{all } 1$ và $F \\neq 0$ $\\Rightarrow$ **NaN (Not a Number)** — ví dụ 64-bit \`0x7FFF7FFF7FFF7FFF\`.
- **Quy ước MIPS Coprocessor 1 (Số thực):** Có 32 thanh ghi 32-bit \`$f0..$f31\`. Số thực chính xác kép (\`.d\`) **bắt buộc dùng cặp thanh ghi bắt đầu bằng số CHẴN** (\`$f0, $f2, $f4...\`). Lệnh nạp/lưu số thực là \`lwc1 / swc1 / ldc1 / sdc1\` (KHÔNG dùng \`lw\` với \`$f0\`!).`,
      formulas: `### Công thức Số học & IEEE 754
- **Miền giá trị số nguyên bù 2 ($n$-bit):**
$$[-2^{n-1},\\; 2^{n-1} - 1]$$
- **Giá trị số thực chuẩn hóa IEEE 754:**
$$\\text{Value} = (-1)^S \\times (1 + \\text{Fraction}) \\times 2^{(\\text{Exponent} - \\text{Bias})}$$
- **Đổi dấu số thực 32-bit IEEE 754 (chỉ lật bit dấu MSB 31):**
$$X_{\\text{neg}} = X \\oplus \\texttt{0x80000000}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Cộng/Trừ Số nguyên Bù 2 & Kiểm tra Tràn số (Overflow)',
          tag: 'Hay thi • Slide Ch3 (4–6), Quiz Ch3',
          method: '1. Kiểm tra miền biểu diễn số bù 2 $n$-bit: $[-2^{n-1},\\; 2^{n-1} - 1]$ (8-bit: `[-128, +127]`).\n2. **Mẹo kiểm tra nhanh Overflow không cần nhớ bảng:**\n   - Cộng 2 số **cùng dấu** mà ra kết quả **ngược dấu** ⇒ **Overflow** (cộng 2 số khác dấu KHÔNG BAO GIỜ tràn).\n   - Trừ `A - B`: viết thành `A + (-B)` rồi áp dụng quy tắc cộng (trừ 2 số cùng dấu KHÔNG BAO GIỜ tràn).\n   - Quy tắc phần cứng: $\\text{Overflow} = C_{\\text{in, MSB}} \\oplus C_{\\text{out, MSB}}$.\n3. Nhớ: `add/sub/addi` báo ngoại lệ Overflow; `addu/subu/addiu` bỏ qua tràn số.',
          example: 'Với số nguyên bù 2 **8-bit**, kiểm tra phép tính nào gây tràn số: (a) `(+80) + (+60)` và (b) `(-90) - (-40)`.',
          solution: '• **(a) `(+80) + (+60)`:** `0101_0000₂ + 0011_1100₂ = 1000_1100₂` (`-116`!). Cộng 2 số dương ra kết quả bit dấu `1` (âm), tổng thật `+140 > 127` ⇒ **CÓ OVERFLOW**!\n• **(b) `(-90) - (-40) = -50`:** Trừ 2 số cùng dấu (nằm gọn trong `[-128, 127]`) ⇒ **KHÔNG tràn số**.',
          relatedExamId: 'exam201clc-q11-12-div'
        },
        {
          name: 'Dạng 2: Nhân Shift-Add, Chia Phục hồi (Restoring Division) & Thanh ghi `HI / LO`',
          tag: 'Rất hay thi • Đề 201 CLC (Q11–12), Slide Ch3',
          method: '1. **Lệnh MIPS:**\n   - `mult $s1, $s2`: tích 64-bit lưu vào `{HI, LO}` (`HI` = 32 bit cao, `LO` = 32 bit thấp).\n   - `div $s1, $s2`: **Thương (Quotient) → `LO`** (`mflo`), **Số dư (Remainder) → `HI`** (`mfhi`). *Mẹo nhớ: L**O** = Qu**o**tient, H**I** = Rema**i**nder!*\n2. **Thuật toán Shift-Add $n$-bit:** lặp $n$ bước — nếu `Multiplier[0] == 1` thì `Product += Multiplicand`; sau đó dịch trái `Multiplicand` 1 bit, dịch phải `Multiplier` 1 bit.\n3. **Chia phục hồi $n$-bit:** lặp $n+1$ bước — thử `Rem = Rem - Div`; nếu `Rem ≥ 0` thì dịch trái `Q` nhét `1`, nếu `Rem < 0` thì cộng trả `Div` và dịch trái `Q` nhét `0`; cuối bước dịch phải `Div` 1 bit.',
          example: 'Sau đoạn lệnh:\n`addi $t0, $zero, 7`\n`addi $t1, $zero, 2`\n`div $t0, $t1`\n`mfhi $s0`\n`mflo $s1`\nTìm giá trị `$s0`, `$s1` và kết quả chạy tay phép nhân 4-bit `2 × 3` (`0010 × 0011`).',
          solution: '• Với `div 7, 2`: thương $7 \\div 2 = 3$ (lưu ở `LO`), dư $1$ (lưu ở `HI`) ⇒ **`$s0 = 1`** (`mfhi`), **`$s1 = 3`** (`mflo`).\n• Nhân 4-bit `0010 × 0011`:\n  - Vòng 1 (`m0=1`): `P = 0000_0010` (`2`), `Mcand → 0100`, `Mplier → 0001`.\n  - Vòng 2 (`m0=1`): `P = 0000_0010 + 0000_0100 = 0000_0110` (`6`), `Mcand → 1000`, `Mplier → 0000`.\n  - Vòng 3–4 (`m0=0`): giữ nguyên ⇒ **`P = 0000_0110₂ = 6`**.',
          relatedExamId: 'c201-11'
        },
        {
          name: 'Dạng 3: Chuyển đổi Số thực ↔ Chuẩn IEEE 754 (32/64-bit) & Trường hợp Đặc biệt',
          tag: 'Chắc chắn có thi • Đề 201 CLC (Q13–14), Đề 201 (Q23–25), Test 115',
          method: '1. **Thập phân → IEEE 754 (32-bit, Bias = 127):**\n   - Xác định bit dấu $S$ (`0` dương, `1` âm).\n   - Đổi trị tuyệt đối sang nhị phân (phần nguyên chia 2, phần thập phân nhân 2).\n   - Chuẩn hóa dạng $1.\\text{Fraction} \\times 2^e$ ⇒ tính $E = e + 127$ (8 bit) và lấy 23 bit sau dấu chấm làm `Fraction`.\n2. **IEEE 754 → Thập phân:** Tách `S (1b) | E (8b) | F (23b)` (hoặc `1 | 11 | 52` cho 64-bit). Kiểm tra ngoại lệ trước: `E = all 1` + `F = 0` → `±∞`; `E = all 1` + `F ≠ 0` → **`NaN`**; ngược lại áp dụng $(-1)^S (1 + F) \\times 2^{E - \\text{Bias}}$.\n3. **Đổi dấu nhanh số thực 32-bit:** Chỉ cần XOR bit dấu với `0x80000000`!',
          example: '(a) Biểu diễn `12.625` sang IEEE 754 Single Precision (Hex).\n(b) Giải mã `0x40C80000` sang thập phân và nhận diện số 64-bit `0x7FFF7FFF7FFF7FFF`.',
          solution: '• **(a) `12.625`:** $12 = 1100_2$, $0.625 = 0.5 + 0.125 = 0.101_2$ ⇒ $1100.101_2 = 1.100101_2 \\times 2^3$.\n  - $S = 0$, $E = 3 + 127 = 130 = 10000010_2$, $F = 100101000..._2$.\n  - Ghép 32-bit: `0100_0001_0100_1010_0000_0000_0000_0000₂` = **`0x414A0000`**.\n• **(b) `0x40C80000`:** `0 | 10000001 (129) | 100100...` ⇒ $e = 129 - 127 = 2$, $1 + F = 1 + 0.5 + 0.0625 = 1.5625$ ⇒ $1.5625 \\times 2^2 = \\mathbf{6.25}$.\n• **`0x7FFF7FFF7FFF7FFF` (64-bit):** `S = 0`, 11 bit `E = 111_1111_1111₂ (0x7FF)` và `F ≠ 0` ⇒ **`NaN` (Not a Number)**!',
          relatedExamId: 'exam201clc-q13-14'
        },
        {
          name: 'Dạng 4: Cộng / Nhân Số thực IEEE 754 bằng tay & Quy ước Coprocessor 1',
          tag: 'Hay thi • Slide Ch3 (29–35), Đề 201 CLC (Q15)',
          method: '1. **4 bước Cộng số thực IEEE 754:**\n   - Bước 1 (*Align*): Đưa số có mũ nhỏ hơn về cùng mũ với số lớn hơn bằng cách dịch phải phần định trị (*significand*).\n   - Bước 2 (*Add*): Cộng/trừ 2 phần định trị.\n   - Bước 3 (*Normalize*): Dịch trái/phải và chỉnh lại số mũ để trở về dạng $1.xxx \\times 2^e$, kiểm tra Overflow/Underflow.\n   - Bước 4 (*Round*): Làm tròn (dùng Guard/Round/Sticky bit nếu cần).\n2. **Quy ước MIPS Coprocessor 1:** Thanh ghi `$f0..$f31`; độ chính xác kép (`.d`) **chỉ dùng cặp thanh ghi chẵn** (`$f0, $f2...`); lệnh số thực **không có dạng immediate** (như `addi.s` không tồn tại vì không đủ chỗ biểu diễn hằng thực 32-bit trong lệnh 32-bit!).',
          example: 'Thực hiện phép cộng nhị phân chuẩn IEEE 754 cho `0.5 + (-0.4375)` theo đủ 4 bước.',
          solution: '• Đổi nhị phân chuẩn hóa: $0.5 = 1.000_2 \\times 2^{-1}$; $-0.4375 = -7/16 = -1.110_2 \\times 2^{-2}$.\n• **Bước 1 (Căn mũ về $2^{-1}$):** $-1.110_2 \\times 2^{-2} = -0.111_2 \\times 2^{-1}$.\n• **Bước 2 (Cộng định trị):** $(1.000_2 - 0.111_2) \\times 2^{-1} = 0.001_2 \\times 2^{-1}$.\n• **Bước 3 (Chuẩn hóa):** Dịch trái 3 bit ⇒ $1.000_2 \\times 2^{-4} = +0.0625$ (chính xác, không cần làm tròn)!',
          relatedExamId: 'c201-15'
        }
      ]
    },

    'single-cycle': {
      title: '5. Chu kỳ CPU & Single-Cycle Datapath (Chương 4)',
      shortLabel: 'Single-Cycle CPU (Ch4)',
      examTopics: ['single-cycle'],
      theory: `### 1. Tổng quan Kiến trúc Đơn chu kỳ (Single-Cycle)
Trong bộ xử lý MIPS đơn chu kỳ, **mỗi lệnh được thực thi trọn vẹn trong đúng 1 chu kỳ xung nhịp ($\\text{CPI} = 1$)**. Chu kỳ xung nhịp bắt buộc phải dài bằng độ trễ của **lệnh chậm nhất** (thường là lệnh \`lw\`).

### 2. Năm giai đoạn thực thi lệnh (Execution Stages)
1. **IF (Instruction Fetch — Nạp lệnh):** Đưa địa chỉ từ \`PC\` vào **Instruction Memory** để đọc từ lệnh máy 32-bit; đồng thời bộ cộng \`+4\` tính \`PC + 4\`.
2. **ID (Instruction Decode — Giải mã & Đọc thanh ghi):**
   - Tách 6 bit \`Opcode [31:26]\` đưa vào **Control Unit**.
   - Đọc đồng thời 2 thanh ghi nguồn \`rs [25:21]\` (Read Reg 1) và \`rt [20:16]\` (Read Reg 2) từ **Registers File** (32 thanh ghi 32-bit ⇒ đường chọn rộng 5 bit).
   - Mở rộng dấu 16 bit \`Immediate [15:0]\` thành 32 bit qua **Sign-Extend**.
3. **EX (Execute — Thực thi tại ALU):**
   - Lệnh R-type / \`addi\`: tính toán số học/logic.
   - Lệnh \`lw\` / \`sw\`: tính địa chỉ bộ nhớ \`Reg[rs] + SignExtImm\`.
   - Lệnh \`beq\` / \`bne\`: ALU trừ \`Reg[rs] - Reg[rt]\` để xuất cờ \`Zero\`; song song **Shift Left 2** + **Branch Adder** tính địa chỉ rẽ nhánh.
4. **MEM (Memory Access — Truy xuất Data Memory):**
   - Chỉ duy nhất lệnh **Load** (\`MemRead = 1\`) và **Store** (\`MemWrite = 1\`) dùng khối này.
   - Cổng **AND** tính \`PCSrc = Branch & Zero\` quyết định cập nhật \`PC\`.
5. **WB (Write Back — Ghi ngược về thanh ghi):**
   - Khi \`RegWrite = 1\`, MUX \`MemtoReg\` chọn \`ALU Result\` (0) hoặc \`Read Data\` từ RAM (1) ghi vào thanh ghi đích (\`rd\` nếu \`RegDst=1\`, \`rt\` nếu \`RegDst=0\`).

### 3. Bảng chân trị Tín hiệu Điều khiển (Theo luồng ID/EX → MEM/PC → WB)
| Lệnh | \`RegDst\` | \`ALUSrc\` | \`ALUOp\` | \`MemRead\` | \`MemWrite\` | \`Branch\` | \`Jump\` | \`MemtoReg\` | \`RegWrite\` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **R-type** (\`add, sub...\`) | \`1\` | \`0\` | \`10\` | \`0\` | \`0\` | \`0\` | \`0\` | \`0\` | \`1\` |
| **\`addi\`** | \`0\` | \`1\` | \`00\` | \`0\` | \`0\` | \`0\` | \`0\` | \`0\` | \`1\` |
| **\`lw\`** | \`0\` | \`1\` | \`00\` | \`1\` | \`0\` | \`0\` | \`0\` | \`1\` | \`1\` |
| **\`sw\`** | \`X\` | \`1\` | \`00\` | \`0\` | \`1\` | \`0\` | \`0\` | \`X\` | \`0\` |
| **\`beq\`** | \`X\` | \`0\` | \`01\` | \`0\` | \`0\` | \`1\` | \`0\` | \`X\` | \`0\` |
| **\`j\`** | \`X\` | \`X\` | \`XX\` | \`0\` | \`0\` | \`0\` | \`1\` | \`X\` | \`0\` |

### 4. Giải mã ALU 2 mức (Two-Level ALU Decoding — Slide 20)
- **Mức 1 (Main Control):** 6-bit \`Opcode\` $\\rightarrow$ 2-bit \`ALUOp\`: \`00\` (ADD cho \`lw/sw/addi\`), \`01\` (SUB cho \`beq/bne\`), \`10\` (tra theo 6-bit \`funct\` cho R-type).
- **Mức 2 (ALU Control):** \`ALUOp + funct[5:0]\` $\\rightarrow$ 4-bit \`ALU Operation\`: \`0000\` (AND), \`0001\` (OR), \`0010\` (ADD), \`0110\` (SUB), \`0111\` (SLT), \`1100\` (NOR).

> ⚠ **Bẫy hay gặp khi đi thi:**
> - Khi \`RegWrite = 0\` (\`sw, beq, j\`), cả \`RegDst\` và \`MemtoReg\` đều là **Don't Care (\`X\`)**.
> - Dù lệnh \`add\` không dùng **Data Memory** (\`MemRead = MemWrite = 0\`), dây vật lý vẫn nối \`ALU Result\` vào chân \`Address\` và \`Read Data 2\` vào chân \`Write Data\` của Data Memory (Test 115 Câu 17)!`,
      formulas: `### Công thức Cập nhật PC & Địa chỉ trên Datapath
- **Lệnh tuần tự:**
$$\\text{PC}_{\\text{next}} = \\text{PC} + 4$$
- **Lệnh rẽ nhánh có điều kiện (\`beq\` / \`bne\`):**
$$\\text{PCSrc} = \\text{Branch} \\land \\text{Zero} \\quad (\\text{với } \\texttt{beq})$$
$$\\text{BranchTarget} = (\\text{PC} + 4) + (\\text{SignExt}(\\text{imm}_{16}) \\ll 2)$$
- **Lệnh nhảy không điều kiện (\`j\` / \`jal\`):**
$$\\text{JumpAddr} = \\{(\\text{PC}+4)[31:28],\\; \\text{addr}_{26},\\; 00_2\\}$$

### Đường đi Critical Path của từng loại lệnh
- **\`lw\` (dài nhất — quyết định $T_{\\text{clock}}$):**
$$T_{lw} = T_{\\text{IMem}} + T_{\\text{Regs}} + T_{\\text{Mux}} + T_{\\text{ALU}} + T_{\\text{DMem}} + T_{\\text{Mux}} + T_{\\text{Regs}}$$
- **R-type (\`add, sub...\`):**
$$T_R = T_{\\text{IMem}} + T_{\\text{Regs}} + T_{\\text{Mux}} + T_{\\text{ALU}} + T_{\\text{Mux}} + T_{\\text{Regs}}$$
- **\`sw\`:** $T_{sw} = T_{\\text{IMem}} + T_{\\text{Regs}} + T_{\\text{Mux}} + T_{\\text{ALU}} + T_{\\text{DMem}}$
- **\`beq\`:** $T_{beq} = T_{\\text{IMem}} + \\max(T_{\\text{Regs}} + T_{\\text{Mux}} + T_{\\text{ALU}},\\; T_{\\text{SE}} + T_{\\text{SL2}} + T_{\\text{Add}}) + T_{\\text{Mux}}$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Xác định Tín hiệu Điều khiển & Khối phần cứng tham gia / không dùng',
          tag: 'Cực hay thi • Slide 22, Đề 201 CLC, Đề 151',
          method: '1. Phân loại lệnh thuộc nhóm **R-type** (`add, sub, and, or, slt`), **I-type ALU** (`addi, slti`), **Load** (`lw`), **Store** (`sw`), **Branch** (`beq/bne`) hay **Jump** (`j`).\n2. Điền bảng điều khiển theo thứ tự luồng dữ liệu: `ID/EX` (`RegDst, ALUSrc, ALUOp, ALUCtrl`) → `MEM/PC` (`MemRead, MemWrite, Branch, Jump, Zero, PCSrc`) → `WB` (`MemtoReg, RegWrite`).\n3. **Bẫy hay sai:** Khi `RegWrite = 0` (`sw, beq, j`), cả `RegDst` và `MemtoReg` đều là **Don\'t Care (`X`)**. Lệnh `add` KHÔNG dùng Data Memory, Sign-Extend và Shift Left 2, nhưng dây vật lý vẫn nối sẵn vào các khối này.',
          example: 'Xác định bộ tín hiệu điều khiển (`RegDst, ALUSrc, MemtoReg, RegWrite, MemRead, MemWrite, Branch, ALUOp`) và các khối **không sử dụng** cho 2 lệnh: (a) `lw $t0, 0($t1)` và (b) `sw $s0, 100($s2)`.',
          solution: '• **(a) `lw $t0, 0($t1)`:**\n  - `RegDst = 0` (ghi vào `rt = $t0`), `ALUSrc = 1` (lấy `SignExt(0)`), `ALUOp = 00` (`ALUCtrl = 0010` phép ADD), `MemRead = 1`, `MemWrite = 0`, `Branch = 0`, `MemtoReg = 1` (lấy từ Data Memory), `RegWrite = 1`.\n  - Các tín hiệu bằng `0`: `RegDst, MemWrite, Branch, Jump`.\n  - Khối không tham gia logic: *Shift Left 2*, *Branch Adder* và cổng *AND* nhánh.\n• **(b) `sw $s0, 100($s2)`:**\n  - `ALUSrc = 1`, `ALUOp = 00`, `MemRead = 0`, `MemWrite = 1`, `Branch = 0`, `RegWrite = 0`, còn **`RegDst = X`** và **`MemtoReg = X`** (vì không ghi về Registers).',
          relatedExamId: 'exam201clc-q23'
        },
        {
          name: 'Dạng 2: Truy vết giá trị chân Vào/Ra các khối chức năng (Functional Units I/O)',
          tag: 'Rất hay thi • Test 115 (Q17–22), Slide 22',
          method: '1. Tính giá trị khởi tạo các thanh ghi theo quy luật đề cho (thường `Reg[i] = 2 × i` hoặc `3 × i`, nhớ `$s0=$16, $s1=$17, $s2=$18, $t0=$8...`).\n2. Giải mã lệnh tách `rs, rt, rd, imm16`: chân `Read Reg 1 = rs`, `Read Reg 2 = rt`, chân `Sign-Extend In` luôn nhận **16 bit thấp** `[15:0]` của lệnh.\n3. Tính `ALU Result`, từ đó suy ra chân `Address` (= `ALU Result`) và `Write Data` (= `Read Data 2 = Reg[rt]`) của Data Memory (kể cả với lệnh `add` dù `MemRead=MemWrite=0`!).',
          example: 'Giả sử mỗi thanh ghi lưu `2 × số hiệu thanh ghi` (`$s0 = 32, $s1 = 34, $s2 = 36`) và `Mem[136] = 2021`. Hãy xác định giá trị vào/ra của Registers, ALU và Data Memory khi chạy `lw $s0, 100($s2)`.',
          solution: '• **Registers:** `Read Reg 1 = 18 ($s2)` → `Read Data 1 = 36`; `Read Reg 2 = 16 ($s0)` → `Read Data 2 = 32`; `Write Reg = 16 ($s0)` (vì `RegDst = 0`).\n• **Sign-Extend:** `In = 100` → `Out = 100` (32-bit).\n• **ALU:** `In1 = 36`, `In2 = 100` (`ALUSrc = 1`) → **`ALU Result = 136`**, `Zero = 0`.\n• **Data Memory:** `Address = 136`, `MemRead = 1` → **`Read Data = Mem[136] = 2021`** → qua MUX `MemtoReg = 1` ghi `2021` vào `$s0`.',
          relatedExamId: 'test115-q17-19'
        },
        {
          name: 'Dạng 3: Phân tích lỗi kẹt dây điều khiển (Stuck-at-0 / Stuck-at-1 Fault)',
          tag: 'Hay thi phân loại • Quiz & Đề 201',
          method: '1. So sánh giá trị bị kẹt (`0` hoặc `1`) với bảng chân trị chuẩn của từng nhóm lệnh (`R-type`, `lw`, `sw`, `beq`, `j`).\n2. Lệnh nào vốn cần giá trị **trùng với giá trị bị kẹt** hoặc là **Don\'t Care (`X`)** thì vẫn chạy ĐÚNG; lệnh nào cần giá trị **ngược lại** sẽ bị HỎNG.\n3. **Chú ý bẫy:** Nếu `MemRead` kẹt `1`, lệnh `add` hay `sw` vẫn có thể bị ảnh hưởng? Nếu đọc RAM ở địa chỉ không hợp lệ có thể gây lỗi bộ nhớ, nhưng trên lý thuyết Datapath cơ bản `MemtoReg = 0` chặn dữ liệu đọc nên lệnh `add` vẫn ghi đúng kết quả ALU; ngược lại `MemtoReg` kẹt `1` làm hỏng toàn bộ `R-type`!',
          example: 'Trên Single-Cycle Datapath, nếu dây tín hiệu **`RegDst` bị kẹt cứng ở mức `0`** (Stuck-at-0), những loại lệnh nào trong `{add, lw, sw, beq}` sẽ thực thi SAI?',
          solution: '• So bảng chuẩn của `RegDst`: `add` cần `1`, `lw` cần `0`, `sw` là `X`, `beq` là `X`.\n• Do đó: `lw`, `sw`, `beq` **vẫn chạy đúng**.\n• Duy nhất nhóm **R-type (`add`) chạy SAI** vì kết quả bị ghi nhầm vào thanh ghi nguồn `rt` thay vì thanh ghi đích `rd`!',
          relatedExamId: 'ch4-s22-add'
        },
        {
          name: 'Dạng 4: Sửa đổi / Mở rộng Datapath cho lệnh mới (`bne`, `lui`, `jal`, `jr`)',
          tag: 'Dạng tự luận / nâng cao • Ôn tập Ch4',
          method: '1. Viết phương trình RTL mô tả chính xác lệnh mới làm gì (đọc thanh ghi nào, tính toán gì, ghi vào đâu, cập nhật `PC` thế nào).\n2. Kiểm tra trên Datapath chuẩn đã có đường dây/khối đó chưa; nếu thiếu thì bổ sung đúng **MUX + tín hiệu điều khiển mới** (không làm hỏng các lệnh cũ).\n3. Ghi nhớ nhanh 4 mở rộng kinh điển:\n   - `bne`: thêm cổng NOT cho cờ `Zero` + MUX chọn `Zero` hay `~Zero` (hoặc tín hiệu `BranchNE`).\n   - `jal`: mở rộng MUX `RegDst` (thêm ngõ vào hằng số `31 = $ra`) và MUX `MemtoReg` (thêm ngõ vào `PC + 4`).\n   - `jr`: thêm ngõ vào `Read Data 1 (Reg[rs])` vào MUX chọn `Next PC`.',
          example: 'Để Single-Cycle Datapath hỗ trợ thêm lệnh **`jal label`** (`$ra = PC + 4; PC = JumpAddr`), cần bổ sung tối thiểu những gì?',
          solution: '1. Mở rộng MUX **Write Register** từ 2-to-1 thành **3-to-1**: thêm đầu vào hằng số nhị phân `11111₂ (31 = $ra)`.\n2. Mở rộng MUX **Write Data** (`MemtoReg`) từ 2-to-1 thành **3-to-1**: thêm đầu vào nối từ đường **`PC + 4`**.\n3. Khi thực thi `jal`: `Jump = 1`, `RegWrite = 1`, `RegDst = 10` (chọn `$31`), `MemtoReg = 10` (chọn `PC + 4`), `MemRead = MemWrite = Branch = 0`.',
          relatedExamId: 'c201-18'
        }
      ]
    },

    'timing': {
      title: '6. Critical Path & So sánh Hiệu suất Kiến trúc (Chương 4)',
      shortLabel: 'Critical Path & Timing',
      examTopics: ['timing'],
      theory: `### 1. So sánh 3 Kiến trúc Bộ xử lý MIPS (Ôn tập CO2008 Trang 12)
| Tiêu chí | **Single-Cycle** | **Multi-Cycle** | **5-Stage Pipeline** |
| :--- | :--- | :--- | :--- |
| **Chu kỳ xung nhịp ($T_c$)** | Rất dài ($= T_{lw}$) | Ngắn ($= \\max$ 5 tầng) | Ngắn ($= \\max$ 5 tầng) |
| **CPI lý tưởng** | Đúng bằng \`1\` | Biến thiên (\`3.5 – 4.5\`) | Tiệm cận \`1\` (khi $N \\to \\infty$) |
| **Số chu kỳ mỗi loại lệnh** | Mọi lệnh = 1 ck dài | Load=5, Store=4, ALU=4, Branch=3, Jump=2 | 1 lệnh hoàn thành / 1 ck (lệnh đầu 5 ck) |
| **Ưu / Nhược điểm** | Đơn giản nhưng lãng phí thời gian cho lệnh nhanh | Tiết kiệm phần cứng, dùng chung 1 RAM & 1 ALU | Thông lượng cao nhất, nhưng sinh Hazards & cần Pipeline Registers |

### 2. Tại sao Pipeline thực tế không đạt Speedup bằng đúng 5×?
1. **Các công đoạn không cân bằng (Unbalanced stages):** Xung nhịp bị kìm bởi tầng chậm nhất (VD: IF=200, ID=100, EX=200, MEM=200, WB=100 ⇒ $T_{single} = 800\\text{ ps}$, $T_{pipe} = 200\\text{ ps}$ ⇒ tối đa chỉ đạt $800/200 = \\mathbf{4\\times}$ thay vì $5\\times$).
2. **Chi phí nạp đầy & xả cạn đường ống (Fill & Drain):** Chương trình ít lệnh $N$ nhỏ chịu ảnh hưởng bởi $(k - 1) = 4$ chu kỳ đầu.
3. **Hazards (Stall & Flush)** và **độ trễ thanh ghi đường ống (Pipeline Register Overhead)**.

> ⚠ **Ghi nhớ vàng (Slide 30):** Cải tiến 1 khối phần cứng trong Single-Cycle **chỉ** làm chương trình chạy nhanh hơn nếu khối đó nằm trên **Critical Path của lệnh dài nhất** (\`lw\`) — ví dụ giảm độ trễ Data Memory từ 240ps xuống 220ps sẽ rút ngắn $T_{clock}$ cho TOÀN BỘ chương trình kể cả khi đoạn code không có lệnh \`lw\` (Đề 201 Câu 16)!`,
      formulas: `### Bộ công thức Thời gian & Speedup
- **Chu kỳ & Tần số cực đại:**
$$T_{\\text{single}} = \\max(T_{lw},\\; T_{sw},\\; T_R,\\; T_{beq},\\; T_j) \\qquad T_{\\text{pipe}} = T_{\\text{multi}} = \\max(T_{\\text{IF}}, T_{\\text{ID}}, T_{\\text{EX}}, T_{\\text{MEM}}, T_{\\text{WB}})$$
$$f_{\\max}\\;(\\text{GHz}) = \\frac{1000}{T_{\\text{clock}}\\;(\\text{ps})}$$
- **Thời gian thực thi $N$ lệnh (không stall):**
$$T_{\\text{exec, single}} = N \\times T_{\\text{single}} \\qquad T_{\\text{exec, multi}} = N \\times \\text{CPI}_{\\text{multi}} \\times T_{\\text{multi}}$$
$$T_{\\text{exec, pipe}} = (k + N - 1) \\times T_{\\text{pipe}}$$
- **Hệ số tăng tốc (Speedup):**
$$\\text{Speedup}_{\\text{pipe / single}} = \\frac{N \\times T_{\\text{single}}}{(k + N - 1) \\times T_{\\text{pipe}}} \\xrightarrow{N \\to \\infty} \\frac{T_{\\text{single}}}{T_{\\text{pipe}}}$$
$$\\text{CPI}_{\\text{multi}} = 5\\cdot f_{\\text{load}} + 4\\cdot f_{\\text{store}} + 4\\cdot f_{\\text{ALU}} + 3\\cdot f_{\\text{branch}} + 2\\cdot f_{\\text{jump}}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Tính Critical Path, Chu kỳ Single-Cycle ($T_{\\text{single}}$) & Tần số cực đại ($f_{\\max}$)',
          tag: 'Cực hay thi • Đề 151, Đề 201, Slide 25',
          method: '1. Đọc bảng độ trễ từng khối (`IMem, Regs, Mux, ALU, DMem, Add, SE, SL2`). Các khối không được liệt kê (như dây nối, PC, cổng AND) mặc định độ trễ = `0`.\n2. Cộng độ trễ nối tiếp dọc đường đi dài nhất của từng lệnh; **lưu ý lệnh `lw` đi qua `Regs` 2 lần** (đọc ở ID + ghi ở WB) và thường là lệnh dài nhất quyết định $T_{\\text{single}}$.\n3. Đổi sang tần số cực đại: $f_{\\max}\\;(\\text{GHz}) = \\frac{1000}{T_c\\;(\\text{ps})}$ hoặc $\\frac{1}{T_c\\;(\\text{ns})}$.\n4. **Bẫy hay gặp:** Giảm độ trễ 1 khối nằm trên Critical Path của `lw` (như `DMem`) sẽ **tăng tốc toàn bộ CPU** ngay cả khi đoạn code không có `lw`!',
          example: 'Cho độ trễ: `IMem = 200ps`, `Regs = 100ps`, `ALU = 150ps`, `DMem = 250ps`, `Mux = 20ps` (các khối khác = 0). Tính $T_{lw}$, $T_{add}$, $T_{\\text{single}}$ và $f_{\\max}$.',
          solution: '• $T_{lw} = T_{\\text{IMem}} + T_{\\text{Regs}} + T_{\\text{Mux}} + T_{\\text{ALU}} + T_{\\text{DMem}} + T_{\\text{Mux}} + T_{\\text{Regs}} = 200 + 100 + 20 + 150 + 250 + 20 + 100 = \\mathbf{840\\text{ ps}}$.\n• $T_{add} = 200 + 100 + 20 + 150 + 20 + 100 = 590\\text{ ps}$.\n• Vì chu kỳ Single-Cycle phải đáp ứng lệnh chậm nhất: $T_{\\text{single}} = \\mathbf{840\\text{ ps}}$ ⇒ $f_{\\max} = \\frac{1000}{840} \\approx \\mathbf{1.19\\text{ GHz}}$.',
          relatedExamId: 'exam151-q4-6'
        },
        {
          name: 'Dạng 2: Chu kỳ Pipeline ($T_{\\text{pipe}}$), Thời gian thực thi $N$ lệnh & Speedup',
          tag: 'Rất hay thi • Đề 201 CLC (Q17), Test 115 (Q38)',
          method: '1. Chu kỳ Pipeline bị chặn bởi **công đoạn chậm nhất**: $T_{\\text{pipe}} = \\max(T_{\\text{IF}}, T_{\\text{ID}}, T_{\\text{EX}}, T_{\\text{MEM}}, T_{\\text{WB}})$ (cộng thêm trễ thanh ghi đường ống nếu đề cho).\n2. Tính thời gian chạy $N$ lệnh (không stall): Single-Cycle = $N \\times T_{\\text{single}}$; Pipeline = $(5 + N - 1) \\times T_{\\text{pipe}}$.\n3. Khi $N \\to \\infty$, Speedup lý tưởng $= T_{\\text{single}} / T_{\\text{pipe}}$ (chỉ bằng đúng $5\\times$ khi cả 5 tầng cân bằng hoàn hảo!).',
          example: 'Cho 5 công đoạn: `IF = 200ps`, `ID = 150ps`, `EX = 200ps`, `MEM = 200ps`, `WB = 150ps`. Tính tần số Pipeline, Latency của 1 lệnh và Speedup so với Single-Cycle khi chạy $N = 100$ lệnh và $N \\to \\infty$.',
          solution: '• $T_{\\text{single}} = 200+150+200+200+150 = 900\\text{ ps}$.\n• $T_{\\text{pipe}} = \\max(200, 150, 200, 200, 150) = \\mathbf{200\\text{ ps}}$ ⇒ $f_{\\text{pipe}} = 1000/200 = \\mathbf{5\\text{ GHz}}$.\n• **Latency 1 lệnh trên Pipeline** = $5 \\times 200 = \\mathbf{1000\\text{ ps}}$ (chậm hơn Single-Cycle `900ps`, nhưng Throughput cao hơn!).\n• Với $N = 100$: $\\text{Speedup} = \\frac{100 \\times 900}{(5 + 100 - 1) \\times 200} = \\frac{90000}{20800} \\approx \\mathbf{4.33\\times}$.\n• Khi $N \\to \\infty$: $\\text{Speedup}_{\\max} = \\frac{900}{200} = \\mathbf{4.5\\times}$.',
          relatedExamId: 'exam201clc-q17'
        },
        {
          name: 'Dạng 3: So sánh Single-Cycle vs Multi-Cycle vs Pipeline theo tỉ lệ nhóm lệnh',
          tag: 'Hay thi tổng hợp • Ôn tập CO2008 (Bài 2.6–3.3)',
          method: '1. Nhớ số chu kỳ chuẩn của kiến trúc **Multi-Cycle**: `lw = 5`, `sw = 4`, `R-type/ALU = 4`, `beq = 3`, `j = 2`.\n2. Tính $\\text{CPI}_{\\text{multi}} = \\sum (f_i \\times \\text{Cycles}_i)$.\n3. So sánh bằng tổng thời gian: $T_{\\text{exec}} = N \\times \\text{CPI} \\times T_{\\text{clock}}$ (với Multi-Cycle và Pipeline có cùng $T_{\\text{clock}} = \\max$ độ trễ 5 tầng).',
          example: 'Một chương trình có 150 lệnh gồm: 50% ALU, 25% `beq`, 15% `lw`, 10% `sw`. Độ trễ mỗi tầng đều 200ps (riêng ALU 150ps). So sánh tốc độ Pipeline (không stall) so với Multi-Cycle.',
          solution: '• $\\text{CPI}_{\\text{multi}} = 0.50 \\times 4 + 0.25 \\times 3 + 0.15 \\times 5 + 0.10 \\times 4 = 2.0 + 0.75 + 0.75 + 0.40 = \\mathbf{3.9}$.\n• Cả 2 kiến trúc cùng có $T_{\\text{clk}} = \\max = 200\\text{ ps}$.\n• Multi-Cycle cần: $150 \\times 3.9 = 585\\text{ chu kỳ}$. Pipeline cần: $5 + 150 - 1 = 154\\text{ chu kỳ}$.\n• $\\text{Speedup} = \\frac{585}{154} \\approx \\mathbf{3.80\\times}$!',
          relatedExamId: 'e201-11'
        }
      ]
    },

    'pipeline': {
      title: '7. Pipeline 5 tầng, Hazards & Forwarding (Chương 4)',
      shortLabel: 'Pipeline & Forwarding (Ch4)',
      examTopics: ['pipeline', 'forwarding'],
      theory: `### 1. Nguyên lý Đường ống (Pipelining — Slide 26–38)
- Chia quá trình thực thi lệnh thành **5 công đoạn độc lập** (\`IF → ID → EX → MEM → WB\`) để **gối đầu thực thi tối đa 5 lệnh cùng lúc**.
- **Pipeline không làm giảm độ trễ (Latency)** của từng lệnh đơn lẻ (thậm chí có thể tăng nhẹ do các công đoạn không đều), mà tăng **Thông lượng (Throughput)** — lý tưởng hoàn thành **1 lệnh mỗi chu kỳ ($\\text{CPI} \\approx 1$)**.
- **4 Thanh ghi Đường ống (Pipeline Registers — Slide 34):** \`IF/ID\`, \`ID/EX\`, \`EX/MEM\`, \`MEM/WB\` đóng vai trò như "rào chắn" (barriers) giữ dữ liệu và tín hiệu điều khiển qua từng cạnh lên xung nhịp.
- **Sửa lỗi Write Register (Slide 37–38):** Số hiệu thanh ghi đích (\`rt\` hoặc \`rd\`) phải đi truyền xuyên qua \`ID/EX → EX/MEM → MEM/WB\` cùng với lệnh đó rồi mới vòng về \`Write register\` ở tầng WB!

### 2. Truyền Tín hiệu Điều khiển qua Pipeline (Slide 44)
Tất cả tín hiệu điều khiển đều được sinh ra ở tầng **ID**, chia làm 3 nhóm:
- **Nhóm EX** (\`RegDst, ALUSrc, ALUOp\`): dùng ngay tại tầng EX (chỉ lưu trong \`ID/EX\`).
- **Nhóm M** (\`Branch, MemRead, MemWrite\`): truyền qua \`ID/EX → EX/MEM\`.
- **Nhóm WB** (\`RegWrite, MemtoReg\`): truyền qua \`ID/EX → EX/MEM → MEM/WB\`.

### 3. Phân loại Hazards & Phụ thuộc Dữ liệu (Slide 47–50)
1. **Structural Hazard (Tranh chấp phần cứng):** Hai lệnh dùng cùng tài nguyên trong 1 chu kỳ. **MIPS đã loại bỏ hoàn toàn** nhờ tách rời *I-Cache / D-Cache* và có *2 cổng đọc + 1 cổng ghi riêng* trên Registers File (ghi nửa đầu chu kỳ, đọc nửa sau chu kỳ).
2. **Data Hazard (Phụ thuộc dữ liệu):**
   - **RAW (Read After Write — True Dependence):** Lệnh sau đọc thanh ghi mà lệnh trước chưa ghi xong ⇒ **Gây Data Hazard thực sự trong MIPS 5 tầng!**
   - **WAR (Write After Read) & WAW (Write After Write):** Phụ thuộc tên biến (*Name Dependence*), xử lý bằng đổi tên thanh ghi (*Register Renaming*); **không gây hazard** trong MIPS 5 tầng tuần tự (*in-order*).
   - **RAR (Read After Read):** Không bao giờ là hazard.
3. **Control Hazard:** Xảy ra với lệnh rẽ nhánh/nhảy khi chưa biết địa chỉ lệnh kế tiếp.

### 4. Ba phương pháp giải quyết Data Hazard (Slide 51–69)
1. **Code Rescheduling (Phần mềm / Compiler):** Đổi chỗ các lệnh độc lập dữ liệu vào khoảng trống sau \`lw\` để triệt tiêu stall.
2. **Chèn Stall / Bubble (Không có Forwarding):** Trì hoãn lệnh sau để tầng **ID** của nó trùng chu kỳ với tầng **WB** của lệnh trước (khoảng cách 1 lệnh → **2 stalls**; khoảng cách 2 lệnh → **1 stall**).
3. **Forwarding / Bypassing (Xúc tiến sớm):** Đưa thẳng kết quả từ \`EX/MEM\` (sau EX) hoặc \`MEM/WB\` (sau MEM) ngược vào 2 bộ MUX đầu vào ALU:
   - \`ForwardA (F1) / ForwardB (F2) = 00\`: lấy bình thường từ \`ID/EX\` (Registers).
   - \`10\`: chuyển tiếp từ **\`EX/MEM\`** (kết quả ALU lệnh ngay trước — **EX Hazard**).
   - \`01\`: chuyển tiếp từ **\`MEM/WB\`** (kết quả RAM hoặc ALU lệnh trước 2 bước — **MEM Hazard**).
   - **Double Data Hazard (Slide 64):** Nếu cả \`EX/MEM.rd\` và \`MEM/WB.rd\` đều trùng nguồn, **luôn ưu tiên \`EX/MEM\` (\`10\`)** vì chứa giá trị mới nhất!
   - **Load-Use Hazard (Slide 61 & 68):** Ngay cả khi có Forwarding, dữ liệu của \`lw\` chỉ xong ở cuối **MEM** ⇒ lệnh kế tiếp dùng kết quả \`lw\` **bắt buộc chèn 1 Stall** nhờ **Hazard Detection Unit** (\`PCWrite = 0\`, \`IF/ID.Write = 0\`, ép toàn bộ tín hiệu điều khiển vào \`ID/EX\` về \`0\`).

### 5. Xử lý Ngoại lệ (Precise Exception) & Lệch pha Xung nhịp (Clock Skew)
- **Exception / Interrupt trong Pipeline:** Khi phát sinh tràn số (\`add\`), mã lệnh sai, hoặc ngắt I/O, phần cứng Coprocessor 0 lưu \`PC\` lệnh gây lỗi vào thanh ghi **\`EPC\`**, ghi mã nguyên nhân vào **\`Cause\`** (OS đọc bằng \`mfc0\`), **flush** lệnh lỗi cùng các lệnh đi sau, rồi nhảy tới Exception Handler (\`0x80000180\`).
- **Clock Skew:** Hiện tượng tín hiệu xung nhịp tới các thanh ghi đường ống lệch nhau một khoảng nhỏ do khác biệt chiều dài dây dẫn — làm giảm biên độ thời gian và có thể buộc phải tăng chu kỳ xung nhịp tối thiểu.`,
      formulas: `### 1. Điều kiện phần cứng của Forwarding Unit (Slide 67)
- **EX Hazard (Forward từ \`EX/MEM\` → mã \`10\`):**
$$\\text{if } (\\text{EX/MEM.RegWrite} \\land (\\text{EX/MEM.rd} \\neq 0) \\land (\\text{EX/MEM.rd} = \\text{ID/EX.rs})) \\Rightarrow \\text{ForwardA} = 10$$
$$\\text{if } (\\text{EX/MEM.RegWrite} \\land (\\text{EX/MEM.rd} \\neq 0) \\land (\\text{EX/MEM.rd} = \\text{ID/EX.rt})) \\Rightarrow \\text{ForwardB} = 10$$
- **MEM Hazard (Forward từ \`MEM/WB\` → mã \`01\`, chỉ khi KHÔNG trùng EX Hazard):**
$$\\text{if } (\\text{MEM/WB.RegWrite} \\land (\\text{MEM/WB.rd} \\neq 0) \\land \\neg\\text{EX\\_Hazard}(rs) \\land (\\text{MEM/WB.rd} = \\text{ID/EX.rs})) \\Rightarrow \\text{ForwardA} = 01$$
$$\\text{if } (\\text{MEM/WB.RegWrite} \\land (\\text{MEM/WB.rd} \\neq 0) \\land \\neg\\text{EX\\_Hazard}(rt) \\land (\\text{MEM/WB.rd} = \\text{ID/EX.rt})) \\Rightarrow \\text{ForwardB} = 01$$

### 2. Điều kiện Load-Use Hazard Detection Unit (Slide 68)
$$\\text{if } (\\text{ID/EX.MemRead} \\land ((\\text{ID/EX.rt} = \\text{IF/ID.rs}) \\lor (\\text{ID/EX.rt} = \\text{IF/ID.rt}))) \\Rightarrow \\text{Stall } 1 \\text{ cycle}$$

### 3. Công thức tính Tổng chu kỳ & CPI Pipeline ($k = 5$ tầng)
$$\\text{Total Cycles} = k + (N - 1) + \\text{Total Stalls} + \\text{Total Flushes}$$
$$\\text{CPI}_{\\text{pipe}} = \\frac{\\text{Total Cycles}}{N} \\qquad \\text{Speedup} = \\frac{\\text{Cycles}_{\\text{old}} \\times T_{\\text{old}}}{\\text{Cycles}_{\\text{new}} \\times T_{\\text{new}}}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Phân loại Phụ thuộc Dữ liệu (RAW / WAR / WAW / RAR) & Xác định Data Hazard',
          tag: 'Cực hay thi • Review Final, Đề 201 CLC',
          method: '1. Với mỗi lệnh, liệt kê rõ **Thanh ghi GHI (Write)** và **Thanh ghi ĐỌC (Read)** — đặc biệt chú ý `sw $rt, offset($rs)` ĐỌC CẢ `$rs` và `$rt` và KHÔNG ghi thanh ghi nào!\n2. Xét cặp lệnh `i` (trước) → `j` (sau) dùng chung thanh ghi `R ≠ $zero`:\n   - **RAW** (`i` ghi → `j` đọc): phụ thuộc thật, **gây Data Hazard** khi khoảng cách $j - i \\le 2$.\n   - **WAR** (`i` đọc → `j` ghi) và **WAW** (`i` ghi → `j` ghi): phụ thuộc tên (*Name Dependence*), **không gây hazard** trong MIPS 5 tầng tuần tự.\n3. Kiểm tra nếu lệnh `i` là `lw` và `j = i + 1` đọc thanh ghi đích của `lw` ⇒ **Load-Use Hazard** (bắt buộc 1 Stall dù bật Forwarding!).',
          example: 'Cho 3 lệnh:\n`I1: lw $t1, 0($t0)`\n`I2: add $t2, $t1, $t3`\n`I3: sub $t1, $t2, $t4`\nLiệt kê toàn bộ phụ thuộc RAW, WAR, WAW và chỉ ra cặp nào là Load-Use Hazard.',
          solution: '• `I1` ghi `$t1`, đọc `$t0`; `I2` ghi `$t2`, đọc `$t1, $t3`; `I3` ghi `$t1`, đọc `$t2, $t4`.\n• **RAW:** `I1 → I2` qua `$t1` (khoảng cách 1, `I1` là `lw` ⇒ **Load-Use Hazard!**) và `I2 → I3` qua `$t2` (khoảng cách 1, **EX Hazard**, giải quyết hoàn toàn bằng Forwarding).\n• **WAR:** `I2 → I3` qua `$t1` (`I2` đọc trước, `I3` ghi sau).\n• **WAW:** `I1 → I3` qua `$t1` (cả hai đều ghi `$t1`).',
          relatedExamId: 'review-sad1-hazards'
        },
        {
          name: 'Dạng 2: Vẽ Biểu đồ Đa chu kỳ (Gantt) & Tính tổng chu kỳ (Không Fwd vs Có Fwd)',
          tag: 'Chắc chắn có thi • Đề 201, Test 115, Slide 55',
          method: '1. **Quy ước chuẩn MIPS (Internal RegFile Bypass):** WB ghi ở nửa đầu chu kỳ, ID đọc ở nửa sau cùng chu kỳ ⇒ lệnh sau được phép vào **ID cùng chu kỳ với WB** của lệnh trước.\n2. **Không có Forwarding (chỉ chèn Stall):**\n   - RAW khoảng cách 1 lệnh → chèn **2 stalls**.\n   - RAW khoảng cách 2 lệnh → chèn **1 stall**.\n3. **Có Forwarding:**\n   - Mọi RAW từ ALU (`add, sub, addi...`) → **0 stall** (chuyển tiếp qua `EX/MEM` hoặc `MEM/WB`).\n   - Duy nhất **Load-Use** (`lw` ngay trước lệnh dùng kết quả) → **1 stall**.\n4. Tổng chu kỳ: $\\text{Total CC} = 5 + (N - 1) + \\text{Total Stalls}$.',
          example: 'Tính tổng số chu kỳ cho 4 lệnh sau trong 2 trường hợp (a) Không Forwarding và (b) Có Forwarding:\n`1: lw $t1, 0($t0)`\n`2: lw $t2, 4($t0)`\n`3: add $t3, $t1, $t2`\n`4: sw $t3, 12($t0)`',
          solution: '• **(a) Không Forwarding:**\n  - `I2 → I3` (RAW `$t2`, khoảng cách 1): chèn **2 stalls** trước `I3` (lúc này `I1` cũng đã WB xong nên `$t1` an toàn).\n  - `I3 → I4` (RAW `$t3`, khoảng cách 1): chèn **2 stalls** trước `I4`.\n  - Tổng = $5 + (4 - 1) + 2 + 2 = \\mathbf{12\\text{ chu kỳ}}$.\n• **(b) Có Forwarding:**\n  - `I2 → I3` là **Load-Use** (`$t2`): bắt buộc chèn **1 stall** trước `I3` (sau stall, `$t2` forward từ `MEM/WB`).\n  - `I3 → I4` (`$t3`): forward từ `EX/MEM` ⇒ **0 stall**.\n  - Tổng = $5 + (4 - 1) + 1 = \\mathbf{9\\text{ chu kỳ}}$ (Speedup $= 12/9 = 1.33\\times$).',
          relatedExamId: 'exam201clc-q25-26'
        },
        {
          name: 'Dạng 3: Soi tín hiệu ForwardA / ForwardB & Thanh ghi đường ống tại Chu kỳ CCk',
          tag: 'Cực hay thi • Đề 201 CLC (Q27–29), Test 115 (Q42–45)',
          method: '1. Vẽ nhanh sơ đồ Gantt để xác định **tại đúng chu kỳ `CCk`**, lệnh nào đang ở từng tầng `IF`, `ID`, `EX`, `MEM`, `WB`.\n2. **Forwarding Unit** chỉ kiểm tra cho lệnh **đang ở tầng `EX`** (lấy `ID/EX.rs` cho `ForwardA`, `ID/EX.rt` cho `ForwardB`):\n   - Trùng thanh ghi đích của lệnh ở tầng **`MEM`** (`EX/MEM.RegWrite = 1`, `rd ≠ 0`) ⇒ mã **`10`** (ưu tiên cao nhất — xử lý *Double Data Hazard*!).\n   - Nếu không trùng `MEM` nhưng trùng thanh ghi đích của lệnh ở tầng **`WB`** (`MEM/WB.RegWrite = 1`, `rd ≠ 0`) ⇒ mã **`01`**.\n   - Còn lại ⇒ **`00`**.\n3. Kiểm tra tín hiệu điều khiển tại các khối: khối nào tương ứng lệnh ở tầng đó (EX dùng `RegDst, ALUSrc, ALUOp`; MEM dùng `Branch, MemRead, MemWrite`; WB dùng `RegWrite, MemtoReg`).',
          example: 'Cho đoạn mã bật Forwarding:\n`I1: add $s0, $t0, $t1`\n`I2: sub $s0, $s0, $t2`\n`I3: and $t3, $s0, $t4`\nXác định `ForwardA`, `ForwardB` tại chu kỳ **CC5**.',
          solution: '• Không có `lw` nên 0 stall. Tại **CC5**: `I3` ở **EX** (`rs=$s0, rt=$t4`), `I2` ở **MEM** (`EX/MEM.rd = $s0, RegWrite=1`), `I1` ở **WB** (`MEM/WB.rd = $s0, RegWrite=1`).\n• Đây là **Double Data Hazard** trên `$s0` (`ForwardA`): cả `EX/MEM` và `MEM/WB` đều trùng `$s0`, nhưng **EX Hazard luôn ưu tiên hơn MEM Hazard** để lấy giá trị mới nhất từ `I2`!\n• Kết quả tại CC5: **`ForwardA = 10`**, **`ForwardB = 00`** (`$t4` không bị phụ thuộc).',
          relatedExamId: 'ch4-s64-double'
        },
        {
          name: 'Dạng 4: Tối ưu hóa mã bằng Sắp xếp lại Lệnh (Code Rescheduling)',
          tag: 'Hay thi • Slide 53, Đề 201 (Q35–39)',
          method: '1. Tìm tất cả các cặp **Load-Use Hazard** (`lw $rx` ngay trước lệnh dùng `$rx`) — vì đây là loại stall duy nhất Forwarding không thể xóa bỏ.\n2. Tìm các lệnh **độc lập dữ liệu** phía sau (không dùng kết quả của chuỗi đang chạy và không ghi đè thanh ghi đang dùng — kiểm tra kỹ RAW, WAR, WAW để không làm sai nghĩa chương trình!).\n3. Chèn **1 lệnh độc lập** vào ngay giữa `lw` và lệnh tiêu thụ để giảm stall từ 1 xuống **0**.',
          example: 'Sắp xếp lại 4 lệnh sau để triệt tiêu hoàn toàn Load-Use Stall (giả sử có Forwarding):\n`1: lw $t1, 0($t0)`\n`2: lw $t2, 4($t0)`\n`3: add $t3, $t1, $t2`\n`4: addi $t6, $t0, 8`',
          solution: '• Ban đầu: cặp `2 → 3` (`$t2`) gây **1 Load-Use Stall** (tổng 9 CC).\n• Nhận thấy lệnh `4: addi $t6, $t0, 8` chỉ đọc `$t0` (không đổi) và ghi `$t6` (độc lập với `$t1, $t2, $t3`).\n• Đưa lệnh `4` lên giữa lệnh `2` và `3`: **`1 → 2 → 4 → 3`** ⇒ không còn Load-Use Stall nào, tổng giảm còn **8 CC**!',
          relatedExamId: 'exam201-q35-39'
        }
      ]
    },

    'branch': {
      title: '8. Control Hazards & Branch Prediction (Chương 4)',
      shortLabel: 'Branch Prediction (Ch4)',
      examTopics: ['branch'],
      theory: `### 1. Bản chất Control Hazard (Slide 50 & 70)
Khi lệnh \`beq\` / \`bne\` đi vào Pipeline, lệnh kế tiếp phải được nạp ngay ở chu kỳ sau (\`IF\`), trong khi điều kiện rẽ nhánh chưa kịp đánh giá xong:
- **Quyết định nhánh tại tầng MEM (Pipeline cơ bản Slide 46):** Đã có 3 lệnh đi sau vào các tầng IF, ID, EX ⇒ nếu đoán sai phải hủy bỏ (**Flush 3 lệnh / mất 3 chu kỳ phạt**).
- **Chuyển bộ so sánh & cộng nhánh sớm về tầng ID (Early Branch Resolution):** Biết kết quả ngay cuối tầng ID ⇒ chỉ cần **Flush 1 lệnh (mất 1 chu kỳ phạt)**!

### 2. Các chiến lược Dự đoán Nhánh (Branch Prediction — Slide 71)
1. **Static Branch Prediction (Tiên đoán tĩnh):**
   - *Predict Not-Taken:* Luôn nạp \`PC + 4\`; chỉ Flush khi nhánh thực sự rẽ (Taken).
   - *BTFN (Backward Taken, Forward Not-Taken):* Nhánh nhảy ngược (vòng lặp) đoán **Taken**, nhánh nhảy xuôi (\`if-else\`) đoán **Not-Taken**.
2. **Dynamic Branch Prediction (Tiên đoán động dựa trên lịch sử):**
   - **Bộ dự đoán 1-bit (2 trạng thái: \`0=N\`, \`1=T\`):** Chỉ lưu kết quả lần gần nhất. Nhược điểm lớn ở **vòng lặp lồng nhau**: thoát vòng lặp đoán sai 1 lần (đổi sang \`N\`), lần sau vào lại vòng lặp đoán sai thêm 1 lần nữa (**sai 2 lần/vòng lặp**!).
   - **Bộ dự đoán 2-bit Saturating Counter (4 trạng thái):**
     - \`00\` (Strongly Not Taken) ↔ \`01\` (Weakly Not Taken) ↔ \`10\` (Weakly Taken) ↔ \`11\` (Strongly Taken).
     - Phải đoán sai **2 lần liên tiếp** mới đổi hướng dự đoán ⇒ ở vòng lặp lồng nhau chỉ đoán sai đúng **1 lần duy nhất** khi thoát vòng lặp!
3. **Branch Delay Slot (Trình biên dịch):** Chèn 1 lệnh luôn thực thi ngay sau lệnh nhánh (không cần Flush).`,
      formulas: `### Công thức Hiệu suất khi có Control Hazard
- **CPI có phạt rẽ nhánh:**
$$\\text{CPI}_{\\text{actual}} = \\text{CPI}_{\\text{base}} + f_{\\text{branch}} \\times \\text{Misprediction Rate} \\times \\text{Branch Penalty}$$
- **Độ chính xác bộ dự đoán:**
$$\\text{Accuracy} = \\frac{\\text{Số lần đoán đúng}}{\\text{Tổng số lần gặp lệnh nhánh}} \\times 100\\%$$
- **Số lần đoán sai trên vòng lặp lặp $L$ lần (lặp lại nhiều đợt):**
  - Bộ 1-bit: sai **2 lần** mỗi đợt ($\\text{Accuracy} = \\frac{L-2}{L}$).
  - Bộ 2-bit: sai **1 lần** mỗi đợt ($\\text{Accuracy} = \\frac{L-1}{L}$).`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Tính Branch Penalty (số lệnh Flush) & CPI thực tế có Control Hazard',
          tag: 'Hay thi • Đề 201 (Q40), Ôn tập Ch4',
          method: '1. Xác định vị trí quyết định rẽ nhánh trong Pipeline đề cho:\n   - **Tại tầng MEM** (Pipeline chuẩn chưa tối ưu): đoán sai phải hủy 3 lệnh ở `IF, ID, EX` ⇒ **Penalty = 3 chu kỳ**.\n   - **Tại tầng EX**: hủy 2 lệnh ở `IF, ID` ⇒ **Penalty = 2 chu kỳ**.\n   - **Dời sớm về tầng ID** (thêm bộ so sánh nhanh ở ID): chỉ hủy 1 lệnh ở `IF` ⇒ **Penalty = 1 chu kỳ**.\n2. Áp dụng công thức: $\\text{CPI}_{\\text{actual}} = \\text{CPI}_{\\text{base}} + f_{\\text{branch}} \\times \\text{MispredRate} \\times \\text{Penalty}$.',
          example: 'Một Pipeline MIPS có $\\text{CPI}_{\\text{base}} = 1$, chiếm 20% lệnh rẽ nhánh. Giả sử dùng chiến thuật *Predict Not-Taken*, xác suất nhánh thực sự rẽ (Taken) là 60%. So sánh CPI khi quyết định nhánh ở tầng **MEM** (phạt 3 CC) vs tầng **ID** (phạt 1 CC).',
          solution: '• Với chiến thuật *Predict Not-Taken*, đoán sai xảy ra đúng lúc nhánh **Taken** ⇒ $\\text{MispredRate} = 60\\% = 0.6$.\n• Quyết định tại **MEM** (phạt 3 CC): $\\text{CPI} = 1 + 0.20 \\times 0.60 \\times 3 = \\mathbf{1.36}$.\n• Dời sớm về **ID** (phạt 1 CC): $\\text{CPI} = 1 + 0.20 \\times 0.60 \\times 1 = \\mathbf{1.12}$ (giảm gần 18% thời gian chạy!).',
          relatedExamId: 'ontap-branch-33'
        },
        {
          name: 'Dạng 2: Truy vết Bộ dự đoán 1-bit & 2-bit Saturating Counter theo chuỗi T/N',
          tag: 'Rất hay thi • Slide 70–71, Ôn tập Ch4',
          method: '1. Kẻ bảng 4 cột: `Bước | Trạng thái hiện tại → Dự đoán | Thực tế (T/N) | Đúng/Sai → Trạng thái mới`.\n2. **Quy tắc 2-bit (`00=SN, 01=WN, 10=WT, 11=ST`):**\n   - Dự đoán = `N` khi trạng thái là `00` hoặc `01`; dự đoán = `T` khi là `10` hoặc `11`.\n   - Gặp thực tế `T`: tăng trạng thái lên 1 (bão hòa ở `11`). Gặp `N`: giảm đi 1 (bão hòa ở `00`).\n3. **Điểm ăn điểm:** Giải thích vì sao 2-bit vượt trội 1-bit ở vòng lặp lồng nhau (2-bit sai **1 lần/đợt**, 1-bit sai **2 lần/đợt**).',
          example: 'Một vòng lặp chạy 2 đợt sinh chuỗi kết quả nhánh `T, T, T, T, N, T, T, T, T, N`. Khởi tạo ở trạng thái dự đoán Taken mạnh (`1` với 1-bit; `11` với 2-bit). Tính độ chính xác của cả 2 bộ dự đoán.',
          solution: '• **Bộ 1-bit (`1`):** Bước 1–4 đoán `T` (đúng); Bước 5 gặp `N` → **sai** (đổi sang `0`); Bước 6 đoán `N` gặp `T` → **sai** (đổi về `1`); Bước 7–9 đúng; Bước 10 gặp `N` → **sai**. Tổng đúng **7/10 (70%)**.\n• **Bộ 2-bit (`11`):** Bước 1–4 đúng (`11`); Bước 5 gặp `N` → **sai** (lùi về `10 = WT`, vẫn đoán `T`!); Bước 6 đoán `T` gặp `T` → **ĐÚNG** (quay lại `11`)! Bước 7–9 đúng; Bước 10 **sai**. Tổng đúng **8/10 (80%)**!',
          relatedExamId: 'ontap-branch-33'
        },
        {
          name: 'Dạng 3: Khai thác Khe trễ Rẽ nhánh (Branch Delay Slot)',
          tag: 'Dạng lý thuyết / tự luận • Slide Ch4',
          method: '1. Nguyên tắc: Lệnh nằm ngay sau `beq/bne` trong **Delay Slot** sẽ **LUÔN được thực thi** bất kể nhánh có nhảy hay không.\n2. Tìm lệnh hợp lệ dời vào Delay Slot theo thứ tự ưu tiên:\n   - **Tốt nhất:** Chọn 1 lệnh đứng **trước** `beq` mà **không ảnh hưởng đến toán hạng so sánh** của `beq`.\n   - Chỉ chọn lệnh từ đích nhảy hoặc sau nhánh nếu việc thực thi nó khi đi hướng ngược lại không làm hỏng kết quả (an toàn).',
          example: 'Cho đoạn mã:\n`add $s1, $s2, $s3`\n`sub $t0, $t1, $t2`\n`beq $t0, $zero, target`\nCó thể đưa lệnh nào vào Branch Delay Slot ngay sau `beq`?',
          solution: '• Lệnh `sub $t0, $t1, $t2` tạo ra `$t0` dùng ngay trong điều kiện `beq` ⇒ **KHÔNG thể** đưa xuống sau `beq`.\n• Lệnh **`add $s1, $s2, $s3`** hoàn toàn độc lập với `$t0, $t1, $t2` ⇒ đưa `add $s1, $s2, $s3` vào ngay sau `beq` giúp xóa 1 chu kỳ Flush mà chương trình vẫn đúng 100%!',
          relatedExamId: 'ontap-branch-33'
        }
      ]
    },

    'cache': {
      title: '9. Hệ thống Bộ nhớ, Cache, AMAT, VM & Chương 6',
      shortLabel: 'Cache, Banks, CS & VM (Ch5–6)',
      examTopics: ['cache'],
      theory: `### 1. Phân cấp Bộ nhớ & Nguyên lý Cục bộ (Ch5 Slide 4–7)
- **Thứ tự tốc độ giảm dần / dung lượng tăng dần:** \`Registers (<0.5ns)\` → \`L1 Cache SRAM (~1ns)\` → \`L2/L3 Cache (3–10ns)\` → \`Main Memory DRAM (50–100ns)\` → \`Flash / Disk (ms)\`.
- **Temporal Locality (Cục bộ thời gian):** Dữ liệu vừa truy xuất sẽ sớm được truy xuất lại (vòng lặp, biến đếm) ⇒ giữ lại trong Cache.
- **Spatial Locality (Cục bộ không gian):** Dữ liệu nằm cạnh ô nhớ vừa truy xuất sẽ sớm được dùng (mảng, lệnh tuần tự) ⇒ nạp cả **Block (Line)** nhiều byte cùng lúc.

### 2. Ba cơ chế Ánh xạ Cache (Block Placement)
| Cơ chế | Số Set ($S$) | Vị trí đặt Block $M$ | Trường Index | Độ phức tạp so sánh Tag |
| :--- | :---: | :--- | :---: | :--- |
| **Direct-Mapped** | $S = B$ | Duy nhất: $M \\bmod B$ | $\\log_2 B$ bit | 1 bộ so sánh (nhanh nhất, dễ xung đột) |
| **K-way Set Associative** | $S = B / K$ | Bất kỳ trong $K$ way của set $M \\bmod S$ | $\\log_2 (B/K)$ bit | $K$ bộ so sánh song song |
| **Fully Associative** | $S = 1$ | Bất kỳ line nào trong toàn Cache | \`0\` bit | $B$ bộ so sánh (tốn mạch nhất) |

### 3. Chính sách Ghi, Thay thế & Phân loại 3C Miss
- **Write-Through:** Ghi đồng thời vào cả Cache và RAM (đơn giản, tốn băng thông; dùng **Write Buffer** để tránh stall; mỗi line cần 1 bit **Valid**). Thường đi kèm **No-Write-Allocate** (khi Write Miss, ghi thẳng xuống RAM mà không nạp block lên Cache).
- **Write-Back:** Chỉ ghi vào Cache và bật cờ **Dirty = 1**; chỉ ghi trả xuống RAM khi block bị thay thế (mỗi line cần **Valid + Dirty = 2 bit**). Thường đi kèm **Write-Allocate** (khi Write Miss, nạp block lên Cache rồi mới ghi để các lần sau HIT).
- **Thay thế (Replacement):** Direct-Mapped không cần giải thuật thay thế; Set/Fully Associative dùng **LRU** (ít dùng gần đây nhất), **FIFO** (vào trước ra trước), **OPT** (tối ưu lý thuyết Belady — đuổi trang dùng lại trễ nhất trong tương lai), hoặc **Random**.
- **3C Misses:** *Compulsory* (lần đầu truy xuất), *Capacity* (Cache quá nhỏ), *Conflict* (tranh chấp cùng Set).

### 4. Bộ nhớ Ảo (Virtual Memory, TLB, Multi-Level Page Table & Nghịch lý Belady)
- CPU phát ra **Địa chỉ ảo (Virtual / Logical Address)** gồm \`VPN | Page Offset\`.
- **TLB** là bộ đệm phần cứng tốc độ cao lưu bản sao gần đây của **Page Table** để dịch nhanh \`VPN → PPN\` (luồng đầy đủ: \`VA → TLB → Page Table → PA → Cache\`).
- Khi **TLB Miss**: tra Page Table trong RAM ⇒ **CÓ THỂ hoặc KHÔNG xảy ra Page Fault** (chỉ Page Fault khi \`Valid = 0\`, trang đang nằm ở đĩa cứng).
- **Bảng trang đa cấp (Multi-level Page Table):** Giảm dung lượng RAM cấp cứng cho bảng trang (VD 32-bit VA, 4 KiB page, 4 B PTE: bảng 1 cấp tốn \`4 MiB/tiến trình\`, trong khi 2 cấp \`10-10-12\` chỉ tốn \`4 KiB\` cho L1 + vài bảng L2 thực sự dùng!).
- **Nghịch lý Belady (Belady's Anomaly):** Chỉ xảy ra với **FIFO** (tăng từ 3 lên 4 frames trên chuỗi \`1,2,3,4,1,2,5,1,2,3,4,5\` khiến Page Fault tăng từ \`9 → 10\`!). **LRU** và **OPT** là *Stack Algorithms* nên không bao giờ dính Belady.

### 5. Chương 6: Băng nhớ, Giải mã Chip (\`CS\`), Hệ thống I/O & RAID
- **Memory Banks:** Bus dữ liệu 32-bit chia **4 băng nhớ** (\`Bank = Addr mod 4\`); Bus 64-bit chia **8 băng nhớ** (\`Bank = Addr mod 8\`).
- **Mạch Giải mã Địa chỉ Chip nhớ (\`CS1 / CS2 / CS3\`):** Các bit địa chỉ cao (\`A15, A14, A13...\`) đưa qua mạch giải mã (VD \`74139 + 7408\`). Lưu ý bẫy **Address Hole** (vùng trống không gán chip) và **Aliasing** (bit cao bỏ trống như \`A16\` trong Đề HK202 khiến 1 chip ứng với nhiều vùng địa chỉ).
- **Cơ chế giao tiếp I/O:**
  - **Polling:** CPU liên tục kiểm tra cờ *Ready* (đơn giản nhưng lãng phí CPU).
  - **Interrupt-driven I/O:** Thiết bị tự báo ngắt khi xong, nhưng CPU vẫn phải chép từng word/byte.
  - **DMA (Direct Memory Access):** Bộ điều khiển DMA tự truyền trực tiếp khối dữ liệu lớn giữa Thiết bị ↔ RAM rồi chỉ ngắt CPU **1 lần** khi hoàn tất (hiệu quả nhất cho đĩa/mạng!).
  - **Memory-Mapped I/O (MMIO):** MIPS ánh xạ thanh ghi I/O vào dải địa chỉ bộ nhớ (VD \`0xFFFF0000..\`) để dùng luôn \`lw/sw\` mà không cần lệnh I/O riêng.
- **RAID (Đĩa dự phòng):** **RAID 0** (*Striping* — tăng tốc, 0 chịu lỗi), **RAID 1** (*Mirroring* — sao gương, tốn 50% dung lượng), **RAID 5** (*Distributed Parity* — dung lượng \`(N-1)/N\`, chịu hỏng 1 đĩa và không nghẽn đĩa Parity riêng).`,
      formulas: `### 1. Tách Bit Địa chỉ & Tổng số Bit phần cứng Cache
- Số lượng Block: $B = \\frac{\\text{Cache Size}}{\\text{Block Size}}$, số Set: $S = \\frac{B}{K}$ (với Direct $K=1$, Fully $K=B$).
$$\\text{Offset} = \\log_2\\!\\left(\\frac{\\text{Block Size}}{\\text{Access Unit}}\\right) \\qquad \\text{Index} = \\log_2 S \\qquad \\text{Tag} = N_{\\text{addr}} - \\text{Index} - \\text{Offset}$$
- **Tổng số bit phần cứng xây dựng Cache:**
$$\\text{Total Bits} = B \\times (\\text{Block Size} \\times 8 + \\text{Tag} + \\text{Valid}_{1} + \\text{Dirty}_{0/1})$$
- **Khôi phục địa chỉ Block từ Tag & Line (Bài 6.3d):**
$$\\text{BlockStart} = (\\text{Tag} \\ll (\\text{Index} + \\text{Offset})) \\mid (\\text{Line} \\ll \\text{Offset})$$

### 2. Hiệu suất Cache: CPI Stall, L1+L2 & AMAT
$$\\text{Miss Penalty (CC)} = T_{\\text{RAM}}\\text{ (ns)} \\times f_{\\text{CPU}}\\text{ (GHz)}$$
$$\\text{Combined Miss/Inst} = \\text{Miss}_{I} + f_{L/S} \\times \\text{Miss}_{D}$$
$$\\text{CPI}_{\\text{L1}} = \\text{CPI}_{\\text{base}} + \\text{Combined Miss/Inst} \\times \\text{Miss Penalty}$$
$$\\text{CPI}_{\\text{L1+L2 (Global)}} = \\text{CPI}_{\\text{base}} + \\text{Miss}_{\\text{L1}} \\times T_{\\text{hit,L2}} + \\text{GlobalMiss}_{\\text{L2}} \\times \\text{Miss Penalty}_{\\text{RAM}}$$
$$\\text{CPI}_{\\text{L1+L2 (Local)}} = \\text{CPI}_{\\text{base}} + \\text{CombinedMiss}_{\\text{L1}} \\times (T_{\\text{hit,L2}} + \\text{LocalMiss}_{\\text{L2}} \\times \\text{Miss Penalty}_{\\text{RAM}})$$
$$\\text{AMAT} = \\text{Hit Time} + \\text{Miss Rate} \\times \\text{Miss Penalty}$$

### 3. Chương 6: Băng nhớ & Địa chỉ Mảng 2D
$$\\text{Bank} = \\text{Addr} \\bmod \\frac{\\text{BusWidth}}{8} \\qquad \\text{Addr}(B[i, j]) = \\text{Base} + (i \\times \\text{Cols} + j) \\times \\text{ElemSize}$$`,
      exerciseTypes: [
        {
          name: 'Dạng 1: Tách bit Tag – Index – Offset & Ánh xạ Địa chỉ vào Set/Line',
          tag: 'Chắc chắn có thi • Đề 201 CLC, Đề 142, Bài 6.2',
          method: '1. Kiểm tra **đơn vị đánh địa chỉ (Access Unit)**: mặc định **Byte (1B)**; nhưng chú ý **bẫy đề 142 / 201** có thể đánh địa chỉ theo **Halfword (2B)** hoặc **Word (4B)**!\n2. Tính lần lượt 3 bước:\n   - $\\text{Offset} = \\log_2(\\text{Block Size} / \\text{Access Unit})$.\n   - Số Block $B = \\text{Cache Size} / \\text{Block Size}$, Số Set $S = B / K$ ⇒ $\\text{Index} = \\log_2 S$ (Fully Associative có $S = 1 \\Rightarrow \\text{Index} = 0$).\n   - $\\text{Tag} = N_{\\text{addr}} - \\text{Index} - \\text{Offset}$.\n3. Để tìm `Index` và `Tag` của 1 địa chỉ cụ thể: đổi sang nhị phân (hoặc chia lấy nguyên cho $2^{\\text{Offset}}$ rồi lấy phần dư $\\bmod S$).',
          example: 'Cache 128 KiB, 4-way Set Associative, 1024 sets, địa chỉ 32-bit đánh theo Byte. Tìm số bit `Tag – Index – Offset` và xác định địa chỉ `0x003D02AF` ánh xạ vào Set nào?',
          solution: '• Số Block $B = 1024 \\times 4 = 4096$ blocks ⇒ $\\text{Block Size} = 128\\text{ KiB} / 4096 = \\mathbf{32\\text{ B}}$.\n• $\\text{Offset} = \\log_2(32) = \\mathbf{5\\text{ bit}}$; $\\text{Index} = \\log_2(1024) = \\mathbf{10\\text{ bit}}$; $\\text{Tag} = 32 - 10 - 5 = \\mathbf{17\\text{ bit}}$.\n• Với `0x003D02AF`: bỏ 5 bit thấp (`>> 5`) được `0x0001E815`, lấy 10 bit thấp (`& 0x3FF`) = `0x015` = **Set 21**!',
          relatedExamId: 'exam201-2002-q3-4'
        },
        {
          name: 'Dạng 2: Tính Tổng số Bit Phần cứng xây dựng Cache',
          tag: 'Cực hay thi • Đề 201 CLC (Q31–37), Slide 19',
          method: '1. Xác định tổng số block $B$ và số bit `Tag` (theo Dạng 1).\n2. Đọc kỹ chính sách ghi để đếm bit trạng thái mỗi block:\n   - **Write-Through:** chỉ cần **1 bit `Valid`**.\n   - **Write-Back:** cần **1 bit `Valid` + 1 bit `Dirty` = 2 bit**.\n3. Áp dụng: $\\text{Total Bits} = B \\times (\\text{BlockSize}_{\\text{byte}} \\times 8 + \\text{Tag} + \\text{Valid} + \\text{Dirty})$ (nếu đổi ra KiB thì chia $8 \\times 1024$, đổi ra Kibit thì chia $1024$).',
          example: 'Tính tổng số bit phần cứng của Direct-Mapped Cache dung lượng dữ liệu 64 KB, Block = 16 B, địa chỉ 32-bit, chính sách **Write-Through**.',
          solution: '• $B = 64\\text{ KB} / 16\\text{ B} = 4096 = 2^{12}$ blocks.\n• $\\text{Offset} = 4$, $\\text{Index} = 12$, $\\text{Tag} = 32 - 12 - 4 = 16\\text{ bit}$.\n• Mỗi block chứa: $16 \\times 8 = 128\\text{ bit dữ liệu} + 16\\text{ bit Tag} + 1\\text{ bit Valid} = \\mathbf{145\\text{ bit}}$.\n• Tổng cộng: $4096 \\times 145 = \\mathbf{593{,}920\\text{ bit}} = 580\\text{ Kibit} \\approx 72.5\\text{ KiB}$.',
          relatedExamId: 'exam201clc-q31-37'
        },
        {
          name: 'Dạng 3: Mô phỏng Chuỗi Truy xuất Hit / Miss & Thay thế LRU / FIFO',
          tag: 'Rất hay thi • Đề 151 (Q32), Đề 142 (Q29), Slide Ch5',
          method: '1. Với mỗi địa chỉ truy xuất, tính nhanh cặp **`(Tag, Set)`** (nếu đề cho địa chỉ Block thì chỉ cần `Set = Block mod S`, `Tag = floor(Block / S)`).\n2. Kiểm tra `Set` tương ứng:\n   - Có mặt `Tag` (và `Valid = 1`) ⇒ **HIT** (cập nhật lại thứ tự dùng gần nhất nếu là **LRU**; **FIFO không đổi** thứ tự khi Hit!).\n   - Không có ⇒ **MISS**: nạp vào chỗ trống; nếu Set đầy, đuổi way ít dùng nhất (**LRU**) hoặc vào sớm nhất (**FIFO**).\n3. Tính $\\text{Hit Rate} = \\frac{\\text{Số Hit}}{\\text{Tổng truy xuất}}$.',
          example: 'Cache 2-way Set Associative có **2 Sets** (tổng 4 blocks), khởi tạo rỗng, thay thế **LRU**. Mô phỏng chuỗi địa chỉ **Block**: `0, 4, 0, 2, 4, 8`. Tính Hit Rate.',
          solution: '• `Set = Block mod 2`, `Tag = floor(Block / 2)`:\n  1. `0` → Set 0, Tag 0: **MISS** → `Set0=[0]`\n  2. `4` → Set 0, Tag 2: **MISS** → `Set0=[0, 4]`\n  3. `0` → Set 0, Tag 0: **HIT!** → LRU cập nhật `Set0=[4, 0]` (`0` mới nhất)\n  4. `2` → Set 0, Tag 1: **MISS** → Set 0 đầy, đuổi `4` (LRU) → `Set0=[0, 2]`\n  5. `4` → Set 0, Tag 2: **MISS** → đuổi `0` (LRU) → `Set0=[2, 4]`\n  6. `8` → Set 0, Tag 4: **MISS** → đuổi `2` (LRU) → `Set0=[4, 8]`\n• Kết quả: **1 Hit / 6 truy xuất** ($\\text{Hit Rate} = 16.7\\%$).',
          relatedExamId: 'exam151-q32-trace'
        },
        {
          name: 'Dạng 4: Tính CPI thực tế (I-Cache + D-Cache), AMAT & Cache 2 cấp (L1 + L2)',
          tag: 'Cực hay thi • Đề 201 CLC (Q38–40), Đề 151 (Q23)',
          method: '1. Đổi toàn bộ độ trễ (ns) sang **số chu kỳ CPU (CC)**: $\\text{Cycles} = T\\text{ (ns)} \\times f\\text{ (GHz)}$.\n2. Tính **tỉ lệ Miss gộp trên mỗi lệnh**: $\\text{Combined Miss} = \\text{Miss}_I + f_{L/S} \\times \\text{Miss}_D$ (mọi lệnh đều truy I-Cache, chỉ tỉ lệ $f_{L/S}$ lệnh Load/Store mới truy D-Cache!).\n3. **Phân biệt cực kỹ L2 Global vs Local Miss Rate:**\n   - Đề cho **Global Miss Rate L2**: nhân trực tiếp với $\\text{Penalty}_{\\text{RAM}}$ (KHÔNG nhân thêm $\\text{Miss}_{L1}$!).\n   - Đề cho **Local Miss Rate L2**: phải nhân $\\text{Miss}_{L1} \\times \\text{LocalMiss}_{L2} \\times \\text{Penalty}_{\\text{RAM}}$.',
          example: 'CPU 2 GHz, $\\text{CPI}_{\\text{base}} = 1.0$, tỉ lệ Miss L1 = 2%, truy cập RAM mất 100 ns. Nếu thêm **L2 Cache** (Hit time = 5 ns, **Global** Miss Rate = 0.5%), CPI mới bằng bao nhiêu và tăng tốc mấy lần?',
          solution: '• $\\text{Penalty}_{\\text{RAM}} = 100\\text{ ns} \\times 2\\text{ GHz} = 200\\text{ CC}$; $T_{\\text{hit,L2}} = 5 \\times 2 = 10\\text{ CC}$.\n• Chỉ có L1: $\\text{CPI}_{L1} = 1.0 + 0.02 \\times 200 = \\mathbf{5.0}$.\n• Thêm L2 (Global): $\\text{CPI}_{L1+L2} = 1.0 + 0.02 \\times 10 + 0.005 \\times 200 = 1.0 + 0.2 + 1.0 = \\mathbf{2.2}$.\n• Hệ số tăng tốc: $5.0 / 2.2 \\approx \\mathbf{2.27\\times}$!',
          relatedExamId: 'exam201clc-q38-40'
        },
        {
          name: 'Dạng 5: Bộ nhớ Ảo (Virtual Memory), Page Table & TLB',
          tag: 'Hay thi • Review Final (VM Q5–9), Slide Ch5',
          method: '1. Phân rã địa chỉ ảo: $\\text{Page Offset} = \\log_2(\\text{Page Size})$, $\\text{VPN} = N_{\\text{virtual}} - \\text{Page Offset}$.\n2. Phân rã địa chỉ vật lý: $\\text{PPN} = N_{\\text{physical}} - \\text{Page Offset}$ (Page Offset giữ nguyên khi dịch `VPN → PPN`!).\n3. Số dòng bảng trang $= 2^{\\text{VPN}}$; dung lượng Page Table $= 2^{\\text{VPN}} \\times \\text{Kích thước mỗi PTE}$.\n4. **Ghi nhớ lý thuyết bẫy:** **TLB Miss KHÔNG đồng nghĩa với Page Fault** (TLB Miss tra Page Table trong RAM; chỉ khi bit `Valid = 0` mới xảy ra Page Fault phải đọc từ đĩa cứng!).',
          example: 'Hệ thống địa chỉ ảo 32-bit, kích thước trang (Page) = 4 KB, RAM vật lý 64 MB, mỗi mục Page Table (PTE) chiếm 4 byte. Tính số bit VPN, PPN, Offset và dung lượng bảng trang của 1 tiến trình.',
          solution: '• $\\text{Page Offset} = \\log_2(4\\text{ KB}) = \\mathbf{12\\text{ bit}}$.\n• $\\text{VPN} = 32 - 12 = \\mathbf{20\\text{ bit}}$ (có $2^{20} = 1\\text{M}$ trang ảo).\n• RAM 64 MB $= 2^{26}\\text{ B}$ ⇒ $\\text{PPN} = 26 - 12 = \\mathbf{14\\text{ bit}}$.\n• Dung lượng Page Table $= 2^{20} \\times 4\\text{ B} = \\mathbf{4\\text{ MB}}$ cho mỗi tiến trình!',
          relatedExamId: 'review-vm-tlb'
        },
        {
          name: 'Dạng 6: Tổ chức Bộ nhớ Chương 6 (Memory Banks, Chip Select CS & Khôi phục Block)',
          tag: 'Rất hay thi • Đề 151 (Q20), Bài tập Ch6 (6.1–6.3)',
          method: '1. **Memory Banks:** Bus 32-bit → 4 băng (`Addr mod 4`); Bus 64-bit → 8 băng (`Addr mod 8`). Mảng 2D row-major: $\\text{Addr}(B[i, j]) = \\text{Base} + (i \\times \\text{Cols} + j) \\times \\text{ElemSize}$.\n2. **Chip Select (`CS1 / CS2 / CS3`):** Đổi địa chỉ thập phân sang nhị phân/Hex rồi soi **các bit địa chỉ cao** (VD `A15..A12`) đối chiếu bảng giải mã chọn chip.\n3. **Khôi phục địa chỉ Block từ `Tag` & `Line` (Bài 6.3d):** Ghép đúng thứ tự bit: `[Tag] | [Line (Index)] | [00...0 (Offset)]`.',
          example: '(a) RAM 64 KiB (địa chỉ 16-bit), Direct-Mapped Cache 32 lines × 8 B/line. Biết Line 19 chứa `Tag = 0x6D`, tìm địa chỉ bắt đầu của Block này.\n(b) Hệ thống dùng chip RAM 4 KB quản lý `CS1: 0x0000–0x0FFF`, `CS2: 0x1000–0x1FFF`, `CS3: 0x3000–0x3FFF`. Địa chỉ `15128` kích hoạt chip nào?',
          solution: '• **(a)** $\\text{Offset} = \\log_2 8 = 3\\text{ b}$, $\\text{Index} = \\log_2 32 = 5\\text{ b}$, $\\text{Tag} = 16 - 5 - 3 = 8\\text{ b}$.\n  Ghép: `Tag = 0x6D (0110_1101)` | `Line = 19 (10011)` | `Offset = 000` ⇒ `0110_1101_1001_1000₂` = **`0x6D98`** (dải `0x6D98..0x6D9F`).\n• **(b)** Đổi $15128_{10} = \\texttt{0x3B18}$ ⇒ nằm trong `[0x3000..0x3FFF]` ⇒ kích hoạt **`CS3`**!',
          relatedExamId: 's6-03'
        }
      ]
    }
  };

  global.TheoryNotesData = {
    SECTIONS: THEORY_SECTIONS
  };
})(window);
