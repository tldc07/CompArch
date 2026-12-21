/* ==========================================================================
   Fullscreen Interactive Lecture Studio — Deep First-Principles Curriculum
   9 Complete Modules × 5 Progressive Steps (45 Interactive Masterclass Steps)
   Covers CO2007 / CO2008 from foundational intuition → hardware construction
   → execution flow & algorithms → annotated code → cross-chapter connections.
   ========================================================================== */

(function (global) {
  'use strict';

  const PHASES = {
    foundation: { label: '🌱 1. Khái niệm Nền tảng', badgeCls: 'badge-cyan' },
    build:      { label: '🔧 2. Xây dựng Hệ thống',  badgeCls: 'badge-violet' },
    mechanism:  { label: '⚙️ 3. Luồng chạy & Thuật toán', badgeCls: 'badge-amber' },
    code:       { label: '💻 4. Code & RTL Chi tiết', badgeCls: 'badge-emerald' },
    connect:    { label: '🔗 5. Kết nối Toàn hệ thống', badgeCls: 'badge-rose' }
  };

  const MODULES = [
    /* ======================================================================
       BÀI 1 (CHƯƠNG 1): HIỆU SUẤT CPU & ĐỊNH LUẬT AMDAHL
       ====================================================================== */
    {
      id: 'perf',
      subTab: 'perf',
      order: 1,
      chapter: 'Chương 1 (L.O.1)',
      title: 'Bài 1: Nền tảng Hiệu suất CPU & Định luật Amdahl',
      shortTitle: 'Bài 1 · Hiệu suất & Amdahl (Ch1)',
      subtitle: 'Tại sao đồng hồ GHz cao chưa chắc nhanh hơn? Xây dựng nền tảng định lượng cho toàn bộ môn Kiến trúc Máy tính.',
      duration: '~15 phút',
      objectives: [
        'Phân biệt Thời gian phản hồi (Response Time) và Thông lượng (Throughput).',
        'Hiểu sâu bản chất 3 thừa số độc lập của Phương trình Hiệu suất CPU: IC, CPI và T_clk.',
        'Tính chính xác Weighted CPI khi chương trình gồm nhiều nhóm lệnh khác nhau.',
        'Nắm vững Định luật Amdahl để biết khi nào tối ưu phần cứng mang lại hiệu quả thực sự.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Thế nào là một máy tính "nhanh"? — Phương trình Hiệu suất Gốc',
          connection: 'Mở đầu toàn môn học: Trước khi thiết kế CPU hay Cache, kỹ sư cần thước đo định lượng chính xác để biết cải tiến nào thực sự làm máy chạy nhanh hơn.',
          narrative: `Khi so sánh hai máy tính A và B, khái niệm "nhanh hơn" có hai góc nhìn hoàn toàn khác nhau:
- **Thời gian thực thi (Execution / Response Time):** Tổng thời gian từ lúc bắt đầu đến khi **một chương trình** chạy xong. Người dùng cá nhân quan tâm chỉ số này.
- **Thông lượng (Throughput / Bandwidth):** Tổng số tác vụ hoàn thành trong **một đơn vị thời gian**. Trung tâm dữ liệu (Server) quan tâm chỉ số này.

Trong Kiến trúc Máy tính, **hiệu năng (Performance)** được định nghĩa là nghịch đảo của thời gian thực thi:
$$\\text{Performance}_X = \\frac{1}{\\text{Execution Time}_X} \\quad\\Rightarrow\\quad \\text{Speedup} = \\frac{T_{\\text{old}}}{T_{\\text{new}}}$$

Mọi CPU đồng bộ đều vận hành theo nhịp **Xung đồng hồ (Clock Cycle)** có chu kỳ $T_{clk} = \\frac{1}{f}$. Nếu một chương trình gồm $IC$ lệnh (Instruction Count) và trung bình mỗi lệnh tốn $CPI$ chu kỳ, ta thu được **Phương trình Sắt của Kiến trúc Máy tính**:
$$T_{\\text{CPU}} = IC \\times CPI \\times T_{clk} = \\frac{IC \\times CPI}{f}$$`,
          codeBlock: {
            title: 'Liên hệ thực tế: 3 yếu tố ảnh hưởng trực tiếp tới CPU Time',
            lang: 'text',
            code: `Thuật toán & Trình biên dịch  ──► quyết định IC  (tổng số lệnh phải chạy)
Tập lệnh ISA & Vi kiến trúc   ──► quyết định CPI (số chu kỳ trung bình / lệnh)
Công nghệ bán dẫn & Pipeline  ──► quyết định T_clk = 1 / f (độ dài 1 chu kỳ)

Ví dụ: CPU 2 GHz => T_clk = 1 / (2 × 10^9) = 0.5 ns = 500 ps
Nếu IC = 1000 lệnh, CPI = 2.65 =>
  Tổng số chu kỳ = 1000 × 2.65 = 2650 cycles
  T_CPU          = 2650 × 0.5 ns = 1325 ns = 1.325 µs`
          },
          simSpotlight: 'Quan sát 3 chỉ số đầu tiên ở bảng bên phải: **CPI trung bình**, **Tổng số chu kỳ (Clock Cycles)** và **Thời gian CPU (CPU Time)**. Đây là 3 đại lượng cốt lõi xuất hiện xuyên suốt từ Chương 1 đến Chương 5.',
          simConfig: { mode: 'amdahl', title: 'Phân tích Hiệu suất CPU (Đề 201)', preset: 'exam201_2002' },
          checkpoint: {
            question: 'Nếu máy A chạy xong bài toán trong 10 giây, máy B chạy xong trong 15 giây, thì máy A nhanh hơn máy B bao nhiêu lần?',
            answer: 'Ta dùng tỉ số nghịch đảo thời gian: $\\text{Speedup} = \\frac{T_B}{T_A} = \\frac{15}{10} = 1.5\\times$ (máy A nhanh hơn máy B **1.5 lần**, hay tăng tốc 50%).'
          }
        },
        {
          phase: 'build',
          title: 'Giải phẫu Weighted CPI — Khi mỗi nhóm lệnh có độ phức tạp khác nhau',
          connection: 'Ở bước 1 ta giả sử biết sẵn một con số CPI duy nhất. Thực tế trong một chương trình, lệnh cộng ALU rất nhanh còn lệnh truy xuất RAM (`lw/sw`) hay rẽ nhánh lại tốn nhiều chu kỳ hơn.',
          narrative: `Trong CPU thật, một chương trình gồm $n$ nhóm lệnh phân biệt (ví dụ: ALU, Load/Store, Branch, Jump). Nếu nhóm lệnh thứ $i$ chiếm tỉ lệ $p_i = \\frac{IC_i}{IC}$ và mỗi lệnh trong nhóm đó tốn $CPI_i$ chu kỳ, thì tổng số chu kỳ là:
$$\\text{Total Cycles} = \\sum_{i=1}^{n} (IC_i \\times CPI_i)$$

Chia hai vế cho tổng số lệnh $IC$, ta thu được công thức **CPI trung bình có trọng số (Weighted CPI)**:
$$CPI_{\\text{avg}} = \\sum_{i=1}^{n} \\left( \\frac{IC_i}{IC} \\times CPI_i \\right) = \\sum_{i=1}^{n} (p_i \\times CPI_i)$$

**Tính chất cực kỳ quan trọng:** Nhóm lệnh nào chiếm **tỉ lệ phần trăm lớn** HOẶC có **$CPI_i$ lớn** (tức tích $p_i \\times CPI_i$ cao nhất) chính là **nút cổ chai** ngốn nhiều chu kỳ nhất. Tối ưu một nhóm lệnh chỉ chiếm 2% sẽ gần như vô nghĩa!`,
          codeBlock: {
            title: 'Đoạn mã C tính Weighted CPI & phân tích đóng góp từng nhóm lệnh',
            lang: 'c',
            code: `// Giả sử 4 nhóm lệnh: Load/Store (25%, CPI=3.5), Jump (5%, CPI=1),
// Branch (20%, CPI=2.5), ALU (50%, CPI=3.0)
double pct[4] = {0.25, 0.05, 0.20, 0.50};
double cpi[4] = {3.5,  1.0,  2.5,  3.0 };
double weighted_cpi = 0.0;

for (int i = 0; i < 4; i++) {
    double contrib = pct[i] * cpi[i]; // Đóng góp chu kỳ của nhóm i
    weighted_cpi += contrib;
}
// Kết quả: 0.875 + 0.05 + 0.50 + 1.50 = 2.925 chu kỳ / lệnh
// => ALU chiếm 1.50 / 2.925 = 51.3% tổng thời gian chạy!`
          },
          simSpotlight: 'Nhìn vào bảng phân tích bên phải: so sánh cột **Tỉ lệ (%)** với cột **Đóng góp CPI ($p_i \\times CPI_i$)** để thấy rõ nhóm lệnh nào đang "ăn" nhiều thời gian CPU nhất.',
          simConfig: { mode: 'amdahl', title: 'Weighted CPI chi tiết (Đề 201 CLC)', preset: 'exam201_clc' },
          checkpoint: {
            question: 'Nếu nhóm ALU chiếm 50% số lệnh với CPI = 3 và nhóm Jump chiếm 5% số lệnh với CPI = 1, giảm CPI của nhóm nào đi 1 chu kỳ sẽ lợi hơn?',
            answer: 'Giảm CPI của **ALU** đi 1 sẽ giảm $CPI_{\\text{avg}}$ đi $0.50 \\times 1 = 0.50$ chu kỳ/lệnh; trong khi tối ưu Jump tối đa cũng chỉ tiết kiệm được dưới $0.05$ chu kỳ/lệnh — chênh lệch hơn **10 lần**!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Cái bẫy GHz & Đánh đổi giữa IC, CPI và Tần số',
          connection: 'Biết cách tính Weighted CPI giúp ta phá bỏ ngộ nhận phổ biến nhất về phần cứng: "CPU nào xung nhịp GHz cao hơn hoặc ít lệnh hơn thì chạy nhanh hơn".',
          narrative: `Xét hai trình biên dịch biên dịch cùng một bài toán ra hai chuỗi mã máy khác nhau trên cùng một CPU:
- **Chuỗi 1 (Compiler A):** Dùng ít lệnh hơn ($IC$ nhỏ), nhưng dùng nhiều lệnh phức tạp tốn nhiều chu kỳ ($CPI$ cao).
- **Chuỗi 2 (Compiler B):** Tách thành nhiều lệnh đơn giản hơn ($IC$ lớn hơn), nhưng mỗi lệnh chỉ tốn 1 chu kỳ ($CPI$ thấp hơn nhiều).

**Bài học cốt lõi:** Không bao giờ được đánh giá hiệu năng chỉ bằng **một** thừa số đơn lẻ ($f$ hay $IC$ hay $MIPS$)! Phải luôn nhân cả 3 thừa số trong:
$$T_{\\text{CPU}} = \\frac{IC \\times CPI}{f}$$

Đặc biệt, chỉ số **MIPS** ($\\text{MIPS} = \\frac{IC}{T_{\\text{CPU}} \\times 10^6} = \\frac{f}{CPI \\times 10^6}$) từng gây hiểu nhầm lịch sử: một trình biên dịch chèn thêm hàng triệu lệnh \`nop\` (CPI = 1) sẽ làm **tăng chỉ số MIPS** nhưng lại làm chương trình chạy **chậm hơn**!`,
          codeBlock: {
            title: 'So sánh 2 cách biên dịch cùng 1 biểu thức trên phần cứng',
            lang: 'mips',
            code: `# Bài toán: Tính y = x * 8 trên CPU không có bộ nhân nhanh
# --- Cách 1: Dùng lệnh nhân phần cứng (1 lệnh, nhưng tốn 12 chu kỳ) ---
addi $t1, $zero, 8    # 1 chu kỳ
mult $s0, $t1         # 12 chu kỳ (phức tạp)
mflo $s1              # 1 chu kỳ  ==> IC = 3, Tổng = 14 chu kỳ!

# --- Cách 2: Tối ưu bằng dịch trái 3 bit (chỉ 1 lệnh, 1 chu kỳ) ---
sll  $s1, $s0, 3      # 1 chu kỳ  ==> IC = 1, Tổng = 1 chu kỳ (Nhanh hơn 14×!)`
          },
          simSpotlight: 'Xem bảng phân bố bên phải: chú ý cách **tổng số chu kỳ** thay đổi theo tích $IC_i \\times CPI_i$, không chỉ phụ thuộc riêng số lượng lệnh.',
          simConfig: { mode: 'amdahl', title: 'So sánh CPI & Thời gian thực thi (Quiz Q8)', preset: 'quiz_q8' },
          checkpoint: {
            question: 'CPU P1 có f = 3 GHz, CPI = 1.5; CPU P2 có f = 2 GHz, CPI = 0.8 (cùng IC). CPU nào nhanh hơn?',
            answer: 'Ta so tỉ số $f / CPI$: P1 đạt $3 / 1.5 = 2.0$ tỉ lệnh/giây, P2 đạt $2 / 0.8 = 2.5$ tỉ lệnh/giây. Vậy **P2 nhanh hơn P1 $1.25\\times$** dù xung nhịp thấp hơn 1 GHz!'
          }
        },
        {
          phase: 'code',
          title: 'Định luật Amdahl — Giới hạn Toán học của Mọi Cải tiến Phần cứng',
          connection: 'Từ bài toán thực tế "chỉ cải tiến được một phần chương trình (ví dụ tăng tốc ALU hoặc thêm nhân xử lý song song)", Gene Amdahl chứng minh một giới hạn bất biến.',
          narrative: `Giả sử một chương trình mất tổng thời gian $T_{\\text{old}}$. Trong đó, chỉ có một tỉ lệ $f \\in [0, 1]$ thời gian có thể được tăng tốc lên $S$ lần; phần còn lại $(1 - f)$ là phần **tuần tự không thể cải tiến**.

Thời gian chạy mới bắt buộc là:
$$T_{\\text{new}} = T_{\\text{old}} \\cdot (1 - f) + \\frac{T_{\\text{old}} \\cdot f}{S}$$

Suy ra **Định luật Amdahl** cho hệ số tăng tốc tổng thể:
$$\\text{Speedup}_{\\text{overall}} = \\frac{T_{\\text{old}}}{T_{\\text{new}}} = \\frac{1}{(1 - f) + \\dfrac{f}{S}}$$

**Hệ quả chấn động (Giới hạn trần khi $S \\to \\infty$):** Ngay cả khi bạn có bộ tăng tốc nhanh **vô cực** ($S \\to \\infty$), thời gian phần được cải tiến về 0, nhưng phần $(1-f)$ vẫn đứng yên:
$$\\text{Speedup}_{\\max} = \\frac{1}{1 - f}$$
Ví dụ: Nếu phần không thể song song hóa chiếm 20% ($f = 0.8$), dù bạn gắn **10.000 lõi CPU**, tốc độ tối đa cũng **không bao giờ vượt quá $1 / 0.2 = 5\\times$**!`,
          codeBlock: {
            title: 'Thuật toán kiểm tra tính khả thi của mục tiêu Speedup bằng Amdahl',
            lang: 'javascript',
            code: `function requiredComponentSpeedup(f, targetOverallSpeedup) {
  // Kiểm tra giới hạn trần Amdahl trước!
  const maxPossible = 1 / (1 - f);
  if (targetOverallSpeedup >= maxPossible) {
    return { feasible: false, reason: \`Bất khả thi! Trần Amdahl = \${maxPossible.toFixed(2)}×\` };
  }
  // Từ 1 / ((1 - f) + f / S) = target  ==>  S = f / (1/target - (1 - f))
  const S = f / ((1 / targetOverallSpeedup) - (1 - f));
  return { feasible: true, requiredS: S };
}
// Ví dụ: f = 0.6 (60% thời gian), muốn tăng tốc tổng thể 2.0×:
// maxPossible = 1 / 0.4 = 2.5× (Khả thi!)
// S = 0.6 / (0.5 - 0.4) = 6.0× (cần tăng tốc phần đó lên 6 lần!)`
          },
          simSpotlight: 'Xem khung tính toán Định luật Amdahl bên phải: kiểm tra cả **Speedup tổng thể** lẫn **Giới hạn trần Amdahl ($1 / (1-f)$)** và mục tiêu cải tiến từng nhóm lệnh.',
          simConfig: { mode: 'amdahl', title: 'Định luật Amdahl & Tối ưu mục tiêu', preset: 'handbook_d2_d3' },
          checkpoint: {
            question: 'Một tác vụ nhân ma trận chiếm 75% thời gian chạy. Nếu ta tăng tốc riêng bộ nhân lên 3 lần, Speedup tổng thể là bao nhiêu? Và trần tối đa là bao nhiêu?',
            answer: 'Với $f = 0.75, S = 3$: $\\text{Speedup} = \\frac{1}{0.25 + 0.75/3} = \\frac{1}{0.5} = 2.0\\times$. Trần tối đa khi $S \\to \\infty$ là $\\frac{1}{1 - 0.75} = 4.0\\times$.'
          }
        },
        {
          phase: 'connect',
          title: 'Bản đồ Kết nối Toàn Môn học từ Phương trình Hiệu suất',
          connection: 'Mọi chương tiếp theo trong môn Kiến trúc Máy tính thực chất đều là các kỹ thuật tấn công vào từng thừa số của phương trình $T = IC \\times CPI \\times T_{clk}$.',
          narrative: `Hãy nhìn bức tranh tổng thể gắn kết toàn bộ 5 chương của môn học lại làm một:

1. **Chương 2 (Tập lệnh MIPS — Bài 2 & 3):** Thiết kế bộ lệnh RISC gọn nhẹ, dùng 32 thanh ghi tốc độ cao để giữ **$IC$ hợp lý** và giúp phần cứng giải mã đơn giản.
2. **Chương 3 (Số học & IEEE 754 — Bài 4):** Xây dựng mạch ALU, bộ nhân/chia và số thực chuẩn hóa để tăng tốc các phép toán cốt lõi (giảm $CPI_{\\text{ALU}}$).
3. **Chương 4 (Datapath & Pipeline — Bài 5, 6, 7, 8):** Chia CPU thành **đường ống 5 tầng** để giảm mạnh **$T_{clk}$ (~4–5×)**, đồng thời dùng **Forwarding** và **Branch Prediction** để giữ **$CPI \\approx 1$**.
4. **Chương 5 (Cache & Virtual Memory — Bài 9):** Khi CPU đã chạy hàng GHz, nút cổ chai chuyển sang tốc độ đọc RAM ($CPI_{\\text{stall}}$ do Cache Miss). Ta xây dựng phân cấp Cache L1/L2 để kéo $CPI_{\\text{total}}$ xuống sát lý tưởng!

👉 **Triết lý thiết kế vàng (Make the Common Case Fast):** Luôn tối ưu trường hợp xảy ra thường xuyên nhất — đó chính là định luật Amdahl viết bằng lời!`,
          codeBlock: {
            title: 'Sơ đồ ánh xạ kiến trúc: Từng chương giải quyết thừa số nào?',
            lang: 'text',
            code: `T_CPU =  [ IC ]      ×   [ CPI_base + CPI_hazard + CPI_cache ]   ×   [ T_clk ]
           │                  │            │            │                │
           ▼                  ▼            ▼            ▼                ▼
       Chương 2           Chương 3-4   Bài 7 & 8     Bài 9           Bài 5 & 6
     (Tập lệnh ISA)     (Single-Cycle) (Forwarding  (Cache L1/L2     (Critical Path
                                        & Branch)    & AMAT/VM)       & Pipeline)`
          },
          simSpotlight: 'Bạn đã nắm vững nền tảng Chương 1! Hãy bấm **Bài tiếp theo →** ở góc dưới để chuyển sang **Bài 2: Tập lệnh MIPS, Bộ nhớ Byte, Endianness & Cơ chế Stack**.',
          simConfig: { mode: 'amdahl', title: 'Tổng kết Hiệu suất CPU (Ch1)', preset: 'exam201_2002' },
          checkpoint: {
            question: 'Kỹ thuật Pipelining ở Chương 4 chủ yếu tấn công vào thừa số nào của phương trình CPU Time, và rủi ro lớn nhất nó gây ra tác động đến thừa số nào?',
            answer: 'Pipelining tấn công trực tiếp vào **$T_{clk}$** (chia nhỏ đường tới hạn thành 5 tầng ngắn hơn để tăng tần số đồng hồ lên nhiều lần), nhưng rủi ro lớn nhất là **Data/Control Hazards** làm tăng **$CPI$** (do phải chèn Stall/Flush).'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 2 (CHƯƠNG 2): TẬP LỆNH MIPS, BỘ NHỚ BYTE, ENDIAN & STACK
       ====================================================================== */
    {
      id: 'isa',
      subTab: 'isa',
      order: 2,
      chapter: 'Chương 2 (L.O.2)',
      title: 'Bài 2: Ngôn ngữ Máy MIPS, Bộ nhớ Byte, Endian & Stack',
      shortTitle: 'Bài 2 · ISA, Endian & Stack (Ch2)',
      subtitle: 'Cách phần mềm C biến thành lệnh MIPS thao tác trên 32 thanh ghi, từng byte RAM và ngăn xếp gọi hàm.',
      duration: '~18 phút',
      objectives: [
        'Hiểu kiến trúc Load-Store và quy ước sử dụng 32 thanh ghi MIPS ($zero, $t0-$t9, $s0-$s7, $sp, $ra).',
        'Phân biệt sâu Big-Endian vs Little-Endian và quy tắc căn lề địa chỉ (Alignment).',
        'Nắm rõ sự khác biệt giữa Sign-Extension (lb/lh) và Zero-Extension (lbu/lhu).',
        'Hiểu từng bước cơ chế Stack ($sp) khi gọi hàm lồng nhau với jal và jr $ra.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Kiến trúc Load-Store & Tại sao chỉ có đúng 32 Thanh ghi?',
          connection: 'Từ Bài 1 ta biết muốn $T_{clk}$ nhỏ, phần cứng CPU phải truy cập dữ liệu cực nhanh. RAM quá chậm (hàng trăm chu kỳ), nên CPU cần một nhóm ô nhớ siêu tốc nằm ngay sát ALU: Tập 32 thanh ghi.',
          narrative: `MIPS tuân theo kiến trúc **Load-Store (RISC)**:
- Mọi phép tính số học/logic (\`add\`, \`sub\`, \`and\`, \`slt\`) **chỉ được phép** lấy toán hạng từ **32 thanh ghi 32-bit** (\`$0\` đến \`$31\`), tuyệt đối không tính trực tiếp trên RAM.
- Muốn xử lý dữ liệu nằm trong mảng ở RAM, CPU bắt buộc phải **Load** từ RAM lên thanh ghi (\`lw/lh/lb\`), tính toán trên thanh ghi, rồi **Store** kết quả ngược xuống RAM (\`sw/sh/sb\`).

**Tại sao là 32 thanh ghi mà không phải 1024?**
Nguyên lý **"Nhỏ hơn thì nhanh hơn" (Smaller is faster):** 32 thanh ghi vừa đủ giữ biến cục bộ, lại chỉ cần đúng **5 bit** ($2^5 = 32$) để đánh địa chỉ mỗi thanh ghi trong lệnh 32-bit — giữ đường dây ngắn và tốc độ đọc chỉ ~100 ps!

**Quy ước gọi tên quan trọng:**
- \`$zero\` (\`$0\`): Luôn cứng bằng \`0\` (không thể ghi đè).
- \`$t0–$t9\`: Biến tạm (Caller-saved — hàm con được tự do ghi đè).
- \`$s0–$s7\`: Biến lưu giữ (Callee-saved — hàm con muốn dùng phải cất lên Stack rồi trả lại).
- \`$a0–$a3\` (tham số vào), \`$v0–$v1\` (giá trị trả về), \`$sp\` (đỉnh Stack), \`$ra\` (địa chỉ trở về).`,
          codeBlock: {
            title: 'Biên dịch câu lệnh C mảng sang hợp ngữ MIPS (A[8] = h + A[8])',
            lang: 'mips',
            code: `# Giả sử: h nằm trong $s2, địa chỉ đầu mảng A (int 32-bit = 4 byte) nằm trong $s3
# Vì mỗi phần tử int chiếm 4 byte => A[8] cách đầu mảng 8 × 4 = 32 byte!

lw   $t0, 32($s3)     # Bước 1 (LOAD):  Đọc 4 byte tại RAM[$s3 + 32] đưa vào $t0
add  $t0, $s2, $t0    # Bước 2 (ALU):   Tính $t0 = h + A[8] hoàn toàn trên thanh ghi
sw   $t0, 32($s3)     # Bước 3 (STORE): Ghi 32-bit kết quả từ $t0 trả về RAM[$s3 + 32]`
          },
          simSpotlight: 'Quan sát lưới bộ nhớ từng byte bên phải: mỗi hàng 1 Word = **4 byte liên tiếp** (địa chỉ tăng thêm `4`). Thử bấm các nút `lw`, `lh`, `lb` để thấy phạm vi 4 byte / 2 byte / 1 byte được tô sáng!',
          simConfig: { mode: 'endian', title: 'Bộ nhớ từng Byte & Lệnh lw (MIPS)', preset: 'exam201_clc', op: 'lw', offset: 4, endian: 'big' },
          checkpoint: {
            question: 'Trong mảng số nguyên 32-bit `int A[]` có địa chỉ nền ở `$s3`, để đọc phần tử `A[5]` ta phải dùng offset bao nhiêu trong lệnh `lw $t0, offset($s3)`?',
            answer: 'Mỗi phần tử `int` 32-bit chiếm **4 byte**, bộ nhớ MIPS định địa chỉ theo từng byte nên `offset = 5 × 4 = 20` → lệnh là `lw $t0, 20($s3)`.'
          }
        },
        {
          phase: 'build',
          title: 'Bộ nhớ từng Byte: Big-Endian vs Little-Endian & Căn lề (Alignment)',
          connection: 'Khi một số 32-bit (4 byte, ví dụ `0x12345678`) được ghi xuống RAM (vốn đánh số địa chỉ theo từng 1 byte), ta phải quy ước xếp byte nào ở địa chỉ nhỏ hơn!',
          narrative: `Có 2 trường phái sắp xếp 4 byte của một từ \`0x12345678\` (trong đó \`0x12\` là **MSB — byte trọng số cao nhất**, \`0x78\` là **LSB — byte trọng số thấp nhất**):
- **Big-Endian (MIPS chuẩn, mạng TCP/IP):** Xếp **MSB (\`0x12\`) ở địa chỉ thấp nhất** (giống cách con người viết số từ trái sang phải).
  - \`Addr+0: 12\`, \`Addr+1: 34\`, \`Addr+2: 56\`, \`Addr+3: 78\`.
- **Little-Endian (x86/Intel, ARM mặc định):** Xếp **LSB (\`0x78\`) ở địa chỉ thấp nhất**.
  - \`Addr+0: 78\`, \`Addr+1: 56\`, \`Addr+2: 34\`, \`Addr+3: 12\`.

**Quy tắc Căn lề (Memory Alignment) bắt buộc của MIPS:**
- Lệnh đọc/ghi **Word (\`lw / sw\`, 4 byte):** Địa chỉ hiệu dụng \`EA = $rs + offset\` **bắt buộc chia hết cho 4** (2 bit cuối là \`00\`).
- Lệnh đọc/ghi **Halfword (\`lh / lhu / sh\`, 2 byte):** \`EA\` **bắt buộc chia hết cho 2** (bit cuối là \`0\`).
- Lệnh đọc/ghi **Byte (\`lb / lbu / sb\`, 1 byte):** Địa chỉ nào cũng hợp lệ!
- *Tại sao?* Vì bus bộ nhớ đọc song song từng khối 4 byte thẳng hàng; nếu dữ liệu nằm vắt ngang qua 2 Word, CPU phải tốn 2 lần truy xuất RAM và mạch dịch phức tạp → MIPS báo ngay **Address Alignment Exception**!`,
          codeBlock: {
            title: 'Kiểm chứng tác động của Endianness trên cùng 4 ô nhớ RAM',
            lang: 'text',
            code: `Giả sử RAM tại 0x1000..0x1003 đang chứa lần lượt: [AA] [BB] [CC] [DD]
- Nếu là Big-Endian:    lw $t0, 0($s0) ==> $t0 = 0xAABBCCDD  (Byte đầu là MSB)
- Nếu là Little-Endian: lw $t0, 0($s0) ==> $t0 = 0xDDCCBBAA  (Byte đầu là LSB)
- Nếu gọi lw $t0, 2($s0) (EA = 0x1002 không chia hết cho 4) ==> LỖI ALIGNMENT!`
          },
          simSpotlight: 'Hãy bấm nút **`Big-Endian ⇄`** ngay trên cửa sổ mô phỏng bên phải và quan sát kết quả `lh` / `lw` đảo ngược thứ tự byte ngay lập tức! Sau đó thử chọn `lw` với offset không chia hết cho 4 để xem cảnh báo Alignment.',
          simConfig: { mode: 'endian', title: 'So sánh Big-Endian vs Little-Endian', preset: 'exam201_clc', op: 'lh', offset: 6, endian: 'big' },
          checkpoint: {
            question: 'Nếu lưu giá trị 32-bit `0x01020304` vào địa chỉ `0x1000` trên máy Little-Endian, rồi dùng lệnh `lb $t0, 0($s0)` đọc byte tại `0x1000`, thanh ghi `$t0` nhận giá trị nào?',
            answer: 'Trên máy Little-Endian, byte thấp nhất (**LSB = `0x04`**) được đặt ở địa chỉ thấp nhất `0x1000`. Do đó `lb` đọc ra `0x00000004`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Sign-Extension vs Zero-Extension (`lb` vs `lbu`, `lh` vs `lhu`)',
          connection: 'Thanh ghi MIPS luôn rộng 32 bit, nhưng `lb` chỉ đọc 8 bit và `lh` chỉ đọc 16 bit. Vậy 24 bit (hoặc 16 bit) cao còn trống trong thanh ghi sẽ được điền số `0` hay số `1`?',
          narrative: `MIPS cung cấp 2 cặp lệnh để giải quyết trọn vẹn bài toán mở rộng độ rộng dữ liệu:
1. **Lệnh có dấu — Sign-Extension (\`lb\`, \`lh\`):**
   - Lấy đúng **bit dấu (MSB)** của byte/halfword vừa đọc (bit 7 của byte hoặc bit 15 của halfword) **nhân bản** lấp đầy toàn bộ các bit cao còn lại!
   - Ví dụ: Đọc byte \`0x9A\` (nhị phân \`1001 1010\`, bit dấu = \`1\`, tức số âm \`-102\` bù 2) bằng \`lb\`:
     \`11111111 11111111 11111111 10011010\` = **\`0xFFFFFF9A\`** (vẫn đúng giá trị \`-102\` trên 32-bit!).
   - Nếu byte là \`0x7F\` (bit dấu = \`0\`): mở rộng thành \`0x0000007F\`.
2. **Lệnh không dấu — Zero-Extension (\`lbu\`, \`lhu\`):**
   - Luôn điền toàn số **\`0\`** vào toàn bộ các bit cao bất kể bit dấu là 0 hay 1!
   - Ví dụ: Cùng byte \`0x9A\`, nếu đọc bằng \`lbu\`: **\`0x0000009A\`** (giá trị dương không dấu \`154\`, thường dùng đọc ký tự ASCII/UTF-8 hoặc pixel ảnh 0..255).`,
          codeBlock: {
            title: 'Logic phần cứng mở rộng bit từ 8-bit lên 32-bit',
            lang: 'c',
            code: `uint32_t load_byte_signed(uint8_t byte_val) {
    // Kiểm tra bit 7 (MSB): nếu là 1 thì OR với 0xFFFFFF00
    return (byte_val & 0x80) ? (0xFFFFFF00u | byte_val) : (uint32_t)byte_val;
}
uint32_t load_byte_unsigned(uint8_t byte_val) {
    // Luôn điền 24 bit 0 ở đầu
    return (uint32_t)byte_val;
}
// Thử với byte_val = 0x8F (1000 1111):
// lb  => 0xFFFFFF8F (-113)
// lbu => 0x0000008F (+143)`
          },
          simSpotlight: 'Trên mô phỏng bên phải, hãy bấm luân phiên hai nút **`lb`** và **`lbu`** tại cùng `offset=6` để thấy ngay sự khác biệt giữa `0xFFFFFF..` (Sign-Extend) và `0x000000..` (Zero-Extend)!',
          simConfig: { mode: 'endian', title: 'So sánh lb (Sign-Ext) vs lbu (Zero-Ext)', preset: 'exam201_clc', op: 'lb', offset: 6, endian: 'big' },
          checkpoint: {
            question: 'Tại sao khi đọc một ký tự `char` hoặc giá trị điểm ảnh RGB (0..255) từ bộ nhớ, trình biên dịch C dùng `lbu` thay vì `lb`?',
            answer: 'Vì các giá trị từ `128` đến `255` có bit cao nhất bằng `1` (`0x80..0xFF`). Nếu dùng `lb`, CPU sẽ mở rộng dấu thành số âm (`0xFFFFFF80..0xFFFFFFFF`), làm sai lệch phép so sánh và tính toán!'
          }
        },
        {
          phase: 'code',
          title: 'Cơ chế Gọi hàm & Đệ quy bằng Stack (`$sp`, `jal`, `jr $ra`)',
          connection: 'Một chương trình thực tế có hàng trăm hàm lồng nhau (A gọi B, B gọi C, hoặc đệ quy `fact(n)`). Vì chỉ có **duy nhất 1 thanh ghi `$ra`** và 32 thanh ghi dùng chung, làm sao hàm B gọi hàm C mà không làm mất đường quay về A?',
          narrative: `Giải pháp kinh điển của khoa học máy tính là **Ngăn xếp (Stack — LIFO)** nằm trên vùng địa chỉ cao của RAM và **mọc ngược từ địa chỉ cao xuống địa chỉ thấp**:
- **Con trỏ đỉnh Stack (\`$sp\`):** Luôn trỏ tới phần tử mới nhất trên đỉnh ngăn xếp.
- **Cấp phát (Push $k$ từ = $4k$ byte):** Giảm \`$sp\`: \`addi $sp, $sp, -4k\`, sau đó \`sw\` các thanh ghi cần bảo toàn (\`$ra\`, \`$s0..$s7\`, tham số).
- **Lệnh \`jal Label\` (Jump and Link):** Làm đồng thời 2 việc trong 1 chu kỳ:
  1. Lưu địa chỉ lệnh kế tiếp \`$ra = PC + 4\` (để biết đường quay về!).
  2. Nhảy \`PC = Address(Label)\`.
- **Thu hồi (Pop) & Trở về:** Khôi phục lại đúng các thanh ghi bằng \`lw\`, cộng trả \`$sp\`: \`addi $sp, $sp, +4k\`, rồi thực hiện \`jr $ra\` (\`PC = $ra\`).`,
          codeBlock: {
            title: 'Code MIPS đầy đủ: Hàm đệ quy tính giai thừa fact(n) dùng Stack',
            lang: 'mips',
            code: `fact:
    addi $sp, $sp, -8     # 1. Hạ $sp 8 byte để tạo Stack Frame cho 2 thanh ghi
    sw   $ra, 4($sp)      # 2. Cất địa chỉ trở về $ra (vì sắp gọi đệ quy jal!)
    sw   $a0, 0($sp)      # 3. Cất tham số n hiện tại vào Stack

    slti $t0, $a0, 1      # Kiểm tra điều kiện dừng: n < 1 ?
    beq  $t0, $zero, L1   # Nếu n >= 1 thì nhảy xuống nhánh đệ quy L1
    addi $v0, $zero, 1    # Base case: fact(0) = 1
    addi $sp, $sp, 8      # Trả lại 8 byte Stack (không cần lw vì chưa thay đổi)
    jr   $ra              # Quay về hàm gọi

L1: addi $a0, $a0, -1     # Chuẩn bị tham số n - 1
    jal  fact             # Gọi đệ quy! ($ra bị ghi đè thành PC+4 của lệnh này)
    lw   $a0, 0($sp)      # Khôi phục n ban đầu từ Stack
    lw   $ra, 4($sp)      # Khôi phục $ra ban đầu để về đúng caller cũ!
    addi $sp, $sp, 8      # Giải phóng Stack Frame
    mul  $v0, $a0, $v0    # Kết quả = n * fact(n - 1)
    jr   $ra              # Nhảy về đúng địa chỉ đã cất`
          },
          simSpotlight: 'Bấm nút **`▶`** trên cửa sổ mô phỏng Stack bên phải để theo dõi từng bước giá trị **`PC`**, **`$ra`** và **`$sp`** biến đổi khi lệnh `jal` nhảy vào hàm con, push/pop Stack và `jr $ra` quay về!',
          simConfig: { mode: 'stack', title: 'Mô phỏng Stack ($sp) & jal / jr $ra', step: 0 },
          checkpoint: {
            question: 'Điều gì sẽ xảy ra nếu một hàm không-lá (non-leaf function, tức bên trong nó có gọi `jal` tới hàm khác) quên cất `$ra` lên Stack trước khi gọi `jal`?',
            answer: 'Lệnh `jal` bên trong sẽ **ghi đè** `$ra` thành địa chỉ ngay sau chính nó. Khi hàm kết thúc và chạy `jr $ra`, CPU sẽ nhảy ngược vào chính giữa hàm đó tạo thành **vòng lặp vô tận** (không bao giờ về được caller ban đầu)!'
          }
        },
        {
          phase: 'connect',
          title: 'Địa chỉ Rẽ nhánh (PC-Relative) & Nhảy Tuyệt đối (Pseudo-Direct)',
          connection: 'Ta vừa thấy `beq`, `j`, `jal` thay đổi giá trị `PC`. Nhưng một lệnh MIPS chỉ có tổng cộng 32 bit — làm sao nhét một địa chỉ đích 32-bit vào bên trong chính lệnh 32-bit đó?',
          narrative: `Đây là bài toán thiết kế tuyệt đẹp của MIPS — tận dụng tính chất **mọi lệnh đều dài 4 byte (2 bit cuối địa chỉ luôn là \`00\`)**:

1. **Rẽ nhánh có điều kiện (\`beq\`, \`bne\` — I-type, có 16 bit offset):**
   - Các lệnh rẽ nhánh trong \`if/else\` và vòng \`for\` thường chỉ nhảy quanh vị trí hiện tại → dùng **Định địa chỉ tương đối theo PC (PC-Relative)**.
   - Vì địa chỉ lệnh luôn là bội của 4, ta lưu **số lệnh cần nhảy** (word offset) rồi phần cứng tự dịch trái 2 bit (\`× 4\`):
   $$\\text{BranchTarget} = (PC + 4) + (\\text{SignExt}(\\text{imm}_{16}) \\ll 2)$$
   - Tầm với: từ $-2^{15}$ đến $+2^{15}-1$ lệnh (tức $\\approx \\pm 128\\text{ KB}$) tính từ \`PC + 4\`.

2. **Nhảy không điều kiện (\`j\`, \`jal\` — J-type, có 26 bit target):**
   - Dùng **Pseudo-Direct Addressing**: lấy 26 bit dịch trái 2 thành 28 bit, rồi **ghép 4 bit cao nhất của \`PC + 4\`** vào đầu để đủ 32 bit:
   $$\\text{JumpTarget} = \\{ (PC + 4)[31:28],\\; \\text{addr}_{26},\\; 00_2 \\}$$
   - Tầm với: toàn bộ vùng nhớ $2^{28} = 256\\text{ MB}$ hiện tại. Muốn nhảy xa hơn nữa → dùng \`jr $rs\` (lấy trọn 32-bit từ thanh ghi)!`,
          codeBlock: {
            title: 'Ví dụ tính địa chỉ nhảy từ mã máy J-type (0x08090A0B tại PC = 0x40000080)',
            lang: 'text',
            code: `PC      = 0x40000080  ==>  PC + 4 = 0x40000084  ==>  4 bit cao = 0x4 (0100)
Mã lệnh = 0x08090A0B  ==>  opcode = 000010 (j),  addr26 = 0x0090A0B
Dịch trái 2 bit (× 4):     0x0090A0B << 2 = 0x024282C
Ghép 4 bit cao của PC+4:   0x40000000 | 0x024282C = 0x4024282C !!`
          },
          simSpotlight: 'Xem bộ giải mã 32-bit bên phải đang tách trực tiếp mã lệnh `0x08090A0B` tại `PC = 0x40000080` thành `opcode = 0x2 (j)` và tính ra đích nhảy `0x4024282C`. Ở **Bài 3**, ta sẽ học chi tiết cách đóng gói mọi lệnh MIPS thành 32 bit nhị phân!',
          simConfig: { mode: 'decoder', title: 'Giải mã lệnh j @ PC=0x40000080', hex: '0x08090A0B', pc: 0x40000080 },
          checkpoint: {
            question: 'Tại sao khi tính đích rẽ nhánh `beq`, CPU cộng offset vào `PC + 4` chứ không phải `PC`?',
            answer: 'Vì ngay trong giai đoạn đầu tiên (**IF — Instruction Fetch**), bộ cộng phần cứng đã tự động tăng `PC` lên `PC + 4` để trỏ sẵn tới lệnh kế tiếp; nên tới lúc tính địa chỉ nhánh, giá trị sẵn có trên đường dây là `PC + 4`.'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 3 (CHƯƠNG 2–4): MÃ HÓA & GIẢI MÃ LỆNH MIPS 32-BIT
       ====================================================================== */
    {
      id: 'decoder',
      subTab: 'decoder',
      order: 3,
      chapter: 'Chương 2 & 4 (L.O.2–3)',
      title: 'Bài 3: Từ Hợp ngữ đến Mã máy Nhị phân 32-bit',
      shortTitle: 'Bài 3 · Mã hóa & Giải mã 32-bit',
      subtitle: 'Hiểu sâu cách Assembler đóng gói lệnh thành 32 bit 0/1 và cách các đường dây giải mã nối thẳng vào CPU.',
      duration: '~15 phút',
      objectives: [
        'Hiểu triết lý RISC cố định 32-bit và sự cân đối giữa 3 khuôn dạng R-type, I-type, J-type.',
        'Thành thạo quy trình mã hóa (Assembly → Hex) và giải mã (Hex → Assembly) cho mọi lệnh MIPS.',
        'Nắm vững các bẫy phổ biến: thứ tự thanh ghi đảo trong R-type, offset bù 2 âm trong I-type, shamt của sll/srl.',
        'Kết nối trực tiếp 6 trường bit của mã máy vào các chân đầu vào của Datapath Chương 4.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Tại sao MIPS cố định mọi lệnh đúng 32 bit? — Thiết kế 3 Khuôn dạng',
          connection: 'CPU phần cứng không hiểu chữ `add` hay `lw`; nó chỉ hiểu dòng điện 0V và 1V (các bit `0` và `1`). Ta phải quy ước một cách đóng gói thống nhất để mạch điện giải mã nhanh nhất có thể.',
          narrative: `Kiến trúc MIPS tuân theo nguyên tắc thiết kế **"Đơn giản hóa tạo nên sự đều đặn" (Simplicity favors regularity)** và **"Thỏa hiệp hợp lý tạo thiết kế tốt"**:
- Mọi lệnh MIPS — từ \`nop\` đơn giản nhất đến \`lw\`, \`beq\`, \`jal\` — **đều dài đúng 32 bit (4 byte)**. Nhờ vậy \`PC\` luôn chỉ việc cộng \`4\` mà không cần đoán xem lệnh tiếp theo dài bao nhiêu byte!
- **6 bit đầu tiên (\`bits 31:26\`, gọi là \`opcode\`)** luôn nằm ở đúng một vị trí cố định cho mọi khuôn dạng để Control Unit nhận diện loại lệnh ngay tức khắc.
- Cân bằng giữa tính đều đặn và nhu cầu chứa hằng số lớn, MIPS chỉ dùng đúng **3 khuôn dạng**:
  1. **R-type (Register):** 3 thanh ghi (\`rs, rt, rd\`) + \`shamt\` + \`funct\` (\`opcode\` luôn = \`0\`).
  2. **I-type (Immediate):** 2 thanh ghi (\`rs, rt\`) + hằng số/offset 16-bit có dấu (\`imm16\`).
  3. **J-type (Jump):** \`opcode\` (6 bit) + địa chỉ đích 26 bit (\`addr26\`).`,
          codeBlock: {
            title: 'Bản đồ 32 bit của 3 khuôn dạng chuẩn MIPS (giữ rs & rt cố định vị trí!)',
            lang: 'text',
            code: `Bit:     31..26   25..21   20..16   15..11   10..6    5..0
        ┌────────┬────────┬────────┬────────┬────────┬────────┐
R-type: │ op (6) │ rs (5) │ rt (5) │ rd (5) │shamt(5)│funct(6)│  (add, sub, sll, jr...)
        ├────────┼────────┼────────┼────────┴────────┴────────┤
I-type: │ op (6) │ rs (5) │ rt (5) │     immediate (16 bit)   │  (addi, lw, sw, beq...)
        ├────────┼────────┴────────┴──────────────────────────┤
J-type: │ op (6) │           target address (26 bit)          │  (j, jal)
        └────────┴────────────────────────────────────────────┘
Chú ý thiết kế cực tinh tế: rs (25:21) và rt (20:16) KHÔNG ĐỔI VỊ TRÍ giữa R-type và I-type!
=> CPU có thể đọc trước RegFile NGAY TRONG LÚC Control Unit đang giải mã opcode!`
          },
          simSpotlight: 'Quan sát 6 hộp màu tách bit của lệnh R-type `add $t0, $s1, $s2` (`0x02324020`) bên phải: `opcode = 000000`, `rs = 17 ($s1)`, `rt = 18 ($s2)`, `rd = 8 ($t0)`, `shamt = 0`, `funct = 100000 (0x20)`.',
          simConfig: { mode: 'decoder', title: 'Khuôn dạng R-type: add $t0, $s1, $s2', hex: '0x02324020', pc: 0x00400000 },
          checkpoint: {
            question: 'Tại sao thứ tự viết hợp ngữ là `add rd, rs, rt` (đích viết trước), nhưng trong mã máy 32-bit lại xếp `rs` rồi `rt` rồi mới tới `rd`?',
            answer: 'Để vị trí 2 thanh ghi nguồn `rs` (`25:21`) và `rt` (`20:16`) **khớp chính xác** với khuôn dạng I-type — giúp Register File bắt đầu đọc hai toán hạng nguồn ngay lập tức trước cả khi giải mã xong loại lệnh!'
          }
        },
        {
          phase: 'build',
          title: 'Giải phẫu R-type Đặc biệt: Lệnh dịch bit `sll` và `nop`',
          connection: 'Trong R-type, ta còn trường `shamt` (5 bit: `10:6`) mà lệnh `add` luôn bỏ bằng `0`. Trường này dùng khi nào?',
          narrative: `Trường **\`shamt\` (Shift Amount — 5 bit, giá trị 0..31)** được thiết kế dành riêng cho các lệnh dịch bit như \`sll\` (Shift Left Logical) và \`srl\` (Shift Right Logical):
- Cú pháp: \`sll $rd, $rt, shamt\` (dịch trái thanh ghi nguồn **\`rt\`** đi \`shamt\` bit, lưu vào \`rd\`).
- **Điểm cực dễ nhầm:** Lệnh \`sll\` dùng **\`rt\`** (chứ không phải \`rs\`!) làm toán hạng cần dịch, còn \`rs = 00000\`!
- **Bí mật thú vị của lệnh \`nop\`:** Lệnh \`sll $zero, $zero, 0\` có \`op=0, rs=0, rt=0, rd=0, shamt=0, funct=0\` → toàn bộ 32 bit bằng \`0x00000000\`! Vì ghi vào \`$zero\` không làm thay đổi trạng thái máy, MIPS chọn ngay **\`0x00000000\` làm lệnh \`nop\`** (No Operation — Bubble trong Pipeline)!`,
          codeBlock: {
            title: 'Tự tay đóng gói lệnh dịch bit: sll $a1, $s0, 2',
            lang: 'text',
            code: `Lệnh:   sll $a1, $s0, 2   (với $a1 = $5, $s0 = $16, funct của sll = 0x00)
op     = 000000 (0)
rs     = 00000  (0 — không dùng!)
rt     = 10000  (16 = $s0)
rd     = 00101  (5  = $a1)
shamt  = 00010  (2 bit)
funct  = 000000 (0x00 = sll)

Ghép 32 bit: 0000 0000 0001 0000 0010 1000 1000 0000
Đổi sang Hex (nhóm 4 bit): 0x00102880`
          },
          simSpotlight: 'Kiểm chứng ngay bên phải: mã máy `0x00102880` được tách ra `rt = 16 ($s0)`, `rd = 5 ($a1)`, `shamt = 2`, `funct = 0x0 (sll)`. Bạn có thể gõ thử `0x00000000` vào ô Hex và bấm **Giải mã 32-bit** để xem lệnh `nop`!',
          simConfig: { mode: 'decoder', title: 'R-type dịch bit: sll $a1, $s0, 2', hex: '0x00102880', pc: 0x00400000 },
          checkpoint: {
            question: 'Trong lệnh `sll $t0, $s1, 4`, thanh ghi `$s1` nằm ở trường `rs` hay trường `rt` của mã máy 32-bit?',
            answer: 'Thanh ghi nguồn của `sll`/`srl` luôn nằm ở trường **`rt` (`bits 20:16`)**, còn trường `rs` bằng `00000`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Khuôn dạng I-type & Cách mã hóa Số âm Bù 2 (`lw`, `addi`, `beq`)',
          connection: 'Khác với R-type có `rd` làm đích, I-type gộp 16 bit cuối làm trường `immediate` — vậy thanh ghi đích nằm ở đâu, và số âm được lưu thế nào?',
          narrative: `Trong I-type, 3 trường \`rd + shamt + funct\` (5+5+6 = 16 bit) được gộp lại thành một hằng số 16-bit có dấu **\`imm16\`** (miền giá trị \`[-32768, +32767]\`):
- **Vai trò của \`rs\` và \`rt\` thay đổi theo nhóm lệnh:**
  - \`lw $rt, imm($rs)\` và \`addi $rt, $rs, imm\`: \`rs\` là nền/nguồn, **\`rt\` là thanh ghi ĐÍCH** (nhận kết quả).
  - \`sw $rt, imm($rs)\`: \`rs\` là địa chỉ nền, \`rt\` là dữ liệu đem ghi xuống RAM (không ghi vào thanh ghi nào).
  - \`beq $rs, $rt, offset\`: Cả \`rs\` và \`rt\` đều là thanh ghi nguồn đem so sánh bằng nhau!
- **Mã hóa số âm (Bù 2 16-bit):** Để biểu diễn \`-32\`:
  1. Viết $+32 = \\texttt{0000 0000 0010 0000}_2$ (\`0x0020\`).
  2. Đảo bit (bù 1): \`1111 1111 1101 1111\` (\`0xFFDF\`).
  3. Cộng \`1\` (bù 2): \`1111 1111 1110 0000\` = **\`0xFFE0\`**!`,
          codeBlock: {
            title: 'Giải mã lệnh I-type có offset âm: 0x8E28FFE0',
            lang: 'text',
            code: `0x8E28FFE0 = 1000 1110 0010 1000 1111 1111 1110 0000
Tách trường I-type (6 | 5 | 5 | 16):
  op  = 100011 = 35 = 0x23 ==> lệnh lw!
  rs  = 10001  = 17        ==> $s1 (địa chỉ nền)
  rt  = 01000  = 8         ==> $t0 (thanh ghi đích)
  imm = 0xFFE0 (bit dấu = 1) ==> giá trị âm: 0xFFE0 - 0x10000 = -32
==> Kết quả hợp ngữ: lw $t0, -32($s1)`
          },
          simSpotlight: 'Xem khung giải mã `0x8E28FFE0` bên phải: chú ý trường màu xanh lá `immediate (16-bit)` hiển thị đồng thời dạng nhị phân `1111111111100000`, giá trị có dấu **`-32`** và Hex `0xFFE0` cùng toàn bộ bảng Control Signals của `lw`!',
          simConfig: { mode: 'decoder', title: 'I-type offset âm: lw $t0, -32($s1)', hex: '0x8E28FFE0', pc: 0x00400000 },
          checkpoint: {
            question: 'Tại sao lệnh `lw $t0, -32($s1)` lại có tín hiệu điều khiển `RegDst = 0`, trong khi `add $t0, $s1, $s2` có `RegDst = 1`?',
            answer: 'Vì MUX `RegDst` chọn chân ghi vào Register File: chọn `0` để lấy `Inst[20:16]` (`rt` cho lệnh I-type như `lw`/`addi`), và chọn `1` để lấy `Inst[15:11]` (`rd` cho lệnh R-type như `add`).'
          }
        },
        {
          phase: 'code',
          title: 'Thuật toán Giải mã Bit-Masking & Tính Đích Rẽ nhánh Ngược (`beq`)',
          connection: 'Hiểu quy tắc tách bit bằng tay, giờ hãy xem máy tính (và chính phần cứng/bộ mô phỏng) dùng toán tử bit để giải mã một từ 32-bit như thế nào.',
          narrative: `Để tách bất kỳ dãy bit từ vị trí $b$ dài $k$ bit ra khỏi một từ 32-bit \`word\`, ta chỉ cần đúng 2 phép toán bit siêu nhanh: **dịch phải logic (\`>>> b\`)** rồi **AND với mặt nạ \`(1 << k) - 1\`**:
- \`opcode = (word >>> 26) & 0x3F\` (6 bit, mask \`111111₂ = 0x3F\`)
- \`rs     = (word >>> 21) & 0x1F\` (5 bit, mask \`11111₂ = 0x1F\`)
- \`rt     = (word >>> 16) & 0x1F\`
- \`imm16  = word & 0xFFFF\` → nếu \`imm16 >= 0x8000\` thì \`immSigned = imm16 - 0x10000\` (mở rộng dấu 16 → 32 bit).

**Áp dụng với lệnh vòng lặp lùi \`0x124BFFFC\` (\`beq $s2, $t3, -4\`):**
- \`imm16 = 0xFFFC\` → có dấu là \`-4\` lệnh.
- Tại \`PC = 0x00400000\`: $\\text{BranchTarget} = \\texttt{0x00400004} + (-4 \\times 4) = \\texttt{0x00400004} - \\texttt{0x10} = \\texttt{0x003FFFF4}$ (nhảy ngược về trước 3 lệnh so với chính lệnh \`beq\`!).`,
          codeBlock: {
            title: 'Đoạn code giải mã lệnh MIPS 32-bit hoàn chỉnh bằng Bitwise Operations',
            lang: 'javascript',
            code: `function decodeMIPS32(word, pc = 0x00400000) {
  const opcode = (word >>> 26) & 0x3F; // bits 31:26
  const rs     = (word >>> 21) & 0x1F; // bits 25:21
  const rt     = (word >>> 16) & 0x1F; // bits 20:16
  if (opcode === 0) {                  // R-type
    const rd    = (word >>> 11) & 0x1F;
    const shamt = (word >>> 6)  & 0x1F;
    const funct = word & 0x3F;
    return { format: 'R', rs, rt, rd, shamt, funct };
  }
  if (opcode === 2 || opcode === 3) {  // J-type (j / jal)
    const addr26 = word & 0x03FFFFFF;
    const target = (((pc + 4) & 0xF0000000) | (addr26 << 2)) >>> 0;
    return { format: 'J', opcode, addr26, target };
  }
  // I-type: mở rộng dấu 16-bit -> 32-bit có dấu
  const imm16 = word & 0xFFFF;
  const immSigned = (imm16 & 0x8000) ? (imm16 - 0x10000) : imm16;
  const branchTarget = (pc + 4 + (immSigned << 2)) >>> 0;
  return { format: 'I', opcode, rs, rt, imm16, immSigned, branchTarget };
}`
          },
          simSpotlight: 'Quan sát ngay bên phải: mã `0x124BFFFC` (Test 115) được giải mã ra `beq $s2, $t3, -4` với khung tính địa chỉ đích rẽ nhánh màu vàng `(PC + 4) + (-4 × 4) = 0x003FFFF4`.',
          simConfig: { mode: 'decoder', title: 'Giải mã beq nhánh ngược: 0x124BFFFC', hex: '0x124BFFFC', pc: 0x00400000 },
          checkpoint: {
            question: 'Lệnh `beq` có `imm16 = 0xFFFF` (tức `-1`). Khi nhánh được chọn (Taken), CPU sẽ nhảy tới đâu?',
            answer: '`BranchTarget = (PC + 4) + (-1 × 4) = PC`! CPU sẽ nhảy lại **chính lệnh `beq` đó**, tạo thành một vòng lặp vô tận tại chỗ.'
          }
        },
        {
          phase: 'connect',
          title: 'Cầu nối Phần cứng: Từ 32 dây đầu ra Instruction Memory vào CPU',
          connection: 'Các trường bit ta vừa tách bằng phép toán bit không hề là lý thuyết trừu tượng — trên mạch điện thật, chúng chính là **các bó dây đồng chia nhánh trực tiếp** từ ngõ ra Instruction Memory!',
          narrative: `Khi Instruction Memory xuất ra 32 dây tín hiệu \`Inst[31:0]\`, chúng được chia cứng (hard-wired) đi 6 hướng song song trong giai đoạn **ID (Instruction Decode)**:
- \`Inst[31:26]\` (6 dây) → đi vào **Main Control Unit** sinh ra 9 tín hiệu điều khiển (\`RegDst, ALUSrc, MemRead, ...\`).
- \`Inst[25:21]\` (5 dây \`rs\`) → nối thẳng vào cổng \`Read Register 1\` của Register File.
- \`Inst[20:16]\` (5 dây \`rt\`) → nối vào cổng \`Read Register 2\` **và** ngõ vào \`0\` của MUX \`RegDst\`.
- \`Inst[15:11]\` (5 dây \`rd\`) → nối vào ngõ vào \`1\` của MUX \`RegDst\`.
- \`Inst[15:0]\` (16 dây \`imm\`) → nối vào bộ **Sign-Extend** (mở rộng thành 32 dây).
- \`Inst[5:0]\` (6 dây \`funct\`) → nối thẳng xuống **ALU Control** để chọn phép toán cho ALU!

Đây chính là nền tảng trực tiếp để ta dựng cả bộ xử lý Single-Cycle ở **Bài 5**!`,
          codeBlock: {
            title: 'Ánh xạ dây phần cứng trực tiếp trong tầng ID của CPU MIPS',
            lang: 'verilog',
            code: `wire [5:0]  opcode = inst[31:26]; // -> Main Control Unit
wire [4:0]  rs     = inst[25:21]; // -> RegFile ReadAddr1
wire [4:0]  rt     = inst[20:16]; // -> RegFile ReadAddr2 & WriteAddr MUX(0)
wire [4:0]  rd     = inst[15:11]; // -> WriteAddr MUX(1)
wire [15:0] imm16  = inst[15:0];  // -> Sign-Extend -> 32-bit
wire [5:0]  funct  = inst[5:0];   // -> ALU Control Unit`
          },
          simSpotlight: 'Nhìn sơ đồ SVG Datapath bên phải đang tô sáng riêng giai đoạn **`ID`** cho lệnh `lw $s0, 100($s2)`: bạn sẽ thấy rõ bó dây từ `Instruction Memory` chia nhánh thẳng vào `Control`, `Registers` và `Sign-Extend`!',
          simConfig: { mode: 'single-cycle', title: 'Đường dây giải mã 32-bit trong tầng ID', code: 'lw $s0, 100($s2)', regPreset: '2x', stage: 'ID' },
          checkpoint: {
            question: 'Mạch điện có cần chờ Main Control giải mã xong `opcode` rồi mới gửi địa chỉ `rs` và `rt` vào Register File đọc dữ liệu không?',
            answer: '**Không!** Vì `Inst[25:21]` và `Inst[20:16]` được nối cứng trực tiếp vào Register File, quá trình đọc thanh ghi diễn ra **song song** với quá trình Control Unit giải mã `opcode` để rút ngắn tối đa thời gian tầng ID.'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 4 (CHƯƠNG 3): SỐ HỌC MÁY TÍNH — BÙ 2, NHÂN/CHIA & IEEE 754
       ====================================================================== */
    {
      id: 'ieee754',
      subTab: 'ieee754',
      order: 4,
      chapter: 'Chương 3 (L.O.2–3)',
      title: 'Bài 4: Số học Phần cứng — Bù 2, Nhân/Chia & Chuẩn IEEE 754',
      shortTitle: 'Bài 4 · Số học & IEEE 754 (Ch3)',
      subtitle: 'Từ phép cộng trừ tràn số, mạch phần cứng nhân dịch bit / chia phục hồi cho đến kiến trúc số thực IEEE 754 32/64-bit.',
      duration: '~18 phút',
      objectives: [
        'Hiểu sâu số nguyên bù 2 và điều kiện chính xác phát hiện Overflow khi cộng/trừ.',
        'Nắm vững hoạt động từng vòng lặp của Phần cứng Nhân dịch bit (Shift-Add) & Chia phục hồi (Restoring Division).',
        'Nhớ chắc quy ước thanh ghi HI/LO của lệnh mult và div trong MIPS.',
        'Thành thạo chuẩn số thực IEEE 754 (32-bit Single & 64-bit Double) cùng các giá trị đặc biệt 0, ±∞, NaN.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Biểu diễn Số nguyên Bù 2 & Quy tắc Phát hiện Tràn số (Overflow)',
          connection: 'CPU phải tính toán được cả số dương lẫn số âm chỉ bằng một mạch cộng nhị phân duy nhất. Hệ số Bù 2 (Two\'s Complement) giải quyết hoàn hảo điều này.',
          narrative: `Với $n$ bit, số nguyên có dấu Bù 2 biểu diễn được miền bất đối xứng $[-2^{n-1},\\; 2^{n-1} - 1]$ (ví dụ 8-bit: \`[-128, +127]\`; 32-bit: \`[-2³¹, +2³¹ - 1]\`). Bit cao nhất có trọng số **âm**: $-2^{n-1}$.

**Phép trừ biến thành phép cộng:** $A - B = A + (\\overline{B} + 1)$ — phần cứng ALU chỉ cần thêm 1 bộ đảo bit + đưa \`CarryIn = 1\` vào mạch cộng!

**Khi nào xảy ra Tràn số (Overflow) có dấu?**
- **Phép cộng $A + B$:** Hai số **khác dấu** cộng nhau **KHÔNG BAO GIỜ tràn**! Chỉ tràn khi **hai số cùng dấu cộng nhau mà kết quả bị đảo dấu**:
  - $(+) + (+) = (-)$ → **OVERFLOW!**
  - $(-) + (-) = (+)$ → **OVERFLOW!**
- **Phép trừ $A - B$:** Hai số **cùng dấu** trừ nhau **KHÔNG BAO GIỜ tràn**! Chỉ tràn khi trừ hai số khác dấu mà kết quả ngược dấu với $A$:
  - $(+) - (-) = (-)$ hoặc $(-) - (+) = (+)$ → **OVERFLOW!**
- Trong MIPS: \`add / addi / sub\` **có bẫy ngoại lệ Overflow**; còn \`addu / addiu / subu\` **bỏ qua Overflow** (trình biên dịch C thường dùng).`,
          codeBlock: {
            title: 'Kiểm tra Overflow 8-bit có dấu: (+80) + (+60) = +140 > +127',
            lang: 'text',
            code: `  +80 = 0101 0000  (MSB = 0 -> Dương)
+ +60 = 0011 1100  (MSB = 0 -> Dương)
──────────────────
  KQ  = 1000 1100  (MSB = 1 -> Âm! Giá trị hiểu nhầm = -116)
Quy tắc phần cứng: Overflow = CarryIn(MSB) XOR CarryOut(MSB) = 1 XOR 0 = 1 => TRÀN SỐ!`
          },
          simSpotlight: 'Xem mô phỏng bên phải cho bài toán `div 7, 2` và quy tắc thanh ghi `LO/HI` — ở bước kế tiếp ta sẽ mở thẳng mạch phần cứng Nhân & Chia từng chu kỳ!',
          simConfig: { mode: 'arith', title: 'Số học nguyên & Thanh ghi HI/LO', a: 7, b: 2, op: 'add', bits: 8 },
          checkpoint: {
            question: 'Trong hệ bù 2 8-bit (`-128..127`), phép tính `(-90) - (-40)` có bị tràn số không?',
            answer: '**Không!** Hai số cùng dấu trừ nhau không bao giờ tràn; kết quả đúng bằng `-50`, nằm gọn trong `[-128, +127]`.'
          }
        },
        {
          phase: 'build',
          title: 'Phần cứng Nhân dịch bit (Shift-Add Multiplier) & Thanh ghi HI/LO',
          connection: 'Phép cộng chạy trong 1 chu kỳ, nhưng nhân hai số 32-bit cho ra kết quả tới **64 bit** và đòi hỏi chuỗi phép cộng + dịch bit lặp lại.',
          narrative: `Mạch phần cứng nhân 2 số $n$-bit (**Shift-Add Multiplier — Ch3 Slide 7–11**) mô phỏng chính xác phép nhân nhị phân đặt tính bằng tay trong đúng $n$ vòng lặp:
- **Khởi tạo:** \`Product = 0\` ($2n$-bit), \`Multiplicand\` (số bị nhân, đặt ở nửa thấp $2n$-bit), \`Multiplier\` (số nhân, $n$-bit).
- **Lặp đúng $n$ lần (vòng 1 → $n$):**
  1. Kiểm tra bit thấp nhất **\`Multiplier[0]\`**:
     - Nếu \`Multiplier[0] == 1\` → cộng: \`Product = Product + Multiplicand\`.
     - Nếu \`Multiplier[0] == 0\` → không cộng (No-op).
  2. **Dịch trái \`Multiplicand\` 1 bit** (\`<< 1\`, tương đương nhân 2 cho hàng kế tiếp).
  3. **Dịch phải \`Multiplier\` 1 bit** (\`>> 1\`, đẩy bit tiếp theo xuống vị trí 0).

**Trong MIPS 32-bit:** Lệnh \`mult $rs, $rt\` nhân 2 số 32-bit ra tích 64-bit và cất 32 bit cao vào **\`HI\`**, 32 bit thấp vào **\`LO\`** (đọc ra bằng \`mfhi\` và \`mflo\`).`,
          codeBlock: {
            title: 'Thuật toán Shift-Add Multiplier 4-bit (Ch3 Slide 7–11)',
            lang: 'javascript',
            code: `function hardwareMultiply4Bit(multiplicand, multiplier) {
  let prod = 0, mcand = multiplicand & 0xF, mplier = multiplier & 0xF;
  for (let iter = 1; iter <= 4; iter++) {
    if (mplier & 1) {       // 1. Nếu LSB của Multiplier == 1
      prod += mcand;        //    => Cộng Multiplicand vào Product
    }
    mcand <<= 1;            // 2. Dịch trái Multiplicand 1 bit
    mplier >>>= 1;          // 3. Dịch phải Multiplier 1 bit
  }
  return prod;              // Ví dụ: 2 (0010) × 3 (0011) => prod = 6 (0000 0110)
}`
          },
          simSpotlight: 'Theo dõi từng dòng bảng lặp bên phải cho phép nhân **2 × 3** (`0010 × 0011`): quan sát `Multiplier[0] = 1` ở Vòng 1 & Vòng 2 kích hoạt phép cộng `Product += Multiplicand`, còn Vòng 3 & 4 chỉ dịch bit!',
          simConfig: { mode: 'mult-hw', title: 'Phần cứng Nhân Shift-Add 4-bit (2 × 3)', a: 2, b: 3, hwMode: 'mul' },
          checkpoint: {
            question: 'Để nhân hai số nguyên không dấu 32-bit bằng mạch Shift-Add tuần tự, phần cứng cần tối đa bao nhiêu vòng lặp và thanh ghi Product phải rộng ít nhất bao nhiêu bit?',
            answer: 'Cần đúng **32 vòng lặp** và thanh ghi Product phải rộng **64 bit** (tương ứng cặp thanh ghi `HI` + `LO` trong MIPS).'
          }
        },
        {
          phase: 'mechanism',
          title: 'Thuật toán Chia Phục hồi (Restoring Division) & Lệnh `div`',
          connection: 'Nếu nhân là cộng rồi dịch trái, thì chia trong phần cứng là quy trình ngược lại: đặt số chia ở nửa cao, trừ thử, và dịch phải số chia!',
          narrative: `Mạch **Chia Phục hồi (Restoring Division — Ch3 Slide 14–19)** chia số bị chia $A$ cho số chia $B$ ($n$-bit) trong **$n + 1$ vòng lặp**:
- **Khởi tạo:** \`Remainder = A\` (nửa thấp $2n$-bit), \`Divisor = B << n\` (đặt ở **nửa cao** $2n$-bit), \`Quotient = 0\`.
- **Lặp $n + 1$ lần:**
  1. **Trừ thử:** \`Remainder = Remainder - Divisor\`.
  2. **Kiểm tra dấu của \`Remainder\`:**
     - Nếu \`Remainder >= 0\`: Trừ thành công! Dịch trái \`Quotient\` 1 bit và đặt **bit mới = \`1\`**.
     - Nếu \`Remainder < 0\`: Trừ bị quá tay → **Phục hồi (\`Remainder += Divisor\`)**, dịch trái \`Quotient\` 1 bit và đặt **bit mới = \`0\`**.
  3. **Dịch phải \`Divisor\` 1 bit** (\`>> 1\`).

**Quy ước vàng của lệnh \`div $rs, $rt\` trong MIPS (cực hay ra thi!):**
- **\`LO\`** chứa **Thương (Quotient)** — lấy bằng \`mflo\`.
- **\`HI\`** chứa **Số dư (Remainder)** — lấy bằng \`mfhi\`.`,
          codeBlock: {
            title: 'Thuật toán Chia Phục hồi 4-bit (Restoring Division — 7 ÷ 2)',
            lang: 'javascript',
            code: `function restoringDivision4Bit(dividend, divisor) {
  let rem = dividend & 0xF;
  let div = (divisor & 0xF) << 4; // Đặt Divisor vào nửa cao 4 bit!
  let quot = 0;
  for (let iter = 1; iter <= 5; iter++) { // n + 1 = 5 vòng
    rem = rem - div;                      // 1. Trừ thử
    if (rem >= 0) {
      quot = (quot << 1) | 1;             // Thành công -> đẩy bit 1 vào Thương
    } else {
      rem = rem + div;                    // Âm -> PHỤC HỒI lại Remainder!
      quot = (quot << 1) | 0;             // Đẩy bit 0 vào Thương
    }
    div >>>= 1;                           // 3. Dịch phải Divisor 1 bit
  }
  return { quotient: quot, remainder: rem }; // 7 ÷ 2 => LO = 3, HI = 1
}`
          },
          simSpotlight: 'Xem bảng lặp 5 vòng cho phép chia **7 ÷ 2** bên phải: các vòng có `Remainder < 0` đều tô nổi bước **Phục hồi (Restore)**, kết thúc chính xác `Quotient (LO) = 3` và `Remainder (HI) = 1`!',
          simConfig: { mode: 'mult-hw', title: 'Phần cứng Chia Phục hồi 4-bit (7 ÷ 2)', a: 7, b: 2, hwMode: 'div' },
          checkpoint: {
            question: 'Sau khi thực thi `div $t0, $t1` với `$t0 = 17, $t1 = 5`, giá trị trong `HI` và `LO` lần lượt là bao nhiêu?',
            answer: '$17 = 5 \\times 3 + 2$ nên **`LO` (Thương) = `3`** và **`HI` (Số dư) = `2`**.'
          }
        },
        {
          phase: 'code',
          title: 'Kiến trúc Số thực Chuẩn IEEE 754 (32-bit Single & 64-bit Double)',
          connection: 'Số nguyên 32-bit chỉ chứa tới $\\pm 2 \\times 10^9$ và không biểu diễn được số lẻ như `12.625` hay bán kính nguyên tử $10^{-10}$. Ta cần dạng **ký hiệu khoa học nhị phân (Floating-Point)**.',
          narrative: `Chuẩn **IEEE 754** biểu diễn mọi số thực chuẩn hóa dưới dạng:
$$V = (-1)^{S} \\times (1.\\text{Fraction})_2 \\times 2^{E - \\text{Bias}}$$

| Chuẩn | Sign ($S$) | Exponent ($E$) | Fraction ($F$) | Bias |
|---|---:|---:|---:|---:|
| **Single (32-bit / \`float\`)** | 1 bit (\`31\`) | 8 bit (\`30:23\`) | 23 bit (\`22:0\`) | **127** |
| **Double (64-bit / \`double\`)** | 1 bit (\`63\`) | 11 bit (\`62:52\`) | 52 bit (\`51:0\`) | **1023** |

**2 ý tưởng thiên tài ẩn trong IEEE 754:**
1. **Bit ẩn \`1.\` (Implicit Leading 1):** Mọi số nhị phân chuẩn hóa khác 0 đều bắt đầu bằng \`1.xxxx₂\`, nên ta **không cần lưu số \`1\` đứng đầu** → lời thêm miễn phí 1 bit độ chính xác!
2. **Biểu diễn Exponent bằng số dương cộng \`Bias\` (Excess-127/1023) thay vì Bù 2:** Số mũ nhỏ nhất ứng với nhị phân \`00000001\`, lớn nhất ứng với \`11111110\` → giúp so sánh hai số thực dương bằng **chính bộ so sánh số nguyên không dấu** cực nhanh!`,
          codeBlock: {
            title: 'Quy trình 4 bước chuyển 12.625 -> IEEE 754 Single 32-bit',
            lang: 'text',
            code: `Bước 1 — Đổi phần nguyên & phần lẻ sang nhị phân:
  12    = 8 + 4       = 1100₂
  0.625 = 0.5 + 0.125 = .101₂   ==>  12.625 = 1100.101₂

Bước 2 — Chuẩn hóa về dạng 1.xxxx × 2^e (dịch dấu phẩy sang trái 3 vị trí):
  1100.101₂ = 1.100101₂ × 2^(+3)  ==>  e = 3,  Fraction = 100101 00000000000000000

Bước 3 — Cộng Bias = 127 cho Exponent:
  E = e + 127 = 3 + 127 = 130 = 10000010₂

Bước 4 — Ghép S (1b) | E (8b) | F (23b) rồi gom nhóm 4 bit sang Hex:
  0 | 10000010 | 10010100000000000000000
  = 0100 0001 0100 1010 0000 0000 0000 0000  =  0x414A0000`
          },
          simSpotlight: 'Quan sát 3 hộp màu tách bit `Sign | Exponent | Fraction` của `12.625` (`0x414A0000`) bên phải! Bạn có thể bấm nhanh nút **`0x40C80000`** (`6.25`) hoặc **`20.0`** để xem ngay cách trường `Exponent` và `Fraction` thay đổi.',
          simConfig: { mode: 'ieee754', title: 'Chuẩn IEEE 754 32-bit: 12.625', precision: 32, decimal: 12.625 },
          checkpoint: {
            question: 'Nếu một số IEEE 754 Single Precision có `S = 1`, `E = 129 (10000001₂)`, `F = 1000...0₂`, giá trị thập phân của nó là bao nhiêu?',
            answer: 'Số mũ thực $e = 129 - 127 = 2$; phần trị $1.F = 1.1_2 = 1.5$. Dấu `S = 1` là âm ⇒ $V = -1.5 \\times 2^2 = -6.0$.'
          }
        },
        {
          phase: 'connect',
          title: 'Các Trường hợp Đặc biệt (`0`, `±∞`, `NaN`) & Giới hạn Biểu diễn',
          connection: 'Vì luôn có bit ẩn `1.`, ta làm sao biểu diễn được chính số `0.0`? Và chuyện gì xảy ra khi chia cho `0` hoặc tính $\\sqrt{-1}$?',
          narrative: `IEEE 754 dành riêng 2 giá trị biên của trường Exponent (\`toàn 0\` và \`toàn 1\`) để mã hóa các trạng thái đặc biệt:

| Exponent ($E$) | Fraction ($F$) | Ý nghĩa toán học |
|---|---|---|
| \`0\` (toàn bit 0) | \`0\` (toàn bit 0) | **Số $\\pm 0.0$** |
| \`0\` (toàn bit 0) | \`≠ 0\` | **Số dưới chuẩn (Denormalized):** $(-1)^S \\times 0.F \\times 2^{1 - \\text{Bias}}$ (không có bit ẩn \`1.\`!) |
| \`1 .. 254\` (hay \`2046\`) | Bất kỳ | **Số thực chuẩn hóa bình thường** |
| \`255\` (hay \`2047\`, toàn bit 1) | \`0\` | **Vô cực $\\pm \\infty$** (ví dụ \`1.0 / 0.0\`) |
| \`255\` (hay \`2047\`, toàn bit 1) | \`≠ 0\` | **\`NaN\` (Not a Number)** (ví dụ \`0.0 / 0.0\`, $\\infty - \\infty$) |

**Kết nối hệ thống:** Trong MIPS, toàn bộ tính toán số thực được chuyển sang bộ đồng xử lý **Coprocessor 1 (FPU)** dùng 32 thanh ghi riêng \`$f0..$f31\` (với số Double 64-bit phải ghép cặp thanh ghi chẵn-lẻ như \`$f0/$f1\`).`,
          codeBlock: {
            title: 'Đoạn code nhận diện mọi trạng thái đặc biệt IEEE 754 (32-bit)',
            lang: 'javascript',
            code: `function classifyIEEE754_32(bits32) {
  const S = (bits32 >>> 31) & 1;
  const E = (bits32 >>> 23) & 0xFF;
  const F = bits32 & 0x7FFFFF;
  if (E === 0xFF) return F === 0 ? (S ? '-Infinity' : '+Infinity') : 'NaN';
  if (E === 0)    return F === 0 ? (S ? '-0.0' : '+0.0') : 'Denormalized';
  return 'Normalized: ' + ((S ? -1 : 1) * (1 + F / 2**23) * 2**(E - 127));
}`
          },
          simSpotlight: 'Nhìn mô phỏng IEEE 754 64-bit bên phải cho `0x7FFF7FFF7FFF7FFF` (câu thi thật Đề 201 Q23): toàn bộ 11 bit Exponent = `11111111111₂ (2047)` và Fraction `≠ 0` ⇒ bộ giải mã lập tức kết luận **`NaN`**!',
          simConfig: { mode: 'ieee754', title: 'Trường hợp đặc biệt 64-bit NaN (Đề 201 Q23)', precision: 64, hex: '0x7FFF7FFF7FFF7FFF' },
          checkpoint: {
            question: 'Chuỗi Hex 32-bit `0xFF800000` biểu diễn giá trị gì trong chuẩn IEEE 754 Single Precision?',
            answer: '`0xFF800000` = `1 | 11111111 | 000...0` ⇒ `S = 1`, `E = 255 (toàn 1)`, `F = 0` ⇒ **`-∞` (Âm vô cực)**!'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 5 (CHƯƠNG 4): XÂY DỰNG CPU ĐƠN CHU KỲ (SINGLE-CYCLE)
       ====================================================================== */
    {
      id: 'single-cycle',
      subTab: 'single-cycle',
      order: 5,
      chapter: 'Chương 4 (L.O.3)',
      title: 'Bài 5: Xây dựng CPU MIPS Đơn chu kỳ (Single-Cycle) Từ Đầu Đến Cuối',
      shortTitle: 'Bài 5 · Xây dựng CPU Single-Cycle (Ch4)',
      subtitle: 'Từng bước lắp ghép các khối phần cứng thành một CPU hoàn chỉnh thực thi được R-type, lw, sw và beq.',
      duration: '~20 phút',
      objectives: [
        'Hiểu rành mạch 5 giai đoạn thực thi lệnh IF → ID → EX → MEM → WB.',
        'Biết chính xác lý do xuất hiện của từng bộ chọn MUX (RegDst, ALUSrc, MemtoReg, PCSrc).',
        'Đọc và suy luận được toàn bộ 12 tín hiệu điều khiển của Control Unit & ALU Control mà không cần học vẹt.',
        'Nhận ra nút cổ chai chí mạng của Single-Cycle dẫn đến sự ra đời của Pipeline.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Chu trình 5 Giai đoạn Bất biến & Giai đoạn 1: IF (Instruction Fetch)',
          connection: 'Ta đã có Tập lệnh (Bài 2), Mã máy 32-bit (Bài 3) và ALU (Bài 4). Bây giờ ta chính thức **lắp ráp phần cứng một chiếc CPU thực thụ** chạy được các lệnh đó!',
          narrative: `Bất kỳ lệnh nào trên CPU MIPS đều đi qua tối đa **5 giai đoạn tuần tự**:
1. **IF (Instruction Fetch):** Lấy mã máy 32-bit tại địa chỉ \`PC\` từ Instruction Memory, đồng thời tính \`PC + 4\`.
2. **ID (Instruction Decode):** Tách bit, giải mã \`opcode\` sinh tín hiệu điều khiển và đọc 2 thanh ghi \`rs\`, \`rt\`.
3. **EX (Execute):** Dùng ALU tính kết quả số học, tính địa chỉ bộ nhớ (\`rs + offset\`) hoặc so sánh \`beq\`.
4. **MEM (Memory Access):** Đọc (\`lw\`) hoặc ghi (\`sw\`) Data Memory (các lệnh khác đi xuyên qua không chạm RAM).
5. **WB (Write Back):** Ghi kết quả cuối cùng trở lại Register File.

**Giai đoạn IF dùng chung 100% cho MỌI lệnh:**
Thanh ghi **\`PC\` (Program Counter)** gửi địa chỉ vào **Instruction Memory** (đọc ra lệnh 32-bit), đồng thời gửi vào bộ cộng **PC Adder (\`+ 4\`)** chuẩn bị sẵn địa chỉ lệnh kế tiếp!`,
          codeBlock: {
            title: 'Hoạt động RTL của giai đoạn IF (giống hệt nhau với mọi lệnh MIPS)',
            lang: 'verilog',
            code: `// Tại cạnh lên xung đồng hồ: PC cập nhật địa chỉ lệnh hiện tại
Instruction = InstructionMemory[PC];   // Đọc 32-bit mã máy (vd: 0x012A4020)
PC_plus_4   = PC + 4;                  // Bộ cộng chuyên dụng tính sẵn PC + 4`
          },
          simSpotlight: 'Sơ đồ SVG Datapath bên phải đang tô sáng riêng **giai đoạn `1. IF`** cho lệnh `add $t0, $t1, $t2`: hãy quan sát đường dây xanh đi từ `PC (0x00400000)` vào cả `Instruction Memory` và bộ cộng `+4` (`Next: 0004`). Bạn có thể bấm trực tiếp các nút **`1. IF` → `2. ID` → `3. EX` → `4. MEM` → `5. WB`** để soi từng bước!',
          simConfig: { mode: 'single-cycle', title: 'Giai đoạn 1 (IF) trên Single-Cycle Datapath', code: 'add $t0, $t1, $t2', regPreset: '2x', stage: 'IF' },
          checkpoint: {
            question: 'Tại sao CPU dùng một bộ cộng riêng (`PC + 4`) thay vì tận dụng ALU chính để cộng `PC + 4`?',
            answer: 'Trong kiến trúc **Single-Cycle**, mỗi tài nguyên phần cứng chỉ được dùng **1 lần duy nhất trong 1 chu kỳ**. ALU chính đã bận thực thi lệnh ở tầng EX, nên `PC + 4` và tính địa chỉ nhánh `Branch Adder` bắt buộc phải có bộ cộng riêng!'
          }
        },
        {
          phase: 'build',
          title: 'Lắp Datapath cho Lệnh R-type (`add $t0, $t1, $t2`)',
          connection: 'Sau khi có 32 bit lệnh từ IF, ta nối tiếp 3 khối để thực thi được trọn vẹn nhóm lệnh số học/logic R-type: Register File → ALU → ghi trả về Register File.',
          narrative: `Hãy theo dõi đường đi trọn vẹn của lệnh \`add $t0, $t1, $t2\` (giả sử khởi tạo \`Reg[i] = 2×i\`, tức \`$t1 = $9 = 18\`, \`$t2 = $10 = 20\`):
- **ID:** \`rs = $9\` → \`RD1 = 18\`; \`rt = $10\` → \`RD2 = 20\`. Vì đây là R-type, thanh ghi đích là \`rd = $8 ($t0)\` ⇒ **\`RegDst = 1\`**.
- **EX:** Ngõ vào 2 của ALU lấy trực tiếp từ \`RD2 = 20\` (không lấy hằng số Sign-Extend) ⇒ **\`ALUSrc = 0\`**. \`ALUOp = 10\` bảo ALU Control nhìn vào \`funct = 0x20\` → xuất **\`ALUCtrl = 0010 (ADD)\`** → \`ALU = 18 + 20 = 38\`.
- **MEM:** R-type không đọc/ghi RAM ⇒ **\`MemRead = 0, MemWrite = 0\`**.
- **WB:** MUX cuối chọn kết quả từ ALU (cổng \`0\`) thay vì Data Memory ⇒ **\`MemtoReg = 0\`**, và bật **\`RegWrite = 1\`** để ghi \`38\` vào \`$t0\` ở cuối chu kỳ!`,
          codeBlock: {
            title: 'Luồng dữ liệu & Tín hiệu điều khiển của lệnh R-type (add)',
            lang: 'text',
            code: `Lệnh: add $t0, $t1, $t2   ($t1=18, $t2=20 -> $t0=38)
ID/EX : RegDst = 1 (chọn rd=$t0) | ALUSrc = 0 (chọn RD2=20) | ALUOp = 10 -> ALUCtrl = 0010 (ADD)
MEM/PC: Branch = 0 | Jump = 0 | PCSrc = 0 (NextPC = PC+4) | MemRead = 0 | MemWrite = 0
WB    : MemtoReg = 0 (lấy ngõ ra ALU=38) | RegWrite = 1 (ghi 38 vào $t0)`
          },
          simSpotlight: 'Quan sát sơ đồ SVG toàn bộ đường đi của `add $t0, $t1, $t2` bên phải: đường dây xanh sáng xuyên suốt `PC → IMem → Registers → ALU (18+20=38) → MUX(0) → WriteData`, còn khối `Data Memory` tối mờ vì không tham gia!',
          simConfig: { mode: 'single-cycle', title: 'Đường dữ liệu hoàn chỉnh cho R-type (add)', code: 'add $t0, $t1, $t2', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Nếu có lỗi phần cứng làm kẹt dây `RegDst = 0` khi chạy lệnh `add $t0, $t1, $t2`, kết quả `38` sẽ bị ghi nhầm vào thanh ghi nào?',
            answer: 'Khi `RegDst = 0`, MUX chọn `Inst[20:16]` tức trường **`rt = $t2`**! Kết quả `38` sẽ ghi đè nhầm vào `$t2` thay vì `$t0`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Mở rộng cho `lw` & `sw` — Vai trò của Sign-Extend, Data Memory & 3 bộ MUX',
          connection: 'Datapath R-type ở bước 2 chưa thể đọc/ghi RAM. Khi bổ sung `lw` và `sw`, ta thấy rõ **tại sao CPU cần đúng 3 bộ chọn MUX** trên đường dữ liệu chính!',
          narrative: `Để thực thi \`lw $s0, 100($s2)\` (\`$s2 = $18 = 36\`, địa chỉ hiệu dụng \`EA = 36 + 100 = 136\`):
1. **Sign-Extend:** Mở rộng hằng số 16-bit \`100\` lên 32-bit để cộng được với \`$s2\` trong ALU.
2. **MUX #2 (\`ALUSrc = 1\`):** Ngõ vào 2 của ALU giờ phải chọn **Sign-Extend (\`100\`)** thay vì \`RD2\`! \`ALUOp = 00\` ép ALU luôn thực hiện phép **CỘNG (\`0010\`)** tính địa chỉ \`36 + 100 = 136\`.
3. **Data Memory (\`MemRead = 1, MemWrite = 0\`):** Dùng địa chỉ \`136\` đọc 32-bit dữ liệu từ RAM.
4. **MUX #3 (\`MemtoReg = 1\`):** Chọn dữ liệu từ Data Memory (cổng \`1\`) đưa về Register File, kết hợp **MUX #1 (\`RegDst = 0\`)** chọn \`rt = $s0\` và bật **\`RegWrite = 1\`**.

**So sánh với \`sw $s0, 100($s2)\`:** Giống hệt \`lw\` ở giai đoạn tính địa chỉ (\`ALUSrc = 1, ALUOp = 00\`), nhưng khác ở MEM & WB: **\`MemRead = 0, MemWrite = 1\`**, lấy \`RD2\` (\`$s0\`) làm \`WriteData\` ghi vào RAM, và **\`RegWrite = 0\`** → hai MUX \`RegDst\` và \`MemtoReg\` trở thành **\`X\` (Don\'t Care)**!`,
          codeBlock: {
            title: 'Đối chiếu 12 tín hiệu: lw vs sw (nhìn 1 lần nhớ mãi!)',
            lang: 'text',
            code: `Tín hiệu  │ RegDst │ ALUSrc │ ALUOp │ ALUCtrl │ MemRead │ MemWrite │ MemtoReg │ RegWrite
──────────┼────────┼────────┼───────┼─────────┼─────────┼──────────┼──────────┼─────────
lw (đọc)  │   0    │   1    │  00   │  0010   │    1    │    0     │    1     │    1
sw (ghi)  │   X    │   1    │  00   │  0010   │    0    │    1     │    X     │    0
Lý do 'X' ở sw: Vì RegWrite = 0 nên Register File KHÔNG ghi => chọn chân nào ở RegDst/MemtoReg đều vô hại!`
          },
          simSpotlight: 'Nhìn sơ đồ SVG của `lw $s0, 100($s2)` bên phải: cả **5 khối phần cứng** (`IMem → Regs → ALU → Data Memory → Regs`) đều sáng rực! So sánh bảng Control Signals ngay phía dưới sơ đồ với bảng trên.',
          simConfig: { mode: 'single-cycle', title: 'Đường dữ liệu lệnh lw $s0, 100($s2)', code: 'lw $s0, 100($s2)\nsw $s0, 100($s2)', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Trong lệnh `sw $s0, 100($s2)`, giá trị cần ghi xuống Data Memory đi ra từ cổng nào của Register File?',
            answer: 'Giá trị của thanh ghi `rt` (`$s0`) đi ra từ cổng **`Read Data 2 (RD2)`** và nối thẳng xuống chân `Write Data` của Data Memory (đi vòng qua ngoài ALU!).'
          }
        },
        {
          phase: 'code',
          title: 'Mở rộng cho `beq` & Thiết kế Bộ điều khiển 2 Tầng (Main + ALU Control)',
          connection: 'Đã đủ số học và bộ nhớ, mảnh ghép cuối cùng để CPU chạy được vòng lặp `for/while` và `if/else` là lệnh rẽ nhánh `beq` cùng mạch điều khiển sinh tín hiệu tự động.',
          narrative: `Lệnh \`beq $s1, $s0, 2\` thực hiện 2 công việc **song song trong cùng giai đoạn EX**:
1. **So sánh bằng nhau trên ALU:** Bật \`ALUSrc = 0\` (lấy \`$s1\` và \`$s0\`), đặt **\`ALUOp = 01\`** → ALU Control xuất **\`ALUCtrl = 0110 (SUB)\`** tính \`$s1 - $s0\`. Nếu hiệu bằng \`0\`, cờ **\`Zero = 1\`** bật lên!
2. **Tính địa chỉ đích trên Branch Adder:** Lấy \`SignExt(2)\` dịch trái 2 (\`2 × 4 = 8\`), cộng với \`PC + 4\`.
3. **Quyết định nhảy tại cổng AND:** $\\text{PCSrc} = \\text{Branch} \\land \\text{Zero}$. Nếu \`PCSrc = 1\`, MUX cuối chọn \`BranchTarget\` nạp vào \`PC\`; ngược lại nạp \`PC + 4\`.

**Tại sao tách Control thành 2 tầng (\`Main Control\` → \`ALUOp\` 2-bit → \`ALU Control\`)?**
Thay vì bắt một bảng chân trị khổng lồ phải nhận 12 bit đầu vào (\`6-bit opcode + 6-bit funct\`), tách 2 tầng giúp mạch logic **nhỏ hơn, nhanh hơn và mô-đun hóa cực gọn**:
- \`ALUOp = 00\` → luôn ADD (\`lw/sw/addi\`)
- \`ALUOp = 01\` → luôn SUB (\`beq/bne\`)
- \`ALUOp = 10\` → tra tiếp 6 bit \`funct\` (\`add/sub/and/or/slt\`)!`,
          codeBlock: {
            title: 'Mã logic RTL đầy đủ của Main Control & ALU Control Unit',
            lang: 'verilog',
            code: `// Tầng 1: Main Control (giải mã 6-bit opcode -> 9 tín hiệu)
always @(*) case (opcode)
  6'b000000: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'b1001000_10; // R-type
  6'b100011: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'b0111100_00; // lw
  6'b101011: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'bx1x0010_00; // sw
  6'b000100: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'bx0x0001_01; // beq
endcase

// Tầng 2: ALU Control (ALUOp 2-bit + funct 6-bit -> ALUCtrl 4-bit)
always @(*) case (ALUOp)
  2'b00: ALUCtrl = 4'b0010;                  // ADD (lw, sw, addi)
  2'b01: ALUCtrl = 4'b0110;                  // SUB (beq, bne)
  2'b10: case (funct)
           6'h20: ALUCtrl = 4'b0010;         // add
           6'h22: ALUCtrl = 4'b0110;         // sub
           6'h24: ALUCtrl = 4'b0000;         // and
           6'h25: ALUCtrl = 4'b0001;         // or
           6'h2A: ALUCtrl = 4'b0111;         // slt
         endcase
endcase`
          },
          simSpotlight: 'Quan sát lệnh `beq $s1, $s0, 2` bên phải: ALU đang thực hiện phép **`SUB`** (`ALUOp = 01`, `ALUCtrl = 0110`), kiểm tra cờ `Zero` nối vào cổng `AND` với dây `Branch = 1` để tạo tín hiệu `PCSrc`!',
          simConfig: { mode: 'single-cycle', title: 'Rẽ nhánh beq & Mạch Branch + Zero -> PCSrc', code: 'beq $s1, $s0, 2', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Nếu lệnh `beq $s1, $s0, 2` có `$s1 = 34` và `$s0 = 34`, các tín hiệu `Branch`, `Zero`, `PCSrc` và `RegWrite` có giá trị lần lượt là gì?',
            answer: '`Branch = 1`, `Zero = 1` (vì `34 - 34 = 0`), suy ra `PCSrc = 1 AND 1 = 1` (nhảy tới đích nhánh), và `RegWrite = 0` (không ghi thanh ghi nào).'
          }
        },
        {
          phase: 'connect',
          title: 'Nhược điểm Chí mạng của Single-Cycle → Cầu nối sang Pipeline',
          connection: 'Ta vừa lắp xong một chiếc CPU chạy hoàn hảo mọi lệnh trong đúng 1 chu kỳ (`CPI = 1`). Vậy tại sao không một CPU hiện đại nào dùng kiến trúc Single-Cycle?',
          narrative: `Hãy nhìn vào **đường màu đỏ (Critical Path)** trên sơ đồ Datapath bên phải cho lệnh \`lw\`:
- Lệnh \`lw\` phải chạy xuyên qua **cả 5 khối nối tiếp**: \`I-Mem (200ps) + Regs (100ps) + ALU (200ps) + D-Mem (200ps) + Regs WB (100ps) = 800 ps\`!
- Trong khi đó lệnh \`beq\` chỉ cần \`500 ps\`, lệnh \`add\` chỉ cần \`600 ps\`.
- Vì Single-Cycle dùng **chung một độ dài chu kỳ đồng hồ duy nhất** cho mọi lệnh, toàn bộ CPU buộc phải kéo dài chu kỳ lên **\`800 ps\`** theo lệnh chậm nhất (\`lw\`)!
- Hậu quả:
  1. **Lãng phí thời gian:** Lệnh \`add\` xong sớm hơn \`200 ps\` nhưng vẫn phải ngồi chờ hết chu kỳ.
  2. **Lãng phí phần cứng:** Tại mỗi thời điểm, chỉ có 1 khối hoạt động trong khi 4 khối kia ngồi không!

👉 Làm sao vừa giữ tốc độ hoàn thành 1 lệnh/chu kỳ, vừa cho **cả 5 khối cùng làm việc song song**? Đó chính là **Bài 6: Critical Path & Kiến trúc Pipeline**!`,
          codeBlock: {
            title: 'Chạy thử chương trình 5 lệnh đầy đủ (Slide 22 Ch4) trên Single-Cycle',
            lang: 'mips',
            code: `add  $t0, $t1, $t2     # 600 ps (nhưng vẫn bị ép chờ đủ 800 ps!)
addi $s0, $s1, 100     # 600 ps
lw   $s0, 100($s2)     # 800 ps <-- CRITICAL PATH kéo chậm toàn CPU!
sw   $s0, 100($s2)     # 700 ps
beq  $s1, $s0, 2       # 500 ps`
          },
          simSpotlight: 'Đường **Critical Path màu đỏ** đang nổi bật trên lệnh `lw $s0, 100($s2)` bên phải! Hãy bấm **`◀` / `▶`** để duyệt qua cả 5 lệnh của Slide 22 và xem các khối phần cứng thay nhau bật/tắt.',
          simConfig: { mode: 'single-cycle', title: 'Critical Path của lệnh lw (Single-Cycle)', code: 'add $t0, $t1, $t2\naddi $s0, $s1, 100\nlw $s0, 100($s2)\nsw $s0, 100($s2)\nbeq $s1, $s0, 2', regPreset: '2x', stepIndex: 2, stage: 'ALL', showCritPath: true },
          checkpoint: {
            question: 'Trong kiến trúc Single-Cycle, nếu ta tối ưu được mạch ALU nhanh hơn 50 ps, chu kỳ đồng hồ $T_{clk}$ có giảm được 50 ps không? Còn nếu chỉ tối ưu mạch `Branch Adder` nhanh hơn 50 ps thì sao?',
            answer: 'Tối ưu **ALU** sẽ giảm ngay $T_{clk}$ đi `50 ps` vì ALU nằm trên Critical Path của `lw`. Ngược lại, tối ưu `Branch Adder` **không giảm được 1 ps nào** vì `beq` không phải là đường dài nhất!'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 6 (CHƯƠNG 4): CRITICAL PATH & KIẾN TRÚC PIPELINE
       ====================================================================== */
    {
      id: 'timing',
      subTab: 'timing',
      order: 6,
      chapter: 'Chương 4 (L.O.3)',
      title: 'Bài 6: Điểm nghẽn Critical Path & Kiến trúc Đường ống (Pipeline)',
      shortTitle: 'Bài 6 · Critical Path & Pipeline (Ch4)',
      subtitle: 'Từ định lượng độ trễ phần cứng đến ý tưởng dây chuyền lắp ráp 5 tầng và 4 thanh ghi đường ống.',
      duration: '~15 phút',
      objectives: [
        'Tính chính xác độ trễ đường đi của 5 loại lệnh và xác định Critical Path.',
        'Hiểu bản chất Pipelining: giảm chu kỳ đồng hồ bằng cách gối đầu thực thi các lệnh.',
        'Nắm rõ vai trò của 4 thanh ghi đường ống IF/ID, ID/EX, EX/MEM, MEM/WB.',
        'Tính được thời gian thực thi cho N lệnh và phân biệt 3 loại Hazards của Pipeline.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Định lượng Độ trễ Phần cứng & Chu kỳ Single-Cycle',
          connection: 'Kết thúc Bài 5, ta thấy lệnh `lw` là kẻ kéo chậm CPU. Giờ hãy tính chính xác từng picosecond để thấy rõ con số chênh lệch.',
          narrative: `Giả sử bộ thông số độ trễ kinh điển của Patterson & Hennessy (Slide Ch4):
- \`I-Mem = 200 ps\`, \`Regs = 100 ps\`, \`ALU = 200 ps\`, \`D-Mem = 200 ps\`, các khối \`Mux/Control/SignExt\` coi như \`0 ps\` (hoặc cộng thêm nếu đề cho chi tiết).

Ta cộng chuỗi độ trễ nối tiếp cho từng nhóm lệnh:
- **R-type (\`add\`):** \`I-Mem (200) + Regs (100) + ALU (200) + Regs WB (100) = 600 ps\`
- **Load (\`lw\`):** \`I-Mem (200) + Regs (100) + ALU (200) + D-Mem (200) + Regs WB (100) = 800 ps\` **(MAX)**
- **Store (\`sw\`):** \`I-Mem (200) + Regs (100) + ALU (200) + D-Mem (200) = 700 ps\`
- **Branch (\`beq\`):** \`I-Mem (200) + Regs (100) + ALU (200) = 500 ps\`
- **Jump (\`j\`):** \`I-Mem (200) = 200 ps\`

⇒ Chu kỳ Single-Cycle bắt buộc: $T_{\\text{single}} = 800\\text{ ps} \\Rightarrow f_{\\max} = \\frac{1}{800\\text{ ps}} = 1.25\\text{ GHz}$.`,
          codeBlock: {
            title: 'Chú ý đường song song: Lấy MAX của các nhánh chạy đồng thời!',
            lang: 'text',
            code: `Ở tầng ID của lệnh R-type:
  Nhánh 1: RegFile đọc rs, rt (100 ps)
  Nhánh 2: Control Unit giải mã opcode (vd 50 ps)
Vì 2 nhánh chạy SONG SONG => thời gian tầng ID = max(100, 50) = 100 ps (KHÔNG cộng dồn!)`
          },
          simSpotlight: 'Xem bảng so sánh độ trễ 5 loại lệnh ở bên phải: dòng **`lw`** được tô đỏ **`(MAX)`** chính là Critical Path quyết định chu kỳ Single-Cycle.',
          simConfig: { mode: 'timing', title: 'Độ trễ 5 loại lệnh (Slide Ch4)', delayPreset: 'hcmut_ch4' },
          checkpoint: {
            question: 'Tại sao lệnh `sw` không cộng thêm thời gian ghi Register File (`100 ps`) ở cuối chu kỳ?',
            answer: 'Vì `sw` chỉ ghi vào Data Memory (`MemWrite = 1`) và có `RegWrite = 0` — hoàn toàn không có giai đoạn Write-Back vào Register File!'
          }
        },
        {
          phase: 'build',
          title: 'Ý tưởng Dây chuyền Lắp ráp (Pipelining) & 4 Thanh ghi Đường ống',
          connection: 'Giống như tiệm giặt ủi có 4 máy (Giặt → Sấy → Gấp → Cất): thay vì chờ mẻ 1 xong hết mới bỏ mẻ 2 vào giặt, ta cho 5 lệnh **chồng lấn (overlap)** trên 5 tầng phần cứng khác nhau!',
          narrative: `Để 5 lệnh khác nhau cùng tồn tại trong CPU tại cùng 1 thời điểm mà dữ liệu của lệnh trước không đè mất dữ liệu của lệnh sau, ta **cắt Datapath thành 5 tầng** bằng cách chèn **4 Thanh ghi Đường ống (Pipeline Registers)** ở giữa:

1. **\`IF/ID\`** (64-bit): Giữ mã lệnh vừa nạp và \`PC + 4\`.
2. **\`ID/EX\`**: Giữ dữ liệu thanh ghi \`RD1, RD2\`, \`SignExt(imm)\`, số hiệu \`rs/rt/rd\`, và **toàn bộ tín hiệu điều khiển của EX, MEM, WB**!
3. **\`EX/MEM\`**: Giữ kết quả \`ALU\`, cờ \`Zero\`, \`BranchTarget\`, \`RD2\` (cho \`sw\`), thanh ghi đích đã chọn bởi \`RegDst\`, và tín hiệu điều khiển của **MEM, WB**.
4. **\`MEM/WB\`**: Giữ dữ liệu đọc từ \`D-Mem\`, kết quả \`ALU\`, số hiệu thanh ghi đích, và tín hiệu điều khiển của **WB** (\`RegWrite, MemtoReg\`).

**Nguyên tắc sống còn:** Tín hiệu điều khiển được sinh ở tầng \`ID\` nhưng phải **chạy theo lệnh** qua từng thanh ghi đường ống — đến tầng nào thì rút ra dùng ở tầng đó!`,
          codeBlock: {
            title: 'Mô phỏng 4 lệnh độc lập chạy song song trên Pipeline 5 tầng',
            lang: 'mips',
            code: `# 4 lệnh KHÔNG phụ thuộc dữ liệu nhau -> đạt tốc độ lý tưởng (0 Stall!)
add  $t0, $s1, $s2    # CC1:IF  CC2:ID  CC3:EX  CC4:MEM CC5:WB
sub  $t1, $s3, $s4    #         CC2:IF  CC3:ID  CC4:EX  CC5:MEM CC6:WB
and  $t2, $s5, $s6    #                 CC3:IF  CC4:ID  CC5:EX  CC6:MEM CC7:WB
or   $t3, $s0, $s7    #                         CC4:IF  CC5:ID  CC6:EX  CC7:MEM CC8:WB
# ==> 4 lệnh hoàn thành trong 5 + 4 - 1 = 8 CC (từ CC5 trở đi, mỗi CC xong 1 lệnh!)`
          },
          simSpotlight: 'Bấm vào cột **`CC4`** hoặc **`CC5`** trên bảng Gantt bên phải: bạn sẽ thấy **cả 4 lệnh đang đồng thời chiếm giữ các tầng khác nhau** trên sơ đồ phần cứng Pipeline với 4 bức tường thanh ghi `IF/ID | ID/EX | EX/MEM | MEM/WB`!',
          simConfig: { mode: 'pipeline', title: 'Pipeline lý tưởng (4 lệnh độc lập)', code: 'add $t0, $s1, $s2\nsub $t1, $s3, $s4\nand $t2, $s5, $s6\nor $t3, $s0, $s7', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Tại sao thanh ghi đích của lệnh `lw` phải được truyền đi suốt từ `ID/EX → EX/MEM → MEM/WB` rồi mới quay ngược về chân `Write Register` của Register File?',
            answer: 'Vì ở chu kỳ lệnh `lw` đến tầng `WB`, thanh ghi `IF/ID` đang chứa một lệnh khác (lệnh thứ 4 phía sau)! Nếu lấy số thanh ghi đích trực tiếp từ `IF/ID` thì `lw` sẽ ghi nhầm vào thanh ghi của lệnh mới!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Chu kỳ Pipeline & Tại sao Speedup thực tế không đạt trọn 5×?',
          connection: 'Chia 1 chu kỳ lớn thành 5 tầng nhỏ, vậy chu kỳ đồng hồ mới $T_{pipe}$ ngắn hơn được bao nhiêu?',
          narrative: `Trong Pipeline, cả 5 tầng dùng chung một xung nhịp nên chu kỳ đồng hồ phải lớn hơn hoặc bằng **tầng chậm nhất** (cộng thêm độ trễ ghi thanh ghi đường ống nếu đề cho):
$$T_{\\text{pipe}} = \\max(T_{IF},\\; T_{ID},\\; T_{EX},\\; T_{MEM},\\; T_{WB}) + T_{\\text{reg}}$$

Với bộ thông số Slide Ch4 (\`200, 100, 200, 200, 100 ps\`):
- $T_{\\text{single}} = 800\\text{ ps}$
- $T_{\\text{pipe}} = \\max(200, 100, 200, 200, 100) = 200\\text{ ps}$ ($f_{\\max} = 5\\text{ GHz}$!)
- **Speedup lý tưởng khi $N \\to \\infty$:** $\\frac{T_{\\text{single}}}{T_{\\text{pipe}}} = \\frac{800}{200} = 4.0\\times$ (không đạt $5\\times$ vì tầng \`ID\` và \`WB\` chỉ mất \`100 ps\` nhưng phải chờ tầng \`200 ps\`!).

**Phân biệt cực quan trọng — Latency vs Throughput:**
- **Độ trễ 1 lệnh đơn lẻ (Latency):** Ở Single-Cycle là \`800 ps\`, nhưng ở Pipeline là $5 \\times 200 = 1000\\text{ ps}$ — **Pipelining KHÔNG làm 1 lệnh đơn chạy nhanh hơn**!
- **Thông lượng (Throughput):** Cứ mỗi \`200 ps\` lại xuất xưởng thêm 1 lệnh mới — nhanh gấp **4 lần**!`,
          codeBlock: {
            title: 'So sánh Latency (1 lệnh) vs Throughput (1000 lệnh)',
            lang: 'text',
            code: `Single-Cycle (T = 800 ps):
  • 1 lệnh    : 1 × 800 = 800 ps
  • 1000 lệnh : 1000 × 800 = 800,000 ps

Pipeline 5 tầng (T = 200 ps):
  • 1 lệnh    : 5 × 200 = 1,000 ps    (Chậm hơn Single-Cycle!)
  • 1000 lệnh : (5 + 1000 - 1) × 200 = 200,800 ps  (Nhanh hơn 3.98×!)`
          },
          simSpotlight: 'Xem bộ số thực tế từ **Đề cuối kỳ 201** bên phải: để ý cách `T_pipe` lấy đúng tầng lớn nhất và tính ra `Speedup lý tưởng` ngay trong 3 thẻ chỉ số phía trên.',
          simConfig: { mode: 'timing', title: 'Timing Đề cuối kỳ 201 (Single vs Pipeline)', delayPreset: 'exam_201' },
          checkpoint: {
            question: 'Một sinh viên phát biểu: "Pipelining giúp mỗi lệnh riêng lẻ thực thi nhanh hơn 5 lần." Phát biểu này đúng hay sai?',
            answer: '**Sai hoàn toàn!** Pipelining không giảm độ trễ (latency) của từng lệnh đơn lẻ (thậm chí còn tăng do mất cân bằng tầng & thanh ghi đường ống), mà nó làm tăng **thông lượng (throughput)** — hoàn thành nhiều lệnh song song trong cùng khoảng thời gian.'
          }
        },
        {
          phase: 'code',
          title: 'Công thức Tổng quát Thời gian Thực thi cho $N$ Lệnh',
          connection: 'Trong đề thi và thiết kế thực tế, ta cần công thức chính xác cho một chương trình hữu hạn $N$ lệnh (có tính cả thời gian lấp đầy ống dẫn).',
          narrative: `Để chạy xong $N$ lệnh không có hazard trên đường ống $k$ tầng (MIPS có $k = 5$):
- Lệnh đầu tiên cần đủ **$k$ chu kỳ** để đi hết từ \`IF\` đến \`WB\`.
- Mỗi lệnh trong $(N - 1)$ lệnh tiếp theo chỉ cần thêm đúng **1 chu kỳ** để ra khỏi \`WB\`.
- Tổng số chu kỳ: $\\text{Cycles}_{\\text{pipe}} = k + N - 1$ (nếu có thêm $S$ chu kỳ Stall thì cộng thêm $+ S$).
- Tổng thời gian thực thi:
$$T_{\\text{exec}}(\\text{Pipeline}, N) = (k + N - 1 + S) \\times T_{\\text{pipe}}$$
$$T_{\\text{exec}}(\\text{Single-Cycle}, N) = N \\times T_{\\text{single}}$$`,
          codeBlock: {
            title: 'Hàm tính điểm hòa vốn (Break-even N) giữa Pipeline và Single-Cycle',
            lang: 'javascript',
            code: `function compareExecution(N, T_single, T_pipe, k = 5, stalls = 0) {
  const timeSingle = N * T_single;
  const timePipe   = (k + N - 1 + stalls) * T_pipe;
  return {
    timeSingle,
    timePipe,
    speedup: +(timeSingle / timePipe).toFixed(3)
  };
}
// Thử với Test 115 (T_single = 900 ps, T_pipe = 250 ps, k = 5):
// N = 1:   Single = 900 ps  < Pipe = 1250 ps (Single thắng!)
// N = 2:   Single = 1800 ps > Pipe = 1500 ps (Pipeline bắt đầu thắng!)
// N = 100: Single = 90,000 ps vs Pipe = 26,000 ps (Speedup = 3.46×)`
          },
          simSpotlight: 'Kiểm tra bảng Timing của **Practice Test 115** bên phải: chú ý các đường đi chi tiết của từng loại lệnh khi cộng thêm độ trễ của MUX và Sign-Extend.',
          simConfig: { mode: 'timing', title: 'Phân tích Critical Path (Test 115)', delayPreset: 'test_115' },
          checkpoint: {
            question: 'Với $T_{\\text{single}} = 800\\text{ ps}$, $T_{\\text{pipe}} = 200\\text{ ps}$ và Pipeline 5 tầng (0 stall), chạy 10 lệnh thì Pipeline nhanh hơn Single-Cycle bao nhiêu lần?',
            answer: '$T_{\\text{single}} = 10 \\times 800 = 8000\\text{ ps}$; $T_{\\text{pipe}} = (5 + 10 - 1) \\times 200 = 2800\\text{ ps}$ ⇒ $\\text{Speedup} = 8000 / 2800 \\approx 2.86\\times$.'
          }
        },
        {
          phase: 'connect',
          title: '3 Rào cản của Pipeline (Structural, Data, Control Hazards)',
          connection: 'Pipeline chạy hoàn hảo khi các lệnh độc lập nhau. Nhưng trong chương trình thực tế, các lệnh luôn chia sẻ tài nguyên, dùng kết quả của nhau và có rẽ nhánh!',
          narrative: `Mọi trục trặc làm lệnh tiếp theo **không thể thực thi đúng chu kỳ kế tiếp** trong Pipeline được gọi là **Hazard**, chia thành đúng 3 loại:

1. **Structural Hazard (Xung đột Phần cứng):** Hai lệnh cùng đòi dùng chung 1 khối phần cứng ở cùng chu kỳ.
   - *Cách MIPS triệt tiêu từ gốc:* Tách riêng **Instruction Memory** (tầng IF) và **Data Memory** (tầng MEM), đồng thời thiết kế **Register File** ghi ở **nửa đầu chu kỳ (\`WB\`)** và đọc ở **nửa sau chu kỳ (\`ID\`)**!
2. **Data Hazard (Xung đột Dữ liệu — Bài 7):** Lệnh sau cần đọc giá trị thanh ghi mà lệnh trước tính chưa kịp ghi vào RegFile (phụ thuộc **RAW**).
3. **Control Hazard (Xung đột Điều khiển — Bài 8):** Lệnh rẽ nhánh \`beq\` chưa kịp tính xem có nhảy hay không thì CPU đã lỡ nạp lệnh kế tiếp vào \`IF\`!

👉 Hãy sang **Bài 7** để giải phẫu kỹ thuật **Forwarding Unit** & **Load-Use Hazard Detection** cực kỳ tinh tế của MIPS!`,
          codeBlock: {
            title: '3 ví dụ kinh điển gây 3 loại Hazard (chúng ta sẽ xử lý ở Bài 7 & 8)',
            lang: 'mips',
            code: `# 1. Structural Hazard: ĐÃ TRIỆT TIÊU trong MIPS nhờ tách I-Mem/D-Mem & WB/ID nửa chu kỳ
# 2. Data Hazard (RAW — Bài 7):
add  $s0, $t0, $t1     # Ghi $s0 ở cuối CC5
sub  $t2, $s0, $t3     # Nhưng lại cần đọc $s0 ngay ở CC3 (ID) / CC4 (EX)!

# 3. Control Hazard (Branch — Bài 8):
beq  $s0, $s1, Target  # Chưa biết nhảy hay không ở CC1
add  $t4, $t5, $t6     # Đã lỡ nạp vào IF ở CC2 -> nếu nhảy phải Flush (hủy)!`
          },
          simSpotlight: 'Nhìn thoáng trước bài toán Data Hazard trên mô phỏng Pipeline bên phải: chú ý các thẻ màu xanh/đỏ đánh dấu **RAW Hazards** và dây Forwarding sẽ được ta mổ xẻ tường tận ở Bài 7!',
          simConfig: { mode: 'pipeline', title: 'Xem trước Data Hazard trong Pipeline', code: 'add $s0, $t0, $t1\nsub $t2, $s0, $t3', forwarding: false, targetCycle: 3 },
          checkpoint: {
            question: 'Nhờ cơ chế nào mà lệnh ở tầng `WB` và lệnh ở tầng `ID` có thể cùng truy cập Register File trong 1 chu kỳ mà không gây Structural Hazard?',
            answer: 'Nhờ **Internal RegFile Bypass (Split-Cycle Access)**: tầng `WB` thực hiện **ghi** vào Register File ở **nửa đầu chu kỳ** (cạnh lên), còn tầng `ID` thực hiện **đọc** ở **nửa sau chu kỳ** (cạnh xuống), nên đọc được ngay giá trị vừa ghi!'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 7 (CHƯƠNG 4): DATA HAZARDS, FORWARDING UNIT & LOAD-USE STALL
       ====================================================================== */
    {
      id: 'pipeline',
      subTab: 'pipeline',
      order: 7,
      chapter: 'Chương 4 (L.O.3)',
      title: 'Bài 7: Làm chủ Pipeline — Data Hazards, Forwarding & Load-Use',
      shortTitle: 'Bài 7 · Forwarding & Load-Use (Ch4)',
      subtitle: 'Từ phụ thuộc RAW đến thiết kế thuật toán Forwarding Unit, giải quyết Double Hazard và Load-Use Stall.',
      duration: '~22 phút',
      objectives: [
        'Phân biệt bản chất 3 kiểu phụ thuộc RAW / WAR / WAW và hiểu vì sao chỉ RAW gây Data Hazard trên MIPS 5 tầng.',
        'Hiểu rành mạch đường truyền tắt EX/MEM -> EX (10) và MEM/WB -> EX (01).',
        'Viết và đọc chuẩn xác điều kiện RTL của Forwarding Unit (bao gồm quy tắc ưu tiên Double Data Hazard).',
        'Hiểu tại sao Load-Use Hazard buộc phải chèn 1 Stall và cách tối ưu bằng Code Scheduling.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Bản chất Data Hazard (RAW) khi KHÔNG có Forwarding',
          connection: 'Ở cuối Bài 6, ta thấy lệnh sau cần đọc thanh ghi mà lệnh trước chưa kịp ghi vào Register File. Hãy nhìn chính xác chuyện gì xảy ra từng chu kỳ khi phần cứng chưa có Forwarding!',
          narrative: `Xét chuỗi 2 lệnh cực kỳ quen thuộc trong mọi chương trình:
1. \`sub $2, $1, $3\` — tính xong giá trị mới của \`$2\` ở **cuối \`EX\` (CC3)**, nhưng mãi đến **nửa đầu \`WB\` (CC5)** mới ghi vào Register File!
2. \`and $12, $2, $5\` — muốn đọc \`$2\` ở tầng \`ID\` (**CC3**).

Nếu CPU **KHÔNG có Forwarding Unit**, cách duy nhất để không đọc nhầm giá trị cũ của \`$2\` là **chèn 2 chu kỳ Stall (Bubble)** ép lệnh \`and\` đứng chờ đến tận **CC5** (khi \`sub\` ghi \`$2\` ở nửa đầu CC5, \`and\` đọc \`$2\` ở nửa sau CC5)!

**Tại sao chỉ có RAW (Read After Write) gây Hazard trên MIPS 5 tầng?**
Vì mọi lệnh MIPS đều đọc thanh ghi sớm ở tầng \`ID\` và chỉ ghi muộn ở tầng \`WB\`, lại đi theo đúng thứ tự (in-order), nên **WAR** và **WAW** không bao giờ xảy ra sai lệch!`,
          codeBlock: {
            title: 'Timeline khi TẮT Forwarding: tốn 2 chu kỳ Stall lãng phí!',
            lang: 'text',
            code: `Chu kỳ:          CC1   CC2   CC3    CC4    CC5   CC6   CC7   CC8
sub $2, $1, $3 : [IF]  [ID]  [EX]   [MEM]  [WB]  <-- Ghi $2 ở nửa đầu CC5
and $12,$2, $5 :       [IF] [STALL][STALL] [ID]  [EX]  [MEM] [WB] <-- Đọc ở nửa sau CC5
==> Dù $2 ĐÃ CÓ SẴN từ cuối CC3 (tại EX/MEM), lệnh and vẫn phải ngồi chờ 2 chu kỳ!`
          },
          simSpotlight: 'Trên mô phỏng Pipeline bên phải, chế độ **`Forwarding: TẮT`** đang được bật: hãy đếm đúng **2 ô STALL màu đỏ** trước khi `and` được vào `ID` ở `CC5`! Sau đó hãy thử bấm nút **`✕ Forwarding: TẮT`** để xem điều kỳ diệu ở bước tiếp theo.',
          simConfig: { mode: 'pipeline', title: 'Data Hazard khi TẮT Forwarding (2 Stalls)', code: 'sub $v0, $at, $v1\nand $t4, $v0, $a1\nor $t5, $a2, $v0', forwarding: false, targetCycle: 4 },
          checkpoint: {
            question: 'Với cơ chế RegFile ghi nửa đầu / đọc nửa sau, nếu KHÔNG có Forwarding, khoảng cách 2 lệnh có phụ thuộc RAW (cách nhau 1 lệnh xen giữa) cần chèn mấy Stall?',
            answer: 'Lệnh 1 ghi ở nửa đầu `CC5`; lệnh 3 bình thường sẽ đọc ở `CC4` → chỉ cần chèn **1 Stall** để đẩy tầng `ID` của lệnh 3 sang nửa sau `CC5`!'
          }
        },
        {
          phase: 'build',
          title: 'Kỹ thuật Forwarding (Bypassing) — Kéo dây tắt về thẳng ngõ vào ALU',
          connection: 'Ở bước 1 ta phát hiện sự thật quan trọng: kết quả của `sub $v0, ...` **thực tế đã được ALU tính xong ngay cuối CC3** (lưu trong `EX/MEM`), không cần đợi tận CC5!',
          narrative: `Thay vì chờ dữ liệu đi hết \`MEM → WB → RegFile\`, kỹ sư phần cứng đặt thêm **2 bộ MUX 3-sang-1 (\`ForwardA\` cho ngõ vào trên ALU, \`ForwardB\` cho ngõ vào dưới ALU)** và kéo 2 dây tắt quay ngược về tầng \`EX\`:

| Mã tín hiệu (\`ForwardA\` / \`ForwardB\`) | Nguồn dữ liệu đưa vào ALU | Tên Hazard |
|---|---|---|
| **\`00\`** | Lấy bình thường từ \`ID/EX\` (Register File) | Không có Forwarding |
| **\`10\`** | Lấy từ thanh ghi **\`EX/MEM\`** (kết quả ALU lệnh ngay trước — khoảng cách 1) | **EX Hazard** |
| **\`01\`** | Lấy từ thanh ghi **\`MEM/WB\`** (kết quả của lệnh cách trước 2 bước — khoảng cách 2) | **MEM Hazard** |

Nhờ Forwarding, chuỗi 3 lệnh \`sub → and → or\` chạy trơn tru với **0 Stall**!
- Tại **CC4** (\`and\` ở \`EX\`): \`ForwardA = 10\` lấy \`$v0\` trực tiếp từ \`EX/MEM\` (\`sub\` ở \`MEM\`).
- Tại **CC5** (\`or\` ở \`EX\`): \`ForwardB = 01\` lấy \`$v0\` trực tiếp từ \`MEM/WB\` (\`sub\` ở \`WB\`).`,
          codeBlock: {
            title: 'So sánh cùng chuỗi 3 lệnh khi BẬT Forwarding -> 0 Stall!',
            lang: 'mips',
            code: `sub $v0, $at, $v1     # CC1:IF  CC2:ID  CC3:EX  CC4:MEM CC5:WB
and $t4, $v0, $a1     #         CC2:IF  CC3:ID  CC4:EX  CC5:MEM CC6:WB  (ForwardA=10 từ EX/MEM)
or  $t5, $a2, $v0     #                 CC3:IF  CC4:ID  CC5:EX  CC6:MEM CC7:WB (ForwardB=01 từ MEM/WB)`
          },
          simSpotlight: 'Hãy bấm lần lượt cột **`CC4`** và **`CC5`** trên bảng Gantt bên phải: bạn sẽ thấy ngay **dây Forwarding màu xanh lá (`10` EX→EX)** sáng ở `CC4` và **dây Forwarding màu xanh dương (`01` MEM→EX)** sáng ở `CC5`!',
          simConfig: { mode: 'pipeline', title: 'Forwarding EX-EX (10) & MEM-EX (01) -> 0 Stall', code: 'sub $v0, $at, $v1\nand $t4, $v0, $a1\nor $t5, $a2, $v0', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Tại sao dây Forwarding cho lệnh `or $t5, $a2, $v0` ở CC5 lại kích hoạt `ForwardB = 01` chứ không phải `ForwardA = 01`?',
            answer: 'Vì `$v0` đứng ở vị trí toán hạng nguồn **thứ hai (`rt`)** của lệnh `or` (ngõ vào dưới của ALU → điều khiển bởi `ForwardB`), còn `$a2` ở vị trí `rs` (ngõ vào trên → `ForwardA = 00`).'
          }
        },
        {
          phase: 'code',
          title: 'Thuật toán RTL của Forwarding Unit & Bẫy Double Data Hazard',
          connection: 'Chuyện gì xảy ra nếu CẢ lệnh ở `EX/MEM` lẫn lệnh ở `MEM/WB` đều cùng ghi vào `$s1` (ví dụ `add $s1, $s1, $s2` rồi `add $s1, $s1, $s3` rồi `add $s1, $s1, $s4`)? Lấy nguồn nào mới đúng?',
          narrative: `Khi cả hai lệnh trước đều ghi vào cùng một thanh ghi đích \`$s1\`, giá trị **mới nhất** nằm ở lệnh gần nhất — tức **\`EX/MEM\` (EX Hazard)**, tuyệt đối **không** lấy giá trị đã lỗi thời ở \`MEM/WB\`!

Ngoài ra cần thêm 2 điều kiện bảo vệ bắt buộc:
1. \`RegWrite == 1\`: Chỉ forward nếu lệnh đó thực sự có ghi thanh ghi (bỏ qua \`sw\`, \`beq\`!).
2. \`RegisterRd != 0\`: Tuyệt đối không bao giờ forward thanh ghi **\`$zero\` (\`$0\`)** — vì có thể lệnh như \`sll $zero, ...\` hay \`addi $zero, $t0, 5\` có \`RegWrite = 1\` nhưng giá trị của \`$0\` phải luôn bằng \`0\`!

Do đó điều kiện chuẩn của **Forwarding Unit** (Patterson & Hennessy Ch4 Slide 67) là **100% ưu tiên EX Hazard trước, chỉ kích hoạt MEM Hazard khi KHÔNG trùng EX Hazard**!`,
          codeBlock: {
            title: 'Mã RTL chính xác tuyệt đối của Forwarding Unit (EX & MEM Hazard)',
            lang: 'verilog',
            code: `// --- 1. EX Hazard (Ưu tiên cao nhất -> Forward = 10 từ EX/MEM) ---
if (EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRs))
    ForwardA = 2'b10;
if (EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRt))
    ForwardB = 2'b10;

// --- 2. MEM Hazard (Chỉ chạy khi KHÔNG bị trùng EX Hazard -> Forward = 01 từ MEM/WB) ---
if (MEM_WB.RegWrite && (MEM_WB.RegisterRd != 0)
    && !(EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRs))
    && (MEM_WB.RegisterRd == ID_EX.RegisterRs))
    ForwardA = 2'b01;

if (MEM_WB.RegWrite && (MEM_WB.RegisterRd != 0)
    && !(EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRt))
    && (MEM_WB.RegisterRd == ID_EX.RegisterRt))
    ForwardB = 2'b01;`
          },
          simSpotlight: 'Xem ngay chuỗi **Double Data Hazard** bên phải ở **`CC5`**: cả lệnh 1 (tại `WB`) lẫn lệnh 2 (tại `MEM`) đều ghi vào `$s1`, nhưng Forwarding Unit ưu tiên chọn **`ForwardA = 10` (từ `EX/MEM`)** thay vì `01`!',
          simConfig: { mode: 'pipeline', title: 'Double Data Hazard: Ưu tiên EX/MEM (10) hơn MEM/WB (01)', code: 'add $s1, $s1, $s2\nadd $s1, $s1, $s3\nadd $s1, $s1, $s4', forwarding: true, targetCycle: 5 },
          checkpoint: {
            question: 'Tại sao điều kiện Forwarding bắt buộc phải có vế `RegisterRd != 0`?',
            answer: 'Vì nếu một lệnh có đích là `$0` (`$zero`) tính ra kết quả ALU khác 0 (ví dụ `addi $zero, $t0, 99`), lệnh sau đọc `$zero` sẽ nhận nhầm giá trị `99` qua dây Forward thay vì hằng số `0`!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Trường hợp Bất khả kháng: Load-Use Data Hazard & Bộ phát hiện Stall',
          connection: 'Forwarding giải quyết sạch sẽ mọi phụ thuộc giữa các lệnh R-type. Nhưng nếu lệnh phía trước là **`lw` (đọc RAM)** thì sao?',
          narrative: `Hãy xem thời điểm dữ liệu thực sự xuất hiện của lệnh \`lw $s0, 20($t1)\`:
- Ở tầng \`EX\` (**CC3**), ALU mới chỉ tính ra **địa chỉ bộ nhớ** (\`$t1 + 20\`), **CHƯA có dữ liệu**!
- Phải đến tận **cuối tầng \`MEM\` (CC4)**, Data Memory mới đọc xong dữ liệu từ RAM.
- Nhưng lệnh liền sau \`and $t2, $s0, $t3\` lại cần \`$s0\` ngay tại **đầu tầng \`EX\` (CC4)** — muốn forward thì mũi tên phải **đi ngược thời gian**! Điều này bất khả thi về vật lý!

**Giải pháp kết hợp (Hazard Detection Unit đặt ở tầng ID + Forwarding):**
Khi phát hiện **Load-Use Hazard**, phần cứng chèn đúng **1 chu kỳ Stall (Bubble)** rồi ở chu kỳ sau đó dùng \`Forward = 01\` từ \`MEM/WB\` đẩy sang \`EX\`:
1. **\`PCWrite = 0\`:** Đóng băng \`PC\` (giữ nguyên lệnh kế tiếp ở \`IF\`).
2. **\`IF/ID.Write = 0\`:** Đóng băng thanh ghi \`IF/ID\` (ép lệnh \`and\` ở lại \`ID\` thêm 1 chu kỳ).
3. **MUX Control = \`0\`:** Bơm toàn bộ tín hiệu điều khiển bằng \`0\` (tạo 1 \`nop\` Bubble) vào \`ID/EX\`!`,
          codeBlock: {
            title: 'Thuật toán RTL của Hazard Detection Unit (Ch4 Slide 68)',
            lang: 'verilog',
            code: `// Đặt tại tầng ID: kiểm tra lệnh đang ở EX có phải lw và ghi trùng thanh ghi lệnh ở ID đang đọc?
if (ID_EX.MemRead &&
   ((ID_EX.RegisterRt == IF_ID.RegisterRs) || (ID_EX.RegisterRt == IF_ID.RegisterRt)))
begin
    PCWrite        = 0;   // Đóng băng PC
    IF_ID_Write    = 0;   // Đóng băng IF/ID (lệnh sau lặp lại tầng ID ở chu kỳ kế)
    ID_EX_Ctrl_Mux = 0;   // Chèn 1 Bubble (nop) vào ID/EX (RegWrite=0, MemWrite=0)
end`
          },
          simSpotlight: 'Nhìn vào **`CC3`** và **`CC4`** bên phải: tại `CC3`, Hazard Detection Unit bắt quả tang `lw` ở `EX` trùng `$s0` với `and` ở `ID` ⇒ chèn **1 STALL đỏ** ở `CC4`, rồi sang **`CC5`** kích hoạt **`ForwardA = 01`** từ `MEM/WB`!',
          simConfig: { mode: 'pipeline', title: 'Load-Use Hazard: 1 Stall + Forward 01 ở CC5', code: 'lw $s0, 20($t1)\nand $t2, $s0, $t3\nor $t4, $s0, $t5', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Tại sao điều kiện Load-Use dùng `ID_EX.RegisterRt` chứ không phải `ID_EX.RegisterRd`?',
            answer: 'Vì `lw` là lệnh **I-type** (`MemRead = 1`), thanh ghi đích nhận dữ liệu từ RAM luôn nằm ở trường **`rt` (`bits 20:16`)**!'
          }
        },
        {
          phase: 'connect',
          title: 'Tối ưu Phần mềm: Lập lịch Mã (Code Scheduling) Triệt tiêu Load-Use Stall',
          connection: 'Phần cứng không thể xóa 1 chu kỳ Load-Use Stall nếu hai lệnh đứng kề nhau. Nhưng **trình biên dịch (Compiler)** lại làm được điều đó mà không tốn 1 transistor nào!',
          narrative: `Kỹ thuật **Pipeline Instruction Scheduling**: Trình biên dịch phân tích đồ thị phụ thuộc, tìm một lệnh **độc lập phía sau** không phụ thuộc vào kết quả \`lw\`, rồi **kéo lên chen vào khe giữa \`lw\` và lệnh dùng nó**!

Xét bài toán C kinh điển (Ch4 Slide 70):
- \`a = b + e;\`
- \`c = b + f;\`

Nếu biên dịch ngây thơ (\`lw $t1\` → \`lw $t2\` → \`add $t3, $t1, $t2\` → \`sw\` → \`lw $t4\` → \`add $t5, $t1, $t4\` → \`sw\`): có tới **2 Load-Use Stall** (\`13 CC\`).
Chỉ cần kéo \`lw $t4, 8($t0)\` (tải \`f\`) lên chen giữa \`lw $t2\` và \`add $t3\`: **cả 2 Stall biến mất hoàn toàn (\`11 CC\`)**, kết quả chương trình không hề thay đổi!`,
          codeBlock: {
            title: 'Tối ưu Code Scheduling: Từ 2 Stalls (13 CC) xuống 0 Stall (11 CC)!',
            lang: 'mips',
            code: `# === TRƯỚC KHI TỐI ƯU (2 Load-Use Stalls) ===        # === SAU CODE SCHEDULING (0 STALL!) ===
lw   $t1, 0($t0)   # tải b                            lw   $t1, 0($t0)   # tải b
lw   $t2, 4($t0)   # tải e                            lw   $t2, 4($t0)   # tải e
add  $t3, $t1, $t2 # <-- STALL #1 (chờ $t2!)          lw   $t4, 8($t0)   # tải f (chen vào khe!)
sw   $t3, 12($t0)  # lưu a                            add  $t3, $t1, $t2 # 0 Stall! ($t2 đã xong!)
lw   $t4, 8($t0)   # tải f                            sw   $t3, 12($t0)  # lưu a
add  $t5, $t1, $t4 # <-- STALL #2 (chờ $t4!)          add  $t5, $t1, $t4 # 0 Stall! ($t4 đã xong!)
sw   $t5, 16($t0)  # lưu c                            sw   $t5, 16($t0)  # lưu c`
          },
          simSpotlight: 'Kiểm chứng ngay đoạn mã đã tối ưu trên mô phỏng bên phải: **`Stalls: 0`**, chỉ còn đúng **11 chu kỳ** cho toàn bộ 7 lệnh nhờ sự phối hợp hoàn hảo giữa Compiler và Forwarding Unit!',
          simConfig: { mode: 'pipeline', title: 'Code Scheduling: 7 lệnh chạy trọn 0 Stall (11 CC)', code: 'lw $t1, 0($t0)\nlw $t2, 4($t0)\nlw $t4, 8($t0)\nadd $t3, $t1, $t2\nsw $t3, 12($t0)\nadd $t5, $t1, $t4\nsw $t5, 16($t0)', forwarding: true, targetCycle: 5 },
          checkpoint: {
            question: 'Kỹ thuật Code Scheduling có được phép đảo lệnh `sw $t3, 12($t0)` lên trước lệnh `add $t3, $t1, $t2` không?',
            answer: '**Tuyệt đối không!** Vì `sw` phụ thuộc RAW vào `$t3` do `add` tính ra; đảo như vậy sẽ ghi giá trị rác xuống bộ nhớ. Chỉ được phép di chuyển các lệnh **không vi phạm thứ tự phụ thuộc dữ liệu**.'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 8 (CHƯƠNG 4): CONTROL HAZARDS & BRANCH PREDICTION
       ====================================================================== */
    {
      id: 'branch',
      subTab: 'branch',
      order: 8,
      chapter: 'Chương 4 (L.O.3)',
      title: 'Bài 8: Control Hazards & Thuật toán Dự đoán Nhánh (1-bit / 2-bit)',
      shortTitle: 'Bài 8 · Branch Prediction (Ch4)',
      subtitle: 'Tại sao lệnh rẽ nhánh làm sập Pipeline và cách xây dựng Máy trạng thái 2-bit Saturating Counter.',
      duration: '~15 phút',
      objectives: [
        'Hiểu bản chất Control Hazard và cách giảm Branch Penalty từ 3 chu kỳ xuống 1 chu kỳ.',
        'Phân biệt Dự đoán Tĩnh (Static) và Dự đoán Động (Dynamic) kèm Branch Target Buffer (BTB).',
        'Hiểu tại sao bộ dự đoán 1-bit bị sai kép trên vòng lặp lồng nhau.',
        'Xây dựng và trace thành thạo Máy trạng thái 2-bit Saturating Counter (00/01/10/11).'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Control Hazard — Cái giá của việc không biết lệnh tiếp theo ở đâu',
          connection: 'Data Hazard ở Bài 7 đã được Forwarding và Scheduling chế ngự. Nhưng khi gặp lệnh `beq`, CPU đối mặt vấn đề khác: ở ngay chu kỳ tiếp theo, ta phải nạp lệnh nào vào `IF`?',
          narrative: `Trong Pipeline cơ bản:
- Nếu đợi đến tầng \`MEM\` (chu kỳ thứ 4) mới biết \`PCSrc = 1\` hay \`0\`, thì ta đã lỡ nạp **3 lệnh sai** phía sau \`beq\` → khi nhánh được chọn (Taken), phải **Flush (xóa sạch)** cả 3 lệnh đó (**Branch Penalty = 3 chu kỳ**!).
- **Tối ưu phần cứng bước 1 (Early Branch Resolution tại ID):**
  - Chuyển bộ cộng \`Branch Adder\` và một bộ so sánh nhanh (\`XOR + NOR\` kiểm tra \`$rs == $rt\`) lùi sớm về ngay **tầng \`ID\`**!
  - Kết quả: Ngay cuối tầng \`ID\` (chu kỳ thứ 2), CPU đã biết nhánh Taken hay Not-Taken → nếu đoán sai chỉ phải **Flush đúng 1 lệnh** đang nằm ở \`IF\` (**Branch Penalty giảm từ 3 xuống còn 1 chu kỳ**)!

**Chiến lược mặc định — Predict Not-Taken:** Luôn cứ mạnh dạn nạp \`PC + 4\`; nếu đoán đúng thì mất **0 chu kỳ**, chỉ mất 1 chu kỳ Flush khi nhánh thực sự Taken.`,
          codeBlock: {
            title: 'Ảnh hưởng của Branch Penalty khi quyết định nhánh ở MEM vs ID',
            lang: 'text',
            code: `Quyết định ở MEM (cũ): beq ở IF(1) ID(2) EX(3) MEM(4) -> lỡ nạp 3 lệnh sau => Flush 3 CC!
Quyết định ở ID  (mới): beq ở IF(1) ID(2) -> biết ngay cuối CC2!
  CC1: beq   [IF]
  CC2: beq   [ID]  |  lệnh PC+4 [IF] (nếu beq Taken -> bật IF.Flush xóa lệnh này ở CC3!)
  CC3: beq   [EX]  |  [FLUSH]       |  Target [IF]  ==> Chỉ mất đúng 1 chu kỳ!`
          },
          simSpotlight: 'Nhìn vào bảng đối chiếu bên phải: mỗi dòng đánh dấu **`✕ SAI (Flush)`** chính là một lần bộ dự đoán đoán nhầm khiến CPU phải xả ống dẫn (Flush) chịu phạt chu kỳ!',
          simConfig: { mode: 'branch', title: 'Theo dõi dự đoán nhánh & Flush', outcomes: 'T,T,T,N,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Trong chương trình có 20% là lệnh rẽ nhánh, nếu dự đoán sai 40% số nhánh với Branch Penalty = 1 chu kỳ, thì Control Hazard làm tăng CPI trung bình thêm bao nhiêu?',
            answer: '$\\Delta CPI_{\\text{branch}} = 0.20 \\times 0.40 \\times 1 = 0.08$ chu kỳ/lệnh.'
          }
        },
        {
          phase: 'build',
          title: 'Dự đoán Tĩnh (Static) vs Dự đoán Động (Dynamic + BTB)',
          connection: 'Luôn đoán Not-Taken sẽ thất bại nặng nề trên các vòng lặp `for (i = 0; i < 1000; i++)`, nơi nhánh quay ngược được chọn tới **99.9%** số lần!',
          narrative: `Để tăng tỉ lệ đoán đúng lên trên 90–95%, CPU sử dụng 2 lớp kỹ thuật:
1. **Dự đoán Tĩnh (Static Prediction — lúc biên dịch/không nhớ lịch sử):**
   - Quy tắc **BTFNT (Backward Taken, Forward Not-Taken):** Nhánh có offset âm (nhảy lùi — thường là cuối vòng lặp) đoán **Taken**; nhánh có offset dương (nhảy tới — thường là \`if/else\` xử lý ngoại lệ) đoán **Not-Taken**.
2. **Dự đoán Động (Dynamic Prediction — học lịch sử lúc chạy):**
   - Lưu một bảng **BHT (Branch History Table)** tra theo các bit thấp của \`PC\` lệnh rẽ nhánh để ghi nhớ hành vi gần đây của từng nhánh cụ thể.
   - Kết hợp **BTB (Branch Target Buffer)** lưu sẵn địa chỉ đích \`BranchTarget\` tương ứng với \`PC\` đó để lấy đích nhảy ngay từ giai đoạn \`IF\`!`,
          codeBlock: {
            title: 'Vòng lặp điển hình (lặp 4 lần rồi thoát): chuỗi kết quả T, T, T, T, N',
            lang: 'mips',
            code: `# Chuỗi thực tế của nhánh quay ngược ở cuối vòng lặp 5 bước: T, T, T, T, N
loop:
    add  $s0, $s0, $t0
    addi $t0, $t0, -1
    bne  $t0, $zero, loop   # 4 lần đầu: Taken (T) | Lần cuối (t0==0): Not-Taken (N)`
          },
          simSpotlight: 'Xem mô phỏng bên phải cho chuỗi lặp 2 vòng **`T,T,T,T,N,T,T,T,T,N`**: so sánh độ chính xác của bộ dự đoán **2-bit (80%)** cao hơn hẳn **1-bit (60%)**!',
          simConfig: { mode: 'branch', title: 'Vòng lặp lồng nhau: 2-bit (80%) vs 1-bit (60%)', outcomes: 'T,T,T,T,N,T,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Tại sao bảng dự đoán động (BHT) phải đi kèm với Branch Target Buffer (BTB) nếu muốn đạt 0 chu kỳ phạt khi đoán đúng Taken?',
            answer: 'BHT chỉ trả lời **có nhảy hay không (Taken/Not-Taken)**, nhưng ở giai đoạn `IF` CPU chưa kịp giải mã offset để tính địa chỉ đích — BTB cung cấp sẵn **`BranchTarget`** ngay từ `PC` để nạp lệnh đích ở chu kỳ kế tiếp mà không cần đợi tầng `ID`!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Điểm yếu Chí mạng của Bộ dự đoán 1-bit trên Vòng lặp Lồng nhau',
          connection: 'Tại sao ta phải tốn 2 bit cho mỗi mục trong bảng BHT thay vì chỉ dùng 1 bit đơn giản ("lần trước sao thì lần sau đoán y vậy")?',
          narrative: `Hãy lần theo từng bước một bộ **1-bit Predictor** trên vòng lặp trong chạy 3 lần rồi thoát (\`T, T, T, N\`) được gọi lặp đi lặp lại trong vòng lặp ngoài (\`T, T, T, N, T, T, T, N\`):
- Khởi đầu vòng 1: trạng thái là \`T\` → đoán đúng 3 lần \`T, T, T\`.
- Lần #4 (thoát vòng lặp trong): thực tế là \`N\` → **Đoán SAI #1**, và bộ 1-bit lập tức **lật sang \`N\`**!
- Lần #5 (bước vào vòng lặp ngoài tiếp theo): thực tế lại là \`T\`, nhưng bộ 1-bit đang nhớ \`N\` từ cú thoát trước → **Đoán SAI #2**, rồi mới lật lại về \`T\`!

**Hệ quả:** Với 1-bit Predictor, **mỗi lần chạy vòng lặp trong đều bị sai KÉP (2 lần mispredict)** dù bản chất vòng lặp đó luôn Taken!`,
          codeBlock: {
            title: 'Trace lỗi "sai kép" của 1-bit Predictor trên T, T, T, N | T, T, T, N',
            lang: 'text',
            code: `Lần:       #1    #2    #3    #4(thoát)   #5(vòng mới)  #6    #7    #8(thoát)
Thực tế:    T     T     T       N             T         T     T       N
1-bit đoán: T(✓)  T(✓)  T(✓)   T(✕->N)       N(✕->T)   T(✓)  T(✓)   T(✕->N)  => Sai 3/8 (62.5%)
2-bit đoán: 11(✓) 11(✓) 11(✓)  11(✕->10)     10(✓->11) 11(✓) 11(✓)  11(✕->10)=> Sai 2/8 (75.0%)`
          },
          simSpotlight: 'Đối chiếu trực tiếp 2 thẻ chỉ số **Độ chính xác 2-Bit (75%)** và **Độ chính xác 1-Bit (62.5%)** bên phải, rồi nhìn dòng `#4` và `#5` trong bảng lịch sử 2-bit: cú thoát `N` ở `#4` chỉ hạ từ `11` xuống `10` (vẫn đoán `T`!), nên sang `#5` đoán **ĐÚNG ngay lập tức**!',
          simConfig: { mode: 'branch', title: 'Chứng minh 2-bit sửa lỗi sai kép của 1-bit', outcomes: 'T,T,T,N,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Với một vòng lặp trong lặp 9 lần rồi thoát (tổng 10 lần nhánh: 9T + 1N) chạy lặp đi lặp lại rất nhiều lần, độ chính xác tiệm cận của bộ 1-bit và 2-bit là bao nhiêu?',
            answer: 'Bộ **1-bit** sai 2 lần mỗi 10 nhánh ⇒ độ chính xác **80%**; bộ **2-bit** chỉ sai đúng 1 lần lúc thoát vòng ⇒ độ chính xác **90%**!'
          }
        },
        {
          phase: 'code',
          title: 'Xây dựng Máy Trạng thái 2-bit Saturating Counter (`00 → 01 → 10 → 11`)',
          connection: 'Để loại bỏ lỗi sai kép của 1-bit, ta áp dụng nguyên lý **"quán tính" (hysteresis)**: phải đoán sai **2 lần liên tiếp** thì máy mới đổi hướng dự đoán!',
          narrative: `Máy trạng thái 2-bit gồm đúng **4 trạng thái** (bộ đếm bão hòa từ \`0\` đến \`3\`):
- **\`00\` (0 — Strongly Not-Taken):** Đoán **N**. Nếu thực tế \`N\` giữ nguyên \`00\`; nếu \`T\` tăng lên \`01\`.
- **\`01\` (1 — Weakly Not-Taken):** Đoán **N**. Nếu thực tế \`N\` giảm về \`00\`; nếu \`T\` tăng lên \`10\` (đổi hướng sang đoán Taken!).
- **\`10\` (2 — Weakly Taken):** Đoán **T**. Nếu thực tế \`T\` tăng lên \`11\`; nếu \`N\` giảm về \`01\` (đổi hướng sang Not-Taken!).
- **\`11\` (3 — Strongly Taken):** Đoán **T**. Nếu thực tế \`T\` giữ nguyên \`11\`; nếu \`N\` giảm xuống \`10\`.

**Quy tắc cực ngắn để nhớ suốt đời:**
- **Bit cao nhất (\`state >= 2\`) quyết định dự đoán:** \`00/01 → N\`, \`10/11 → T\`.
- **Cập nhật bão hòa:** Thực tế \`T\` thì \`state = min(3, state + 1)\`; thực tế \`N\` thì \`state = max(0, state - 1)\`!`,
          codeBlock: {
            title: 'Code hoàn chỉnh Máy Trạng thái 2-bit Saturating Counter',
            lang: 'javascript',
            code: `function run2BitPredictor(outcomes, initState = 3) {
  let state = initState; // 0:00(SN), 1:01(WN), 2:10(WT), 3:11(ST)
  let hits = 0;
  for (const actual of outcomes) {
    const predicted = state >= 2 ? 'T' : 'N'; // Bit MSB quyết định hướng đoán!
    if (predicted === actual) hits++;
    // Cập nhật bộ đếm bão hòa (Saturating Counter: kẹp trong [0, 3])
    if (actual === 'T') state = Math.min(3, state + 1);
    else                state = Math.max(0, state - 1);
  }
  return { hits, total: outcomes.length, accuracy: (hits / outcomes.length) * 100 };
}`
          },
          simSpotlight: 'Thử đối chiếu thuật toán `min(3, state+1)` / `max(0, state-1)` từng bước một với cột **Trạng thái 2-bit → Trạng thái mới** trong bảng bên phải!',
          simConfig: { mode: 'branch', title: 'Máy trạng thái 2-bit Saturating Counter (init 01)', outcomes: 'T,T,N,T,T,N,N,N', bits: 2, initState: 1 },
          checkpoint: {
            question: 'Khởi tạo bộ 2-bit ở trạng thái `01 (Weakly Not-Taken)`, nếu gặp chuỗi thực tế `T, N, T, T` thì dự đoán từng bước là gì và trạng thái cuối là bao nhiêu?',
            answer: 'Bước 1 (`01`): đoán **N**, gặp `T` (sai) → `10`. Bước 2 (`10`): đoán **T**, gặp `N` (sai) → `01`. Bước 3 (`01`): đoán **N**, gặp `T` (sai) → `10`. Bước 4 (`10`): đoán **T**, gặp `T` (đúng) → **`11`**.'
          }
        },
        {
          phase: 'connect',
          title: 'Trường hợp Xấu nhất & Chuyển nút cổ chai sang Bộ nhớ (Chương 5)',
          connection: 'Bộ dự đoán 2-bit rất mạnh với vòng lặp, nhưng có tồn tại chuỗi nào khiến nó thua thảm hại không?',
          narrative: `Xét chuỗi xen kẽ hoàn hảo **\`T, N, T, N, T, N, T, N\`**:
- Với **1-bit** khởi tạo \`T\`: đoán sai **100%** (0/8 đúng) vì cứ đổi qua đổi lại lệch pha 1 nhịp!
- Với **2-bit** khởi tạo \`10\` (Weakly Taken): dao động giữa \`10\` và \`11\` → đoán **đúng 50%** (tốt hơn 1-bit hẳn 50%!). Nhưng nếu khởi tạo ở \`10\` gặp chuỗi \`N, T, N, T\` thì cũng dao động giữa \`10\` và \`01\` → sai 100%!
- Trong CPU hiện đại (Intel/Apple Silicon), người ta nâng cấp lên **Correlating / Tournament / TAGE Predictors** đạt độ chính xác > 98%!

**Bức tranh sau Chương 4:** CPU Pipeline + Forwarding + Branch Prediction giờ đã đạt tốc độ thực thi $CPI \\approx 1.1$ ở nhiều GHz. Thế nhưng khi CPU gửi một yêu cầu đọc bộ nhớ (\`lw\`) ra thanh RAM thật, DRAM mất tới **100–200 chu kỳ** để trả dữ liệu! Toàn bộ công sức tối ưu CPU sẽ đổ sông đổ bể nếu không giải quyết nút cổ chai bộ nhớ ở **Bài 9: Cache, AMAT & Virtual Memory**!`,
          codeBlock: {
            title: 'Liên hệ công thức CPI tổng hợp cuối môn (Pipeline + Branch + Cache)',
            lang: 'text',
            code: `CPI_total = CPI_ideal (1.0)
          + CPI_load_use_stall
          + CPI_branch_mispredict   (= f_branch × MispredictRate × BranchPenalty)
          + CPI_memory_cache_stall  (= I_MissRate × Penalty + f_mem × D_MissRate × Penalty)
==> Nhìn thấy ngay sự kết nối chặt chẽ giữa Chương 1, Chương 4 và Chương 5!`
          },
          simSpotlight: 'Quan sát trường hợp chuỗi xen kẽ **`T,N,T,N,T,N,T,N`** bên phải: 1-bit sập xuống **0%**, còn 2-bit (khởi tạo `10`) giữ được **50%** nhờ hiệu ứng quán tính!',
          simConfig: { mode: 'branch', title: 'Chuỗi xen kẽ T,N × 4: 2-bit (50%) vs 1-bit (0%)', outcomes: 'T,N,T,N,T,N,T,N', bits: 2, initState: 2 },
          checkpoint: {
            question: 'Tại sao khi khởi tạo 2-bit Predictor ở trạng thái `10` và gặp chuỗi `T, N, T, N, ...`, nó luôn đạt 50% chính xác thay vì 0%?',
            answer: 'Gặp `T` (đúng) lên `11`; gặp `N` (sai) chỉ tụt về `10` (vẫn đoán `T`!); gặp `T` (đúng) lại lên `11`… Máy dao động trong cặp `{10, 11}` nên luôn đúng mọi lần `T` (50%).'
          }
        }
      ]
    },

    /* ======================================================================
       BÀI 9 (CHƯƠNG 5–6): HỆ THỐNG BỘ NHỚ PHÂN CẤP, CACHE, AMAT, VM & CS
       ====================================================================== */
    {
      id: 'cache',
      subTab: 'cache',
      order: 9,
      chapter: 'Chương 5 & 6 (L.O.4)',
      title: 'Bài 9: Hệ thống Bộ nhớ Phân cấp — Cache, AMAT, Virtual Memory & Chip Select',
      shortTitle: 'Bài 9 · Cache, AMAT, VM & CS (Ch5–6)',
      subtitle: 'Vượt qua bức tường tốc độ CPU–RAM: từ nguyên lý cục bộ đến ánh xạ Cache, thuật toán LRU, AMAT L1+L2, Virtual Memory & phần cứng chọn chip.',
      duration: '~24 phút',
      objectives: [
        'Hiểu Nguyên lý Cục bộ (Temporal & Spatial Locality) — nền tảng của mọi Cache & Virtual Memory.',
        'Thành thạo tách địa chỉ Tag/Index/Offset và tính Tổng số bit phần cứng cho Direct-Mapped, K-way và Fully Associative.',
        'Chạy chính xác Trace Hit/Miss với thuật toán thay thế LRU/FIFO và phân biệt Write-Through vs Write-Back.',
        'Tính chuẩn AMAT & CPI cho hệ thống Cache 1 cấp và 2 cấp (L1+L2 Local/Global Miss), cùng thay trang VM và giải mã Chip Select.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Bức tường Bộ nhớ & Nguyên lý Cục bộ (Temporal & Spatial Locality)',
          connection: 'Ở cuối Bài 8, CPU Pipeline chạy ở chu kỳ `0.2 ns` nhưng DRAM tốn `50–100 ns` (chậm hơn 250 lần!). Tại sao ta không làm toàn bộ 16 GB RAM bằng SRAM siêu tốc? Vì SRAM đắt gấp ~100 lần và tốn điện!',
          narrative: `Giải pháp là **Phân cấp Bộ nhớ (Memory Hierarchy)**: đặt một bộ nhớ **SRAM rất nhỏ nhưng cực nhanh (Cache L1/L2)** sát ngay cạnh CPU, phía sau mới là **DRAM lớn (RAM)** và **SSD/HDD**.

Tại sao Cache chỉ vài chục KB lại đánh lừa được CPU tưởng như đang có 16 GB bộ nhớ siêu tốc? Nhờ **2 Nguyên lý Cục bộ (Principle of Locality)** của mọi chương trình máy tính:
1. **Cục bộ theo Thời gian (Temporal Locality):** Một dữ liệu vừa được truy cập (biến đếm \`i\`, lệnh trong vòng lặp) rất có khả năng sẽ **được truy cập lại ngay sau đó** → giữ nó lại trong Cache!
2. **Cục bộ theo Không gian (Spatial Locality):** Khi truy cập ô nhớ \`A[i]\`, rất có khả năng sắp tới sẽ truy cập các ô **liền kề \`A[i+1], A[i+2]\`** → mỗi lần Cache Miss, ta nạp nguyên một **Khối (Block / Cache Line — VD 32 hoặc 64 byte)** liên tiếp từ RAM lên Cache thay vì chỉ nạp 1 byte!`,
          codeBlock: {
            title: 'Minh họa Spatial & Temporal Locality trong vòng lặp duyệt mảng C',
            lang: 'c',
            code: `int sum = 0;
for (int i = 0; i < 1000; i++) {
    sum += A[i];   // sum, i & mã lệnh vòng lặp: TEMPORAL LOCALITY (dùng lại liên tục)
}                  // A[0], A[1], A[2]...: SPATIAL LOCALITY (nằm liền kề trong 1 Cache Block!)
// Nếu Block = 32 byte (8 số int): A[0] bị Miss nạp cả A[0..7] -> A[1..7] HIT 100%!`
          },
          simSpotlight: 'Quan sát mô phỏng Cache Direct-Mapped bên phải: chú ý các địa chỉ liên tiếp nằm chung 1 Block (ví dụ `100` và `104`) giúp lần truy cập thứ 2 đạt **HIT** nhờ Spatial Locality!',
          simConfig: { mode: 'cache', title: 'Cache Direct-Mapped & Spatial Locality', addrBits: 32, cacheSizeBytes: 1024, blockSizeBytes: 16, mapping: 'direct', sampleAddr: '100', traceAddrs: '100,104,108,160,100' },
          checkpoint: {
            question: 'Tăng kích thước mỗi Block (`Block Size`) từ 16 byte lên 64 byte giúp khai thác tốt hơn loại cục bộ nào? Và nếu tăng quá lớn thì có nhược điểm gì?',
            answer: 'Khai thác mạnh hơn **Spatial Locality** (1 lần nạp kéo được nhiều phần tử kế tiếp). Nhưng nếu quá lớn sẽ giảm số lượng block (tăng Conflict Miss) và làm tăng **Miss Penalty** (tốn lâu hơn để truyền 1 block lớn từ RAM lên Cache).'
          }
        },
        {
          phase: 'build',
          title: 'Ánh xạ Cache, Tách Bit `Tag | Index | Offset` & Tổng số Bit Phần cứng',
          connection: 'Khi CPU đưa ra một địa chỉ 32-bit (ví dụ `19012021`), Cache làm sao biết trong tích tắc ô nhớ đó đang nằm ở đâu (và có thực sự có mặt trong Cache hay không)?',
          narrative: `Một bộ Cache có dung lượng dữ liệu $C$ byte, kích thước khối $B$ byte, độ kết hợp $K$-way (Direct-Mapped là $K=1$, Fully Associative là $K = C/B$):
- Tổng số dòng (blocks): $N_{\\text{blocks}} = \\frac{C}{B}$; số tập (sets): $N_{\\text{sets}} = \\frac{C}{B \\times K}$.
- **Tách địa chỉ $W$-bit (thường $W = 32$) thành 3 trường:**
  1. **Offset** $= \\log_2(B)$ bit — chọn đúng vị trí byte bên trong Block.
  2. **Index** $= \\log_2(N_{\\text{sets}})$ bit — chọn đúng tập (**Set**) chứa dữ liệu (Fully Associative có \`Index = 0 bit\`!).
  3. **Tag** $= W - \\text{Index} - \\text{Offset}$ bit — nhãn nhận dạng để phân biệt hàng ngàn block khác nhau cùng ánh xạ vào 1 Set!

**Công thức Tổng số Bit Phần cứng (rất hay ra thi cuối kỳ!):**
Mỗi dòng Cache không chỉ lưu dữ liệu ($8B$ bit) mà còn phải lưu \`Tag\`, \`1 bit Valid\` (đánh dấu dòng có dữ liệu hợp lệ chưa), và thêm \`1 bit Dirty\` nếu dùng **Write-Back**:
$$\\text{Total Bits} = N_{\\text{blocks}} \\times \\left( 8B + \\text{TagBits} + 1_{\\text{Valid}} + [1_{\\text{Dirty}}] \\right)$$`,
          codeBlock: {
            title: 'Giải mẫu Đề 201 CLC: Cache 4-way, 128 KB, Block 32 B, địa chỉ 32-bit (19012021)',
            lang: 'text',
            code: `C = 128 KB = 2^17 B,  B = 32 B = 2^5 B,  K = 4 = 2^2
• Số Block  = 2^17 / 2^5 = 2^12 = 4096 blocks
• Số Set    = 4096 / 4   = 1024 sets = 2^10
• Offset    = log2(32)   = 5 bit   (bits 4:0)
• Index     = log2(1024) = 10 bit  (bits 14:5)
• Tag       = 32 - 10 - 5 = 17 bit (bits 31:15)
• Kiểm tra địa chỉ 19012021 (0x012217B5):
    Offset = 19012021 mod 32 = 21  |  Index = floor(19012021 / 32) mod 1024 = 189  |  Tag = 580`
          },
          simSpotlight: 'Kiểm chứng ngay bên phải trên cấu hình **4-way 128KB, Block 32B** với địa chỉ **`19012021`**: 3 hộp tách bit `Tag (17b) | Index (10b) | Offset (5b)` và bảng **Tổng số bit phần cứng** hiển thị chính xác từng con số!',
          simConfig: { mode: 'cache', title: 'Tách Bit Cache 4-way 128KB (Đề 201 CLC)', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '19012021', traceAddrs: '19012021,19012024,19012064,19012021' },
          checkpoint: {
            question: 'Nếu giữ nguyên dung lượng Cache `C` và Block `B`, khi tăng độ kết hợp từ Direct-Mapped (`1-way`) lên `4-way Set-Associative`, số bit `Index` và `Tag` thay đổi thế nào?',
            answer: 'Số Set giảm đi 4 lần ⇒ **`Index` giảm đi 2 bit**, và do tổng $W$ không đổi nên **`Tag` tăng thêm 2 bit** (còn `Offset` giữ nguyên).'
          }
        },
        {
          phase: 'code',
          title: 'Luồng Tra cứu Cache, Chính sách Ghi & Thuật toán Thay thế LRU/FIFO',
          connection: 'Đã tách xong `Tag | Index | Offset`, bây giờ hãy viết trọn vẹn thuật toán phần cứng thực hiện khi CPU gửi 1 địa chỉ tới Cache $K$-way!',
          narrative: `Mỗi truy xuất bộ nhớ đi qua đúng 3 bước:
1. Dùng \`Index\` đi thẳng đến đúng **Set** tương ứng (gồm $K$ ngăn gọi là *Way 0 .. Way K-1*).
2. So sánh **song song** \`Tag\` yêu cầu với \`Tag\` của cả $K$ ngăn có \`Valid == 1\`:
   - Nếu trùng 1 ngăn → **CACHE HIT!** Trả byte tại \`Offset\` về CPU, đồng thời cập nhật tuổi **LRU** (ngăn này vừa được dùng gần nhất).
   - Nếu không trùng ngăn nào → **CACHE MISS!**
3. **Xử lý Miss & Thay thế:**
   - Nếu Set còn ngăn trống (\`Valid == 0\`): nạp Block mới vào ngăn trống đó.
   - Nếu Set đã đầy cả $K$ ngăn: chọn 1 nạn nhân để đuổi ra (**LRU**: đuổi ngăn lâu không dùng nhất; **FIFO**: đuổi ngăn vào sớm nhất). Nếu ngăn bị đuổi có \`Dirty == 1\` (Write-Back), phải ghi trả xuống RAM trước!

**So sánh 2 chính sách Ghi (Write Policy):**
- **Write-Through:** Ghi đồng thời cả Cache lẫn RAM (đơn giản, không cần Dirty bit, dùng Write Buffer tránh chậm).
- **Write-Back:** Chỉ ghi vào Cache và bật \`Dirty = 1\`; chỉ ghi xuống RAM khi block bị đuổi ra (ít băng thông RAM hơn rất nhiều!).`,
          codeBlock: {
            title: 'Thuật toán hoàn chỉnh tra cứu & thay thế LRU cho K-way Cache',
            lang: 'javascript',
            code: `function accessCache(sets, addr, offsetBits, indexBits, K, tick) {
  const blockAddr = addr >>> offsetBits;
  const setIdx    = blockAddr & ((1 << indexBits) - 1);
  const tag       = blockAddr >>> indexBits;
  const set       = sets[setIdx]; // Mảng tối đa K way

  // 1. Tìm song song trong Set
  const hitWay = set.find(w => w.valid && w.tag === tag);
  if (hitWay) {
    hitWay.lastUsed = tick;       // Cập nhật mốc thời gian LRU
    return { hit: true, setIdx, tag };
  }
  // 2. Cache Miss: tìm ngăn trống hoặc đuổi ngăn có lastUsed nhỏ nhất (LRU)
  let victim = set.find(w => !w.valid)
            || set.reduce((a, b) => (a.lastUsed < b.lastUsed ? a : b));
  victim.valid = true; victim.tag = tag; victim.lastUsed = tick;
  return { hit: false, setIdx, tag, evicted: victim };
}`
          },
          simSpotlight: 'Chú ý bảng Trace Hit/Miss ở nửa dưới cửa sổ bên phải: thử đối chiếu từng địa chỉ `100, 104, 164, 100` để thấy lúc nào xảy ra **Compulsory Miss**, lúc nào **Conflict Miss** và cách **LRU** giữ lại block vừa dùng!',
          simConfig: { mode: 'cache', title: 'Trace Hit/Miss & Thuật toán LRU (2-way)', addrBits: 32, cacheSizeBytes: 128, blockSizeBytes: 16, mapping: '2-way', sampleAddr: '100', traceAddrs: '0,64,128,0,64,192' },
          checkpoint: {
            question: 'Tại sao Cache Fully Associative có 0% Conflict Miss nhưng rất hiếm khi được làm lớn (ví dụ 64 KB)?',
            answer: 'Vì không có `Index`, mỗi lần truy xuất phải dùng bộ so sánh phần cứng **so sánh song song `Tag` với TẤT CẢ các dòng trong Cache** cùng lúc → quá tốn transistor, diện tích chip và năng lượng nếu số dòng lớn!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Đo hiệu năng Bộ nhớ: AMAT, CPI Stall & Cache 2 Cấp L1 + L2',
          connection: 'Biết Cache Hit/Miss rồi, ta quay ngược lại kết nối trực tiếp với **Bài 1 (Phương trình Hiệu suất)** bằng hai thước đo: `AMAT` và `CPI_total`.',
          narrative: `1. **Thời gian Truy cập Bộ nhớ Trung bình (AMAT — Average Memory Access Time):**
   - **1 cấp Cache:** $\\text{AMAT} = \\text{HitTime}_{L1} + \\text{MissRate}_{L1} \\times \\text{MissPenalty}_{L1}$
   - **2 cấp Cache L1 + L2 (rất hay gặp ở Đề 151 & Đề 201 CLC!):**
     - Nếu đề cho **Local Miss Rate** của L2 ($MR_{L2,\\text{local}} = \\frac{\\text{Miss}_{L2}}{\\text{Miss}_{L1}}$):
       $$\\text{AMAT} = t_{L1} + MR_{L1} \\times \\left( t_{L2} + MR_{L2,\\text{local}} \\times \\text{Penalty}_{\\text{RAM}} \\right)$$
     - Nếu đề cho **Global Miss Rate** ($MR_{L2,\\text{global}} = MR_{L1} \\times MR_{L2,\\text{local}}$, tức số miss ra tận RAM trên tổng số truy xuất CPU):
       $$\\text{AMAT} = t_{L1} + MR_{L1} \\times t_{L2} + MR_{L2,\\text{global}} \\times \\text{Penalty}_{\\text{RAM}}$$

2. **Tính CPI thực tế có cộng Cache Stall:**
$$CPI_{\\text{total}} = CPI_{\\text{base}} + \\left( MR_{I\\text{-cache}} + f_{\\text{Load/Store}} \\times MR_{D\\text{-cache}} \\right) \\times \\text{MissPenalty}$$
*(Đừng quên: MỌI lệnh đều phải đọc Instruction Cache, còn chỉ có nhóm \`lw/sw\` chiếm tỉ lệ $f_{\\text{Load/Store}}$ mới đọc Data Cache!)*`,
          codeBlock: {
            title: 'Phân biệt bẫy Local vs Global Miss Rate trong bài toán L1 + L2',
            lang: 'text',
            code: `Ví dụ: CPU có CPI_base = 1.0, L1 Miss = 5%, Miss L1->L2 = 10 CC, Miss L2->RAM = 100 CC
• Trường hợp A (Global Miss L2 = 2%):
    CPI_total = 1.0 + 0.05 × 10 + 0.02 × 100 = 1.0 + 0.5 + 2.0 = 3.50
• Trường hợp B (Local Miss L2 = 40% của các lần miss L1):
    Global = 0.05 × 0.40 = 0.02 (2%) ==> CPI_total = 1.0 + 0.05 × (10 + 0.40 × 100) = 3.50!
Cảnh giác đề thi: Phải đọc kỹ đề cho tỉ lệ miss L2 là "cục bộ (Local)" hay "toàn cục (Global)"!`
          },
          simSpotlight: 'Xem bảng so sánh **1 cấp L1 vs 2 cấp L1+L2** của Đề 201 CLC bên phải: chỉ thêm tầng L2 đã kéo mạnh `CPI_total` xuống và tạo ra Speedup rõ rệt!',
          simConfig: { mode: 'cache-perf', title: 'AMAT & CPI Cache L1 + L2 (Đề 201 CLC)', preset: 'exam201_clc' },
          checkpoint: {
            question: 'Một CPU có `CPI_base = 2`, `I-Cache Miss = 2%`, `D-Cache Miss = 4%`, tỉ lệ lệnh `lw/sw` là `36%`, `Miss Penalty = 100 CC`. Tính `CPI_total`?',
            answer: '$CPI_{\\text{stall}} = (0.02 + 0.36 \\times 0.04) \\times 100 = (0.02 + 0.0144) \\times 100 = 3.44$ ⇒ $CPI_{\\text{total}} = 2 + 3.44 = 5.44$ (hơn 63% thời gian CPU chỉ ngồi chờ bộ nhớ!).'
          }
        },
        {
          phase: 'connect',
          title: 'Bức tranh Trọn vẹn Hệ thống: Virtual Memory, Chip Select & Memory Banks',
          connection: 'Để khép lại toàn bộ hành trình từ Chương 1 đến Chương 6, hãy nối 3 mắt xích cuối cùng của tầng bộ nhớ vật lý và hệ điều hành!',
          narrative: `Khi một chương trình C truy xuất con trỏ \`0x00401000\`, địa chỉ đó đi qua **toàn bộ chuỗi 4 tầng phần cứng**:

1. **Virtual Memory & TLB (Ch5):** Địa chỉ chương trình thấy là **Địa chỉ Ảo (Virtual Address)**. Hệ điều hành chia thành các **Trang (Page — VD 4 KB)**, dùng **TLB** (một bộ Cache nhỏ lưu bảng trang) để dịch nhanh \`VPN → PPN\` thành địa chỉ vật lý. Nếu trang chưa có trong RAM (**Page Fault**) → hệ điều hành chọn trang thay thế theo thuật toán **LRU / FIFO** và nạp từ đĩa!
2. **Cache L1 / L2:** Nhận địa chỉ vật lý, tra cứu \`Tag | Index | Offset\`.
3. **Giải mã Chip Select (\`CS1/CS2/CS3\` — Ch6):** Khi bị Cache Miss xuống RAM chính, nhiều chip SRAM/ROM nhỏ ghép lại cần các bit địa chỉ cao giải mã chọn đúng **1 con chip (\`CS\`)** tương ứng dải địa chỉ (VD \`15128\` rơi vào dải \`8 KiB .. 16 KiB - 1\` → chọn \`CS2\`).
4. **Memory Banks (Ch6):** Để bus 32-bit đọc trọn 1 Word (4 byte) trong 1 chu kỳ từ các chip 8-bit, RAM được tổ chức thành **4 Banks** song song: \`Bank = Addr mod 4\`, \`Offset = floor(Addr / 4)\`.

🎉 **Chúc mừng bạn đã đi trọn hành trình từ gốc tới ngọn toàn bộ Kiến trúc Máy tính (Ch1 → Ch6)!**`,
          codeBlock: {
            title: 'Đường đi trọn vẹn 1 lệnh lw từ CPU tới từng chip RAM vật lý',
            lang: 'text',
            code: `Chương trình (lw $t0, 0($s0))
  ──► [1. CPU Pipeline EX]     Tính Địa chỉ Ảo (Virtual Addr)
  ──► [2. TLB / Page Table]    Dịch VPN -> PPN (Page Fault -> thay trang LRU/FIFO)
  ──► [3. Cache L1 -> L2]      Tách Tag | Index | Offset (Hit -> xong ngay 1–4 CC!)
  ──► [4. Chip Select & Banks] Giải mã CS1/CS2/CS3 chọn đúng chip & Bank = Addr % 4`
          },
          simSpotlight: 'Bấm qua lại giữa 2 nút **`LRU`** và **`FIFO`** trên mô phỏng Thay trang Bộ nhớ Ảo bên phải để so sánh trực tiếp số lần **Page Fault**! Bạn cũng có thể bấm nút **`🧪 Mở phòng Lab tương ứng`** trên thanh tiêu đề để thực hành thêm Chip Select & Memory Banks.',
          simConfig: { mode: 'vm', title: 'Virtual Memory: Thay trang LRU vs FIFO', pages: '7,0,1,2,0,3,0,4,2,3,0,3', frames: 3, algo: 'LRU' },
          checkpoint: {
            question: 'Tại sao TLB (Translation Lookaside Buffer) thường được thiết kế kiểu Fully Associative hoặc Set-Associative cao với kích thước nhỏ (~32–128 mục)?',
            answer: 'Vì **mọi lần** truy xuất bộ nhớ (kể cả đọc lệnh) đều phải dịch địa chỉ ảo qua TLB trước khi tra Cache — TLB cần tốc độ ngang thanh ghi và tỉ lệ Hit cực cao (>99%) nên dùng thiết kế nhỏ, kết hợp cao!'
          }
        }
      ]
    }
  ];

  function getModuleById(id) {
    return MODULES.find(m => m.id === id) || MODULES[0];
  }

  function getModuleBySubTab(subTab) {
    return MODULES.find(m => m.subTab === subTab) || MODULES[0];
  }

  global.LectureData = {
    PHASES,
    MODULES,
    getModuleById,
    getModuleBySubTab
  };
})(window);
