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
      subtitle: 'Hiểu đúng thế nào là một máy tính "nhanh" và nắm vững các thước đo định lượng làm nền móng cho toàn bộ môn Kiến trúc Máy tính.',
      duration: '~15 phút',
      objectives: [
        'Hiểu rõ khái niệm Hiệu suất máy tính và phân biệt Thời gian phản hồi (Response Time) với Thông lượng (Throughput).',
        'Nắm chắc định nghĩa và ý nghĩa vật lý của 3 đại lượng IC, CPI và Chu kỳ xung nhịp (T_clk).',
        'Hiểu bản chất của Weighted CPI khi một chương trình gồm nhiều loại lệnh có độ phức tạp khác nhau.',
        'Vận dụng Định luật Amdahl để đánh giá giới hạn tăng tốc và tính khả thi của các cải tiến phần cứng.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Hiệu suất Máy tính là gì? — Phương trình Thời gian Thực thi CPU',
          connection: 'Trước khi đi sâu vào việc thiết kế bộ xử lý hay bộ nhớ đệm, người kỹ sư cần trả lời câu hỏi nền tảng nhất: dựa vào thước đo nào để khẳng định một máy tính mới thực sự nhanh hơn máy tính cũ?',
          narrative: `Trong đời sống hằng ngày, chúng ta thường nghe nói máy tính này "nhanh hơn" máy tính kia. Tuy nhiên trong **Kiến trúc Máy tính**, khái niệm **Hiệu suất (Performance)** phải được định nghĩa rạch ròi theo hai góc nhìn khác nhau:
- **Thời gian phản hồi / Thời gian thực thi (Response Time / Execution Time):** Là tổng thời gian tính từ lúc bắt đầu cho đến khi **một chương trình duy nhất** hoàn thành. Khi bạn mở một ứng dụng hay biên dịch một bài tập trên laptop cá nhân, chỉ số bạn quan tâm chính là thời gian thực thi này.
- **Thông lượng (Throughput / Bandwidth):** Là tổng số công việc mà hệ thống xử lý xong trong **một đơn vị thời gian** (ví dụ: bao nhiêu truy vấn web trong một giây). Các trung tâm dữ liệu lớn đặc biệt ưu tiên chỉ số này.

Trong phạm vi môn học, khi so sánh tốc độ xử lý của CPU trên cùng một chương trình, **hiệu suất** được định nghĩa là **nghịch đảo của thời gian thực thi**. Thời gian chạy càng nhỏ thì hiệu suất càng cao, và tỉ số tăng tốc (**Speedup**) cho biết máy mới nhanh hơn máy cũ bao nhiêu lần:
$$\\text{Performance}_X = \\frac{1}{\\text{Execution Time}_X} \\quad\\Rightarrow\\quad \\text{Speedup} = \\frac{T_{\\text{cũ}}}{T_{\\text{mới}}}$$

Để tính được thời gian CPU chạy một chương trình, ta cần nắm 3 khái niệm vật lý cơ bản sau:
1. **Xung đồng hồ (Clock Cycle) và Chu kỳ xung nhịp ($T_{clk}$):** Mọi mạch số trong CPU đều hoạt động đồng bộ theo một nhịp trống đều đặn gọi là xung đồng hồ. Khoảng thời gian của một nhịp gọi là **chu kỳ đồng hồ** $T_{clk}$ (đo bằng nano-giây hoặc pico-giây), còn số nhịp trong một giây gọi là **tần số xung nhịp** $f = \\frac{1}{T_{clk}}$ (đo bằng GHz).
2. **Tổng số lệnh ($IC$ — Instruction Count):** Là tổng số lệnh máy mà CPU phải thực thi để chạy xong toàn bộ chương trình.
3. **Số chu kỳ trung bình trên mỗi lệnh ($CPI$ — Cycles Per Instruction):** Là số nhịp đồng hồ trung bình cần thiết để hoàn thành một lệnh máy.

Kết hợp 3 đại lượng trên, ta thu được **Phương trình Hiệu suất CPU cốt lõi**:
$$T_{\\text{CPU}} = IC \\times CPI \\times T_{clk} = \\frac{IC \\times CPI}{f}$$`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Ví dụ minh họa",
            title: "Liên hệ thực tế: 3 yếu tố ảnh hưởng trực tiếp tới CPU Time",
            code: "- **Thuật toán & Trình biên dịch** → quyết định **IC** (tổng số lệnh phải chạy).\n- **Tập lệnh ISA & Vi kiến trúc** → quyết định **CPI** (số chu kỳ trung bình cho 1 lệnh).\n- **Công nghệ bán dẫn & Pipeline** → quyết định $T_{\\text{clk}} = \\frac{1}{f}$ (độ dài 1 chu kỳ xung nhịp).\n\n**Ví dụ tính trực tiếp:** Một CPU chạy ở tần số $f = 2\\text{ GHz} \\Rightarrow T_{\\text{clk}} = \\frac{1}{2 \\times 10^9} = 0.5\\text{ ns} = 500\\text{ ps}$. Nếu chương trình có $\\text{IC} = 1{,}000$ lệnh và $\\text{CPI}_{\\text{tb}} = 2.75$:\n- Tổng số chu kỳ cần chạy $= 1{,}000 \\times 2.75 = \\mathbf{2{,}750\\text{ chu kỳ}}$.\n- Thời gian thực thi CPU $= 2{,}750 \\times 0.5\\text{ ns} = \\mathbf{1{,}375\\text{ ns}}$."
          },
          simSpotlight: 'Hãy quan sát 3 thẻ chỉ số đầu tiên ở bảng bên phải: **CPI trung bình**, **Tổng số chu kỳ** và **Thời gian thực thi CPU**. Đây là 3 đại lượng nền tảng sẽ xuyên suốt từ Chương 1 đến Chương 5.',
          simConfig: { mode: 'amdahl', title: 'Phân tích Hiệu suất CPU (Đề 201)', preset: 'exam201_2002' },
          checkpoint: {
            question: 'Nếu máy tính A chạy xong một bài toán trong 10 giây, còn máy tính B chạy xong bài toán đó trong 15 giây, thì máy A nhanh hơn máy B bao nhiêu lần?',
            answer: 'Theo định nghĩa Speedup, ta lấy thời gian của máy chậm hơn chia cho máy nhanh hơn: $\\text{Speedup} = \\frac{T_B}{T_A} = \\frac{15}{10} = 1.5\\times$. Như vậy máy A nhanh hơn máy B đúng **1.5 lần** (tương đương tăng tốc 50%).'
          }
        },
        {
          phase: 'build',
          title: 'Weighted CPI là gì? — Cách tính CPI khi chương trình có nhiều loại lệnh',
          connection: 'Ở bước 1, ta tạm giả sử biết sẵn một giá trị CPI chung cho cả chương trình. Tuy nhiên trong thực tế, một chương trình luôn pha trộn nhiều loại lệnh rất khác nhau: phép cộng đơn giản chạy rất nhanh, còn lệnh đọc dữ liệu từ RAM lại chậm hơn nhiều.',
          narrative: `**Bài toán đặt ra:** Giả sử một chương trình không chỉ gồm một loại lệnh mà được chia thành $n$ nhóm lệnh khác nhau (ví dụ: nhóm lệnh số học ALU, nhóm đọc/ghi bộ nhớ Load/Store, nhóm rẽ nhánh Branch và nhóm nhảy Jump). Mỗi nhóm lệnh thứ $i$ có số lượng là $IC_i$ (chiếm tỉ lệ $p_i = \\frac{IC_i}{IC}$ trong toàn chương trình) và mỗi lệnh trong nhóm đó tiêu tốn $CPI_i$ chu kỳ. Khi đó ta tính $CPI$ trung bình của toàn chương trình như thế nào?

Cách tính hoàn toàn giống như cách bạn tính **điểm trung bình môn đại học có hệ số tín chỉ**: ta không thể lấy trung bình cộng đơn thuần các $CPI_i$, mà phải nhân từng $CPI_i$ với tỉ lệ xuất hiện (trọng số) của nhóm lệnh đó. Giá trị thu được gọi là **CPI trung bình có trọng số (Weighted CPI)**.

Trước hết, tổng số chu kỳ để chạy hết tất cả các nhóm lệnh là:
$$\\text{Total Cycles} = \\sum_{i=1}^{n} (IC_i \\times CPI_i)$$

Sau đó, ta chia tổng số chu kỳ này cho tổng số lệnh $IC$ của cả chương trình để tìm số chu kỳ trung bình của một lệnh:
$$CPI_{\\text{avg}} = \\frac{\\text{Total Cycles}}{IC} = \\sum_{i=1}^{n} \\left( \\frac{IC_i}{IC} \\times CPI_i \\right) = \\sum_{i=1}^{n} (p_i \\times CPI_i)$$

**Ý nghĩa quan trọng cho việc tối ưu:** Phần đóng góp vào tổng thời gian của mỗi nhóm lệnh tỉ lệ thuận với tích $p_i \\times CPI_i$. Một nhóm lệnh vừa xuất hiện thường xuyên ($p_i$ lớn) vừa tốn nhiều chu kỳ ($CPI_i$ cao) mới thực sự là **nút cổ chai** của hệ thống. Ngược lại, việc bỏ công sức tối ưu một nhóm lệnh chỉ chiếm 2% chương trình sẽ hầu như không giúp máy chạy nhanh hơn bao nhiêu.`,
          codeBlock: {
            title: 'Đoạn mã C tính Weighted CPI & xác định nhóm lệnh chiếm thời gian nhiều nhất',
            lang: 'c',
            code: `// Ví dụ: Chương trình gồm 4 nhóm lệnh với tỉ lệ p_i và CPI_i tương ứng:
// Load/Store (25%, CPI = 3.5), Jump (5%, CPI = 1.0),
// Branch (20%, CPI = 2.5),     ALU (50%, CPI = 3.0)
double pct[4] = {0.25, 0.05, 0.20, 0.50};
double cpi[4] = {3.5,  1.0,  2.5,  3.0 };
double weighted_cpi = 0.0;

for (int i = 0; i < 4; i++) {
    double contrib = pct[i] * cpi[i]; // Phần chu kỳ trung bình mà nhóm i đóng góp
    weighted_cpi += contrib;
}
// Tổng: 0.875 + 0.050 + 0.500 + 1.500 = 2.925 chu kỳ / lệnh.
// Nhóm ALU đóng góp 1.500 / 2.925 = 51.3% tổng thời gian => đây là mục tiêu ưu tiên tối ưu!`
          },
          simSpotlight: 'Hãy quan sát bảng phân tích bên phải và so sánh cột **Tỉ lệ (%)** với cột **Đóng góp Thời gian**. Bạn sẽ thấy ngay nhóm lệnh nào đang chiếm tỷ trọng lớn nhất trong tổng thời gian thực thi của CPU.',
          simConfig: { mode: 'amdahl', title: 'Weighted CPI chi tiết (Đề 201 CLC)', preset: 'exam201_clc' },
          checkpoint: {
            question: 'Nếu nhóm lệnh ALU chiếm 50% tổng số lệnh với CPI = 3, còn nhóm lệnh Jump chiếm 5% tổng số lệnh với CPI = 1, thì việc giảm CPI của nhóm nào đi 1 chu kỳ sẽ mang lại lợi ích lớn hơn?',
            answer: 'Nếu giảm CPI của nhóm **ALU** đi 1, $CPI_{\\text{avg}}$ sẽ giảm được $0.50 \\times 1 = 0.50$ chu kỳ/lệnh. Trong khi đó, ngay cả khi tối ưu nhóm Jump xuống sát 0 chu kỳ thì mức tiết kiệm cũng nhỏ hơn $0.05$ chu kỳ/lệnh — tức cải tiến ALU hiệu quả gấp hơn **10 lần**.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Cái bẫy Xung nhịp GHz & Mối quan hệ Đánh đổi giữa IC, CPI và Tần số',
          connection: 'Sau khi hiểu phương trình $T_{\\text{CPU}} = \\frac{IC \\times CPI}{f}$ và cách tính Weighted CPI, chúng ta đã có đủ công cụ để nhận diện một ngộ nhận rất phổ biến khi đánh giá phần cứng.',
          narrative: `Nhiều người thường cho rằng một CPU có **tần số GHz cao hơn** thì chắc chắn nhanh hơn, hoặc một trình biên dịch sinh ra **ít lệnh hơn ($IC$ nhỏ hơn)** thì chương trình chắc chắn chạy nhanh hơn. Trong thực tế, cả hai nhận định này đều có thể **sai hoàn toàn** vì 3 đại lượng $IC$, $CPI$ và $f$ luôn có sự đánh đổi lẫn nhau.

Hãy xét một ví dụ cụ thể với hai trình biên dịch cùng dịch một đoạn mã C trên cùng một bộ xử lý:
- **Trình biên dịch A** chọn các lệnh phức tạp nên tổng số lệnh $IC$ ít hơn, nhưng mỗi lệnh phức tạp lại tốn rất nhiều chu kỳ thực thi khiến $CPI$ tăng vọt.
- **Trình biên dịch B** tách bài toán ra thành nhiều lệnh đơn giản hơn (khiến $IC$ lớn hơn một chút), nhưng mỗi lệnh chỉ tốn đúng 1 chu kỳ khiến $CPI$ giảm mạnh.

Kết quả là ta **không bao giờ được đánh giá hiệu năng chỉ dựa vào một thừa số đơn lẻ** (chỉ nhìn $f$, chỉ nhìn $IC$ hay chỉ nhìn chỉ số MIPS), mà bắt buộc phải tính trọn vẹn thời gian thực thi $T_{\\text{CPU}} = \\frac{IC \\times CPI}{f}$.

**Cảnh giác với chỉ số MIPS (Millions of Instructions Per Second):**
Chỉ số này đo số triệu lệnh CPU thực thi được trong mỗi giây: $\\text{MIPS} = \\frac{IC}{T_{\\text{CPU}} \\times 10^6} = \\frac{f}{CPI \\times 10^6}$. Vì công thức không tính đến độ phức tạp của từng lệnh, một chương trình chèn thêm hàng triệu lệnh rỗng \`nop\` (có $CPI = 1$) sẽ kéo $CPI$ trung bình giảm xuống và làm chỉ số **MIPS tăng lên**, dù thời gian chạy thực tế lại **chậm đi**!`,
          codeBlock: {
            title: 'So sánh 2 cách biên dịch cùng 1 phép nhân y = x * 8 trên phần cứng',
            lang: 'mips',
            code: `# Bài toán: Tính y = x * 8 trên một CPU không có bộ nhân tốc độ cao
# --- Cách 1: Dùng lệnh nhân phần cứng (tổng 3 lệnh, nhưng mult tốn 12 chu kỳ) ---
addi $t1, $zero, 8    # Tốn 1 chu kỳ để nạp hằng số 8
mult $s0, $t1         # Tốn 12 chu kỳ để thực hiện phép nhân
mflo $s1              # Tốn 1 chu kỳ lấy kết quả  ==> Tổng cộng: 14 chu kỳ!

# --- Cách 2: Thay nhân 8 bằng phép dịch trái 3 bit (chỉ 1 lệnh, 1 chu kỳ) ---
sll  $s1, $s0, 3      # Tốn đúng 1 chu kỳ         ==> Nhanh hơn 14 lần!`
          },
          simSpotlight: 'Hãy quan sát bảng phân bố bên phải: chú ý rằng tổng thời gian thực thi phụ thuộc vào tích $IC_i \\times CPI_i$ chứ không phụ thuộc riêng lẻ vào số lượng lệnh.',
          simConfig: { mode: 'amdahl', title: 'So sánh CPI & Thời gian thực thi (Quiz Q8)', preset: 'quiz_q8' },
          checkpoint: {
            question: 'Cho CPU P1 có tần số f = 3 GHz, CPI = 1.5 và CPU P2 có tần số f = 2 GHz, CPI = 0.8 khi chạy cùng một chương trình (cùng IC). CPU nào chạy nhanh hơn?',
            answer: 'Vì $IC$ bằng nhau, tốc độ tỉ lệ thuận với tỉ số $\\frac{f}{CPI}$. CPU P1 đạt $\\frac{3}{1.5} = 2.0$ tỉ lệnh/giây, còn CPU P2 đạt $\\frac{2}{0.8} = 2.5$ tỉ lệnh/giây. Vậy **CPU P2 nhanh hơn CPU P1 $1.25\\times$** dù tần số xung nhịp thấp hơn 1 GHz!'
          }
        },
        {
          phase: 'code',
          title: 'Định luật Amdahl — Giới hạn Toán học của Mọi Cải tiến Phần cứng',
          connection: 'Trong kỹ thuật máy tính, ta hiếm khi cải tiến được toàn bộ hệ thống cùng một lúc mà thường chỉ tăng tốc được một bộ phận riêng lẻ (như bộ tính số thực, bộ nhớ Cache hay song song hóa một vòng lặp). Vậy tốc độ tổng thể của cả chương trình sẽ tăng được tối đa bao nhiêu?',
          narrative: `**Định luật Amdahl (Amdahl's Law)** là nguyên lý định lượng trả lời chính xác câu hỏi: *khi chỉ tăng tốc một phần của công việc thì toàn bộ công việc sẽ nhanh hơn được bao nhiêu lần?*

Hãy hình dung một chuyến đi mất tổng cộng 100 phút, trong đó 40 phút bạn đi bộ ra sân bay (không thể thay đổi) và 60 phút bạn bay trên máy bay (chiếm tỉ lệ $f = 0.6$). Dù bạn mua chiếc máy bay phản lực bay nhanh gấp 6 lần ($S = 6$, giảm thời gian bay từ 60 phút xuống còn 10 phút), bạn vẫn phải tốn 40 phút đi bộ, nên tổng thời gian mới là $40 + 10 = 50$ phút — cả chuyến đi chỉ nhanh hơn được $100 / 50 = 2$ lần chứ không phải 6 lần!

Tổng quát hóa bằng toán học: giả sử một chương trình chạy hết thời gian $T_{\\text{cũ}}$, trong đó phần có thể cải tiến chiếm tỉ lệ $f \\in [0, 1]$ và được tăng tốc lên $S$ lần, còn phần không thể cải tiến chiếm tỉ lệ $(1 - f)$. Thời gian thực thi mới của chương trình là:
$$T_{\\text{mới}} = T_{\\text{cũ}} \\cdot (1 - f) + \\frac{T_{\\text{cũ}} \\cdot f}{S}$$

Từ đó, ta suy ra công thức **Định luật Amdahl** cho hệ số tăng tốc tổng thể:
$$\\text{Speedup}_{\\text{tổng}} = \\frac{T_{\\text{cũ}}}{T_{\\text{mới}}} = \\frac{1}{(1 - f) + \\dfrac{f}{S}}$$

**Hệ quả cực kỳ quan trọng (Giới hạn trần Amdahl):** Ngay cả khi phần được cải tiến trở nên nhanh vô cực ($S \\to \\infty$, thời gian chạy phần đó giảm về 0), ta vẫn không thể xóa bỏ phần không cải tiến $(1 - f)$. Do đó hệ số tăng tốc tổng thể **không bao giờ vượt quá giới hạn trần**:
$$\\text{Speedup}_{\\max} = \\frac{1}{1 - f}$$
Chẳng hạn, nếu một chương trình có 20% công việc phải chạy tuần tự ($f = 0.8$), thì dù bạn đầu tư **10.000 lõi CPU**, chương trình cũng **không bao giờ chạy nhanh hơn $1 / 0.2 = 5\\times$**!`,
          codeBlock: {
            title: 'Thuật toán kiểm tra tính khả thi của mục tiêu tăng tốc bằng Định luật Amdahl',
            lang: 'javascript',
            code: `function requiredComponentSpeedup(f, targetOverallSpeedup) {
  // Bước 1: Kiểm tra xem mục tiêu có vượt quá giới hạn trần Amdahl hay không
  const maxPossible = 1 / (1 - f);
  if (targetOverallSpeedup >= maxPossible) {
    return {
      feasible: false,
      reason: \`Bất khả thi! Trần Amdahl tối đa chỉ đạt \${maxPossible.toFixed(2)}×\`
    };
  }
  // Bước 2: Giải phương trình 1 / ((1 - f) + f / S) = target để tìm S cần thiết
  const S = f / ((1 / targetOverallSpeedup) - (1 - f));
  return { feasible: true, requiredS: S };
}
// Ví dụ: phần cải tiến chiếm f = 60% (0.6), muốn tổng thể nhanh gấp 2.0×:
// Trần tối đa = 1 / (1 - 0.6) = 2.5× (Khả thi!)
// Hệ số S cần đạt cho riêng bộ phận đó = 0.6 / (0.5 - 0.4) = 6.0×`
          },
          simSpotlight: 'Hãy quan sát khung tính toán Định luật Amdahl ở bên phải: để ý cột **CPI mới để đạt mục tiêu** — những nhóm lệnh bị báo **Bất khả thi** chính là các trường hợp mục tiêu vượt quá giới hạn trần Amdahl!',
          simConfig: { mode: 'amdahl', title: 'Định luật Amdahl & Bài toán Mục tiêu', preset: 'handbook_d2_d3' },
          checkpoint: {
            question: 'Một tác vụ nhân ma trận chiếm 75% tổng thời gian chạy của chương trình. Nếu ta tăng tốc riêng bộ nhân lên 3 lần thì Speedup tổng thể là bao nhiêu, và giới hạn trần tối đa khi tăng tốc vô cực là bao nhiêu?',
            answer: 'Thay $f = 0.75$ và $S = 3$ vào Định luật Amdahl, ta có $\\text{Speedup} = \\frac{1}{(1 - 0.75) + 0.75/3} = \\frac{1}{0.25 + 0.25} = 2.0\\times$. Giới hạn trần khi $S \\to \\infty$ là $\\frac{1}{1 - 0.75} = 4.0\\times$.'
          }
        },
        {
          phase: 'connect',
          title: 'Bản đồ Kết nối Toàn Môn học từ Phương trình Hiệu suất',
          connection: 'Sau khi nắm trọn 3 thừa số của Phương trình Hiệu suất và Định luật Amdahl, bạn sẽ thấy toàn bộ 5 chương còn lại của môn Kiến trúc Máy tính không hề rời rạc mà đều nối với nhau bằng một sợi chỉ đỏ duy nhất.',
          narrative: `Toàn bộ các kiến trúc và kỹ thuật bạn sắp học từ Bài 2 đến Bài 9 thực chất đều nhằm mục tiêu làm giảm một trong ba thừa số của phương trình $T_{\\text{CPU}} = IC \\times CPI \\times T_{clk}$:

1. **Chương 2 — Kiến trúc Tập lệnh MIPS (Bài 2 & Bài 3):** Chúng ta học cách thiết kế bộ lệnh gọn gàng, đều đặn cùng 32 thanh ghi tốc độ cao để giữ tổng số lệnh **$IC$** hợp lý và giúp phần cứng giải mã thật nhanh.
2. **Chương 3 — Số học Phần cứng & IEEE 754 (Bài 4):** Chúng ta tìm hiểu cách máy tính biểu diễn số nguyên âm, số thực và xây dựng mạch cộng, nhân, chia để thực hiện các phép toán cốt lõi chính xác với **$CPI_{\\text{ALU}}$** nhỏ nhất.
3. **Chương 4 — Xây dựng CPU & Pipeline (Bài 5, 6, 7, 8):** Chúng ta lắp ráp bộ xử lý đơn chu kỳ, sau đó chia thành **đường ống 5 tầng (Pipeline)** để giảm mạnh chu kỳ đồng hồ **$T_{clk}$** (tăng tần số lên gấp 4–5 lần), đồng thời dùng kỹ thuật **Forwarding** và **Dự đoán nhánh** để giữ **$CPI$** ở mức sát lý tưởng.
4. **Chương 5 & 6 — Bộ nhớ Phân cấp & Cache (Bài 9):** Khi CPU đã chạy cực nhanh nhưng RAM vẫn chậm, ta xây dựng hệ thống **Cache L1/L2** và **Bộ nhớ ảo** nhằm giảm tối đa số chu kỳ CPU phải đứng chờ dữ liệu ($CPI_{\\text{cache stall}}$).

**Triết lý vàng của thiết kế máy tính — "Làm nhanh trường hợp phổ biến nhất" (Make the Common Case Fast):** Đây chính là ứng dụng trực tiếp của Định luật Amdahl vào mọi quyết định thiết kế phần cứng.`,
          codeBlock: {
            lang: 'text',
            badge: "🗺 Bản đồ hệ thống",
            title: "Bản đồ kết nối các chương với Phương trình Hiệu suất CPU",
            code: "$$T_{\\text{CPU}} = \\text{IC} \\times \\left(\\text{CPI}_{\\text{base}} + \\text{CPI}_{\\text{hazard}} + \\text{CPI}_{\\text{cache}}\\right) \\times T_{\\text{clk}}$$\n\n| Thành phần trong phương trình | Học sâu ở đâu trong khóa? | Yếu tố quyết định |\n|---|---|---|\n| **IC** (Số lệnh thực thi) | **Bài 2 & 3** (Chương 2) | Tập lệnh MIPS, biên dịch, tối ưu mã máy |\n| **$\\text{CPI}_{\\text{base}}$** | **Bài 4 & 5** (Chương 3–4) | Số học ALU & kiến trúc Single-Cycle |\n| **$\\text{CPI}_{\\text{hazard}}$** | **Bài 7 & 8** (Chương 4) | Stall, Forwarding, Code Scheduling & Branch Predictor |\n| **$\\text{CPI}_{\\text{cache}}$** | **Bài 9** (Chương 5–6) | Cache L1/L2, AMAT & Virtual Memory / TLB |\n| **$T_{\\text{clk}}$** (Chu kỳ xung) | **Bài 5 & 6** (Chương 4) | Đường tới hạn (Critical Path) & chia tầng Pipeline |"
          },
          simSpotlight: 'Bạn đã hoàn thành trọn vẹn nền tảng Chương 1! Hãy bấm nút **Sang Bài 2** ở góc dưới để bắt đầu khám phá **Tập lệnh MIPS, Bộ nhớ theo Byte, Endianness và Cơ chế Stack**.',
          simConfig: { mode: 'amdahl', title: 'Tổng kết Hiệu suất CPU (Chương 1)', preset: 'exam201_2002' },
          checkpoint: {
            question: 'Kỹ thuật Pipelining ở Chương 4 chủ yếu nhằm cải thiện thừa số nào trong phương trình CPU Time, và tác dụng phụ lớn nhất của nó ảnh hưởng trực tiếp tới thừa số nào?',
            answer: 'Pipelining tấn công trực tiếp vào **$T_{clk}$** bằng cách chia công việc của một lệnh thành 5 tầng ngắn hơn để tăng tần số xung nhịp lên nhiều lần. Tuy nhiên, tác dụng phụ lớn nhất là các xung đột (Hazards) làm CPU phải chờ hoặc hủy lệnh, từ đó làm tăng **$CPI$**.'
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
      subtitle: 'Hiểu bản chất giao diện giữa phần mềm và phần cứng: tập lệnh MIPS, thanh ghi, cách RAM lưu từng byte và cơ chế gọi hàm bằng Stack.',
      duration: '~18 phút',
      objectives: [
        'Hiểu định nghĩa Tập lệnh (ISA), Thanh ghi (Register) và kiến trúc Load-Store của MIPS.',
        'Hiểu rõ khái niệm bộ nhớ định địa chỉ theo byte, Big-Endian vs Little-Endian và quy tắc căn lề (Alignment).',
        'Phân biệt bản chất của mở rộng dấu (Sign-Extension) và mở rộng 0 (Zero-Extension).',
        'Hiểu sâu cơ chế Ngăn xếp (Stack) và con trỏ $sp khi gọi hàm lồng nhau hoặc đệ quy.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Tập lệnh (ISA), Thanh ghi & Kiến trúc Load-Store là gì?',
          connection: 'Ở Bài 1, ta biết chương trình là một chuỗi lệnh máy chạy trên CPU. Nhưng giữa phần mềm bạn viết bằng ngôn ngữ C và các mạch điện bên trong con chip cần có một "bản hợp đồng" chung để hai bên hiểu được nhau.',
          narrative: `**Kiến trúc Tập lệnh (ISA — Instruction Set Architecture)** chính là "bản hợp đồng" giao tiếp giữa phần mềm và phần cứng: nó quy định CPU hiểu được những lệnh nào, có bao nhiêu thanh ghi và cách truy cập bộ nhớ ra sao. Trong môn học này, chúng ta học tập lệnh chuẩn kinh điển **MIPS 32-bit**.

Để thực thi các phép tính nhanh nhất có thể, CPU không tính toán trực tiếp trên bộ nhớ chính (RAM) vì RAM nằm ở ngoài con chip và tốc độ đọc rất chậm. Thay vào đó, bên trong CPU có sẵn một nhóm ô nhớ siêu tốc nằm ngay sát khối tính toán ALU gọi là **Thanh ghi (Registers)**.

MIPS được thiết kế theo mô hình **Load-Store (Nạp – Lưu)** đặc trưng của dòng vi xử lý RISC:
- Mọi lệnh tính toán số học và logic (như \`add\`, \`sub\`, \`and\`, \`slt\`) **chỉ được phép** lấy dữ liệu đầu vào và cất kết quả trên **32 thanh ghi 32-bit** (đánh số từ \`$0\` đến \`$31\`).
- Khi dữ liệu đang nằm trong một mảng ở RAM, CPU bắt buộc phải dùng lệnh **Load** (\`lw\`, \`lh\`, \`lb\`) để chép dữ liệu từ RAM lên thanh ghi, sau đó tính toán trên thanh ghi, rồi cuối cùng dùng lệnh **Store** (\`sw\`, \`sh\`, \`sb\`) để ghi kết quả ngược xuống RAM.

**Tại sao MIPS chỉ có đúng 32 thanh ghi mà không làm hàng nghìn thanh ghi?**
Theo nguyên lý **"Nhỏ hơn thì nhanh hơn" (Smaller is faster)**, số lượng thanh ghi càng lớn thì mạch chọn và đường dây tín hiệu càng dài, làm chậm chu kỳ xung nhịp $T_{clk}$. Con số 32 vừa đủ để giữ các biến cục bộ hay dùng, lại vừa gọn để mã hóa chỉ bằng đúng **5 bit** ($2^5 = 32$).

**Quy ước đặt tên 32 thanh ghi giúp người lập trình và trình biên dịch phối hợp dễ dàng:**
- \`$zero\` (\`$0\`): Luôn mang giá trị cố định bằng \`0\` và không thể bị ghi đè.
- \`$t0–$t9\`: Dùng làm các biến tạm thời; hàm con có thể tự do sử dụng mà không cần khôi phục lại giá trị cũ.
- \`$s0–$s7\`: Dùng lưu các biến quan trọng lâu dài; nếu hàm con muốn mượn các thanh ghi này thì phải cất giá trị cũ lên Stack rồi trả lại trước khi thoát.
- \`$a0–$a3\` dùng truyền 4 tham số vào hàm, \`$v0–$v1\` dùng trả kết quả từ hàm, \`$sp\` trỏ tới đỉnh Stack, và \`$ra\` lưu địa chỉ quay về sau khi gọi hàm.`,
          codeBlock: {
            title: 'Ví dụ biên dịch câu lệnh C mảng sang MIPS: A[8] = h + A[8]',
            lang: 'mips',
            code: `# Giả sử: biến h đang nằm trong $s2, địa chỉ phần tử đầu mảng A[0] nằm trong $s3.
# Vì mỗi số nguyên int (1 Word) chiếm 4 byte, phần tử A[8] nằm cách A[0] đúng 8 × 4 = 32 byte.

lw   $t0, 32($s3)     # Bước 1 (LOAD):  Đọc 4 byte tại địa chỉ ($s3 + 32) trong RAM nạp vào $t0
add  $t0, $s2, $t0    # Bước 2 (ALU):   Cộng $s2 với $t0 hoàn toàn bên trong các thanh ghi
sw   $t0, 32($s3)     # Bước 3 (STORE): Ghi 4 byte kết quả từ $t0 trở lại địa chỉ ($s3 + 32)`
          },
          simSpotlight: 'Hãy quan sát lưới bộ nhớ bên phải: mỗi hàng biểu diễn một **Word gồm 4 byte liên tiếp** (do đó địa chỉ mỗi hàng tăng thêm `4`). Bạn hãy thử bấm các nút `lw`, `lh`, `lb` để thấy phạm vi 4 byte, 2 byte và 1 byte được tô sáng khác nhau như thế nào.',
          simConfig: { mode: 'endian', title: 'Bộ nhớ từng Byte & Lệnh lw (MIPS)', preset: 'exam201_clc', op: 'lw', offset: 4, endian: 'big' },
          checkpoint: {
            question: 'Trong mảng số nguyên 32-bit `int A[]` có địa chỉ nền nằm ở `$s3`, để đọc phần tử `A[5]` vào thanh ghi `$t0` thì ta phải ghi offset bằng bao nhiêu trong lệnh `lw`?',
            answer: 'Vì mỗi phần tử `int` chiếm 4 byte và bộ nhớ MIPS đánh số địa chỉ theo từng byte, phần tử `A[5]` cách đầu mảng $5 \\times 4 = 20$ byte. Do đó câu lệnh đúng là `lw $t0, 20($s3)`.'
          }
        },
        {
          phase: 'build',
          title: 'Bộ nhớ định địa chỉ theo Byte: Big-Endian, Little-Endian & Căn lề',
          connection: 'Ở bước 1 ta thấy một số nguyên 32-bit chiếm tới 4 ô nhớ liên tiếp trong RAM. Vậy làm thế nào máy tính đánh số địa chỉ cho từng ô nhớ đó và quyết định xếp 4 byte theo thứ tự nào?',
          narrative: `Bộ nhớ RAM của máy tính hiện đại là **bộ nhớ định địa chỉ theo từng byte (Byte-addressable Memory)**. Bạn có thể hình dung RAM như một dãy tủ gửi đồ rất dài, trong đó mỗi ngăn tủ nhỏ chỉ chứa đúng **1 byte (8 bit)** và có một số phòng (địa chỉ) riêng biệt tăng dần \`0, 1, 2, 3, ...\`.

Một thanh ghi MIPS lại rộng **32 bit = 4 byte**, gọi là **1 từ (Word)**. Khi ta cần lưu một từ 4 byte như \`0x12345678\` vào 4 ngăn tủ liên tiếp (từ \`Addr\` đến \`Addr + 3\`), trong đó \`0x12\` là **byte có trọng số cao nhất (MSB — Most Significant Byte)** còn \`0x78\` là **byte có trọng số thấp nhất (LSB — Least Significant Byte)**, các kiến trúc máy tính có **2 quy ước sắp xếp thứ tự byte** gọi là **Endianness**:
- **Big-Endian (MIPS chuẩn, các giao thức mạng TCP/IP):** Đặt **byte cao nhất (MSB = \`0x12\`) ở địa chỉ thấp nhất**, giống hệt cách con người viết số từ trái sang phải. Thứ tự 4 ô nhớ là: \`Addr+0: 12\`, \`Addr+1: 34\`, \`Addr+2: 56\`, \`Addr+3: 78\`.
- **Little-Endian (CPU x86/Intel và mặc định trên ARM):** Đặt **byte thấp nhất (LSB = \`0x78\`) ở địa chỉ thấp nhất**. Thứ tự 4 ô nhớ sẽ đảo ngược lại: \`Addr+0: 78\`, \`Addr+1: 56\`, \`Addr+2: 34\`, \`Addr+3: 12\`.

**Khái niệm Căn lề bộ nhớ (Memory Alignment):**
Để mạch đọc bộ nhớ hoạt động đơn giản và chỉ mất 1 lần truy xuất để lấy trọn một dữ liệu, kiến trúc MIPS quy định địa chỉ hiệu dụng \`EA = $rs + offset\` phải nằm "thẳng hàng" với kích thước dữ liệu cần đọc/ghi:
- Đọc hoặc ghi **Word (4 byte — \`lw / sw\`)**: địa chỉ \`EA\` **bắt buộc chia hết cho 4** (2 bit nhị phân cuối là \`00\`).
- Đọc hoặc ghi **Halfword (2 byte — \`lh / lhu / sh\`)**: địa chỉ \`EA\` **bắt buộc chia hết cho 2** (bit cuối là \`0\`).
- Đọc hoặc ghi **Byte (1 byte — \`lb / lbu / sb\`)**: địa chỉ nào cũng đều hợp lệ.

Nếu cố tình dùng lệnh \`lw\` ở địa chỉ không chia hết cho 4 (ví dụ \`0x1002\`), dữ liệu sẽ bị vắt ngang qua hai hàng Word khác nhau, buộc phần cứng phải báo lỗi **Address Alignment Exception**.`,
          codeBlock: {
            lang: 'text',
            badge: "📝 So sánh trực quan",
            title: "Ví dụ so sánh Big-Endian và Little-Endian trên cùng 4 byte RAM",
            code: "Giả sử 4 ô nhớ liên tiếp trong RAM (từ địa chỉ `0x1000` đến `0x1003`, đặt `$s0 = 0x1000`) đang lưu 4 byte sau:\n\n| Địa chỉ RAM | `0x1000` | `0x1001` | `0x1002` | `0x1003` |\n|---|---|---|---|---|\n| **Giá trị byte** | `0xAA` | `0xBB` | `0xCC` | `0xDD` |\n\n- **Máy Big-Endian:** `lw $t0, 0($s0)` đọc được `$t0 = 0xAABBCCDD` (ô đầu `0xAA` nằm ở byte cao nhất — MSB).\n- **Máy Little-Endian:** `lw $t0, 0($s0)` đọc được `$t0 = 0xDDCCBBAA` (ô đầu `0xAA` nằm ở byte thấp nhất — LSB).\n- **Kiểm tra căn biên (Alignment):** nếu gọi `lw $t0, 2($s0)` thì địa chỉ hiệu dụng $\\text{EA} = \\text{0x1002}$ **không chia hết cho 4** ⇒ CPU phát sinh lỗi **Alignment Exception**!"
          },
          simSpotlight: 'Bạn hãy bấm trực tiếp vào nút **`Big-Endian ⇄`** trên cửa sổ mô phỏng bên phải để quan sát giá trị lệnh `lh` đảo ngược thứ tự hai byte ngay lập tức. Sau đó hãy bấm thử nút `lw` tại `offset = 6` để xem hệ thống bắt lỗi Alignment.',
          simConfig: { mode: 'endian', title: 'So sánh Big-Endian vs Little-Endian', preset: 'exam201_clc', op: 'lh', offset: 6, endian: 'big' },
          checkpoint: {
            question: 'Giả sử ta lưu số nguyên 32-bit `0x01020304` vào địa chỉ `0x1000` trên một máy tính dùng chuẩn Little-Endian. Nếu sau đó ta dùng lệnh `lb $t0, 0($s0)` (với `$s0 = 0x1000`) để đọc đúng 1 byte đầu tiên, thanh ghi `$t0` sẽ nhận giá trị bao nhiêu?',
            answer: 'Theo quy ước Little-Endian, byte có trọng số thấp nhất (**LSB = `0x04`**) được xếp ở địa chỉ thấp nhất `0x1000`. Do đó lệnh `lb` đọc 1 byte tại `0x1000` sẽ thu được giá trị `0x00000004`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Mở rộng Dấu (Sign-Extension) và Mở rộng 0 (Zero-Extension)',
          connection: 'Chúng ta vừa thấy MIPS có lệnh đọc 1 byte (`lb`) và 2 byte (`lh`). Tuy nhiên mọi thanh ghi trong CPU đều có độ rộng cố định là 32 bit — vậy khi nạp một dữ liệu 8 bit hoặc 16 bit vào thanh ghi 32 bit, các bit cao còn trống phía bên trái sẽ được điền giá trị gì?',
          narrative: `Khi chuyển một số nhị phân từ độ rộng nhỏ (8 bit hoặc 16 bit) sang thanh ghi 32 bit, tùy vào việc dữ liệu đó là **số nguyên có dấu** hay **dữ liệu không dấu** mà CPU sẽ dùng một trong hai cơ chế mở rộng sau:

1. **Mở rộng dấu — Sign-Extension (dùng cho lệnh \`lb\` và \`lh\`):**
   Cơ chế này giữ nguyên giá trị toán học của **số nguyên có dấu (bù 2)** bằng cách lấy đúng **bit dấu (bit cao nhất MSB)** của dữ liệu vừa đọc và **sao chép nó lấp đầy toàn bộ các bit cao còn trống**.
   - Nếu byte vừa đọc là \`0x9A\` (nhị phân \`1001 1010\`, có bit dấu bằng \`1\`, biểu diễn số âm \`-102\`), lệnh \`lb\` sẽ chép 24 bit \`1\` vào phía trước tạo thành \`0xFFFFFF9A\` — trên hệ 32-bit bù 2, con số này vẫn có giá trị đúng bằng \`-102\`.
   - Nếu byte vừa đọc là \`0x7F\` (nhị phân \`0111 1111\`, có bit dấu bằng \`0\`, tức \`+127\`), lệnh \`lb\` chép 24 bit \`0\` vào phía trước tạo thành \`0x0000007F\`.

2. **Mở rộng số 0 — Zero-Extension (dùng cho lệnh \`lbu\` và \`lhu\`):**
   Chữ \`u\` viết tắt của *unsigned* (không dấu). Cơ chế này **luôn điền toàn bộ các bit \`0\`** vào phần trống bên trái, bất kể bit cao nhất của dữ liệu gốc là \`0\` hay \`1\`.
   - Với cùng byte \`0x9A\`, lệnh \`lbu\` sẽ tạo ra \`0x0000009A\` (mang giá trị dương \`+154\`). Cơ chế này cực kỳ hữu ích khi đọc ký tự ASCII/UTF-8, địa chỉ hay giá trị màu pixel (0..255).`,
          codeBlock: {
            title: 'Mô phỏng logic mở rộng 8-bit lên 32-bit bằng ngôn ngữ C',
            lang: 'c',
            code: `uint32_t load_byte_signed(uint8_t byte_val) {
    // Nếu bit dấu (bit 7) là 1 thì bật toàn bộ 24 bit cao thành 1 (0xFFFFFF00)
    return (byte_val & 0x80) ? (0xFFFFFF00u | byte_val) : (uint32_t)byte_val;
}

uint32_t load_byte_unsigned(uint8_t byte_val) {
    // Luôn điền 24 bit 0 vào phần cao
    return (uint32_t)byte_val;
}
// Ví dụ với byte_val = 0x8F (1000 1111):
//   • lb  trả về 0xFFFFFF8F (giá trị có dấu = -113)
//   • lbu trả về 0x0000008F (giá trị không dấu = +143)`
          },
          simSpotlight: 'Trên mô phỏng bên phải, bạn hãy bấm qua lại giữa hai nút **`lb`** và **`lbu`** tại cùng vị trí `offset = 6` để quan sát trực tiếp 6 chữ số Hex đầu tiên đổi giữa `FFFFFF` (mở rộng dấu) và `000000` (mở rộng 0).',
          simConfig: { mode: 'endian', title: 'So sánh lb (Sign-Ext) vs lbu (Zero-Ext)', preset: 'exam201_clc', op: 'lb', offset: 6, endian: 'big' },
          checkpoint: {
            question: 'Tại sao khi đọc một giá trị điểm ảnh màu RGB (nằm trong đoạn 0 đến 255) từ RAM, trình biên dịch C lại dùng `lbu` thay vì `lb`?',
            answer: 'Vì mọi giá trị màu từ `128` đến `255` đều có bit cao nhất (bit 7) bằng `1` (`0x80` đến `0xFF`). Nếu dùng `lb`, CPU sẽ thực hiện mở rộng dấu và biến chúng thành các số âm (`-128` đến `-1`), làm sai hoàn toàn mọi phép tính xử lý ảnh.'
          }
        },
        {
          phase: 'code',
          title: 'Cơ chế Gọi hàm & Đệ quy bằng Ngăn xếp (Stack `$sp`, `jal`, `jr $ra`)',
          connection: 'Trong một chương trình thực tế, hàm A thường gọi hàm B, hàm B lại gọi hàm C (hoặc một hàm đệ quy tự gọi chính nó nhiều lần). Vì CPU chỉ có đúng 32 thanh ghi dùng chung và duy nhất một thanh ghi địa chỉ trở về `$ra`, làm sao các hàm không ghi đè mất dữ liệu và đường quay về của nhau?',
          narrative: `Để giải quyết bài toán chia sẻ thanh ghi giữa các hàm lồng nhau, máy tính dành riêng một vùng nhớ trong RAM gọi là **Ngăn xếp (Stack)**. Ngăn xếp hoạt động theo nguyên tắc **Vào sau – Ra trước (LIFO — Last-In, First-Out)**, giống hệt một chồng đĩa: đĩa nào đặt lên sau cùng sẽ được lấy ra đầu tiên.

Trong kiến trúc MIPS, vùng nhớ Stack được bố trí ở phần địa chỉ cao của RAM và **phát triển ngược từ địa chỉ cao xuống địa chỉ thấp**:
- **Con trỏ đỉnh ngăn xếp (\`$sp\` — Stack Pointer):** Là thanh ghi luôn lưu địa chỉ của ô nhớ mới nhất nằm ở đỉnh Stack.
- **Khung ngăn xếp (Stack Frame):** Mỗi khi một hàm bắt đầu chạy và cần chỗ cất giữ thanh ghi cũ (như \`$ra\` hoặc \`$s0..$s7\`), nó sẽ **cấp phát (Push)** $k$ từ (bằng $4k$ byte) bằng cách **giảm \`$sp\` đi $4k$** (\`addi $sp, $sp, -4k\`), rồi dùng lệnh \`sw\` cất dữ liệu vào vùng vừa mở.
- **Lệnh gọi hàm \`jal Label\` (Jump and Link):** Khi hàm cha (Caller) gọi hàm con (Callee), lệnh \`jal\` thực hiện đồng thời hai thao tác: trước hết nó tự động lưu địa chỉ lệnh kế tiếp (\`PC + 4\`) vào thanh ghi \`$ra\` để đánh dấu đường quay về, sau đó nó nhảy con trỏ lệnh \`PC\` tới nhãn \`Label\` của hàm con.
- **Thu hồi (Pop) và quay về:** Trước khi hàm con kết thúc, nó dùng lệnh \`lw\` khôi phục lại toàn bộ các thanh ghi đã cất, **cộng trả \`$sp\` lên $4k$** để giải phóng Stack Frame, rồi gọi lệnh \`jr $ra\` (Jump Register) để gán \`PC = $ra\` và quay về đúng chỗ hàm cha đang dừng.`,
          codeBlock: {
            title: 'Mã MIPS hoàn chỉnh minh họa hàm đệ quy tính giai thừa fact(n) dùng Stack',
            lang: 'mips',
            code: `fact:
    addi $sp, $sp, -8     # 1. Cấp phát Stack Frame 8 byte (chỗ cho 2 thanh ghi)
    sw   $ra, 4($sp)      # 2. Cất địa chỉ quay về $ra (vì bên dưới có gọi đệ quy jal)
    sw   $a0, 0($sp)      # 3. Cất tham số n hiện tại vào Stack

    slti $t0, $a0, 1      # Kiểm tra điều kiện cơ sở: n < 1 ?
    beq  $t0, $zero, L1   # Nếu n >= 1 thì nhảy xuống nhánh gọi đệ quy L1
    addi $v0, $zero, 1    # Trường hợp cơ sở: trả về fact(0) = 1 trong $v0
    addi $sp, $sp, 8      # Giải phóng 8 byte Stack (chưa cần lw vì $a0, $ra chưa đổi)
    jr   $ra              # Trở về hàm đã gọi

L1: addi $a0, $a0, -1     # Chuẩn bị tham số mới (n - 1)
    jal  fact             # Gọi đệ quy fact(n - 1); lệnh này sẽ ghi đè $ra thành PC+4!
    lw   $a0, 0($sp)      # Khôi phục giá trị n ban đầu của tầng đệ quy này
    lw   $ra, 4($sp)      # Khôi phục địa chỉ quay về $ra ban đầu của tầng này
    addi $sp, $sp, 8      # Thu hồi 8 byte Stack Frame
    mul  $v0, $a0, $v0    # Tính kết quả: n * fact(n - 1)
    jr   $ra              # Quay về đúng hàm cha đã cất trong $ra`
          },
          simSpotlight: 'Bạn hãy bấm nút **`▶`** trên cửa sổ mô phỏng Stack bên phải để theo dõi từng bước giá trị của **`PC`**, **`$ra`** và **`$sp`** thay đổi như thế nào khi lệnh `jal` nhảy vào hàm con, cất/lấy dữ liệu trên Stack rồi dùng `jr $ra` trở về.',
          simConfig: { mode: 'stack', title: 'Mô phỏng Stack ($sp) & jal / jr $ra', step: 0 },
          checkpoint: {
            question: 'Điều gì sẽ xảy ra nếu một hàm có gọi hàm con bên trong (hàm không phải hàm lá) nhưng lại quên lưu `$ra` lên Stack trước khi thực hiện lệnh `jal`?',
            answer: 'Lệnh `jal` bên trong sẽ ghi đè thanh ghi `$ra` bằng địa chỉ lệnh nằm ngay sau chính nó. Khi hàm kết thúc và chạy `jr $ra`, CPU sẽ nhảy quay ngược lại vào giữa chính hàm đó, tạo ra một **vòng lặp vô tận** và không bao giờ quay về được hàm cha.'
          }
        },
        {
          phase: 'connect',
          title: 'Chế độ Định địa chỉ Nhánh (PC-Relative) & Nhảy (Pseudo-Direct)',
          connection: 'Ở bước 4, ta thấy các lệnh điều khiển luồng như `beq`, `j` và `jal` đều làm thay đổi thanh ghi `PC` (Program Counter — thanh ghi giữ địa chỉ lệnh đang chạy). Tuy nhiên, một lệnh MIPS chỉ rộng 32 bit nên không thể chứa trọn một địa chỉ đích 32 bit bên trong chính nó. MIPS giải quyết bài toán này như thế nào?',
          narrative: `Cách CPU tính ra địa chỉ của dữ liệu hoặc địa chỉ của lệnh đích từ các bit bên trong mã lệnh được gọi là **Chế độ định địa chỉ (Addressing Mode)**. Với lệnh rẽ nhánh và lệnh nhảy, MIPS tận dụng một đặc tính rất đẹp: **mọi lệnh MIPS đều dài đúng 4 byte**, nên 2 bit nhị phân cuối cùng của mọi địa chỉ lệnh hợp lệ luôn bằng \`00\`. Nhờ vậy, ta không cần tốn chỗ lưu 2 bit \`00\` này mà phần cứng sẽ tự động dịch trái 2 bit (tương đương nhân 4) khi tính địa chỉ.

1. **Định địa chỉ tương đối theo PC (PC-Relative Addressing — dùng cho \`beq\`, \`bne\`):**
   Các lệnh rẽ nhánh trong cấu trúc \`if/else\` hay vòng lặp \`for\` thường chỉ nhảy đến một vị trí nằm khá gần lệnh hiện tại. Do đó, thay vì lưu địa chỉ tuyệt đối 32 bit, lệnh chỉ cần lưu **khoảng cách tương đối** (tính bằng số lệnh, dài 16 bit có dấu) so với địa chỉ lệnh kế tiếp \`PC + 4\`:
   $$\\text{BranchTarget} = (PC + 4) + (\\text{SignExt}(\\text{imm}_{16}) \\ll 2)$$
   Với 16 bit có dấu, lệnh rẽ nhánh có tầm với từ $-2^{15}$ đến $+2^{15} - 1$ lệnh (tức khoảng $\\pm 128\\text{ KB}$) xung quanh \`PC + 4\`.

2. **Định địa chỉ Giả trực tiếp (Pseudo-Direct Addressing — dùng cho \`j\`, \`jal\`):**
   Lệnh nhảy không điều kiện cần tầm với rộng hơn để gọi các hàm nằm xa trong chương trình, nên nó dành hẳn 26 bit để lưu địa chỉ đích (tính theo từ). Phần cứng sẽ dịch trái 26 bit này thêm 2 bit \`00\` để được 28 bit, rồi **ghép 4 bit cao nhất của \`PC + 4\`** vào phía đầu để hoàn thiện địa chỉ 32 bit:
   $$\\text{JumpTarget} = \\{ (PC + 4)[31:28],\\; \\text{addr}_{26},\\; 00_2 \\}$$
   Cách này cho tầm với lên tới $2^{28} = 256\\text{ MB}$. Nếu cần nhảy vượt ra ngoài phạm vi 256 MB đó, CPU chỉ cần nạp địa chỉ 32 bit đầy đủ vào một thanh ghi rồi dùng lệnh \`jr $rs\`.`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Giải mẫu từng bước",
            title: "Ví dụ từng bước tính địa chỉ nhảy từ mã máy J-type (0x08090A0B tại PC = 0x40000080)",
            code: "**Bài toán:** Giải mã địa chỉ nhảy của lệnh máy J-type `0x08090A0B` nằm tại `PC = 0x40000080`:\n\n1. **Tính `PC + 4` và giữ 4 bit cao nhất:** `0x40000080 + 4 = 0x40000084` ⇒ 4 bit đầu là `0x4` (`0100₂`).\n2. **Tách trường mã lệnh `0x08090A0B`:** 6 bit đầu là `000010₂ = 2` (lệnh `j`), 26 bit sau là `addr26 = 0x0090A0B`.\n3. **Dịch trái 2 bit (nhân 4 để đổi sang byte):** `0x0090A0B << 2 = 0x024282C`.\n4. **Ghép 4 bit cao của `PC + 4` vào đầu:** `0x40000000 | 0x024282C` = **`0x4024282C`**."
          },
          simSpotlight: 'Hãy quan sát bộ giải mã 32-bit bên phải: nó đang tách trực tiếp mã máy `0x08090A0B` tại `PC = 0x40000080` thành lệnh `j` và tính ra đúng địa chỉ đích `0x4024282C`. Sang **Bài 3**, ta sẽ học chi tiết cách đóng gói mọi lệnh MIPS thành chuỗi 32 bit nhị phân!',
          simConfig: { mode: 'decoder', title: 'Giải mã lệnh j @ PC=0x40000080', hex: '0x08090A0B', pc: 0x40000080 },
          checkpoint: {
            question: 'Tại sao công thức tính địa chỉ đích của lệnh rẽ nhánh `beq` lại cộng khoảng cách offset vào `PC + 4` chứ không cộng trực tiếp vào `PC`?',
            answer: 'Bởi vì ngay trong bước đầu tiên khi nạp lệnh từ bộ nhớ (giai đoạn IF), mạch cộng của CPU đã tự động tăng `PC` lên `PC + 4` để trỏ sẵn sang lệnh kế tiếp. Vì vậy khi tới bước tính địa chỉ nhánh, giá trị sẵn có trên đường dây là `PC + 4`.'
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
      subtitle: 'Hiểu bản chất mã máy nhị phân, 3 khuôn dạng lệnh R/I/J và cách các đường dây bit nối thẳng vào phần cứng CPU.',
      duration: '~15 phút',
      objectives: [
        'Phân biệt Hợp ngữ (Assembly), Trình hợp dịch (Assembler) và Mã máy 32-bit (Machine Code).',
        'Hiểu triết lý kích thước lệnh cố định 32-bit và cấu trúc chi tiết của 3 khuôn dạng R-type, I-type, J-type.',
        'Thành thạo quy trình mã hóa và giải mã cho các trường hợp đặc biệt như dịch bit sll, nop và hằng số âm bù 2.',
        'Nắm được cách các trường bit từ mã lệnh 32-bit đi thẳng vào từng khối phần cứng của CPU.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Hợp ngữ, Mã máy & Tại sao MIPS chỉ có đúng 3 Khuôn dạng 32-bit?',
          connection: 'Ở Bài 2, chúng ta đã làm quen với các câu lệnh dễ đọc cho con người như `add $t0, $s1, $s2` hay `lw $t0, 32($s3)`. Tuy nhiên các mạch điện bên trong CPU không thể đọc được chữ cái — chúng chỉ xử lý được các tín hiệu điện áp thấp/cao tương ứng với bit `0` và bit `1`.',
          narrative: `Để phần cứng hiểu và chạy được chương trình, một công cụ phần mềm gọi là **Trình hợp dịch (Assembler)** sẽ dịch từng câu lệnh **Hợp ngữ (Assembly)** thành một chuỗi 32 bit nhị phân gọi là **Mã máy (Machine Code)** (thường được viết gọn dưới dạng 8 chữ số hệ thập lục phân Hex). Quá trình dịch từ hợp ngữ sang mã máy gọi là **Mã hóa (Encoding)**, còn quá trình đọc ngược từ mã máy ra hợp ngữ gọi là **Giải mã (Decoding)**.

Quy tắc chia 32 bit của một lệnh thành các ô mang ý nghĩa khác nhau được gọi là **Khuôn dạng lệnh (Instruction Format)**. Kiến trúc MIPS được xây dựng theo hai nguyên tắc thiết kế kinh điển: **"Đơn giản hóa tạo nên sự đều đặn"** và **"Thỏa hiệp hợp lý tạo nên thiết kế tốt"**:
- **Kích thước cố định 32 bit:** Mọi lệnh MIPS, dù đơn giản hay phức tạp, đều có chiều dài chính xác 32 bit (4 byte). Nhờ sự đều đặn này, CPU luôn biết chắc chắn lệnh kế tiếp nằm tại \`PC + 4\` mà không cần mạch giải mã độ dài phức tạp như kiến trúc x86.
- **Vị trí \`opcode\` cố định:** 6 bit đầu tiên (từ bit 31 đến bit 26) luôn là mã thao tác **\`opcode\`** giúp Khối điều khiển nhận biết ngay nhóm lệnh.
- **Cân bằng bằng đúng 3 khuôn dạng:**
  1. **Khuôn dạng R (R-type — Register):** Dành cho các lệnh chỉ thao tác trên thanh ghi (như \`add\`, \`sub\`, \`and\`, \`sll\`). Toàn bộ các lệnh R-type đều có \`opcode = 0\` và phân biệt phép toán cụ thể bằng 6 bit cuối \`funct\`.
  2. **Khuôn dạng I (I-type — Immediate):** Dành cho các lệnh cần mang theo một hằng số hoặc độ dời 16-bit đi kèm (như \`addi\`, \`lw\`, \`sw\`, \`beq\`).
  3. **Khuôn dạng J (J-type — Jump):** Dành cho lệnh nhảy không điều kiện (\`j\`, \`jal\`), dành trọn 26 bit sau cho địa chỉ đích.`,
          codeBlock: {
            lang: 'text',
            badge: "📐 Cấu trúc 32-bit",
            title: "Bản đồ phân chia 32 bit của 3 khuôn dạng chuẩn MIPS",
            code: "| Khuôn dạng | `31..26` (6b) | `25..21` (5b) | `20..16` (5b) | `15..11` (5b) | `10..6` (5b) | `5..0` (6b) | Lệnh tiêu biểu |\n|---|---|---|---|---|---|---|---|\n| **R-type** | `op = 0` | `rs` | `rt` | `rd` | `shamt` | `funct` | `add, sub, sll, jr` |\n| **I-type** | `op` | `rs` | `rt` | `immediate` (16 bit: `15..0`) | *(gộp)* | *(gộp)* | `addi, lw, sw, beq` |\n| **J-type** | `op` | `target address` (26 bit: `25..0`) | *(gộp)* | *(gộp)* | *(gộp)* | *(gộp)* | `j, jal` |\n\n> **Điểm thiết kế cực thông minh:** hai trường `rs` (`25:21`) và `rt` (`20:16`) nằm ở **cùng một vị trí cố định** trên cả R-type và I-type — nhờ đó CPU có thể bắt đầu đọc Register File ngay trong lúc Control Unit còn đang giải mã `opcode`!"
          },
          simSpotlight: 'Hãy quan sát 6 hộp màu tách bit của lệnh R-type `add $t0, $s1, $s2` (`0x02324020`) ở bên phải: bạn sẽ thấy rõ `opcode = 000000`, hai thanh ghi nguồn `rs = 17 ($s1)`, `rt = 18 ($s2)`, thanh ghi đích `rd = 8 ($t0)`, `shamt = 0` và `funct = 100000 (0x20)`.',
          simConfig: { mode: 'decoder', title: 'Khuôn dạng R-type: add $t0, $s1, $s2', hex: '0x02324020', pc: 0x00400000 },
          checkpoint: {
            question: 'Tại sao trong hợp ngữ ta viết thanh ghi đích trước (`add $rd, $rs, $rt`), nhưng trong mã máy 32-bit lại xếp `rs` và `rt` đứng trước `rd`?',
            answer: 'Cách sắp xếp này giữ cho vị trí của hai thanh ghi nguồn `rs` (`25:21`) và `rt` (`20:16`) trùng khớp hoàn toàn giữa khuôn dạng R-type và I-type, nhờ đó phần cứng có thể đọc sẵn giá trị thanh ghi song song với việc giải mã `opcode`.'
          }
        },
        {
          phase: 'build',
          title: 'Giải phẫu Trường `shamt` trong R-type: Phép dịch bit `sll` và Lệnh `nop`',
          connection: 'Khi quan sát lệnh `add` ở bước 1, bạn sẽ thấy trường 5 bit `shamt` (vị trí `10:6`) luôn mang giá trị `0`. Vậy tại sao nhà thiết kế MIPS lại dành riêng 5 bit cho trường này?',
          narrative: `**Phép dịch bit logic (Logical Shift)** là thao tác đẩy toàn bộ 32 bit của một thanh ghi sang trái hoặc sang phải một số vị trí nhất định, đồng thời điền các bit \`0\` vào chỗ trống vừa mở ra. Trong hệ nhị phân, dịch trái một số không dấu đi $k$ bit tương đương với việc **nhân số đó với $2^k$**, còn dịch phải đi $k$ bit tương đương với **chia nguyên cho $2^k$** — nhanh hơn phép nhân/chia thông thường rất nhiều lần!

Để chỉ định số vị trí cần dịch (từ \`0\` đến \`31\` vì thanh ghi có 32 bit), khuôn dạng R-type dành sẵn trường **\`shamt\` (Shift Amount)** rộng đúng 5 bit ($2^5 = 32$):
- Với lệnh dịch trái \`sll $rd, $rt, shamt\` (và tương tự với lệnh dịch phải \`srl\`), CPU lấy dữ liệu từ thanh ghi nguồn đặt ở trường **\`rt\`**, dịch đi \`shamt\` bit rồi ghi kết quả vào thanh ghi đích **\`rd\`**.
- **Lưu ý rất dễ nhầm:** Lệnh \`sll\` và \`srl\` sử dụng **\`rt\`** làm thanh ghi nguồn cần dịch, còn trường \`rs\` không dùng đến nên luôn mang giá trị \`00000\`.
- **Nguồn gốc thú vị của lệnh \`nop\` (No Operation):** Khi ta viết lệnh \`sll $zero, $zero, 0\`, cả 6 trường \`op, rs, rt, rd, shamt, funct\` đều bằng \`0\`, tạo nên từ mã máy \`0x00000000\`. Vì thanh ghi \`$zero\` không thể bị thay đổi, lệnh này không làm thay đổi bất kỳ trạng thái nào của máy tính, nên MIPS chọn chính \`0x00000000\` làm lệnh rỗng \`nop\` (dùng để tạo khoảng nghỉ trong Pipeline ở Bài 7).`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Ví dụ mã hóa",
            title: "Từng bước mã hóa lệnh dịch bit: sll $a1, $s0, 2",
            code: "**Đề bài:** Mã hóa lệnh dịch bit `sll $a1, $s0, 2` (biết `$a1 = $5`, `$s0 = $16`, `funct` của `sll` là `0x00`):\n\n- **`op` (6 bit):** `000000` (`0` — mọi lệnh R-type đều có `op = 0`).\n- **`rs` (5 bit):** `00000` (`0` — không dùng trong lệnh dịch bit `sll`).\n- **`rt` (5 bit):** `10000` (`16` — thanh ghi nguồn `$s0` cần dịch bit).\n- **`rd` (5 bit):** `00101` (`5` — thanh ghi đích `$a1` nhận kết quả).\n- **`shamt` (5 bit):** `00010` (`2` — dịch trái 2 bit, tương đương nhân 4).\n- **`funct` (6 bit):** `000000` (`0x00` — mã định danh lệnh `sll`).\n\n**Ghép đủ 32 bit:** `0000 0000 0001 0000 0010 1000 1000 0000₂` ⇒ đổi từng nhóm 4 bit sang Hex được **`0x00102880`**."
          },
          simSpotlight: 'Hãy kiểm chứng ngay bên phải: mã máy `0x00102880` được tách thành `rt = 16 ($s0)`, `rd = 5 ($a1)`, `shamt = 2`, `funct = 0x0 (sll)`. Bạn có thể gõ thử `0x00000000` vào ô Hex và bấm **Giải mã 32-bit** để xem lệnh `nop`.',
          simConfig: { mode: 'decoder', title: 'R-type dịch bit: sll $a1, $s0, 2', hex: '0x00102880', pc: 0x00400000 },
          checkpoint: {
            question: 'Trong mã máy 32-bit của lệnh `sll $t0, $s1, 4`, số hiệu của thanh ghi nguồn `$s1` được đặt ở trường `rs` hay trường `rt`?',
            answer: 'Đối với các lệnh dịch bit `sll` và `srl`, thanh ghi nguồn cần dịch luôn nằm ở trường **`rt` (`bits 20:16`)**, còn trường `rs` bằng `00000`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Khuôn dạng I-type & Cách mã hóa Hằng số âm 16-bit (`lw`, `addi`, `beq`)',
          connection: 'Khuôn dạng R-type chỉ thao tác giữa các thanh ghi với nhau. Tuy nhiên trong lập trình, ta thường xuyên cần cộng với một hằng số nhỏ (như `i = i + 1`) hoặc cộng độ dời địa chỉ mảng (như `lw $t0, -32($s1)`). Đó là lý do khuôn dạng I-type ra đời.',
          narrative: `Trong **khuôn dạng I-type (Immediate — hằng số tức thời)**, 16 bit cuối cùng (vốn là \`rd + shamt + funct\` ở R-type) được gộp lại thành một ô duy nhất gọi là **\`immediate\` (\`imm16\`)** để chứa trực tiếp một hằng số nguyên 16-bit có dấu (nằm trong miền từ \`-32768\` đến \`+32767\`).

Vì không còn trường \`rd\`, hai trường thanh ghi \`rs\` và \`rt\` đảm nhiệm vai trò linh hoạt tùy theo từng lệnh:
- Với các lệnh ghi kết quả vào thanh ghi như \`lw $rt, imm($rs)\` và \`addi $rt, $rs, imm\`: thanh ghi \`rs\` là nguồn (hoặc địa chỉ nền), còn **\`rt\` đóng vai trò là thanh ghi đích**.
- Với lệnh ghi ra RAM \`sw $rt, imm($rs)\`: \`rs\` là địa chỉ nền để tính vị trí ô nhớ, còn \`rt\` chứa dữ liệu cần đem ghi xuống RAM.
- Với lệnh so sánh rẽ nhánh \`beq $rs, $rt, offset\`: cả \`rs\` và \`rt\` đều là hai thanh ghi nguồn được đọc ra để so sánh bằng nhau.

**Cách mã hóa một hằng số âm 16-bit (như \`-32\`) bằng hệ Bù 2:**
Để biểu diễn số âm \`-32\` trên 16 bit, ta viết số dương \`+32\` ở dạng nhị phân 16 bit (\`0x0020\`), sau đó đảo toàn bộ bit \`0\` thành \`1\` và \`1\` thành \`0\` (thu được \`0xFFDF\`), rồi cộng thêm \`1\` để được kết quả cuối cùng là **\`0xFFE0\`**. Khi giải mã ngược lại, hễ thấy bit cao nhất (bit 15) của \`imm16\` bằng \`1\`, ta biết đó là số âm và tính được giá trị có dấu bằng \`imm16 - 65536\`.`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Ví dụ giải mã",
            title: "Quy trình giải mã lệnh I-type mang offset âm: 0x8E28FFE0",
            code: "**Đề bài:** Giải mã lệnh I-type mang offset âm `0x8E28FFE0`:\n\n- Đổi sang nhị phân 32 bit: `1000 1110 0010 1000 1111 1111 1110 0000₂`.\n- Tách theo khuôn dạng **I-type** (`6 | 5 | 5 | 16` bit):\n  - **`op`** = `100011₂ = 35 (0x23)` ⇒ lệnh **`lw`** (Load Word).\n  - **`rs`** = `10001₂ = 17` ⇒ thanh ghi nền **`$s1`**.\n  - **`rt`** = `01000₂ = 8` ⇒ thanh ghi đích **`$t0`**.\n  - **`imm16`** = `0xFFE0` (bit dấu = `1`) ⇒ giá trị bù 2 có dấu $= \\text{0xFFE0} - \\text{0x10000} = \\mathbf{-32}$.\n\n**Kết quả hợp ngữ MIPS:** **`lw $t0, -32($s1)`**"
          },
          simSpotlight: 'Hãy quan sát khung giải mã `0x8E28FFE0` bên phải: ô màu xanh lá `immediate (16-bit)` hiển thị đồng thời chuỗi nhị phân `1111111111100000`, giá trị có dấu **`-32`** và mã Hex `0xFFE0` cùng bảng tín hiệu điều khiển của lệnh `lw`.',
          simConfig: { mode: 'decoder', title: 'I-type offset âm: lw $t0, -32($s1)', hex: '0x8E28FFE0', pc: 0x00400000 },
          checkpoint: {
            question: 'Tại sao lệnh `lw $t0, -32($s1)` lại có tín hiệu `RegDst = 0`, trong khi lệnh `add $t0, $s1, $s2` có `RegDst = 1`?',
            answer: 'Bởi vì bộ chọn `RegDst` quyết định thanh ghi nào được ghi kết quả: khi `RegDst = 0`, CPU chọn trường `rt` (`bits 20:16`, dùng cho I-type như `lw`/`addi`); khi `RegDst = 1`, CPU chọn trường `rd` (`bits 15:11`, dùng cho R-type như `add`).'
          }
        },
        {
          phase: 'code',
          title: 'Kỹ thuật Mặt nạ Bit (Bit-Masking) để Giải mã Lệnh bằng Phần mềm',
          connection: 'Sau khi hiểu cách tách từng nhóm bit bằng tay, hãy xem chính các phần mềm giải mã (Disassembler) và trình mô phỏng CPU sử dụng phép toán bit như thế nào để đọc hiểu bất kỳ mã máy 32-bit nào.',
          narrative: `**Mặt nạ bit (Bit-Masking)** là kỹ thuật sử dụng phép dịch bit kết hợp với phép logic \`AND\` (\`&\`) để trích xuất chính xác một đoạn bit mong muốn nằm ở giữa một từ 32-bit mà không bị ảnh hưởng bởi các bit xung quanh.

Cụ thể, để tách một trường dữ liệu có độ dài $k$ bit bắt đầu tại vị trí bit $b$ từ một từ 32-bit \`word\`, ta thực hiện đúng 2 thao tác:
1. **Dịch phải không dấu (\`word >>> b\`):** Đẩy đoạn bit cần lấy trượt xuống sát lề phải (vị trí bit 0).
2. **Che mặt nạ (\`& ((1 << k) - 1)\`):** Phép \`AND\` với $k$ bit \`1\` liên tiếp sẽ giữ nguyên đúng $k$ bit vừa trượt xuống và xóa toàn bộ các bit cao thừa phía bên trái về \`0\`. Chẳng hạn, lấy 6 bit \`opcode\` dùng mặt nạ \`0x3F\` (\`111111₂\`), lấy 5 bit thanh ghi dùng mặt nạ \`0x1F\` (\`11111₂\`).

**Ví dụ áp dụng với lệnh rẽ nhánh lùi \`0x124BFFFC\` (\`beq $s2, $t3, -4\`):**
Khi tách 16 bit cuối, ta thu được \`imm16 = 0xFFFC\`, tương ứng giá trị có dấu là \`-4\` lệnh. Nếu lệnh này nằm tại \`PC = 0x00400000\`, địa chỉ đích khi nhánh được chọn là:
$$\\text{BranchTarget} = \\texttt{0x00400004} + (-4 \\times 4) = \\texttt{0x00400004} - \\texttt{0x10} = \\texttt{0x003FFFF4}$$
Nhờ offset âm, CPU có thể nhảy quay ngược lên đầu vòng lặp.`,
          codeBlock: {
            title: 'Thuật toán giải mã lệnh MIPS 32-bit hoàn chỉnh bằng Bit-Masking',
            lang: 'javascript',
            code: `function decodeMIPS32(word, pc = 0x00400000) {
  const opcode = (word >>> 26) & 0x3F; // Tách 6 bit cao nhất (31:26)
  const rs     = (word >>> 21) & 0x1F; // Tách 5 bit rs (25:21)
  const rt     = (word >>> 16) & 0x1F; // Tách 5 bit rt (20:16)

  if (opcode === 0) {                  // Khuôn dạng R-type
    const rd    = (word >>> 11) & 0x1F;
    const shamt = (word >>> 6)  & 0x1F;
    const funct = word & 0x3F;
    return { format: 'R', rs, rt, rd, shamt, funct };
  }
  if (opcode === 2 || opcode === 3) {  // Khuôn dạng J-type (j hoặc jal)
    const addr26 = word & 0x03FFFFFF;
    const target = (((pc + 4) & 0xF0000000) | (addr26 << 2)) >>> 0;
    return { format: 'J', opcode, addr26, target };
  }
  // Khuôn dạng I-type: tách 16 bit cuối và mở rộng dấu lên số nguyên có dấu
  const imm16 = word & 0xFFFF;
  const immSigned = (imm16 & 0x8000) ? (imm16 - 0x10000) : imm16;
  const branchTarget = (pc + 4 + (immSigned << 2)) >>> 0;
  return { format: 'I', opcode, rs, rt, imm16, immSigned, branchTarget };
}`
          },
          simSpotlight: 'Hãy kiểm tra ngay kết quả bên phải: mã `0x124BFFFC` (câu thi trong Practice Test 115) được giải mã ra `beq $s2, $t3, -4`, kèm khung màu vàng tính rõ địa chỉ nhánh `(PC + 4) + (-4 × 4) = 0x003FFFF4`.',
          simConfig: { mode: 'decoder', title: 'Giải mã beq nhánh ngược: 0x124BFFFC', hex: '0x124BFFFC', pc: 0x00400000 },
          checkpoint: {
            question: 'Nếu một lệnh `beq` có trường `imm16 = 0xFFFF` (giá trị có dấu bằng `-1`) và điều kiện bằng nhau thỏa mãn (Taken), thì CPU sẽ nhảy đến địa chỉ nào?',
            answer: 'Áp dụng công thức $\\text{BranchTarget} = (PC + 4) + (-1 \\times 4) = PC$. Khi đó CPU sẽ nhảy trở lại **chính lệnh `beq` đó**, tạo ra một vòng lặp vô tận tại chỗ.'
          }
        },
        {
          phase: 'connect',
          title: 'Giải mã bằng Phần cứng: Từ 32 dây đồng vào thẳng kiến trúc CPU',
          connection: 'Trong phần mềm ta phải viết phép dịch bit để tách từng trường của lệnh. Nhưng bên trong con chip CPU thật, việc giải mã này còn nhanh và đơn giản hơn gấp nhiều lần!',
          narrative: `Trong mạch điện phần cứng, **Giải mã lệnh (Hardware Instruction Decoding)** không cần chạy bất kỳ câu lệnh hay vòng lặp dịch bit nào cả. Ngõ ra của bộ nhớ lệnh (**Instruction Memory**) đơn giản là một bó gồm **32 sợi dây dẫn điện song song** mang tín hiệu \`Inst[31:0]\`, và các kỹ sư chỉ việc **rẽ nhánh trực tiếp từng nhóm dây** nối cứng đến đúng các khối phần cứng cần dùng:
- **6 sợi dây \`Inst[31:26]\` (\`opcode\`):** được đưa thẳng vào **Khối điều khiển chính (Main Control Unit)** để xác định đây là lệnh gì và bật/tắt các tín hiệu điều khiển tương ứng.
- **5 sợi dây \`Inst[25:21]\` (\`rs\`):** nối trực tiếp vào cổng đọc thứ nhất (\`Read Register 1\`) của Tập thanh ghi.
- **5 sợi dây \`Inst[20:16]\` (\`rt\`):** vừa nối vào cổng đọc thứ hai (\`Read Register 2\`) của Tập thanh ghi, vừa nối vào ngõ vào \`0\` của bộ chọn thanh ghi đích (\`RegDst\`).
- **5 sợi dây \`Inst[15:11]\` (\`rd\`):** nối vào ngõ vào \`1\` của bộ chọn thanh ghi đích (\`RegDst\`).
- **16 sợi dây \`Inst[15:0]\` (\`immediate\`):** đưa vào khối **Sign-Extend** để mở rộng dấu thành 32 dây.
- **6 sợi dây \`Inst[5:0]\` (\`funct\`):** nối thẳng xuống bộ **ALU Control** để chọn đúng phép toán cộng, trừ, AND, OR hay SLT cho ALU.

Nhờ nối dây cố định như vậy, việc "tách bit" diễn ra gần như tức thời (0 chu kỳ). Ở **Bài 4**, ta sẽ tìm hiểu cách khối ALU thực hiện các phép toán số học trên dữ liệu, trước khi lắp ráp hoàn chỉnh CPU ở **Bài 5**!`,
          codeBlock: {
            title: 'Mô tả bằng Verilog: tách trường lệnh trong phần cứng chỉ đơn giản là chia dây!',
            lang: 'verilog',
            code: `wire [5:0]  opcode = inst[31:26]; // 6 dây nối vào Main Control Unit
wire [4:0]  rs     = inst[25:21]; // 5 dây nối vào cổng đọc 1 của Register File
wire [4:0]  rt     = inst[20:16]; // 5 dây nối vào cổng đọc 2 & ngõ vào 0 của MUX RegDst
wire [4:0]  rd     = inst[15:11]; // 5 dây nối vào ngõ vào 1 của MUX RegDst
wire [15:0] imm16  = inst[15:0];  // 16 dây nối vào khối Sign-Extend (16 -> 32 bit)
wire [5:0]  funct  = inst[5:0];   // 6 dây nối xuống khối ALU Control`
          },
          simSpotlight: 'Hãy nhìn vào sơ đồ SVG Datapath bên phải (đang tô sáng riêng giai đoạn **`ID`** của lệnh `lw $s0, 100($s2)`): bạn sẽ thấy trực tiếp bó dây từ khối `Instruction Memory` chia nhánh đồng thời sang `Control`, `Registers` và `Sign-Extend`.',
          simConfig: { mode: 'single-cycle', title: 'Đường dây giải mã 32-bit trong tầng ID', code: 'lw $s0, 100($s2)', regPreset: '2x', stage: 'ID' },
          checkpoint: {
            question: 'Trong giai đoạn giải mã (ID), phần cứng có phải chờ Main Control giải mã xong `opcode` rồi mới gửi địa chỉ `rs` và `rt` vào Register File để đọc thanh ghi không?',
            answer: '**Không cần!** Vì các dây `Inst[25:21]` và `Inst[20:16]` được nối cứng trực tiếp vào Register File, quá trình đọc hai thanh ghi diễn ra **song song cùng lúc** với việc Control Unit giải mã `opcode`, giúp tiết kiệm thời gian cho tầng ID.'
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
      subtitle: 'Hiểu từ gốc cách máy tính biểu diễn số âm, phát hiện tràn số, thực hiện mạch nhân/chia phần cứng và biểu diễn số thực IEEE 754.',
      duration: '~18 phút',
      objectives: [
        'Hiểu định nghĩa hệ số Bù 2, lý do ALU chỉ cần một mạch cộng duy nhất và quy tắc phát hiện Tràn số (Overflow).',
        'Hiểu rõ nguyên lý từng vòng lặp của Phần cứng Nhân dịch bit (Shift-Add) và Chia phục hồi (Restoring Division).',
        'Ghi nhớ chính xác quy ước lưu kết quả vào cặp thanh ghi HI / LO của lệnh mult và div.',
        'Nắm vững cấu trúc chuẩn số thực IEEE 754 (32-bit Single & 64-bit Double) cùng các trạng thái đặc biệt 0, ±∞, NaN.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Số nguyên Bù 2 là gì? — Bản chất Phép trừ & Tràn số (Overflow)',
          connection: 'Bên trong máy tính chỉ có các bit `0` và `1`, không hề có ký hiệu dấu cộng `+` hay dấu trừ `-`. Vậy làm thế nào máy tính vừa biểu diễn được số âm, vừa thực hiện phép cộng và trừ nhanh nhất trên mạch điện?',
          narrative: `**Hệ số Bù 2 (Two's Complement)** là quy ước chuẩn trên hầu hết mọi máy tính hiện đại để biểu diễn số nguyên có dấu bằng $n$ bit. Điểm đặc biệt của hệ bù 2 là **bit cao nhất bên trái (MSB)** đóng vai trò bit dấu và mang **trọng số âm $-2^{n-1}$**, trong khi các bit còn lại vẫn mang trọng số dương bình thường. Nhờ vậy, $n$ bit biểu diễn được dải giá trị từ $-2^{n-1}$ đến $+2^{n-1} - 1$ (chẳng hạn 8-bit chứa từ \`-128\` đến \`+127\`; 32-bit chứa từ $-2^{31}$ đến $+2^{31} - 1$).

Ưu điểm tuyệt vời nhất của Bù 2 là **số đối của $B$ bằng đảo bit của $B$ cộng thêm 1** ($-B = \\overline{B} + 1$). Nhờ đó, **phép trừ biến hoàn toàn thành phép cộng**: $A - B = A + \\overline{B} + 1$. Phần cứng ALU không cần thiết kế mạch trừ riêng mà chỉ cần dùng chung một mạch cộng nhị phân duy nhất!

**Khái niệm Tràn số (Overflow):**
Vì thanh ghi chỉ có độ rộng hữu hạn $n$ bit, **tràn số** xảy ra khi kết quả toán học đúng của phép tính **vượt ra ngoài miền biểu diễn** $[-2^{n-1},\\; 2^{n-1} - 1]$, làm kết quả lưu được bị sai lệch và đảo dấu vô lý. Bạn chỉ cần nhớ hai quy tắc rất logic sau:
- **Với phép cộng $A + B$:** Cộng hai số **khác dấu** thì **không bao giờ tràn** (vì tổng luôn nằm giữa hai số). Phép cộng chỉ bị tràn khi ta cộng **hai số cùng dấu mà kết quả lại bị đảo ngược dấu** — tức $(+) + (+) = (-)$ hoặc $(-) + (-) = (+)$.
- **Với phép trừ $A - B$:** Trừ hai số **cùng dấu** thì **không bao giờ tràn**. Phép trừ chỉ bị tràn khi ta trừ **hai số khác dấu mà kết quả ngược dấu với số bị trừ $A$** — tức $(+) - (-) = (-)$ hoặc $(-) - (+) = (+)$.

Trong tập lệnh MIPS, nhóm lệnh \`add\`, \`addi\`, \`sub\` sẽ **báo ngoại lệ (Exception)** khi xảy ra tràn số; còn nhóm \`addu\`, \`addiu\`, \`subu\` sẽ **bỏ qua tràn số** (ngôn ngữ C thường dùng nhóm này vì C không tự ném ngoại lệ khi tràn số nguyên).`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Ví dụ tràn số",
            title: "Ví dụ minh họa Tràn số 8-bit bù 2: (+80) + (+60) = +140 vượt quá +127",
            code: "Xét phép cộng 2 số dương 8-bit bù 2 (phạm vi biểu diễn hợp lệ là $[-128, +127]$):\n\n- `+80` = `0101 0000₂` *(bit dấu = `0` → số dương)*\n- `+60` = `0011 1100₂` *(bit dấu = `0` → số dương)*\n- **Tổng nhị phân:** `1000 1100₂` *(bit dấu bị bật lên `1` → máy tính hiểu nhầm là **`-116`** thay vì `+140`!)*\n\n> **Dấu hiệu phát hiện bằng phần cứng:** hai số dương cộng nhau nhưng kết quả ra số âm — tương đương $\\text{CarryIn}_{\\text{dấu}} = 1$, $\\text{CarryOut}_{\\text{dấu}} = 0 \\Rightarrow 1 \\oplus 0 = 1$ (**Overflow!**)."
          },
          simSpotlight: 'Hãy quan sát khung mô phỏng ngay bên dưới đang tính phép cộng 8-bit `(+80) + (+60)` và báo động đỏ **TRÀN SỐ** (`lưu được -116` thay vì `+140`). Bạn có thể bấm các nút chọn phía dưới để thử ngay `(-90) - (-40)` (an toàn) hay `(-80) + (-60)` (tràn âm)!',
          simConfig: { mode: 'arith', title: 'Tràn số Bù 2 8-bit: (+80) + (+60)', a: 80, b: 60, op: 'add', bits: 8 },
          checkpoint: {
            question: 'Trong hệ số nguyên có dấu 8-bit bù 2 (miền từ `-128` đến `+127`), phép trừ `(-90) - (-40)` có gây ra tràn số không?',
            answer: '**Không bị tràn!** Quy tắc cho biết hai số cùng dấu trừ nhau không bao giờ tràn số; về mặt toán học, `(-90) - (-40) = -50`, nằm hoàn toàn trong miền `[-128, +127]`.'
          }
        },
        {
          phase: 'build',
          title: 'Mạch Nhân dịch bit (Shift-Add Multiplier) & Thanh ghi HI / LO',
          connection: 'Phép cộng và phép trừ chỉ mất một chu kỳ trong ALU. Nhưng khi nhân hai số 32-bit, kết quả có thể rộng tới **64 bit** (vượt quá kích thước một thanh ghi thường) và phần cứng phải thực hiện quy trình nhân lặp lại từng bit.',
          narrative: `Để hiểu cách CPU nhân hai số nhị phân, hãy nhớ lại cách bạn đặt tính nhân hai số bằng tay ở tiểu học: ta lấy từng chữ số của **số nhân (Multiplier)** từ phải sang trái nhân với **số bị nhân (Multiplicand)**, mỗi hàng dịch sang trái một cột rồi cộng dồn vào kết quả (**Product**). Trong hệ nhị phân, mọi chữ số chỉ là \`0\` hoặc \`1\`, nên thao tác "nhân" ở mỗi hàng trở nên cực kỳ đơn giản: nếu bit số nhân là \`1\` thì cộng số bị nhân vào tích, còn nếu là \`0\` thì bỏ qua!

**Phần cứng Nhân dịch bit (Shift-Add Multiplier — Ch3 Slide 7–11)** hiện thực hóa đúng quy trình đó trong **$n$ vòng lặp** cho hai số $n$-bit:
- **Chuẩn bị trước khi lặp:** Ta đặt thanh ghi \`Product = 0\` (rộng $2n$ bit để chứa đủ kết quả nhân), nạp số bị nhân vào nửa thấp của thanh ghi \`Multiplicand\` (rộng $2n$ bit), và nạp số nhân vào thanh ghi \`Multiplier\` ($n$ bit).
- **Trong mỗi vòng lặp (từ vòng 1 đến vòng $n$):**
  1. Kiểm tra bit phải nhất **\`Multiplier[0]\`**: nếu bit này bằng \`1\`, mạch cộng sẽ cộng \`Multiplicand\` vào \`Product\`; nếu bằng \`0\`, giữ nguyên \`Product\`.
  2. **Dịch trái \`Multiplicand\` đi 1 bit** (\`<< 1\`), tương ứng với việc đẩy hàng tích riêng kế tiếp sang trái một cột.
  3. **Dịch phải \`Multiplier\` đi 1 bit** (\`>> 1\`) để đưa bit tiếp theo xuống vị trí \`0\` chuẩn bị cho vòng sau.

**Trong kiến trúc MIPS 32-bit:** Vì tích của hai thanh ghi 32-bit dài tới 64 bit, lệnh \`mult $rs, $rt\` không ghi vào tập 32 thanh ghi thường mà cất vào **hai thanh ghi chuyên dụng 32-bit**: 32 bit cao lưu ở **\`HI\`** và 32 bit thấp lưu ở **\`LO\`**. Muốn đem kết quả ra dùng, chương trình gọi lệnh \`mfhi\` (Move From HI) hoặc \`mflo\` (Move From LO).`,
          codeBlock: {
            title: 'Thuật toán mô phỏng Phần cứng Nhân dịch bit 4-bit (Shift-Add Multiplier)',
            lang: 'javascript',
            code: `function hardwareMultiply4Bit(multiplicand, multiplier) {
  let prod   = 0;                 // Thanh ghi tích 8-bit khởi tạo bằng 0
  let mcand  = multiplicand & 0xF; // Số bị nhân đặt ở 4 bit thấp của thanh ghi 8-bit
  let mplier = multiplier   & 0xF; // Số nhân 4-bit

  for (let iter = 1; iter <= 4; iter++) {
    if (mplier & 1) {       // Bước 1: Nếu bit cuối của Multiplier là 1
      prod += mcand;        //         thì cộng Multiplicand vào Product
    }
    mcand  <<= 1;           // Bước 2: Dịch trái Multiplicand 1 bit
    mplier >>>= 1;          // Bước 3: Dịch phải Multiplier 1 bit
  }
  return prod;              // Ví dụ: 2 (0010₂) × 3 (0011₂) => prod = 6 (0000 0110₂)
}`
          },
          simSpotlight: 'Hãy quan sát bảng chạy từng vòng ở bên phải cho phép nhân **2 × 3** (`0010 × 0011`): ở Vòng 1 và Vòng 2, vì `Multiplier[0] = 1` nên phần cứng thực hiện cộng `Product += Multiplicand`; còn ở Vòng 3 và Vòng 4, vì `Multiplier[0] = 0` nên chỉ dịch bit mà không cộng.',
          simConfig: { mode: 'mult-hw', title: 'Phần cứng Nhân Shift-Add 4-bit (2 × 3)', a: 2, b: 3, hwMode: 'mul' },
          checkpoint: {
            question: 'Nếu dùng mạch Shift-Add tuần tự để nhân hai số nguyên 32-bit không dấu, phần cứng cần lặp bao nhiêu vòng và thanh ghi Product phải có độ rộng tối thiểu bao nhiêu bit?',
            answer: 'Phần cứng cần lặp đúng **32 vòng** (mỗi vòng xử lý 1 bit của số nhân) và thanh ghi `Product` phải rộng ít nhất **64 bit** (tương ứng cặp thanh ghi `HI` và `LO` trong MIPS).'
          }
        },
        {
          phase: 'mechanism',
          title: 'Thuật toán Chia Phục hồi (Restoring Division) & Lệnh `div`',
          connection: 'Phép chia là phép toán ngược lại của phép nhân. Nếu nhân là cộng dồn và dịch trái số bị nhân, thì trong phần cứng, phép chia được thực hiện bằng cách **trừ thử và dịch phải số chia**.',
          narrative: `Khi chia bằng tay trên giấy, ta nhìn bằng mắt xem số bị chia có lớn hơn số chia hay không rồi mới trừ. Tuy nhiên, mạch điện tử không có "mắt nhìn" mà phải **cứ thử trừ trước rồi kiểm tra dấu kết quả**: nếu kết quả bị âm nghĩa là trừ bị quá tay và phải cộng trả lại như cũ. Chính thao tác "cộng trả lại" đó tạo nên tên gọi **Thuật toán Chia Phục hồi (Restoring Division — Ch3 Slide 14–19)**.

Với hai số nguyên không dấu $n$-bit (số bị chia $A$, số chia $B$), mạch chia hoạt động qua **$n + 1$ vòng lặp**:
- **Chuẩn bị trước khi lặp:** Đặt thanh ghi \`Remainder = A\` (nửa thấp của thanh ghi $2n$-bit), đặt số chia vào **nửa cao** (\`Divisor = B << n\`), và đặt thương \`Quotient = 0\`.
- **Trong mỗi vòng lặp (từ vòng 1 đến vòng $n + 1$):**
  1. **Trừ thử:** Tính \`Remainder = Remainder - Divisor\`.
  2. **Kiểm tra dấu của \`Remainder\`:**
     - Nếu \`Remainder >= 0\`, nghĩa là trừ được! Ta dịch trái \`Quotient\` đi 1 bit và đẩy bit mới bằng **\`1\`** vào cuối.
     - Nếu \`Remainder < 0\`, nghĩa là số chia lớn hơn phần dư hiện tại. Ta phải **phục hồi lại phần dư cũ** bằng cách cộng trả \`Remainder = Remainder + Divisor\`, sau đó dịch trái \`Quotient\` đi 1 bit và đẩy bit **\`0\`** vào cuối.
  3. **Dịch phải \`Divisor\` đi 1 bit** (\`>> 1\`) để chuẩn bị cho bước tiếp theo.

**Quy ước bắt buộc phải nhớ của lệnh \`div $rs, $rt\` trong MIPS:**
Sau khi chia xong, MIPS luôn cất **Thương (Quotient)** vào thanh ghi **\`LO\`** (đọc bằng \`mflo\`) và cất **Số dư (Remainder)** vào thanh ghi **\`HI\`** (đọc bằng \`mfhi\`).`,
          codeBlock: {
            title: 'Thuật toán Chia Phục hồi 4-bit (Restoring Division — ví dụ 7 ÷ 2)',
            lang: 'javascript',
            code: `function restoringDivision4Bit(dividend, divisor) {
  let rem  = dividend & 0xF;       // Khởi tạo Remainder bằng số bị chia (4 bit thấp)
  let div  = (divisor & 0xF) << 4; // Đặt Divisor vào 4 bit cao của thanh ghi 8-bit
  let quot = 0;

  for (let iter = 1; iter <= 5; iter++) { // Lặp đúng n + 1 = 5 vòng
    rem = rem - div;                      // Bước 1: Trừ thử
    if (rem >= 0) {
      quot = (quot << 1) | 1;             // Trừ thành công -> đẩy bit 1 vào Thương
    } else {
      rem  = rem + div;                   // Bị âm -> PHỤC HỒI (cộng trả lại Divisor)
      quot = (quot << 1) | 0;             // Đẩy bit 0 vào Thương
    }
    div >>>= 1;                           // Bước 3: Dịch phải Divisor 1 bit
  }
  return { quotient: quot, remainder: rem }; // Kết quả 7 ÷ 2 => LO = 3, HI = 1
}`
          },
          simSpotlight: 'Hãy quan sát bảng 5 vòng lặp cho phép chia **7 ÷ 2** bên phải: ở những vòng mà phép trừ thử cho kết quả âm, bảng tô nổi thao tác **Phục hồi (Restore)** cộng trả lại `Divisor`, và kết thúc chính xác với Thương `LO = 3`, Số dư `HI = 1`.',
          simConfig: { mode: 'mult-hw', title: 'Phần cứng Chia Phục hồi 4-bit (7 ÷ 2)', a: 7, b: 2, hwMode: 'div' },
          checkpoint: {
            question: 'Sau khi CPU thực thi lệnh `div $t0, $t1` với `$t0 = 17` và `$t1 = 5`, giá trị nằm trong hai thanh ghi `LO` và `HI` lần lượt là bao nhiêu?',
            answer: 'Vì $17 = 5 \\times 3 + 2$, nên thanh ghi **`LO` (Thương)** chứa giá trị **`3`**, còn thanh ghi **`HI` (Số dư)** chứa giá trị **`2`**.'
          }
        },
        {
          phase: 'code',
          title: 'Số thực Dấu phẩy động là gì? — Kiến trúc Chuẩn IEEE 754',
          connection: 'Số nguyên 32-bit chỉ biểu diễn được các số tròn trong khoảng $\\pm 2 \\times 10^9$. Nó hoàn toàn bó tay trước các số lẻ như `12.625`, số rất nhỏ như khối lượng electron ($9.1 \\times 10^{-31}$) hay số rất lớn như khoảng cách thiên văn. Vì vậy máy tính cần cách biểu diễn **Số thực dấu phẩy động**.',
          narrative: `**Số dấu phẩy động (Floating-Point Number)** thực chất là cách viết **ký hiệu khoa học trong hệ nhị phân**. Trong hệ thập phân, ta viết $1250 = 1.25 \\times 10^3$; tương tự, trong hệ nhị phân, ta dịch dấu phẩy để mọi số khác 0 đều có đúng một chữ số \`1\` đứng trước dấu phẩy: $1100.101_2 = 1.100101_2 \\times 2^3$. Vì dấu phẩy có thể "trôi nổi" sang trái hoặc phải tùy vào số mũ $2^e$, ta gọi đây là số dấu phẩy động.

Để mọi máy tính trên thế giới hiểu thống nhất một số thực nhị phân, tổ chức IEEE ban hành **chuẩn IEEE 754**, mã hóa số thực chuẩn hóa thành 3 trường bit theo công thức:
$$V = (-1)^{S} \\times (1.\\text{Fraction})_2 \\times 2^{E - \\text{Bias}}$$

Trong đó:
- **Dấu $S$ (Sign):** \`0\` là số dương, \`1\` là số âm.
- **Số mũ lệch $E$ (Biased Exponent):** Là số mũ thực $e$ đã được cộng thêm một hằng số dương gọi là **Bias** ($E = e + \\text{Bias}$).
- **Phần định trị $F$ (Fraction / Mantissa):** Chứa các bit đứng sau dấu phẩy.

| Chuẩn IEEE 754 | Dấu ($S$) | Số mũ ($E$) | Phần trị ($F$) | Hằng số Bias |
|---|---:|---:|---:|---:|
| **Single Precision (32-bit / \`float\`)** | 1 bit (\`31\`) | 8 bit (\`30:23\`) | 23 bit (\`22:0\`) | **127** |
| **Double Precision (64-bit / \`double\`)** | 1 bit (\`63\`) | 11 bit (\`62:52\`) | 52 bit (\`51:0\`) | **1023** |

**Hai thiết kế rất thông minh của chuẩn IEEE 754:**
1. **Bit ẩn \`1.\` (Implicit Leading 1):** Vì mọi số nhị phân chuẩn hóa khác 0 đều chắc chắn bắt đầu bằng \`1.\`, chuẩn IEEE 754 quy ước ngầm số \`1\` này mà **không cần lưu vào bộ nhớ**, giúp ta tiết kiệm và tăng thêm miễn phí 1 bit độ chính xác.
2. **Dùng số mũ cộng \`Bias\` thay vì Bù 2:** Khi cộng thêm \`127\` (hoặc \`1023\`), mọi số mũ âm lẫn dương đều trở thành số nguyên không dấu tăng dần từ \`1\` đến \`254\`. Nhờ vậy phần cứng có thể so sánh hai số thực dương nhanh chóng bằng **chính mạch so sánh số nguyên không dấu**!`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Giải mẫu 4 bước",
            title: "Quy trình 4 bước chuyển đổi số thực 12.625 sang chuẩn IEEE 754 32-bit",
            code: "**Bài toán:** Biểu diễn số thực **$12.625$** theo chuẩn **IEEE 754 Single Precision (32-bit)**:\n\n1. **Đổi riêng phần nguyên và phần lẻ sang nhị phân:**\n   - Phần nguyên: $12 = 8 + 4 = \\mathbf{1100_2}$.\n   - Phần lẻ: $0.625 = 0.5 + 0.125 = \\mathbf{0.101_2} \\Rightarrow 12.625 = \\mathbf{1100.101_2}$.\n2. **Chuẩn hóa về dạng $1.\\text{xxxx}_2 \\times 2^e$** (dịch dấu phẩy sang trái 3 hàng):\n   - $1100.101_2 = 1.100101_2 \\times 2^{+3} \\Rightarrow$ số mũ thực $e = 3$, phần định trị `F = 100101000...0` (đủ 23 bit).\n3. **Tính trường Exponent đã cộng Bias = 127:**\n   - $E = e + 127 = 3 + 127 = 130 = \\mathbf{10000010_2}$ (8 bit).\n4. **Ghép `S (1b) | E (8b) | F (23b)` rồi gom 4 bit đổi sang Hex:**\n   - `0 | 10000010 | 10010100000000000000000`\n   - `0100 0001 0100 1010 0000 0000 0000 0000₂` = **`0x414A0000`**."
          },
          simSpotlight: 'Hãy quan sát 3 khối màu tách bit `Sign | Exponent | Fraction` của số `12.625` (`0x414A0000`) ở bên phải. Bạn có thể bấm nhanh các nút **`0x40C80000`** (`6.25`) hay **`20.0`** để xem trường Exponent và Fraction biến đổi trực quan.',
          simConfig: { mode: 'ieee754', title: 'Chuẩn IEEE 754 32-bit: 12.625', precision: 32, decimal: 12.625 },
          checkpoint: {
            question: 'Một số IEEE 754 Single Precision (32-bit) có `S = 1`, `E = 129 (10000001₂)` và `F = 1000...0₂` (chỉ có bit đầu của F bằng 1). Giá trị thập phân của nó là bao nhiêu?',
            answer: 'Ta tính số mũ thực $e = 129 - 127 = 2$. Phần định trị có bit ẩn `1.` là $(1.1)_2 = 1 + 0.5 = 1.5$. Vì bit dấu `S = 1` là số âm, giá trị thập phân là $V = -1.5 \\times 2^2 = -6.0$.'
          }
        },
        {
          phase: 'connect',
          title: 'Các Trạng thái Đặc biệt (`0`, `±∞`, `NaN`, Dưới chuẩn) & FPU',
          connection: 'Ở bước 4 ta thấy công thức chuẩn hóa luôn mặc định có bit ẩn `1.` phía trước. Vậy câu hỏi đặt ra là: làm sao biểu diễn được đúng số `0.0`, và phần mềm sẽ xử lý kết quả của phép chia `1.0 / 0.0` hay `0.0 / 0.0` như thế nào?',
          narrative: `Để xử lý trọn vẹn các tình huống biên trong tính toán khoa học mà không làm chương trình bị sập đột ngột, chuẩn IEEE 754 dành riêng **hai giá trị biên của trường Exponent** (\`toàn bit 0\` và \`toàn bit 1\`) cho 4 trạng thái đặc biệt sau:

| Trường Exponent ($E$) | Trường Fraction ($F$) | Trạng thái & Ý nghĩa thực tế |
|---|---|---|
| \`0\` (toàn bit 0) | \`0\` (toàn bit 0) | **Số $\\pm 0.0$:** Đại diện chính xác cho số không (không dùng bit ẩn \`1.\`). |
| \`0\` (toàn bit 0) | Khác \`0\` | **Số dưới chuẩn (Denormalized):** Dùng biểu diễn các số cực nhỏ gần sát 0 theo công thức $(-1)^S \\times 0.F \\times 2^{1 - \\text{Bias}}$, giúp chuyển về 0 mượt mà thay vì nhảy cóc. |
| \`1 .. 254\` (hoặc \`2046\`) | Bất kỳ | **Số thực chuẩn hóa bình thường:** Dùng công thức có bit ẩn \`1.\` như bước 4. |
| \`255\` (hoặc \`2047\`, toàn 1) | \`0\` | **Vô cực ($\\pm \\infty$):** Kết quả khi tràn số thực hoặc chia một số khác 0 cho \`0.0\`. |
| \`255\` (hoặc \`2047\`, toàn 1) | Khác \`0\` | **\`NaN\` (Not a Number):** Đánh dấu phép toán vô nghĩa về mặt toán học như \`0.0 / 0.0\`, $\\infty - \\infty$ hay $\\sqrt{-1}$. |

**Kết nối sang kiến trúc phần cứng MIPS:** Vì mạch tính số thực phức tạp hơn rất nhiều so với số nguyên, MIPS tách riêng phần này ra một bộ đồng xử lý gọi là **Coprocessor 1 (FPU — Floating-Point Unit)** có 32 thanh ghi riêng từ \`$f0\` đến \`$f31\`. Khi tính toán số thực chính xác kép 64-bit (\`double\`), MIPS ghép hai thanh ghi 32-bit liền kề thành một cặp bắt đầu bằng số chẵn (như \`$f0/$f1\`, \`$f2/$f3\`).`,
          codeBlock: {
            title: 'Đoạn code phân loại mọi trạng thái đặc biệt của chuẩn IEEE 754 (32-bit)',
            lang: 'javascript',
            code: `function classifyIEEE754_32(bits32) {
  const S = (bits32 >>> 31) & 1;         // 1 bit dấu
  const E = (bits32 >>> 23) & 0xFF;      // 8 bit số mũ
  const F = bits32 & 0x7FFFFF;           // 23 bit phần trị

  if (E === 0xFF) return F === 0 ? (S ? '-Infinity' : '+Infinity') : 'NaN';
  if (E === 0)    return F === 0 ? (S ? '-0.0' : '+0.0') : 'Denormalized (Số dưới chuẩn)';
  return 'Normalized: ' + ((S ? -1 : 1) * (1 + F / 2**23) * 2**(E - 127));
}`
          },
          simSpotlight: 'Hãy quan sát bộ giải mã IEEE 754 64-bit bên phải cho mã `0x7FFF7FFF7FFF7FFF` (câu thi thật Đề 201 Q23): toàn bộ 11 bit Exponent đều bằng `1` (`2047`) và phần Fraction khác `0`, nên hệ thống lập tức nhận diện đây là **`NaN`**!',
          simConfig: { mode: 'ieee754', title: 'Trường hợp đặc biệt 64-bit NaN (Đề 201 Q23)', precision: 64, hex: '0x7FFF7FFF7FFF7FFF' },
          checkpoint: {
            question: 'Chuỗi Hex 32-bit `0xFF800000` biểu diễn giá trị đặc biệt nào trong chuẩn IEEE 754 Single Precision?',
            answer: 'Đổi sang nhị phân, `0xFF800000` gồm `S = 1`, `E = 11111111₂ = 255` (toàn bit 1) và `F = 0` (toàn bit 0). Theo bảng quy ước, đây chính là giá trị **`-∞` (Âm vô cực)**.'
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
      subtitle: 'Hiểu rõ cấu tạo Datapath, Control Unit, bộ chọn MUX và tự tay lắp ghép một bộ xử lý MIPS chạy hoàn chỉnh trong 1 chu kỳ.',
      duration: '~20 phút',
      objectives: [
        'Hiểu định nghĩa CPU Đơn chu kỳ (Single-Cycle), Đường dữ liệu (Datapath) và Khối điều khiển (Control Unit).',
        'Nắm vững 5 giai đoạn thực thi lệnh IF → ID → EX → MEM → WB và hoạt động của bộ chọn MUX.',
        'Suy luận logic được toàn bộ 12 tín hiệu điều khiển cho R-type, lw, sw và beq mà không cần học thuộc lòng.',
        'Nhận ra hạn chế chí mạng về chu kỳ đồng hồ của Single-Cycle làm động lực cho Pipeline.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'CPU Đơn chu kỳ là gì? — Datapath, Control Unit & Giai đoạn 1 (IF)',
          connection: 'Qua 4 bài đầu, chúng ta đã có đầy đủ các mảnh ghép: thước đo hiệu suất, tập lệnh MIPS, mã máy 32-bit và mạch tính ALU. Giờ là lúc bước vào trái tim của môn học: lắp ráp một bộ xử lý (CPU) hoàn chỉnh có thể tự động đọc và chạy lệnh!',
          narrative: `**CPU Đơn chu kỳ (Single-Cycle Processor)** là kiến trúc bộ xử lý đơn giản và trực quan nhất, trong đó **mỗi lệnh máy (từ \`add\`, \`lw\` cho tới \`beq\`) đều được thực hiện trọn vẹn từ đầu đến cuối bên trong đúng 1 chu kỳ đồng hồ duy nhất** (nghĩa là $CPI = 1$).

Mọi CPU đều được cấu tạo từ hai phần phối hợp chặt chẽ với nhau:
- **Đường dữ liệu (Datapath):** Tập hợp tất cả các khối phần cứng trực tiếp lưu trữ và xử lý dữ liệu (như thanh ghi \`PC\`, bộ nhớ lệnh, Tập thanh ghi, khối tính \`ALU\`, bộ nhớ dữ liệu) cùng các đường dây nối giữa chúng.
- **Khối điều khiển (Control Unit):** Đóng vai trò "nhạc trưởng", đọc mã lệnh hiện tại và phát ra các **tín hiệu điều khiển (Control Signals)** dạng \`0/1\` để chỉ đạo từng khối trong Datapath phải làm gì.

Bất kỳ lệnh MIPS nào khi chạy trên CPU cũng đi qua tối đa **5 giai đoạn logic tuần tự**:
1. **IF (Instruction Fetch — Nạp lệnh):** Đọc mã lệnh 32-bit tại địa chỉ \`PC\` từ Bộ nhớ lệnh, đồng thời tính sẵn địa chỉ lệnh tiếp theo \`PC + 4\`.
2. **ID (Instruction Decode — Giải mã & Đọc thanh ghi):** Giải mã \`opcode\` để sinh tín hiệu điều khiển và đọc dữ liệu của hai thanh ghi nguồn \`rs\`, \`rt\`.
3. **EX (Execute — Thực thi):** Dùng khối \`ALU\` để tính toán số học, tính địa chỉ bộ nhớ (\`rs + offset\`) hoặc so sánh rẽ nhánh.
4. **MEM (Memory Access — Truy xuất bộ nhớ):** Đọc dữ liệu từ RAM (với \`lw\`) hoặc ghi dữ liệu xuống RAM (với \`sw\`); các lệnh khác không dùng RAM sẽ đi qua giai đoạn này.
5. **WB (Write Back — Ghi kết quả):** Ghi kết quả cuối cùng trở lại vào Tập thanh ghi.

**Điểm khởi đầu chung cho mọi lệnh (Giai đoạn IF):** Thanh ghi **\`PC\` (Program Counter)** luôn giữ địa chỉ của lệnh sắp chạy. Đầu chu kỳ, \`PC\` gửi địa chỉ vào **Instruction Memory** để lấy ra từ lệnh 32-bit, đồng thời gửi vào một bộ cộng riêng (**PC Adder \`+ 4\`**) để tính sẵn địa chỉ của lệnh kế tiếp.`,
          codeBlock: {
            title: 'Mô tả phần cứng (RTL) của giai đoạn IF — dùng chung 100% cho mọi lệnh MIPS',
            lang: 'verilog',
            code: `// Tại cạnh lên của xung đồng hồ, thanh ghi PC chốt địa chỉ lệnh hiện tại:
Instruction = InstructionMemory[PC];   // Nạp từ lệnh 32-bit (ví dụ: 0x012A4020)
PC_plus_4   = PC + 4;                  // Bộ cộng chuyên dụng tính sẵn địa chỉ lệnh kế tiếp`
          },
          simSpotlight: 'Sơ đồ SVG Datapath bên phải đang tô sáng riêng **giai đoạn `1. IF`** cho lệnh `add $t0, $t1, $t2`: bạn hãy theo dõi đường dây màu xanh đi từ `PC (0x00400000)` đồng thời vào `Instruction Memory` và bộ cộng `+4` (`Next: 0004`). Bạn cũng có thể bấm vào các nút `1. IF` → `5. WB` hoặc click thẳng lên từng khối phần cứng để xem chú thích!',
          simConfig: { mode: 'single-cycle', title: 'Giai đoạn 1 (IF) trên Single-Cycle Datapath', code: 'add $t0, $t1, $t2', regPreset: '2x', stage: 'IF' },
          checkpoint: {
            question: 'Tại sao CPU Đơn chu kỳ phải lắp thêm một bộ cộng riêng (`PC + 4`) thay vì dùng chung khối ALU chính để cộng `PC` với `4`?',
            answer: 'Trong kiến trúc Single-Cycle, mọi công việc của một lệnh diễn ra trong cùng 1 chu kỳ nên mỗi khối phần cứng chỉ được sử dụng **duy nhất 1 lần trong chu kỳ đó**. Khối ALU chính đã bận thực hiện phép toán ở giai đoạn EX, nên việc tính `PC + 4` và tính địa chỉ nhánh buộc phải có bộ cộng riêng.'
          }
        },
        {
          phase: 'build',
          title: 'Lắp Datapath cho Lệnh R-type & Hiểu vai trò Bộ chọn MUX',
          connection: 'Sau khi giai đoạn IF đã lấy được 32 bit mã lệnh, bước tiếp theo là nối các khối phần cứng để CPU thực thi được nhóm lệnh cơ bản nhất: các lệnh số học và logic R-type như `add $t0, $t1, $t2`.',
          narrative: `Để ghép nhiều loại lệnh khác nhau lên chung một bộ khung phần cứng, các dây dữ liệu thường gặp tình huống "ngã ba đường": tại cùng một đầu vào (ví dụ đầu vào thứ hai của ALU), lệnh này cần lấy dữ liệu từ thanh ghi nhưng lệnh khác lại cần lấy hằng số 16-bit. Phần cứng giải quyết việc chọn đường này bằng một linh kiện cực kỳ quen thuộc gọi là **Bộ dồn kênh — MUX (Multiplexer)**. Bạn có thể hình dung MUX giống như một **công tắc rẽ đường ray tàu hỏa**: nó có 2 đầu vào (\`0\` và \`1\`), 1 đầu ra và 1 dây chọn (Control Signal) quyết định cho tín hiệu từ đường nào được đi qua.

Bây giờ, hãy theo dõi trọn vẹn đường đi của lệnh \`add $t0, $t1, $t2\` (giả sử các thanh ghi được khởi tạo \`Reg[i] = 2 × i\`, nên \`$t1 = $9 = 18\` và \`$t2 = $10 = 20\`):
1. **Ở giai đoạn ID:** Hai địa chỉ \`rs = $9\` và \`rt = $10\` đi vào Tập thanh ghi và đọc ra \`RD1 = 18\`, \`RD2 = 20\`. Vì đây là lệnh R-type có thanh ghi đích nằm ở trường \`rd\` (\`$t0\`), Khối điều khiển bật dây chọn **\`RegDst = 1\`** để MUX chọn trường \`rd\`.
2. **Ở giai đoạn EX:** Phép cộng hai thanh ghi lấy toán hạng thứ hai trực tiếp từ \`RD2 = 20\`, nên dây chọn **\`ALUSrc = 0\`**. Khối điều khiển phát \`ALUOp = 10\` báo cho ALU Control tra 6 bit \`funct = 0x20\` và xuất mã **\`ALUCtrl = 0010 (ADD)\`**. Khối ALU tính được \`18 + 20 = 38\`.
3. **Ở giai đoạn MEM:** Lệnh \`add\` không đọc hay ghi RAM, nên hai tín hiệu bộ nhớ đều tắt: **\`MemRead = 0\`** và **\`MemWrite = 0\`**.
4. **Ở giai đoạn WB:** Bộ chọn **\`MemtoReg = 0\`** đưa kết quả \`38\` từ ngõ ra ALU (thay vì từ RAM) vòng ngược về Tập thanh ghi, đồng thời tín hiệu **\`RegWrite = 1\`** cho phép ghi giá trị \`38\` vào thanh ghi đích \`$t0\` khi kết thúc chu kỳ.`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Truy vết lệnh",
            title: "Tổng hợp luồng dữ liệu và tín hiệu điều khiển của lệnh add $t0, $t1, $t2",
            code: "Giả sử giá trị ban đầu: `$t1` (`$9`) = `18`, `$t2` (`$10`) = `20` ⇒ kết quả mong đợi cho `add $t0, $t1, $t2` là **`$t0` (`$8`) = `38`**:\n\n- **Giai đoạn ID / EX:** `RegDst = 1` (chọn đích `rd = $t0`), `ALUSrc = 0` (toán hạng 2 lấy từ `RD2 = 20`), `ALUOp = 10` → `ALUCtrl = 0010` (**ADD**).\n- **Giai đoạn MEM / PC:** `Branch = 0`, `Jump = 0`, `PCSrc = 0` (lệnh kế tiếp là `PC + 4`), `MemRead = 0`, `MemWrite = 0` (không đụng Data Memory).\n- **Giai đoạn WB:** `MemtoReg = 0` (lấy kết quả từ ALU = `38`), `RegWrite = 1` (cho phép ghi vào `$t0`)."
          },
          simSpotlight: 'Hãy quan sát đường dây sáng màu xanh trên sơ đồ SVG bên phải cho lệnh `add $t0, $t1, $t2`: dữ liệu chạy xuyên suốt từ `PC → IMem → Registers → ALU (18+20=38) → MUX(0) → WriteData`, trong khi khối `Data Memory` tối mờ vì không được sử dụng.',
          simConfig: { mode: 'single-cycle', title: 'Đường dữ liệu hoàn chỉnh cho R-type (add)', code: 'add $t0, $t1, $t2', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Giả sử mạch điện bị lỗi làm dây điều khiển `RegDst` luôn bị kẹt ở mức `0`. Khi CPU chạy lệnh `add $t0, $t1, $t2`, kết quả `38` sẽ bị ghi nhầm vào thanh ghi nào?',
            answer: 'Khi `RegDst = 0`, bộ chọn MUX sẽ lấy trường `Inst[20:16]` tức thanh ghi **`rt = $t2`** làm địa chỉ ghi. Do đó kết quả `38` sẽ ghi đè nhầm lên `$t2` thay vì `$t0`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Mở rộng Datapath cho Lệnh Bộ nhớ `lw` & `sw` — Sự phối hợp của 3 Bộ chọn MUX',
          connection: 'Bộ Datapath ở bước 2 đã chạy được lệnh tính toán trên thanh ghi, nhưng vẫn chưa thể giao tiếp với RAM. Khi ta bổ sung lệnh đọc `lw` và lệnh ghi `sw`, vai trò của cả 3 bộ chọn MUX sẽ hiện ra vô cùng rõ ràng.',
          narrative: `Để thực thi lệnh đọc từ RAM \`lw $s0, 100($s2)\` (với \`$s2 = $18 = 36\`, nên địa chỉ cần đọc là \`36 + 100 = 136\`), Datapath cần bổ sung thêm khối **Sign-Extend** (mở rộng hằng số 16-bit lên 32-bit) và khối **Data Memory (RAM dữ liệu)**:
1. **Ở giai đoạn EX (Tính địa chỉ):** Khác với \`add\`, ngõ vào thứ hai của ALU lúc này phải lấy hằng số \`100\` từ khối Sign-Extend, do đó Khối điều khiển bật **\`ALUSrc = 1\`**. Tín hiệu \`ALUOp = 00\` yêu cầu ALU luôn thực hiện phép **CỘNG (\`0010\`)** để tính địa chỉ hiệu dụng \`EA = 36 + 100 = 136\`.
2. **Ở giai đoạn MEM (Đọc RAM):** Địa chỉ \`136\` được đưa vào Data Memory kèm tín hiệu **\`MemRead = 1\`** và **\`MemWrite = 0\`**, giúp RAM xuất ra từ dữ liệu 32-bit nằm tại ô nhớ đó.
3. **Ở giai đoạn WB (Ghi vào thanh ghi):** Bộ chọn **\`MemtoReg = 1\`** lấy dữ liệu vừa đọc từ Data Memory đưa về Tập thanh ghi; bộ chọn **\`RegDst = 0\`** chỉ định thanh ghi đích là trường \`rt\` (\`$s0\`); và **\`RegWrite = 1\`** chốt dữ liệu vào \`$s0\`.

**Đối chiếu với lệnh ghi ra RAM \`sw $s0, 100($s2)\`:**
Giai đoạn tính địa chỉ của \`sw\` giống hệt \`lw\` (\`ALUSrc = 1, ALUOp = 00\`). Tuy nhiên ở giai đoạn MEM, lệnh \`sw\` tắt đọc và bật ghi (**\`MemRead = 0, MemWrite = 1\`**), đồng thời lấy giá trị của \`$s0\` trực tiếp từ cổng \`Read Data 2 (RD2)\` đưa xuống chân \`Write Data\` của RAM. Vì \`sw\` không hề ghi vào Tập thanh ghi nên **\`RegWrite = 0\`** — và do không ghi thanh ghi, đầu ra của hai bộ chọn \`RegDst\` cùng \`MemtoReg\` không ảnh hưởng gì tới hệ thống nên chúng nhận giá trị **\`X\` (Don't Care — Không quan tâm)**.`,
          codeBlock: {
            lang: 'text',
            badge: "📊 Bảng đối chiếu",
            title: "Bảng đối chiếu nhanh 12 tín hiệu điều khiển của lw và sw",
            code: "| Lệnh | `RegDst` | `ALUSrc` | `ALUOp` | `ALUCtrl` | `MemRead` | `MemWrite` | `MemtoReg` | `RegWrite` |\n|---|---|---|---|---|---|---|---|---|\n| **`lw` (đọc)** | `0` | `1` | `00` | `0010` | `1` | `0` | `1` | `1` |\n| **`sw` (ghi)** | `X` | `1` | `00` | `0010` | `0` | `1` | `X` | `0` |\n\n> **Bản chất ký hiệu `X` (Don't Care):** vì lệnh `sw` có `RegWrite = 0` nên Register File bị khóa ghi; nhờ đó mạch Control Unit có thể tối giản cổng logic mà không cần quan tâm `RegDst` hay `MemtoReg` bằng `0` hay `1`."
          },
          simSpotlight: 'Hãy quan sát sơ đồ SVG bên phải cho lệnh `lw $s0, 100($s2)`: cả **5 khối phần cứng** (`IMem → Registers → ALU → Data Memory → Registers`) đều sáng lên! Bạn hãy bấm nút **`▶`** để chuyển sang lệnh `sw` ngay kế tiếp và đối chiếu sự thay đổi trên bảng Control Signals bên dưới.',
          simConfig: { mode: 'single-cycle', title: 'Đường dữ liệu lệnh lw và sw', code: 'lw $s0, 100($s2)\nsw $s0, 100($s2)', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Trong lệnh `sw $s0, 100($s2)`, giá trị cần ghi xuống Data Memory (giá trị của `$s0`) đi ra từ cổng nào của Register File và có đi qua khối ALU không?',
            answer: 'Giá trị của thanh ghi `rt` (`$s0`) đi ra từ cổng **`Read Data 2 (RD2)`** của Register File rồi đi vòng thẳng xuống chân `Write Data` của Data Memory mà **không đi qua ALU** (vì ALU đang bận cộng `$s2 + 100` để tính địa chỉ).'
          }
        },
        {
          phase: 'code',
          title: 'Mở rộng cho `beq` & Thiết kế Bộ điều khiển 2 Tầng (Main + ALU Control)',
          connection: 'Để chạy được các cấu trúc rẽ nhánh `if/else` và vòng lặp `for/while`, CPU cần thực thi được lệnh `beq` — đồng thời ta cần thiết kế hoàn chỉnh "bộ não" Control Unit để tự động phát tín hiệu điều khiển cho mọi lệnh.',
          narrative: `Để thực thi lệnh rẽ nhánh \`beq $s1, $s0, 2\`, Datapath thực hiện **hai công việc song song** trong cùng giai đoạn EX:
1. **Kiểm tra điều kiện bằng nhau trên ALU:** Khối điều khiển đặt \`ALUSrc = 0\` để đưa \`$s1\` và \`$s0\` vào ALU, đồng thời phát **\`ALUOp = 01\`** khiến ALU thực hiện phép **TRỪ (\`0110\`)** tính \`$s1 - $s0\`. Nếu hai thanh ghi bằng nhau, hiệu bằng \`0\` làm cờ **\`Zero\`** của ALU bật lên \`1\`.
2. **Tính địa chỉ đích rẽ nhánh:** Khối **Branch Adder** lấy hằng số \`SignExt(2)\` dịch trái 2 bit (\`2 × 4 = 8\`) rồi cộng với \`PC + 4\`.
3. **Quyết định chọn \`PC\` mới:** Một cổng logic \`AND\` kết hợp tín hiệu \`Branch\` và cờ \`Zero\` tạo ra dây chọn **\`PCSrc = Branch AND Zero\`**. Nếu \`PCSrc = 1\`, bộ chọn MUX ở trên cùng sẽ nạp \`BranchTarget\` vào \`PC\` (nhảy nhánh); ngược lại nó nạp \`PC + 4\` (chạy tiếp lệnh sau).

**Tại sao mạch điều khiển được chia thành 2 tầng (\`Main Control\` và \`ALU Control\`)?**
Nếu gộp chung thành một mạch duy nhất, bảng chân trị sẽ phải nhận đồng thời 12 đầu vào (\`6 bit opcode + 6 bit funct\`), khiến mạch logic phình to và chậm đi. Thay vào đó, **tầng 1 (Main Control)** chỉ nhìn 6 bit \`opcode\` để sinh ra một tín hiệu tóm tắt 2-bit gọi là **\`ALUOp\`**, rồi giao cho **tầng 2 (ALU Control)** quyết định mã 4-bit \`ALUCtrl\`:
- \`ALUOp = 00\`: Luôn làm phép **CỘNG** (dùng cho \`lw\`, \`sw\`, \`addi\`).
- \`ALUOp = 01\`: Luôn làm phép **TRỪ** (dùng cho \`beq\`, \`bne\`).
- \`ALUOp = 10\`: Tra thêm 6 bit \`funct\` của R-type để chọn chính xác \`add\`, \`sub\`, \`and\`, \`or\` hay \`slt\`.`,
          codeBlock: {
            title: 'Mã mô tả phần cứng (Verilog RTL) đầy đủ cho Main Control & ALU Control',
            lang: 'verilog',
            code: `// Tầng 1: Main Control (chỉ nhìn 6-bit opcode -> phát ra 9 tín hiệu điều khiển)
always @(*) case (opcode)
  6'b000000: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'b1001000_10; // R-type
  6'b100011: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'b0111100_00; // lw
  6'b101011: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'bx1x0010_00; // sw
  6'b000100: {RegDst,ALUSrc,MemtoReg,RegWrite,MemRead,MemWrite,Branch,ALUOp} = 9'bx0x0001_01; // beq
endcase

// Tầng 2: ALU Control (kết hợp ALUOp 2-bit với funct 6-bit -> sinh mã ALUCtrl 4-bit)
always @(*) case (ALUOp)
  2'b00: ALUCtrl = 4'b0010;                  // ADD (dùng cho lw, sw, addi)
  2'b01: ALUCtrl = 4'b0110;                  // SUB (dùng để so sánh beq, bne)
  2'b10: case (funct)
           6'h20: ALUCtrl = 4'b0010;         // add
           6'h22: ALUCtrl = 4'b0110;         // sub
           6'h24: ALUCtrl = 4'b0000;         // and
           6'h25: ALUCtrl = 4'b0001;         // or
           6'h2A: ALUCtrl = 4'b0111;         // slt
         endcase
endcase`
          },
          simSpotlight: 'Hãy quan sát lệnh `beq $s1, $s0, 2` trên sơ đồ SVG bên phải: khối ALU đang thực hiện phép **`SUB`** (`ALUOp = 01`, `ALUCtrl = 0110`), đẩy cờ `Zero` lên cổng `AND` kết hợp với dây `Branch = 1` để tạo ra `PCSrc`.',
          simConfig: { mode: 'single-cycle', title: 'Rẽ nhánh beq & Mạch Branch + Zero -> PCSrc', code: 'beq $s1, $s0, 2', regPreset: '2x', stage: 'ALL' },
          checkpoint: {
            question: 'Giả sử khi chạy lệnh `beq $s1, $s0, 2`, cả hai thanh ghi `$s1` và `$s0` đều đang mang giá trị `34`. Khi đó 4 tín hiệu `Branch`, `Zero`, `PCSrc` và `RegWrite` có giá trị bằng bao nhiêu?',
            answer: 'Vì đây là lệnh rẽ nhánh nên `Branch = 1` và `RegWrite = 0`. Vì `$s1 - $s0 = 34 - 34 = 0` nên cờ `Zero = 1`. Kết quả là `PCSrc = Branch AND Zero = 1`, CPU sẽ nhảy tới địa chỉ đích nhánh.'
          }
        },
        {
          phase: 'connect',
          title: 'Hạn chế Chí mạng của Single-Cycle — Động lực cho Kiến trúc Pipeline',
          connection: 'Chúng ta vừa lắp ráp thành công một bộ xử lý Single-Cycle hoàn chỉnh, chạy đúng mọi lệnh với $CPI = 1$. Thế nhưng tại sao không một bộ xử lý thương mại hiện đại nào sử dụng kiến trúc Single-Cycle?',
          narrative: `Để thấy rõ nhược điểm này, ta cần làm quen với khái niệm **Đường tới hạn (Critical Path)** — đó là chuỗi đường đi tín hiệu **dài nhất (tốn nhiều thời gian nhất)** trong mạch điện, quyết định độ dài chu kỳ xung nhịp tối thiểu mà CPU buộc phải tuân theo.

Hãy nhìn vào **đường màu đỏ** đang nổi bật trên sơ đồ Datapath bên phải của lệnh \`lw\`:
- Lệnh \`lw\` là lệnh nặng nhất vì nó phải đi tuần tự qua **cả 5 khối phần cứng**: \`I-Mem (200 ps) + Regs (100 ps) + ALU (200 ps) + D-Mem (200 ps) + Regs WB (100 ps) = 800 ps\`.
- Trong khi đó, lệnh \`add\` chỉ cần \`600 ps\` và lệnh \`beq\` chỉ cần \`500 ps\`.

Bởi vì kiến trúc Single-Cycle dùng **chung một độ dài chu kỳ đồng hồ duy nhất** cho tất cả các lệnh, toàn bộ CPU bị ép phải kéo dài chu kỳ lên đúng **\`800 ps\`** theo lệnh chậm nhất (\`lw\`). Điều này gây ra hai sự lãng phí khổng lồ:
1. **Lãng phí thời gian:** Những lệnh nhanh như \`add\` hay \`beq\` xong sớm hơn tới \`200–300 ps\` nhưng vẫn phải ngồi chờ hết \`800 ps\` mới được sang lệnh tiếp theo.
2. **Lãng phí phần cứng:** Tại bất kỳ khoảnh khắc nào trong chu kỳ, chỉ có 1 khối đang làm việc trong khi 4 khối phần cứng còn lại hoàn toàn nhàn rỗi!

Làm thế nào để tất cả 5 khối phần cứng cùng làm việc song song và cắt nhỏ chu kỳ \`800 ps\` xuống? Câu trả lời chính là nội dung của **Bài 6: Phân tích Critical Path & Kiến trúc Đường ống (Pipeline)**.`,
          codeBlock: {
            title: 'Chạy thử chương trình 5 lệnh (Slide 22 Ch4) để so sánh độ trễ từng lệnh',
            lang: 'mips',
            code: `add  $t0, $t1, $t2     # Thực tế chỉ tốn 600 ps (nhưng bị ép chờ đủ 800 ps!)
addi $s0, $s1, 100     # Thực tế chỉ tốn 600 ps
lw   $s0, 100($s2)     # Tốn trọn 800 ps <-- ĐƯỜNG TỚI HẠN (CRITICAL PATH) kéo chậm cả CPU!
sw   $s0, 100($s2)     # Tốn 700 ps
beq  $s1, $s0, 2       # Chỉ tốn 500 ps`
          },
          simSpotlight: 'Đường **Critical Path màu đỏ** đang chạy xuyên suốt cả 5 khối trên lệnh `lw $s0, 100($s2)` bên phải. Bạn hãy bấm các nút **`◀` / `▶`** để duyệt qua cả 5 lệnh trong ví dụ Slide 22 và xem các khối phần cứng thay nhau bật/tắt.',
          simConfig: { mode: 'single-cycle', title: 'Critical Path của lệnh lw (Single-Cycle)', code: 'add $t0, $t1, $t2\naddi $s0, $s1, 100\nlw $s0, 100($s2)\nsw $s0, 100($s2)\nbeq $s1, $s0, 2', regPreset: '2x', stepIndex: 2, stage: 'ALL', showCritPath: true },
          checkpoint: {
            question: 'Trên CPU Single-Cycle này, nếu ta cải tiến mạch ALU nhanh hơn 50 ps thì chu kỳ đồng hồ $T_{clk}$ có giảm được 50 ps không? Còn nếu ta chỉ cải tiến riêng bộ cộng `Branch Adder` nhanh hơn 50 ps thì sao?',
            answer: 'Cải tiến **ALU** sẽ giảm ngay $T_{clk}$ đi 50 ps vì ALU nằm trực tiếp trên Critical Path của lệnh `lw`. Ngược lại, cải tiến `Branch Adder` sẽ **không giảm được bất kỳ picosecond nào** vì đường đi của lệnh `beq` ngắn hơn rất nhiều so với `lw`.'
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
        'Hiểu khái niệm độ trễ lan truyền, tính chính xác độ trễ của 5 loại lệnh và xác định Critical Path.',
        'Nắm vững bản chất Pipelining: gối đầu thực thi nhiều lệnh để tăng thông lượng (Throughput).',
        'Phân biệt thanh ghi đường ống với thanh ghi thông thường và hiểu rõ vai trò của IF/ID, ID/EX, EX/MEM, MEM/WB.',
        'Tính chính xác thời gian thực thi cho N lệnh và phân biệt 3 loại Hazard trong Pipeline.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Độ trễ Lan truyền & Định lượng Chu kỳ Single-Cycle',
          connection: 'Ở cuối Bài 5, chúng ta nhận ra lệnh `lw` là nguyên nhân kéo chậm toàn bộ bộ xử lý Single-Cycle. Bây giờ, hãy đi vào định lượng chính xác từng picosecond để thấy rõ sự lãng phí thời gian đó lớn đến mức nào.',
          narrative: `Trước khi cộng các con số thời gian, chúng ta cần hiểu rõ hai khái niệm cơ bản của mạch số:
- **Độ trễ lan truyền (Propagation Delay):** Là khoảng thời gian (thường tính bằng picosecond, \`1 ps = 10⁻¹² s\`) cần thiết để tín hiệu điện đi từ ngõ vào xuyên qua các cổng logic bên trong một khối mạch cho đến khi ngõ ra ổn định hoàn toàn.
- **Đường tới hạn (Critical Path):** Là chuỗi các khối phần cứng mắc nối tiếp có tổng độ trễ dài nhất khi thực thi một lệnh. Để mọi lệnh đều chạy đúng mà không bị sai lệch dữ liệu, chu kỳ đồng hồ của CPU bắt buộc phải lớn hơn hoặc bằng độ trễ của đường tới hạn này.

Xét bộ thông số độ trễ tiêu chuẩn trong giáo trình Patterson & Hennessy (Slide Chương 4): khối \`I-Mem\` mất \`200 ps\`, đọc hoặc ghi \`Register File\` mất \`100 ps\`, bộ \`ALU\` mất \`200 ps\`, và bộ nhớ \`D-Mem\` mất \`200 ps\` (các mạch đơn giản như \`MUX\`, \`Control\` hay \`Sign-Extend\` được giả sử có độ trễ xấp xỉ \`0 ps\` để dễ phân tích). Khi đó, tổng độ trễ nối tiếp của từng nhóm lệnh là:
- **Lệnh R-type (ví dụ \`add\`):** Phải đi qua \`I-Mem (200) → Regs Read (100) → ALU (200) → Regs WB (100)\`, tổng cộng mất \`600 ps\`.
- **Lệnh Load (\`lw\`):** Là lệnh đi qua đủ cả 5 giai đoạn \`I-Mem (200) → Regs Read (100) → ALU (200) → D-Mem (200) → Regs WB (100)\`, tổng cộng mất \`800 ps\` **(dài nhất — Critical Path)**.
- **Lệnh Store (\`sw\`):** Đi qua \`I-Mem (200) → Regs Read (100) → ALU (200) → D-Mem (200)\` và dừng lại vì không ghi thanh ghi, tổng cộng mất \`700 ps\`.
- **Lệnh Branch (\`beq\`):** Đi qua \`I-Mem (200) → Regs Read (100) → ALU (200)\` để so sánh hai thanh ghi, tổng cộng mất \`500 ps\`.
- **Lệnh Jump (\`j\`):** Chỉ cần nạp lệnh từ \`I-Mem (200)\` rồi ghép địa chỉ nhảy, nên chỉ mất \`200 ps\`.

Vì lệnh \`lw\` cần tới \`800 ps\`, toàn bộ CPU Single-Cycle buộc phải chọn chu kỳ đồng hồ tối thiểu là $T_{\\text{single}} = 800\\text{ ps}$, tương ứng với tần số tối đa $f_{\\max} = \\frac{1}{800\\text{ ps}} = 1.25\\text{ GHz}$. Nghĩa là mỗi khi chạy lệnh \`j\` (chỉ cần \`200 ps\`), CPU vẫn phải ngồi chờ không \`600 ps\` mới được sang lệnh tiếp theo!`,
          codeBlock: {
            lang: 'text',
            badge: "⚠ Quy tắc vàng",
            title: "Lưu ý quan trọng với các nhánh mạch chạy song song: Phải lấy MAX!",
            code: "Khi hai khối phần cứng cùng hoạt động **ĐỒNG THỜI (song song)** trong một giai đoạn:\n\n- **Nhánh 1 (tầng ID):** Register File đọc `rs` và `rt` mất `100 ps`.\n- **Nhánh 2 (tầng ID):** Control Unit giải mã `opcode` mất `50 ps`.\n\nVì hai nhánh chạy song song chứ không nối tiếp chờ nhau, độ trễ chung của tầng ID phải lấy **giá trị lớn nhất**:\n$$T_{\\text{ID}} = \\max(100\\text{ ps},\\; 50\\text{ ps}) = \\mathbf{100\\text{ ps}} \\quad \\text{(TUYỆT ĐỐI KHÔNG cộng thành 150 ps!)}$$"
          },
          simSpotlight: 'Hãy quan sát bảng so sánh độ trễ 5 loại lệnh ở bên phải: dòng **`lw`** được tô đỏ kèm nhãn **`(MAX)`** chính là đường tới hạn (Critical Path) quyết định chu kỳ đồng hồ của CPU Single-Cycle.',
          simConfig: { mode: 'timing', title: 'Độ trễ 5 loại lệnh (Slide Ch4)', delayPreset: 'hcmut_ch4' },
          checkpoint: {
            question: 'Tại sao khi tính tổng độ trễ cho lệnh `sw`, chúng ta không cộng thêm `100 ps` thời gian ghi vào Register File ở cuối chu kỳ?',
            answer: 'Vì lệnh `sw` chỉ ghi dữ liệu vào bộ nhớ Data Memory (`MemWrite = 1`) và đặt `RegWrite = 0`. Lệnh này hoàn toàn không thực hiện giai đoạn Write-Back vào Register File nên không tốn thêm `100 ps` cuối cùng.'
          }
        },
        {
          phase: 'build',
          title: 'Xử lý Đường ống (Pipelining) & 4 Thanh ghi Đường ống',
          connection: 'Nếu một chiếc CPU Single-Cycle bắt các khối phần cứng phải ngồi chơi phần lớn thời gian trong chu kỳ, làm sao ta có thể khai thác tất cả các khối đó hoạt động cùng lúc mà không phải nhân bản thành nhiều CPU?',
          narrative: `Câu trả lời là kỹ thuật **Xử lý đường ống (Pipelining)**. Bạn có thể hình dung Pipelining giống hệt một dây chuyền giặt ủi gồm 4 công đoạn: Giặt → Sấy → Gấp → Cất. Thay vì chờ mẻ quần áo thứ nhất đi hết cả 4 bước rồi mới bỏ mẻ thứ hai vào máy giặt, ngay khi mẻ thứ nhất chuyển sang máy sấy, ta lập tức cho mẻ thứ hai vào máy giặt. Tương tự trong CPU, thay vì đợi một lệnh đi hết cả 5 bước \`IF → ID → EX → MEM → WB\`, ta cho phép tối đa **5 lệnh khác nhau cùng gối đầu (overlap)** trên 5 tầng phần cứng riêng biệt tại cùng một thời điểm.

Tuy nhiên, khi 5 lệnh cùng hiện diện trên một Datapath duy nhất, sẽ nảy sinh ngay một vấn đề: nếu không có vách ngăn, dữ liệu của lệnh mới nạp vào tầng \`IF\` sẽ tràn sang ghi đè mất dữ liệu của lệnh cũ đang nằm ở tầng \`ID\`. Để giải quyết điều này, người thiết kế chèn thêm **4 Thanh ghi Đường ống (Pipeline Registers)** làm vách ngăn đồng bộ hóa giữa 5 tầng. Lưu ý rằng đây là các **thanh ghi nội bộ ẩn trong phần cứng**, hoàn toàn khác với 32 thanh ghi lập trình (\`$t0..\$s7\`) mà lập trình viên nhìn thấy:
1. **\`IF/ID\` (64 bit):** Lưu giữ mã máy 32-bit của lệnh vừa đọc từ \`I-Mem\` cùng với địa chỉ \`PC + 4\`.
2. **\`ID/EX\`:** Lưu giữ hai giá trị thanh ghi vừa đọc (\`RD1, RD2\`), hằng số đã mở rộng dấu \`SignExt(imm)\`, số hiệu các thanh ghi \`rs, rt, rd\`, và đặc biệt là **toàn bộ các bit tín hiệu điều khiển** dành cho 3 tầng \`EX\`, \`MEM\`, \`WB\`.
3. **\`EX/MEM\`:** Lưu giữ kết quả từ \`ALU\`, cờ \`Zero\`, địa chỉ đích nhánh \`BranchTarget\`, giá trị \`RD2\` (dùng nếu là lệnh \`sw\`), số hiệu thanh ghi đích đã được bộ chọn \`RegDst\` chọn xong, và các tín hiệu điều khiển còn lại của tầng \`MEM\` và \`WB\`.
4. **\`MEM/WB\`:** Lưu giữ dữ liệu vừa đọc từ \`D-Mem\`, kết quả \`ALU\`, số hiệu thanh ghi đích, cùng 2 tín hiệu điều khiển cuối cùng của tầng \`WB\` là \`RegWrite\` và \`MemtoReg\`.

**Nguyên tắc cốt lõi cần nhớ:** Tất cả tín hiệu điều khiển đều được Control Unit giải mã ngay tại tầng \`ID\`, nhưng chúng phải **đi kèm theo từng lệnh** qua các thanh ghi đường ống; khi lệnh đi tới tầng nào thì tầng đó mới rút đúng phần tín hiệu dành cho mình ra để sử dụng.`,
          codeBlock: {
            title: 'Mô phỏng 4 lệnh độc lập chạy gối đầu trên Pipeline 5 tầng',
            lang: 'mips',
            code: `# 4 lệnh dưới đây không phụ thuộc dữ liệu nhau -> đạt hiệu suất lý tưởng (0 Stall)
add  $t0, $s1, $s2    # CC1:IF  CC2:ID  CC3:EX  CC4:MEM CC5:WB
sub  $t1, $s3, $s4    #         CC2:IF  CC3:ID  CC4:EX  CC5:MEM CC6:WB
and  $t2, $s5, $s6    #                 CC3:IF  CC4:ID  CC5:EX  CC6:MEM CC7:WB
or   $t3, $s0, $s7    #                         CC4:IF  CC5:ID  CC6:EX  CC7:MEM CC8:WB
# ==> 4 lệnh hoàn thành trong 5 + 4 - 1 = 8 chu kỳ; từ CC5 trở đi, cứ mỗi chu kỳ lại xong 1 lệnh!`
          },
          simSpotlight: 'Hãy bấm vào cột **`CC4`** hoặc **`CC5`** trên bảng Gantt bên phải: bạn sẽ thấy đồng thời cả 4 lệnh đang chiếm giữ 4 tầng khác nhau trên sơ đồ phần cứng, ngăn cách gọn gàng bởi 4 bức tường thanh ghi `IF/ID | ID/EX | EX/MEM | MEM/WB`.',
          simConfig: { mode: 'pipeline', title: 'Pipeline lý tưởng (4 lệnh độc lập)', code: 'add $t0, $s1, $s2\nsub $t1, $s3, $s4\nand $t2, $s5, $s6\nor $t3, $s0, $s7', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Tại sao số hiệu thanh ghi đích của lệnh `lw` phải được truyền đi suốt từ `ID/EX → EX/MEM → MEM/WB` rồi mới quay ngược về chân `Write Register` của Register File, thay vì lấy thẳng từ `IF/ID`?',
            answer: 'Bởi vì vào chu kỳ lệnh `lw` đi tới tầng `WB`, thanh ghi `IF/ID` lúc đó đã chứa một lệnh hoàn toàn khác (lệnh thứ 4 nằm phía sau trong chương trình). Nếu nối thẳng từ `IF/ID`, lệnh `lw` sẽ ghi nhầm dữ liệu vào thanh ghi của lệnh mới đó.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Chu kỳ Pipeline, Độ trễ (Latency) và Thông lượng (Throughput)',
          connection: 'Chúng ta đã chia Datapath lớn thành 5 tầng nhỏ hơn. Vậy chu kỳ đồng hồ mới $T_{\\text{pipe}}$ được tính như thế nào, và tại sao Pipeline 5 tầng trong thực tế lại hiếm khi nhanh gấp đúng 5 lần?',
          narrative: `Trong một hệ thống Pipeline đồng bộ, tất cả 5 tầng đều chạy theo cùng một tín hiệu xung nhịp chung. Do đó, chu kỳ đồng hồ của Pipeline buộc phải đủ dài để **tầng chậm nhất** hoàn thành công việc (cộng thêm độ trễ chốt dữ liệu $T_{\\text{reg}}$ của thanh ghi đường ống nếu đề bài có nêu):
$$T_{\\text{pipe}} = \\max(T_{IF},\\; T_{ID},\\; T_{EX},\\; T_{MEM},\\; T_{WB}) + T_{\\text{reg}}$$

Áp dụng ngay với bộ thông số Slide Chương 4 (\`200, 100, 200, 200, 100 ps\`, bỏ qua $T_{\\text{reg}}$):
- Ở Single-Cycle, ta cần $T_{\\text{single}} = 800\\text{ ps}$.
- Ở Pipeline, tầng chậm nhất mất \`200 ps\`, nên $T_{\\text{pipe}} = \\max(200, 100, 200, 200, 100) = 200\\text{ ps}$ (tương ứng tần số $f_{\\max} = 5\\text{ GHz}$).
- Khi số lệnh $N$ rất lớn ($N \\to \\infty$), hệ số tăng tốc lý tưởng là $\\frac{T_{\\text{single}}}{T_{\\text{pipe}}} = \\frac{800}{200} = 4.0\\times$. Lý do tốc độ không đạt trọn $5\\times$ là do **sự mất cân bằng giữa các tầng**: hai tầng \`ID\` và \`WB\` chỉ mất \`100 ps\` nhưng vẫn phải chờ đủ \`200 ps\` theo nhịp của 3 tầng còn lại.

Đến đây, bạn cần phân biệt rạch ròi hai khái niệm rất dễ gây hiểu nhầm khi đi thi:
- **Độ trễ thực thi một lệnh (Latency):** Là tổng thời gian từ lúc một lệnh đơn lẻ bắt đầu được nạp ở \`IF\` cho đến khi hoàn tất ở \`WB\`. Ở Single-Cycle, một lệnh \`lw\` mất \`800 ps\`, nhưng trên Pipeline nó phải đi qua 5 nhịp đồng hồ bằng nhau, tốn tới $5 \\times 200 = 1000\\text{ ps}$. Như vậy, **Pipelining không hề làm một lệnh riêng lẻ chạy nhanh hơn**, thậm chí còn làm nó chậm hơn một chút!
- **Thông lượng (Throughput):** Là số lượng lệnh hoàn thành trong một đơn vị thời gian. Khi dây chuyền đã chạy đầy, cứ sau mỗi \`200 ps\` lại có thêm một lệnh hoàn tất ở đầu ra, tức thông lượng tăng vọt lên gấp **4 lần**.`,
          codeBlock: {
            lang: 'text',
            badge: "📊 So sánh nhanh",
            title: "So sánh trực quan giữa Độ trễ (1 lệnh) và Thông lượng (1000 lệnh)",
            code: "| Kiến trúc CPU | Thời gian chạy **1 lệnh** (Latency) | Thời gian chạy **1,000 lệnh** (Throughput) | Nhận xét |\n|---|---|---|---|\n| **Single-Cycle** ($T = 800\\text{ ps}$) | $1 \\times 800 = \\mathbf{800\\text{ ps}}$ | $1{,}000 \\times 800 = \\mathbf{800{,}000\\text{ ps}}$ | Nhanh hơn khi chỉ có 1 lệnh đơn lẻ |\n| **Pipeline 5 tầng** ($T = 200\\text{ ps}$) | $5 \\times 200 = \\mathbf{1{,}000\\text{ ps}}$ | $(5 + 1000 - 1) \\times 200 = \\mathbf{200{,}800\\text{ ps}}$ | **Nhanh hơn tới $3.98\\times$** khi chạy chương trình dài! |"
          },
          simSpotlight: 'Hãy xem bộ thông số thực tế lấy từ **Đề cuối kỳ 201** ở khung bên phải: quan sát cách `T_pipe` được chọn bằng đúng tầng có độ trễ lớn nhất và đối chiếu với chỉ số `Speedup lý tưởng` ở phía trên.',
          simConfig: { mode: 'timing', title: 'Timing Đề cuối kỳ 201 (Single vs Pipeline)', delayPreset: 'exam_201' },
          checkpoint: {
            question: 'Một bạn sinh viên nhận xét: "Áp dụng Pipeline 5 tầng giúp mỗi lệnh riêng lẻ trong chương trình chạy nhanh hơn 5 lần." Nhận xét này đúng hay sai? Tại sao?',
            answer: 'Nhận xét này **sai hoàn toàn**. Pipelining không giảm độ trễ (latency) của từng lệnh đơn lẻ (thậm chí còn tăng lên do các tầng không cân bằng nhau và độ trễ của thanh ghi đường ống), mà nó làm tăng **thông lượng (throughput)** — giúp hoàn thành nhiều lệnh gối đầu nhau hơn trong cùng một khoảng thời gian.'
          }
        },
        {
          phase: 'code',
          title: 'Công thức Tổng quát Thời gian Thực thi cho $N$ Lệnh',
          connection: 'Hệ số tăng tốc $4.0\\times$ ở bước trước chỉ đạt được khi số lệnh $N$ tiến tới vô cùng. Vậy với một đoạn chương trình hữu hạn gồm đúng $N$ lệnh, ta tính thời gian chạy thực tế của Pipeline ra sao?',
          narrative: `Để tính tổng số chu kỳ cần thiết khi thực thi $N$ lệnh độc lập trên một đường ống có $k$ tầng (với MIPS thì $k = 5$), ta chia quá trình thành hai phần rất trực quan:
1. **Giai đoạn lấp đầy đường ống (Fill time):** Lệnh đầu tiên phải đi trọn qua cả $k$ tầng từ \`IF\` đến \`WB\`, nên nó tiêu tốn đúng **$k$ chu kỳ**.
2. **Giai đoạn ổn định (Steady state):** Kể từ thời điểm lệnh đầu tiên ra khỏi \`WB\`, cứ mỗi chu kỳ tiếp theo lại có thêm đúng 1 lệnh hoàn thành. Vì còn $(N - 1)$ lệnh phía sau, ta chỉ cần thêm đúng **$(N - 1)$ chu kỳ** nữa.

Nếu trong quá trình chạy có phát sinh thêm $S$ chu kỳ phải dừng chờ (gọi là **Stall**, sẽ học kỹ ở Bài 7), ta cộng trực tiếp $S$ vào tổng số chu kỳ:
$$\\text{Cycles}_{\\text{pipe}} = k + N - 1 + S$$

Từ đó, ta thu được công thức so sánh tổng thời gian thực thi giữa hai kiến trúc cho cùng một chương trình $N$ lệnh:
$$T_{\\text{exec}}(\\text{Pipeline}, N) = (k + N - 1 + S) \\times T_{\\text{pipe}}$$
$$T_{\\text{exec}}(\\text{Single-Cycle}, N) = N \\times T_{\\text{single}}$$

Bạn sẽ thấy ngay một điểm thú vị: khi $N = 1$, Single-Cycle thắng; nhưng chỉ cần $N$ vượt qua **điểm hòa vốn (break-even point)** — thường chỉ từ $N = 2$ hoặc $N = 3$ lệnh trở lên — là Pipeline bắt đầu vượt trội hoàn toàn.`,
          codeBlock: {
            title: 'Hàm tính toán thời gian thực thi và điểm hòa vốn giữa Pipeline và Single-Cycle',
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
// Thử với thông số Practice Test 115 (T_single = 900 ps, T_pipe = 250 ps, k = 5):
// N = 1:   Single = 900 ps    < Pipe = 1,250 ps  (Single-Cycle nhanh hơn)
// N = 2:   Single = 1,800 ps  > Pipe = 1,500 ps  (Pipeline bắt đầu vượt lên!)
// N = 100: Single = 90,000 ps vs Pipe = 26,000 ps (Pipeline nhanh gấp 3.46 lần)`
          },
          simSpotlight: 'Hãy kiểm tra bảng Timing của **Practice Test 115** ở bên phải để xem chi tiết cách cộng thêm độ trễ của bộ chọn `MUX` và khối `Sign-Extend` trên từng loại lệnh.',
          simConfig: { mode: 'timing', title: 'Phân tích Critical Path (Test 115)', delayPreset: 'test_115' },
          checkpoint: {
            question: 'Với $T_{\\text{single}} = 800\\text{ ps}$, $T_{\\text{pipe}} = 200\\text{ ps}$ và Pipeline 5 tầng không có Stall, nếu chạy một chương trình gồm đúng 10 lệnh thì Pipeline nhanh hơn Single-Cycle bao nhiêu lần?',
            answer: 'Ta có $T_{\\text{single}} = 10 \\times 800 = 8000\\text{ ps}$ và $T_{\\text{pipe}} = (5 + 10 - 1) \\times 200 = 14 \\times 200 = 2800\\text{ ps}$. Do đó, hệ số tăng tốc là $\\text{Speedup} = 8000 / 2800 \\approx 2.86\\times$.'
          }
        },
        {
          phase: 'connect',
          title: '3 Rào cản của Pipeline: Structural, Data và Control Hazards',
          connection: 'Từ đầu bài đến giờ, chúng ta mới chỉ xét trường hợp lý tưởng khi các lệnh hoàn toàn độc lập nhau. Tuy nhiên, trong phần mềm thực tế, các lệnh luôn phải dùng chung phần cứng, phụ thuộc kết quả của nhau và có rẽ nhánh.',
          narrative: `Trong kiến trúc máy tính, bất kỳ tình huống nào khiến lệnh kế tiếp **không thể bước vào thực thi ở đúng chu kỳ tiếp theo** như kế hoạch đều được gọi là **Xung đột đường ống (Pipeline Hazard)**. Toàn bộ các trục trặc này được phân thành đúng **3 nhóm**:

1. **Structural Hazard (Xung đột phần cứng / tài nguyên):** Xảy ra khi hai lệnh đang nằm ở hai tầng khác nhau cùng đòi truy cập một khối phần cứng duy nhất tại cùng một chu kỳ.
   - *Cách kiến trúc MIPS loại bỏ ngay từ đầu:* Thứ nhất, tách riêng bộ nhớ chứa lệnh (\`I-Mem\` cho tầng \`IF\`) và bộ nhớ chứa dữ liệu (\`D-Mem\` cho tầng \`MEM\`) để không bao giờ tranh chấp bộ nhớ. Thứ hai, thiết kế \`Register File\` theo cơ chế **truy cập nửa chu kỳ (Split-Cycle Access / Internal Bypass)**: tầng \`WB\` luôn **ghi** dữ liệu vào **nửa đầu chu kỳ**, còn tầng \`ID\` luôn **đọc** dữ liệu ở **nửa sau chu kỳ**. Nhờ vậy, hai lệnh có thể cùng dùng Register File trong một chu kỳ mà hoàn toàn không đụng độ.
2. **Data Hazard (Xung đột dữ liệu — trọng tâm Bài 7):** Xảy ra khi một lệnh cần sử dụng giá trị thanh ghi mà lệnh đứng trước đó đang tính toán nhưng chưa kịp ghi trả về Register File.
3. **Control Hazard (Xung đột điều khiển — trọng tâm Bài 8):** Xảy ra khi gặp lệnh rẽ nhánh (như \`beq\`): CPU chưa kịp xác định xem có nhảy sang địa chỉ mới hay không, nhưng theo nhịp đường ống đã phải nạp sẵn lệnh kế tiếp vào tầng \`IF\`.

Tiếp theo, hãy chuyển sang **Bài 7** để tìm hiểu cách kỹ sư phần cứng thiết kế bộ **Forwarding Unit** và **Hazard Detection Unit** nhằm hóa giải triệt để nhóm xung đột dữ liệu.`,
          codeBlock: {
            title: 'Minh họa 3 tình huống xung đột kinh điển trên MIPS Pipeline',
            lang: 'mips',
            code: `# 1. Structural Hazard: Đã được MIPS giải quyết bằng cách tách I-Mem/D-Mem và ghi/đọc nửa chu kỳ

# 2. Data Hazard (Xung đột dữ liệu — sẽ xử lý ở Bài 7):
add  $s0, $t0, $t1     # Tính $s0 xong ở EX (CC3) nhưng mãi tới WB (CC5) mới ghi vào RegFile
sub  $t2, $s0, $t3     # Cần đọc $s0 ngay ở ID (CC3) -> nếu không xử lý sẽ đọc nhầm giá trị cũ!

# 3. Control Hazard (Xung đột điều khiển — sẽ xử lý ở Bài 8):
beq  $s0, $s1, Target  # Ở CC1 chưa thể biết có nhảy hay không
add  $t4, $t5, $t6     # Đã lỡ nạp vào IF ở CC2 -> nếu beq nhảy thật thì phải hủy (Flush) lệnh này!`
          },
          simSpotlight: 'Hãy quan sát trước ví dụ về Data Hazard ở khung mô phỏng Pipeline bên phải: các ô **STALL màu đỏ** xuất hiện vì lệnh `sub` buộc phải đứng chờ lệnh `add` ghi xong `$s0`. Chúng ta sẽ giải phẫu toàn bộ cơ chế này ở Bài 7.',
          simConfig: { mode: 'pipeline', title: 'Xem trước Data Hazard trong Pipeline', code: 'add $s0, $t0, $t1\nsub $t2, $s0, $t3', forwarding: false, targetCycle: 3 },
          checkpoint: {
            question: 'Nhờ cơ chế phần cứng nào mà một lệnh đang ở tầng `WB` và một lệnh đang ở tầng `ID` có thể cùng truy cập Register File trong cùng một chu kỳ mà không gây ra Structural Hazard?',
            answer: 'Nhờ cơ chế **Split-Cycle Access (Internal RegFile Bypass)**: Register File được thiết kế để tầng `WB` thực hiện **ghi** ở **nửa đầu chu kỳ**, còn tầng `ID` thực hiện **đọc** ở **nửa sau chu kỳ**. Nhờ đó hai thao tác không trùng thời điểm và lệnh ở `ID` còn đọc được ngay giá trị vừa ghi.'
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
      subtitle: 'Từ 3 kiểu phụ thuộc dữ liệu RAW/WAR/WAW đến thiết kế Forwarding Unit, giải quyết Double Hazard và Load-Use Stall.',
      duration: '~22 phút',
      objectives: [
        'Định nghĩa và phân biệt rành mạch 3 kiểu phụ thuộc dữ liệu RAW, WAR, WAW và hiểu vì sao chỉ RAW gây Hazard trên MIPS 5 tầng.',
        'Hiểu rõ bản chất kỹ thuật Forwarding (Bypassing) với hai đường truyền tắt EX/MEM → EX (10) và MEM/WB → EX (01).',
        'Đọc và viết chuẩn xác điều kiện RTL của Forwarding Unit, bao gồm quy tắc ưu tiên cho Double Data Hazard.',
        'Hiểu tại sao Load-Use Hazard bắt buộc phải chèn 1 Stall và cách trình biên dịch loại bỏ nó bằng Code Scheduling.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Phụ thuộc Dữ liệu (RAW / WAR / WAW) & Bản chất của Stall',
          connection: 'Ở cuối Bài 6, ta đã thấy lệnh sau có thể đọc nhầm giá trị cũ nếu lệnh trước chưa ghi kịp vào Register File. Trước khi thiết kế mạch xử lý, hãy định nghĩa rõ các kiểu phụ thuộc dữ liệu trong một chương trình.',
          narrative: `Khi hai lệnh đứng gần nhau cùng truy cập vào một thanh ghi chung, giữa chúng hình thành **Phụ thuộc dữ liệu (Data Dependency)**, được chia thành đúng 3 loại:
1. **RAW (Read After Write — Đọc sau Ghi, hay Phụ thuộc thật):** Lệnh sau cần **đọc** kết quả mà lệnh trước đang **ghi**. Đây là phụ thuộc bắt buộc về mặt toán học.
2. **WAR (Write After Read — Ghi sau Đọc, hay Phụ thuộc giả):** Lệnh sau **ghi** đè vào một thanh ghi mà lệnh trước cần **đọc**.
3. **WAW (Write After Write — Ghi sau Ghi, hay Phụ thuộc đầu ra):** Cả hai lệnh đều **ghi** vào cùng một thanh ghi đích, đòi hỏi giá trị cuối cùng phải thuộc về lệnh đứng sau.

**Tại sao trên MIPS Pipeline 5 tầng chỉ duy nhất RAW mới gây ra Data Hazard?** Vì kiến trúc MIPS thực thi các lệnh theo đúng thứ tự chương trình (*in-order*): mọi lệnh đều đọc thanh ghi rất sớm ở tầng \`ID\` và chỉ ghi thanh ghi rất muộn ở tầng \`WB\`. Do đó, lệnh sau không bao giờ có cơ hội ghi sớm hơn thời điểm đọc hay ghi của lệnh trước — nên **WAR** và **WAW** không bao giờ gây sai lệch.

Ngược lại, xét một chuỗi có phụ thuộc **RAW** trên thanh ghi \`$v0\` (thanh ghi số 2): lệnh \`sub $v0, $at, $v1\` tính xong kết quả ở cuối tầng \`EX\` (\`CC3\`), nhưng phải đợi đến **nửa đầu \`WB\` (\`CC5\`)** mới ghi được vào Register File. Trong khi đó, lệnh ngay sau là \`and $t4, $v0, $a1\` lại muốn đọc \`$v0\` ở tầng \`ID\` ngay tại \`CC3\`.

Nếu phần cứng chưa có cơ chế đặc biệt, giải pháp duy nhất là tạo ra **Stall (chững đường ống)** — tức tạm dừng việc đẩy lệnh \`and\` đi tiếp và bơm vào giữa các **Bubble (bong bóng lệnh \`nop\`, là chu kỳ rỗng không làm thay đổi thanh ghi hay bộ nhớ)**. Cụ thể, lệnh \`and\` phải chịu tới **2 chu kỳ Stall** (\`CC3\` và \`CC4\`) để đợi đến nửa sau \`CC5\` mới được đọc đúng giá trị \`$v0\` vừa ghi!`,
          codeBlock: {
            lang: 'text',
            badge: "📊 Biểu đồ chu kỳ",
            title: "Timeline khi TẮT Forwarding: Lệnh sau phải chịu 2 chu kỳ Stall đầy lãng phí",
            code: "| Lệnh | CC1 | CC2 | CC3 | CC4 | CC5 | CC6 | CC7 | CC8 |\n|---|---|---|---|---|---|---|---|---|\n| **`sub $v0, $at, $v1`** | `IF` | `ID` | `EX` | `MEM` | **`WB`** *(ghi `$v0` nửa đầu)* | — | — | — |\n| **`and $t4, $v0, $a1`** | — | `IF` | **`STALL`** | **`STALL`** | **`ID`** *(đọc nửa sau)* | `EX` | `MEM` | `WB` |\n\n> **Điểm lãng phí:** kết quả `$v0` thực tế đã được ALU tính xong từ cuối **CC3**, nhưng vì tắt Forwarding nên lệnh `and` vẫn phải ngồi chờ suốt **2 chu kỳ Stall**!"
          },
          simSpotlight: 'Trên mô phỏng Pipeline bên phải, chế độ **`Forwarding: TẮT`** đang được chọn: bạn hãy đếm đúng **2 ô STALL màu đỏ** giữ chân lệnh `and` trước khi nó được vào `ID` ở `CC5`. Sau đó, bạn có thể thử bấm nút **`✕ Forwarding: TẮT`** để xem sự khác biệt.',
          simConfig: { mode: 'pipeline', title: 'Data Hazard khi TẮT Forwarding (2 Stalls)', code: 'sub $v0, $at, $v1\nand $t4, $v0, $a1\nor $t5, $a2, $v0', forwarding: false, targetCycle: 4 },
          checkpoint: {
            question: 'Với cơ chế Register File ghi nửa đầu chu kỳ và đọc nửa sau chu kỳ, nếu KHÔNG có Forwarding thì hai lệnh có phụ thuộc RAW cách nhau 1 lệnh độc lập xen giữa cần chèn bao nhiêu chu kỳ Stall?',
            answer: 'Lệnh 1 ghi kết quả ở nửa đầu `CC5`. Lệnh 3 theo lịch bình thường sẽ đi vào tầng `ID` ở `CC4`, sớm hơn 1 chu kỳ. Vì vậy, phần cứng chỉ cần chèn đúng **1 chu kỳ Stall** để đẩy tầng `ID` của lệnh 3 sang nửa sau `CC5`.'
          }
        },
        {
          phase: 'build',
          title: 'Kỹ thuật Forwarding (Bypassing) — Kéo dây tắt về thẳng ALU',
          connection: 'Ở bước 1, ta nhận ra một sự thật cực kỳ quan trọng: kết quả của lệnh `sub $v0, $at, $v1` thực ra đã có sẵn ngay tại thanh ghi đường ống `EX/MEM` vào cuối `CC3`. Tại sao lệnh `and` cứ phải chờ nó đi vòng qua `MEM → WB → RegFile`?',
          narrative: `Để triệt tiêu sự chờ đợi vô ích đó, các kiến trúc sư máy tính sáng tạo ra kỹ thuật **Forwarding (hay còn gọi là Bypassing — Chuyển tiếp dữ liệu tắt)**. Ý tưởng của kỹ thuật này rất tự nhiên: thay vì bắt lệnh sau đợi đọc giá trị mới từ Register File, phần cứng kéo thêm những đường dây điện trực tiếp từ đầu ra của các thanh ghi đường ống phía sau (\`EX/MEM\` và \`MEM/WB\`) quay ngược về đưa thẳng vào hai ngõ vào của khối \`ALU\` tại tầng \`EX\`.

Để khối \`ALU\` biết mỗi chu kỳ cần lấy toán hạng từ nguồn nào, ta đặt thêm **2 bộ chọn kênh (MUX) 3-sang-1** ngay trước hai ngõ vào của \`ALU\`:
- Bộ MUX trên được điều khiển bởi tín hiệu 2-bit **\`ForwardA\`** (ứng với toán hạng nguồn thứ nhất \`rs\`).
- Bộ MUX dưới được điều khiển bởi tín hiệu 2-bit **\`ForwardB\`** (ứng với toán hạng nguồn thứ hai \`rt\`).

Bảng mã điều khiển của \`ForwardA\` và \`ForwardB\` được quy ước chuẩn như sau:

| Mã điều khiển (\`ForwardA\` / \`ForwardB\`) | Nguồn dữ liệu đưa vào ALU | Tình huống tương ứng |
|---|---|---|
| **\`00\`** | Lấy bình thường từ thanh ghi đường ống \`ID/EX\` (đọc từ Register File) | Không có xung đột dữ liệu |
| **\`10\`** | Lấy tắt từ thanh ghi **\`EX/MEM\`** (kết quả ALU của lệnh đứng ngay trước — cách 1 lệnh) | **EX Hazard** |
| **\`01\`** | Lấy tắt từ thanh ghi **\`MEM/WB\`** (kết quả của lệnh đứng trước đó 2 bước — cách 2 lệnh) | **MEM Hazard** |

Nhờ có hai đường dây tắt này, toàn bộ chuỗi 3 lệnh \`sub → and → or\` chạy trơn tru mà **không tốn một chu kỳ Stall nào**:
- Tại **\`CC4\`** (khi \`and\` đang ở tầng \`EX\` và \`sub\` ở tầng \`MEM\`): bộ điều khiển bật \`ForwardA = 10\` để đưa giá trị \`$v0\` từ \`EX/MEM\` vào thẳng ngõ trên của \`ALU\`.
- Tại **\`CC5\`** (khi \`or\` đang ở tầng \`EX\` và \`sub\` ở tầng \`WB\`): bộ điều khiển bật \`ForwardB = 01\` để đưa giá trị \`$v0\` từ \`MEM/WB\` vào thẳng ngõ dưới của \`ALU\`.`,
          codeBlock: {
            title: 'Cùng chuỗi 3 lệnh khi BẬT Forwarding: Toàn bộ Stall biến mất (0 Stall)',
            lang: 'mips',
            code: `sub $v0, $at, $v1     # CC1:IF  CC2:ID  CC3:EX  CC4:MEM CC5:WB
and $t4, $v0, $a1     #         CC2:IF  CC3:ID  CC4:EX  CC5:MEM CC6:WB  (ForwardA = 10 từ EX/MEM)
or  $t5, $a2, $v0     #                 CC3:IF  CC4:ID  CC5:EX  CC6:MEM CC7:WB (ForwardB = 01 từ MEM/WB)`
          },
          simSpotlight: 'Hãy bấm lần lượt vào cột **`CC4`** và **`CC5`** trên bảng Gantt bên phải: bạn sẽ thấy **đường dây Forwarding màu xanh lá (`10`: EX→EX)** sáng lên ở `CC4` và **đường dây màu xanh dương (`01`: MEM→EX)** sáng lên ở `CC5`.',
          simConfig: { mode: 'pipeline', title: 'Forwarding EX-EX (10) & MEM-EX (01) -> 0 Stall', code: 'sub $v0, $at, $v1\nand $t4, $v0, $a1\nor $t5, $a2, $v0', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Trong ví dụ trên, tại sao lệnh `or $t5, $a2, $v0` ở chu kỳ CC5 lại kích hoạt tín hiệu `ForwardB = 01` chứ không phải `ForwardA = 01`?',
            answer: 'Vì trong lệnh `or $t5, $a2, $v0`, thanh ghi `$v0` nằm ở vị trí toán hạng nguồn **thứ hai (`rt`)**, tức được nối vào ngõ vào dưới của ALU (do `ForwardB` điều khiển). Trong khi đó, `$a2` ở vị trí `rs` (ngõ vào trên) không bị phụ thuộc nên `ForwardA = 00`.'
          }
        },
        {
          phase: 'code',
          title: 'Thuật toán RTL của Forwarding Unit & Bẫy Double Data Hazard',
          connection: 'Nếu chỉ có một lệnh phía trước ghi vào `$s1` thì mọi chuyện rất rõ ràng. Nhưng điều gì sẽ xảy ra khi CẢ lệnh ở `EX/MEM` lẫn lệnh ở `MEM/WB` đều cùng ghi vào `$s1`?',
          narrative: `Tình huống nhiều lệnh liên tiếp cùng cập nhật một thanh ghi đích — ví dụ \`add $s1, $s1, $s2\`, tiếp theo là \`add $s1, $s1, $s3\`, rồi đến \`add $s1, $s1, $s4\` — được gọi là **Xung đột dữ liệu kép (Double Data Hazard)**. Khi lệnh thứ 3 vào tầng \`EX\`, cả hai lệnh trước đều đang giữ giá trị của \`$s1\` ở \`EX/MEM\` và \`MEM/WB\`. Theo đúng logic chương trình, lệnh thứ 3 bắt buộc phải lấy **giá trị mới nhất**, tức là từ lệnh gần hơn đang nằm ở **\`EX/MEM\` (EX Hazard)**, tuyệt đối không được lấy giá trị cũ đã lỗi thời ở \`MEM/WB\`.

Để biến quy tắc này thành mạch cổng logic thật trong CPU, kỹ sư viết mô tả ở **mức truyền thanh ghi (RTL — Register Transfer Level)**, thường dùng ngôn ngữ Verilog. Ngoài quy tắc ưu tiên \`EX/MEM\` trước \`MEM/WB\`, bộ **Forwarding Unit** còn bắt buộc phải kiểm tra thêm 2 điều kiện bảo vệ rất quan trọng:
1. **\`RegWrite == 1\`:** Chỉ chuyển tiếp dữ liệu nếu lệnh phía trước thực sự có ghi vào thanh ghi đích. Nhờ điều kiện này, các lệnh không ghi thanh ghi như \`sw\` hay \`beq\` sẽ không bao giờ gây kích hoạt Forwarding nhầm.
2. **\`RegisterRd != 0\`:** Tuyệt đối không bao giờ chuyển tiếp thanh ghi **\`$zero\` (\`$0\`)**. Lý do là một lệnh vô tình ghi đích vào \`$0\` (như \`addi $zero, $t0, 5\`) vẫn có \`RegWrite = 1\`, và nếu chuyển tiếp kết quả \`5\` sang lệnh sau thì quy ước \`$zero\` luôn bằng \`0\` của MIPS sẽ bị phá vỡ.

Gộp toàn bộ các yêu cầu trên lại, ta có bộ điều kiện RTL chuẩn mực của **Forwarding Unit** (Slide Chương 4): luôn kiểm tra và ưu tiên **EX Hazard** trước, và chỉ kích hoạt **MEM Hazard** khi xác nhận chắc chắn không xảy ra EX Hazard trên cùng thanh ghi nguồn đó.`,
          codeBlock: {
            title: 'Mô tả RTL chuẩn xác của Forwarding Unit (EX Hazard & MEM Hazard)',
            lang: 'verilog',
            code: `// --- 1. EX Hazard (Ưu tiên cao nhất -> Forward = 10 từ EX/MEM) ---
if (EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRs))
    ForwardA = 2'b10;
if (EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRt))
    ForwardB = 2'b10;

// --- 2. MEM Hazard (Chỉ kích hoạt khi KHÔNG trùng EX Hazard -> Forward = 01 từ MEM/WB) ---
if (MEM_WB.RegWrite && (MEM_WB.RegisterRd != 0)
    && !(EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRs))
    && (MEM_WB.RegisterRd == ID_EX.RegisterRs))
    ForwardA = 2'b01;

if (MEM_WB.RegWrite && (MEM_WB.RegisterRd != 0)
    && !(EX_MEM.RegWrite && (EX_MEM.RegisterRd != 0) && (EX_MEM.RegisterRd == ID_EX.RegisterRt))
    && (MEM_WB.RegisterRd == ID_EX.RegisterRt))
    ForwardB = 2'b01;`
          },
          simSpotlight: 'Hãy kiểm tra chuỗi **Double Data Hazard** ở khung mô phỏng bên phải tại cột **`CC5`**: cả lệnh 1 (đang ở `WB`) và lệnh 2 (đang ở `MEM`) đều ghi vào `$s1`, nhưng Forwarding Unit ưu tiên bật **`ForwardA = 10` (lấy từ `EX/MEM`)** thay vì `01`.',
          simConfig: { mode: 'pipeline', title: 'Double Data Hazard: Ưu tiên EX/MEM (10) hơn MEM/WB (01)', code: 'add $s1, $s1, $s2\nadd $s1, $s1, $s3\nadd $s1, $s1, $s4', forwarding: true, targetCycle: 5 },
          checkpoint: {
            question: 'Tại sao mọi điều kiện kiểm tra trong Forwarding Unit đều bắt buộc phải có phép kiểm tra `RegisterRd != 0`?',
            answer: 'Bởi vì trong MIPS, thanh ghi `$0` (`$zero`) được cố định bằng `0`. Nếu một lệnh vô tình đặt thanh ghi đích là `$0` (ví dụ `addi $zero, $t0, 99`) rồi tạo ra kết quả ALU là `99`, thiếu điều kiện `RegisterRd != 0` sẽ làm lệnh phía sau đọc `$zero` nhận nhầm con số `99` qua đường dây Forwarding!'
          }
        },
        {
          phase: 'mechanism',
          title: 'Trường hợp Bất khả kháng: Load-Use Hazard & Bộ phát hiện Stall',
          connection: 'Forwarding vừa giải quyết gọn ghẽ mọi phụ thuộc giữa các lệnh tính toán ALU như `add`, `sub`, `and`. Tuy nhiên, nếu lệnh đứng trước là một lệnh đọc bộ nhớ **`lw`** thì sao?',
          narrative: `Khi một lệnh tải dữ liệu từ RAM (\`lw\`) đứng ngay trước một lệnh khác cần dùng thanh ghi vừa tải về, ta gặp phải **Xung đột Đọc–Dùng (Load-Use Data Hazard)**. Hãy theo dõi thời điểm dữ liệu thực sự xuất hiện trong chuỗi \`lw $s0, 20($t1)\` theo sau bởi \`and $t2, $s0, $t3\`:
- Ở cuối tầng \`EX\` (**\`CC3\`**), bộ \`ALU\` mới chỉ cộng xong **địa chỉ ô nhớ** (\`$t1 + 20\`), hoàn toàn **chưa đọc được dữ liệu từ RAM**.
- Phải đợi đến tận **cuối tầng \`MEM\` (\`CC4\`)**, khối Data Memory mới đọc xong giá trị thực của \`$s0\` để chốt vào thanh ghi \`MEM/WB\`.
- Trớ trêu thay, lệnh \`and\` đứng ngay sau lại cần \`$s0\` vào **đầu tầng \`EX\` (\`CC4\`)**. Để chuyển tiếp trực tiếp trong trường hợp này, mũi tên truyền dữ liệu phải **đi ngược thời gian** từ cuối \`CC4\` về đầu \`CC4\` — điều hoàn toàn bất khả thi về mặt vật lý!

Vì vậy, phần cứng buộc phải bổ sung thêm một khối chuyên trách đặt tại tầng \`ID\` gọi là **Bộ phát hiện Xung đột (Hazard Detection Unit)**. Ngay khi phát hiện lệnh đang ở tầng \`EX\` là \`lw\` (\`ID_EX.MemRead == 1\`) và thanh ghi đích của nó trùng với toán hạng nguồn của lệnh đang ở tầng \`ID\`, bộ này lập tức chèn đúng **1 chu kỳ Stall (Bubble)** bằng 3 thao tác phối hợp:
1. **Đặt \`PCWrite = 0\`:** Đóng băng thanh ghi \`PC\` để CPU không nạp lệnh mới mà giữ nguyên lệnh đang ở tầng \`IF\`.
2. **Đặt \`IF/ID.Write = 0\`:** Đóng băng thanh ghi \`IF/ID\` để ép lệnh \`and\` đứng lại ở tầng \`ID\` thêm 1 chu kỳ nữa.
3. **Chuyển bộ MUX điều khiển về \`0\`:** Bơm toàn bộ các tín hiệu điều khiển bằng \`0\` (đặc biệt là \`RegWrite = 0\` và \`MemWrite = 0\`) vào thanh ghi \`ID/EX\`, tạo thành một bong bóng lệnh \`nop\` vô hại trôi xuống tầng \`EX\`.

Nhờ lùi lệnh \`and\` lại đúng 1 chu kỳ như vậy, sang đến **\`CC5\`** khi \`and\` bước vào \`EX\`, dữ liệu từ lệnh \`lw\` đã nằm sẵn trong \`MEM/WB\` và được truyền tắt gọn gàng sang qua đường \`Forward = 01\`.`,
          codeBlock: {
            title: 'Thuật toán RTL của Hazard Detection Unit đặt tại tầng ID (Slide Ch4)',
            lang: 'verilog',
            code: `// Kiểm tra lệnh đang ở EX có phải lw (MemRead == 1) và ghi trùng thanh ghi lệnh ở ID đang đọc không
if (ID_EX.MemRead &&
   ((ID_EX.RegisterRt == IF_ID.RegisterRs) || (ID_EX.RegisterRt == IF_ID.RegisterRt)))
begin
    PCWrite        = 0;   // Đóng băng thanh ghi PC (không nạp lệnh mới)
    IF_ID_Write    = 0;   // Đóng băng IF/ID (giữ lệnh ở tầng ID thêm 1 chu kỳ)
    ID_EX_Ctrl_Mux = 0;   // Chèn 1 Bubble (nop) vào ID/EX với RegWrite = 0, MemWrite = 0
end`
          },
          simSpotlight: 'Hãy quan sát **`CC3`**, **`CC4`** và **`CC5`** trên mô phỏng bên phải: tại `CC3`, Hazard Detection Unit phát hiện `lw` trùng `$s0` với `and` nên chèn đúng **1 ô STALL đỏ** ở `CC4`; sang `CC5`, dây **`ForwardA = 01`** từ `MEM/WB` lập tức cấp dữ liệu cho `and` chạy tiếp.',
          simConfig: { mode: 'pipeline', title: 'Load-Use Hazard: 1 Stall + Forward 01 ở CC5', code: 'lw $s0, 20($t1)\nand $t2, $s0, $t3\nor $t4, $s0, $t5', forwarding: true, targetCycle: 4 },
          checkpoint: {
            question: 'Tại sao điều kiện phát hiện Load-Use Hazard lại kiểm tra trường `ID_EX.RegisterRt` chứ không phải `ID_EX.RegisterRd`?',
            answer: 'Bởi vì lệnh `lw` (lệnh duy nhất bật `MemRead = 1`) thuộc định dạng **I-type**, không hề có trường `rd`. Thanh ghi đích nhận dữ liệu đọc từ RAM luôn nằm ở trường **`rt` (`bits 20:16`)**.'
          }
        },
        {
          phase: 'connect',
          title: 'Tối ưu Phần mềm: Lập lịch Lệnh (Code Scheduling) Xóa sạch Stall',
          connection: 'Phần cứng không thể tránh khỏi 1 chu kỳ Load-Use Stall nếu lệnh dùng dữ liệu đứng dính sát ngay sau lệnh `lw`. Vậy có cách nào xóa bỏ hoàn toàn chu kỳ lãng phí đó mà không tốn thêm bất kỳ mạch điện nào không?',
          narrative: `Giải pháp nằm ở sự phối hợp thông minh giữa phần cứng và phần mềm thông qua kỹ thuật **Lập lịch lệnh (Instruction Scheduling hay Code Scheduling)**. Đây là kỹ thuật tối ưu hóa do **trình biên dịch (Compiler)** thực hiện: trình biên dịch phân tích sự phụ thuộc giữa các lệnh trong mã nguồn, tìm một lệnh độc lập nằm ở phía sau (không dùng đến kết quả của lệnh \`lw\`), rồi **đưa lệnh đó lên chèn vào khe trống giữa \`lw\` và lệnh dùng nó**. Khi khe chờ bị lấp bằng một lệnh hữu ích, CPU không còn phải đứng chờ nữa mà kết quả chương trình vẫn được giữ nguyên tuyệt đối.

Hãy xem bài toán C rất kinh điển trong Slide Chương 4 gồm hai phép tính \`a = b + e;\` và \`c = b + f;\` (giả sử địa chỉ nền nằm trong \`$t0\`):
- Nếu dịch tuần tự ngây thơ từng dòng (\`lw b\` → \`lw e\` → \`add b+e\` → \`sw a\` → \`lw f\` → \`add b+f\` → \`sw c\`), ta sẽ dính liền **2 lần Load-Use Stall** (tổng cộng mất **13 chu kỳ**): lần thứ nhất do \`add\` dùng ngay \`e\` vừa tải, lần thứ hai do \`add\` dùng ngay \`f\` vừa tải.
- Nhưng nếu trình biên dịch khéo léo kéo lệnh \`lw $t4, 8($t0)\` (tải biến \`f\`, hoàn toàn độc lập với phép cộng \`b + e\`) lên đặt xen vào giữa lệnh tải \`e\` và lệnh cộng \`b + e\`, thì **cả 2 chu kỳ Stall đều biến mất hoàn toàn**. Toàn bộ 7 lệnh giờ chỉ tốn đúng **11 chu kỳ** mà không phải chỉnh sửa bất kỳ transistor nào trong CPU!`,
          codeBlock: {
            lang: 'mips',
            title: "So sánh trước và sau Code Scheduling: Từ 2 Stalls (13 CC) giảm còn 0 Stall (11 CC)",
            code: "# === TRƯỚC KHI LẬP LỊCH (2 Load-Use Stalls — 13 CC) ===\nlw   $t1, 0($t0)    # tải b\nlw   $t2, 4($t0)    # tải e\nadd  $t3, $t1, $t2  # <-- STALL #1 (chờ $t2 từ lw)\nsw   $t3, 12($t0)   # lưu a\nlw   $t4, 8($t0)    # tải f\nadd  $t5, $t1, $t4  # <-- STALL #2 (chờ $t4 từ lw)\nsw   $t5, 16($t0)   # lưu c\n\n# === SAU CODE SCHEDULING (0 STALL — 11 CC!) ===\nlw   $t1, 0($t0)    # tải b\nlw   $t2, 4($t0)    # tải e\nlw   $t4, 8($t0)    # tải f (đưa lên lấp khe trống!)\nadd  $t3, $t1, $t2  # 0 Stall! ($t2 đã xong MEM)\nsw   $t3, 12($t0)   # lưu a\nadd  $t5, $t1, $t4  # 0 Stall! ($t4 đã xong MEM)\nsw   $t5, 16($t0)   # lưu c"
          },
          simSpotlight: 'Hãy kiểm chứng ngay đoạn mã sau khi tối ưu trên mô phỏng bên phải: chỉ số **`Stalls: 0`**, toàn bộ 7 lệnh hoàn thành gọn gàng trong đúng **11 chu kỳ** nhờ sự phối hợp nhịp nhàng giữa Compiler và Forwarding Unit.',
          simConfig: { mode: 'pipeline', title: 'Code Scheduling: 7 lệnh chạy trọn 0 Stall (11 CC)', code: 'lw $t1, 0($t0)\nlw $t2, 4($t0)\nlw $t4, 8($t0)\nadd $t3, $t1, $t2\nsw $t3, 12($t0)\nadd $t5, $t1, $t4\nsw $t5, 16($t0)', forwarding: true, targetCycle: 5 },
          checkpoint: {
            question: 'Trong quá trình tối ưu Code Scheduling ở ví dụ trên, trình biên dịch có được phép đẩy lệnh `sw $t3, 12($t0)` lên đứng trước lệnh `add $t3, $t1, $t2` không? Tại sao?',
            answer: '**Tuyệt đối không được phép!** Lệnh `sw` có phụ thuộc thật (RAW) vào thanh ghi `$t3` do lệnh `add` tính ra. Nếu đảo lên trước, lệnh `sw` sẽ lưu giá trị rác cũ của `$t3` xuống bộ nhớ; kỹ thuật Code Scheduling chỉ được phép di chuyển các lệnh không vi phạm bất kỳ quan hệ phụ thuộc dữ liệu nào.'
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
      subtitle: 'Hiểu bản chất xung đột rẽ nhánh, chi phí phạt Flush và cách xây dựng Máy trạng thái 2-bit Saturating Counter.',
      duration: '~15 phút',
      objectives: [
        'Định nghĩa rõ Control Hazard, trạng thái Taken/Not-Taken, thao tác Flush và giảm Branch Penalty từ 3 xuống 1 chu kỳ.',
        'Phân biệt Dự đoán Tĩnh (Static) với Dự đoán Động (Dynamic) và hiểu vai trò của hai bảng BHT và BTB.',
        'Giải thích được nguyên nhân bộ dự đoán 1-bit bị lỗi sai kép trên các vòng lặp lồng nhau.',
        'Xây dựng và mô phỏng chuẩn xác Máy trạng thái 2-bit Saturating Counter (00/01/10/11).'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Control Hazard, Thao tác Flush & Giảm Branch Penalty',
          connection: 'Ở Bài 7, chúng ta đã giải quyết xong toàn bộ Data Hazard bằng Forwarding và Code Scheduling. Bây giờ, hãy xử lý rào cản lớn cuối cùng của Pipeline: chuyện gì xảy ra khi CPU gặp một lệnh rẽ nhánh như `beq`?',
          narrative: `Để hiểu vấn đề này một cách rõ ràng, trước hết ta làm quen với bốn thuật ngữ quen thuộc khi phân tích rẽ nhánh:
- **Control Hazard (Xung đột điều khiển):** Là tình huống xảy ra khi CPU nạp một lệnh rẽ nhánh (như \`beq\`, \`bne\`), nhưng ngay ở chu kỳ kế tiếp CPU vẫn chưa kịp tính xong điều kiện nhảy để biết nên nạp lệnh tiếp theo ở đâu.
- **Taken (Nhảy nhánh) và Not-Taken (Không nhảy):** Nếu điều kiện rẽ nhánh thỏa mãn khiến \`PC\` nhảy tới địa chỉ đích mới, ta gọi nhánh đó là **Taken (\`T\`)**. Ngược lại, nếu điều kiện sai và chương trình đi tiếp bình thường sang \`PC + 4\`, ta gọi nhánh đó là **Not-Taken (\`N\`)**.
- **Flush (Xả / Hủy lệnh):** Là thao tác phần cứng xóa sạch các lệnh đã lỡ nạp nhầm vào đường ống bằng cách biến tín hiệu điều khiển của chúng thành lệnh rỗng \`nop\`, ngăn không cho chúng làm hỏng thanh ghi hay bộ nhớ.
- **Branch Penalty (Chi phí phạt rẽ nhánh):** Là số chu kỳ đồng hồ bị lãng phí mỗi khi CPU nạp sai hướng và buộc phải thực hiện Flush.

Hãy xem cách phần cứng cải tiến chi phí phạt này qua hai thế hệ thiết kế Pipeline:
1. **Quyết định nhánh ở tầng \`MEM\` (thiết kế ban đầu):** Nếu đợi lệnh \`beq\` đi đến tận tầng \`MEM\` (chu kỳ thứ 4) mới biết kết quả so sánh, thì trong lúc đó CPU đã lỡ nạp sẵn **3 lệnh kế tiếp** vào đường ống. Khi nhánh thực sự \`Taken\`, cả 3 lệnh đó đều sai và phải bị Flush, khiến **Branch Penalty lên tới 3 chu kỳ**.
2. **Quyết định nhánh sớm tại tầng \`ID\` (Early Branch Resolution):** Kỹ sư phần cứng dời bộ cộng địa chỉ đích \`Branch Adder\` cùng một bộ so sánh bằng siêu nhanh (\`XOR + NOR\` kiểm tra \`$rs == $rt\`) lùi sớm về ngay **tầng \`ID\`**. Nhờ vậy, ngay cuối chu kỳ thứ 2 CPU đã biết chắc nhánh \`Taken\` hay \`Not-Taken\`. Nếu đoán sai, CPU chỉ phải bật tín hiệu \`IF.Flush\` để hủy đúng **1 lệnh** vừa lỡ nạp ở \`IF\`, kéo **Branch Penalty giảm từ 3 xuống chỉ còn 1 chu kỳ**!

Với thiết kế mới này, chiến lược đơn giản nhất mà CPU thường áp dụng là **Predict Not-Taken (Mặc định đoán không nhảy)**: cứ mạnh dạn nạp tiếp \`PC + 4\`; nếu thực tế không nhảy thì mất **0 chu kỳ phạt**, còn nếu thực tế có nhảy thì chỉ mất đúng **1 chu kỳ Flush**.`,
          codeBlock: {
            lang: 'text',
            badge: "📝 So sánh chi phí Flush",
            title: "So sánh trực quan chi phí Flush khi quyết định nhánh ở tầng MEM vs tầng ID",
            code: "- **Thiết kế cũ (quyết định nhánh ở tầng MEM — CC4):** lệnh `beq` đi qua `IF (CC1) → ID (CC2) → EX (CC3) → MEM (CC4)` ⇒ đã lỡ nạp sẵn **3 lệnh** đi sau ⇒ nếu rẽ nhánh xảy ra phải **Flush 3 chu kỳ**!\n- **Thiết kế cải tiến (quyết định sớm ngay tầng ID — CC2):**\n  - **CC1:** `beq` ở `IF`.\n  - **CC2:** `beq` ở `ID` (so sánh xong ngay!) trong khi lệnh `PC + 4` đang ở `IF` — nếu `beq` nhảy thật (Taken), bật `IF.Flush` xóa lệnh này.\n  - **CC3:** `beq` sang `EX`, lệnh `PC + 4` bị `[FLUSH]`, còn lệnh đích `Target` vào thẳng `IF` ⇒ chỉ tốn đúng **1 chu kỳ phạt**!"
          },
          simSpotlight: 'Hãy quan sát bảng lịch sử dự đoán ở khung bên phải: mỗi dòng được đánh dấu **`✕ SAI (Flush)`** chính là một lần dự đoán nhầm hướng nhảy, buộc CPU phải xả lệnh lỡ nạp và gánh chi phí Branch Penalty.',
          simConfig: { mode: 'branch', title: 'Theo dõi dự đoán nhánh & sự kiện Flush', outcomes: 'T,T,T,N,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Trong một chương trình có 20% số lệnh là lệnh rẽ nhánh, nếu bộ dự đoán đoán sai 40% số lần rẽ nhánh và mỗi lần sai chịu Branch Penalty bằng 1 chu kỳ, thì Control Hazard làm tăng CPI trung bình lên thêm bao nhiêu?',
            answer: 'Mức tăng CPI trung bình được tính bằng tích xác suất gặp lệnh nhánh, tỉ lệ đoán sai và số chu kỳ phạt: $\\Delta CPI_{\\text{branch}} = 0.20 \\times 0.40 \\times 1 = 0.08$ chu kỳ/lệnh.'
          }
        },
        {
          phase: 'build',
          title: 'Dự đoán Tĩnh (Static) vs Dự đoán Động (Dynamic + BHT & BTB)',
          connection: 'Chiến lược luôn đoán Not-Taken tuy đơn giản nhưng sẽ thất bại nặng nề trên các vòng lặp (như `for (i = 0; i < 1000; i++)`), nơi lệnh rẽ nhánh quay ngược ở cuối vòng lặp được chọn (Taken) tới 99.9% số lần!',
          narrative: `Để nâng tỉ lệ đoán đúng lên trên 90–95%, các bộ xử lý hiện đại trang bị cơ chế **Dự đoán nhánh (Branch Prediction)** — tức chủ động phỏng đoán hướng nhảy ngay từ lúc nạp lệnh thay vì chờ đợi. Cơ chế này gồm hai trường phái chính:

1. **Dự đoán Tĩnh (Static Branch Prediction):** Là phương pháp áp dụng một quy tắc cố định dựa trên cấu trúc mã lệnh, hoàn toàn không thay đổi hay học hỏi trong lúc chương trình chạy. Quy tắc tĩnh phổ biến nhất là **BTFNT (Backward Taken, Forward Not-Taken)**: nếu nhánh nhảy lùi về phía trước (offset âm, đặc trưng của lệnh quay lại đầu vòng lặp) thì luôn đoán **Taken**; còn nếu nhánh nhảy tới phía sau (offset dương, thường là nhánh \`if/else\` xử lý trường hợp hiếm) thì luôn đoán **Not-Taken**.
2. **Dự đoán Động (Dynamic Branch Prediction):** Là phương pháp cho phép phần cứng tự ghi nhớ lịch sử thực thi gần đây của từng lệnh rẽ nhánh cụ thể để dự đoán hành vi tiếp theo. Một bộ dự đoán động hoàn chỉnh gồm hai bảng bộ nhớ nhỏ rất nhanh đặt ngay cạnh tầng \`IF\`:
   - **BHT (Branch History Table — Bảng lịch sử nhánh):** Dùng các bit thấp của địa chỉ lệnh \`PC\` làm chỉ mục tra cứu để lưu trạng thái dự đoán (1 bit hoặc 2 bit) cho biết nhánh đó gần đây có xu hướng \`Taken\` hay \`Not-Taken\`.
   - **BTB (Branch Target Buffer — Bộ đệm địa chỉ đích):** Lưu sẵn địa chỉ đích nhảy \`BranchTarget\` tương ứng với từng \`PC\`. Bảng này cực kỳ cần thiết bởi vì ở tầng \`IF\`, CPU chưa kịp giải mã lệnh để cộng ra địa chỉ đích; nhờ có BTB, ngay khi BHT báo "nhảy", CPU lấy ngay địa chỉ đích từ BTB để nạp lệnh đúng vào chu kỳ kế tiếp với **0 chu kỳ phạt**!`,
          codeBlock: {
            title: 'Vòng lặp 5 bước kinh điển sinh ra chuỗi kết quả nhánh T, T, T, T, N',
            lang: 'mips',
            code: `# Lệnh bne ở cuối vòng lặp nhảy lùi về nhãn loop (offset âm -> BTFNT đoán Taken)
loop:
    add  $s0, $s0, $t0
    addi $t0, $t0, -1
    bne  $t0, $zero, loop   # 4 lần đầu: Taken (T) | Lần cuối cùng ($t0 == 0): Not-Taken (N)`
          },
          simSpotlight: 'Hãy xem mô phỏng bên phải với chuỗi chạy 2 lần liên tiếp của vòng lặp 5 bước (`T,T,T,T,N,T,T,T,T,N`): bạn sẽ thấy độ chính xác của bộ dự đoán động **2-bit (80%)** vượt trội hoàn toàn so với **1-bit (60%)**.',
          simConfig: { mode: 'branch', title: 'Vòng lặp lồng nhau: 2-bit (80%) vs 1-bit (60%)', outcomes: 'T,T,T,T,N,T,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Tại sao bảng lịch sử nhánh (BHT) phải hoạt động song hành cùng Bộ đệm địa chỉ đích (BTB) nếu CPU muốn đạt 0 chu kỳ phạt khi đoán đúng một nhánh Taken?',
            answer: 'Vì bảng BHT chỉ trả lời câu hỏi **có nhảy hay không** (`Taken` hay `Not-Taken`), nhưng tại giai đoạn `IF` thì lệnh `beq` còn chưa kịp được giải mã để cộng ra địa chỉ đích. Bảng BTB giúp cung cấp ngay **`BranchTarget`** từ `PC` để tầng `IF` nạp lệnh đích ngay ở chu kỳ sau đó mà không phải chờ tầng `ID`.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Bộ dự đoán 1-bit & Điểm yếu Sai kép trên Vòng lặp Lồng nhau',
          connection: 'Khi thiết kế bảng BHT cho bộ dự đoán động, phương án tiết kiệm nhất là dùng đúng 1 bit cho mỗi mục. Vậy tại sao trong thực tế hầu hết các CPU lại chấp nhận tốn gấp đôi dung lượng để dùng 2 bit?',
          narrative: `Trước hết, ta định nghĩa cách hoạt động của **Bộ dự đoán 1-bit (1-bit Branch Predictor)**: mỗi ô trong bảng BHT chỉ lưu đúng 1 bit biểu thị kết quả của lần rẽ nhánh gần nhất — nếu lần trước là \`Taken\` (lưu bit \`1\`) thì lần này đoán \`Taken\`; nếu lần trước là \`Not-Taken\` (lưu bit \`0\`) thì lần này đoán \`Not-Taken\`. Nói ngắn gọn, chỉ cần đoán sai đúng **1 lần**, bộ dự đoán 1-bit sẽ lập tức đổi hướng ngay!

Sự "nhạy cảm quá mức" đó tạo ra một điểm yếu chí mạng trên các **vòng lặp lồng nhau** (cấu trúc xuất hiện dày đặc trong duyệt mảng 2 chiều hay xử lý ma trận). Giả sử vòng lặp bên trong lặp 3 lần rồi thoát, sinh ra chuỗi \`T, T, T, N\`, và được gọi lặp lại liên tục (\`T, T, T, N, T, T, T, N\`):
- Khởi đầu ở vòng ngoài thứ nhất, trạng thái 1-bit đang là \`T\` nên nó đoán đúng liên tiếp 3 lần đầu (\`T, T, T\`).
- Đến **lần #4** (thoát khỏi vòng lặp trong), thực tế là \`N\`. Bộ 1-bit bị **đoán SAI lần 1** và lập tức **lật trạng thái sang \`N\`**.
- Sang **lần #5** (bắt đầu vòng lặp trong mới), thực tế quay lại là \`T\`. Thế nhưng vì vẫn đang nhớ cú thoát \`N\` ở lần trước, bộ 1-bit lại đoán \`N\` và dính ngay **đoán SAI lần 2**, rồi mới chịu lật trở về \`T\`!

**Hệ quả:** Cứ mỗi lần hoàn thành một lượt vòng lặp trong, bộ dự đoán 1-bit luôn bị **sai kép (2 lần mispredict)** — một lần khi thoát vòng và thêm một lần oan uổng khi vừa quay lại đầu vòng mới.`,
          codeBlock: {
            lang: 'text',
            badge: "📊 Bảng lần vết 1-bit vs 2-bit",
            title: "Lần vết trực tiếp lỗi \"sai kép\" của 1-bit so với 2-bit trên chuỗi T, T, T, N | T, T, T, N",
            code: "Xét chuỗi 2 vòng lặp liên tiếp `T, T, T, N | T, T, T, N` (khởi tạo `T` / `11`):\n\n| Lần chạy | #1 | #2 | #3 | #4 *(thoát)* | #5 *(vòng mới)* | #6 | #7 | #8 *(thoát)* | Kết quả |\n|---|---|---|---|---|---|---|---|---|---|\n| **Thực tế** | `T` | `T` | `T` | `N` | `T` | `T` | `T` | `N` | 8 nhánh |\n| **1-bit** | `T ✓` | `T ✓` | `T ✓` | `T ✕→N` | **`N ✕→T`** | `T ✓` | `T ✓` | `T ✕→N` | **Sai 3/8 (62.5%)** |\n| **2-bit** | `11 ✓` | `11 ✓` | `11 ✓` | `11 ✕→10` | **`10 ✓→11`** | `11 ✓` | `11 ✓` | `11 ✕→10` | **Sai 2/8 (75.0%)** |\n\n> Bộ **1-bit** bị lỗi *\"sai kép\"* ở cuối vòng cũ (#4) và đầu vòng mới (#5); còn bộ **2-bit** chỉ hạ từ `11` xuống `10` ở #4 nên sang #5 vẫn đoán đúng `T`!"
          },
          simSpotlight: 'Hãy đối chiếu hai thẻ chỉ số **Độ chính xác 2-Bit (75%)** và **1-Bit (62.5%)** bên phải, sau đó nhìn vào dòng `#4` và `#5` của bảng 2-bit: cú thoát `N` ở `#4` chỉ hạ trạng thái từ `11` xuống `10` (vẫn giữ hướng đoán `T`), nên bước `#5` đoán **ĐÚNG ngay lập tức**!',
          simConfig: { mode: 'branch', title: 'Chứng minh 2-bit sửa lỗi sai kép của 1-bit', outcomes: 'T,T,T,N,T,T,T,N', bits: 2, initState: 3 },
          checkpoint: {
            question: 'Xét một vòng lặp trong thực hiện 9 lần nhảy `T` rồi 1 lần thoát `N` (tổng 10 nhánh) và được chạy lặp đi lặp lại rất nhiều lần trong một vòng lặp ngoài. Độ chính xác tiệm cận của bộ dự đoán 1-bit và 2-bit lần lượt là bao nhiêu?',
            answer: 'Trong mỗi chu kỳ 10 nhánh, bộ **1-bit** luôn bị sai kép 2 lần (lúc thoát và lúc vào lại) nên độ chính xác chỉ đạt **80%**. Trong khi đó, bộ **2-bit** chỉ sai duy nhất 1 lần lúc thoát vòng lặp nên đạt độ chính xác **90%**.'
          }
        },
        {
          phase: 'code',
          title: 'Máy Trạng thái Hữu hạn & Bộ đếm Bão hòa 2-bit (`00 → 01 → 10 → 11`)',
          connection: 'Để khắc phục tính "dễ lung lay" của bộ dự đoán 1-bit, ta cần tạo ra một độ trễ tâm lý gọi là **tính quán tính (hysteresis)**: phải gặp dự đoán sai **2 lần liên tiếp** thì máy mới chịu đổi hướng dự đoán!',
          narrative: `Để hiện thực hóa nguyên lý quán tính đó bằng phần cứng, ta xây dựng một **Máy trạng thái hữu hạn (FSM — Finite State Machine)** — tức một mô hình mạch số có số lượng trạng thái cố định, tự động chuyển đổi trạng thái sau mỗi lần nhận kết quả thực tế. Cụ thể, bộ dự đoán 2-bit là một **Bộ đếm bão hòa (Saturating Counter)** 2-bit mang các giá trị từ \`0\` (\`00\`) đến \`3\` (\`11\`). Từ **"bão hòa"** có nghĩa là khi bộ đếm đã chạm trần \`11\` mà vẫn gặp \`T\` thì nó giữ nguyên ở \`11\`, còn khi chạm đáy \`00\` mà vẫn gặp \`N\` thì nó giữ nguyên ở \`00\`, tuyệt đối không bị tràn quay vòng sang đầu kia.

Bốn trạng thái của máy được đặt tên rất dễ hiểu theo mức độ tự tin:
- **\`00\` (0 — Strongly Not-Taken / Rất chắc không nhảy):** Máy dự đoán **\`N\`**. Nếu thực tế là \`N\` thì giữ nguyên \`00\`; nếu thực tế là \`T\` thì tăng một nấc lên \`01\`.
- **\`01\` (1 — Weakly Not-Taken / Hơi nghiêng về không nhảy):** Máy vẫn dự đoán **\`N\`**. Nếu thực tế là \`N\` thì củng cố về \`00\`; nếu thực tế là \`T\` thì tăng lên \`10\` (chính thức đổi hướng sang đoán nhảy!).
- **\`10\` (2 — Weakly Taken / Hơi nghiêng về nhảy):** Máy dự đoán **\`T\`**. Nếu thực tế là \`T\` thì củng cố lên \`11\`; nếu thực tế là \`N\` thì tụt về \`01\` (đổi hướng sang đoán không nhảy!).
- **\`11\` (3 — Strongly Taken / Rất chắc sẽ nhảy):** Máy dự đoán **\`T\`**. Nếu thực tế là \`T\` thì giữ nguyên \`11\`; nếu thực tế là \`N\` thì chỉ hạ nhẹ xuống \`10\` (vẫn giữ dự đoán \`T\` cho lần tới!).

**Mẹo lập trình và làm bài thi cực gọn:**
- Hướng dự đoán hoàn toàn do **bit cao nhất (MSB)** quyết định: nếu \`state >= 2\` (\`10\` hoặc \`11\`) thì đoán **\`T\`**; ngược lại (\`00\` hoặc \`01\`) thì đoán **\`N\`**.
- Quy tắc cập nhật chỉ là hai dòng kẹp giá trị: gặp \`T\` thì \`state = min(3, state + 1)\`, gặp \`N\` thì \`state = max(0, state - 1)\`.`,
          codeBlock: {
            title: 'Cài đặt hoàn chỉnh Máy Trạng thái 2-bit Saturating Counter',
            lang: 'javascript',
            code: `function run2BitPredictor(outcomes, initState = 3) {
  let state = initState; // 0: 00(SN), 1: 01(WN), 2: 10(WT), 3: 11(ST)
  let hits = 0;
  for (const actual of outcomes) {
    const predicted = state >= 2 ? 'T' : 'N'; // Bit cao nhất quyết định hướng dự đoán
    if (predicted === actual) hits++;
    // Cập nhật bộ đếm bão hòa trong đoạn [0, 3]
    if (actual === 'T') state = Math.min(3, state + 1);
    else                state = Math.max(0, state - 1);
  }
  return { hits, total: outcomes.length, accuracy: (hits / outcomes.length) * 100 };
}`
          },
          simSpotlight: 'Hãy đối chiếu từng bước quy tắc `min(3, state + 1)` và `max(0, state - 1)` với cột **Trạng thái 2-bit → Trạng thái mới** trong bảng mô phỏng bên phải (bắt đầu từ trạng thái `01`).',
          simConfig: { mode: 'branch', title: 'Máy trạng thái 2-bit Saturating Counter (init 01)', outcomes: 'T,T,N,T,T,N,N,N', bits: 2, initState: 1 },
          checkpoint: {
            question: 'Giả sử bộ dự đoán 2-bit được khởi tạo ở trạng thái `01 (Weakly Not-Taken)` và lần lượt gặp chuỗi kết quả thực tế `T, N, T, T`. Hãy cho biết dự đoán ở từng bước và trạng thái cuối cùng của máy?',
            answer: 'Bước 1 (`01`): đoán **N**, gặp `T` (sai) → lên `10`. Bước 2 (`10`): đoán **T**, gặp `N` (sai) → tụt về `01`. Bước 3 (`01`): đoán **N**, gặp `T` (sai) → lên `10`. Bước 4 (`10`): đoán **T**, gặp `T` (đúng) → đạt trạng thái cuối cùng **`11`**.'
          }
        },
        {
          phase: 'connect',
          title: 'Trường hợp Xấu nhất & Cầu nối sang Bức tường Bộ nhớ (Chương 5)',
          connection: 'Bộ dự đoán 2-bit hoạt động xuất sắc trên các vòng lặp, nhưng liệu nó có điểm yếu nào không? Và sau khi tối ưu hóa trọn vẹn CPU ở Chương 4, đâu sẽ là nút cổ chai lớn nhất còn lại của cả hệ thống máy tính?',
          narrative: `Hãy thử thách cả hai bộ dự đoán bằng một chuỗi kết quả xen kẽ đều đặn **\`T, N, T, N, T, N, T, N\`**:
- Với **bộ 1-bit** khởi tạo ở trạng thái \`T\` (hoặc \`N\`): do luôn phản ứng lệch pha đúng 1 nhịp với chuỗi thực tế, nó sẽ **đoán sai 100%** (0/8 lần đúng)!
- Với **bộ 2-bit** khởi tạo ở trạng thái \`10\` (Weakly Taken): khi gặp \`T\` nó tăng lên \`11\`, khi gặp \`N\` nó chỉ hạ về \`10\` rồi lại tiếp tục đoán \`T\`. Nhờ hiệu ứng quán tính, máy dao động gọn trong cặp \`{10, 11}\` và **đoán đúng được 50%**. Tuy nhiên, nếu chuỗi đảo ngược thành \`N, T, N, T\` thì nó sẽ dao động giữa \`10\` và \`01\`, cũng đoán sai hoàn toàn. Để vượt qua giới hạn này, các CPU hiện đại (như Intel Core hay Apple Silicon) nâng cấp lên **bộ dự đoán tương quan (Correlating Predictor)** hoặc **Tournament Predictor** — biết kết hợp lịch sử của nhiều lệnh rẽ nhánh gần nhau để đạt độ chính xác trên 98%.

**Nhìn lại bức tranh sau Chương 4:** Với Pipeline 5 tầng, Forwarding Unit và Branch Prediction, bản thân lõi CPU giờ đã có thể đạt tốc độ ấn tượng với $CPI \\approx 1.1$ ở xung nhịp hàng GHz. Thế nhưng, ngay khi CPU thực hiện một lệnh đọc dữ liệu từ thanh RAM thật ngoài chip (\`lw\`), bộ nhớ DRAM phải mất tới **100–200 chu kỳ đồng hồ** mới kịp gửi dữ liệu về! Nếu không giải quyết sự chênh lệch khổng lồ này ở **Bài 9 (Hệ thống Bộ nhớ Phân cấp)**, mọi công sức tối ưu hóa CPU ở Chương 4 sẽ bị uổng phí hoàn toàn.`,
          codeBlock: {
            lang: 'text',
            badge: "📐 Phương trình hợp nhất",
            title: "Bức tranh toàn cảnh: Công thức CPI tổng hợp nối Chương 1, Chương 4 và Chương 5",
            code: "$$\\text{CPI}_{\\text{total}} = \\text{CPI}_{\\text{ideal}}\\; (1.0) + \\text{CPI}_{\\text{load-use}} + \\text{CPI}_{\\text{branch}} + \\text{CPI}_{\\text{cache}}$$\n\n- **$\\text{CPI}_{\\text{load-use}}$ (Bài 7):** số chu kỳ Stall do phụ thuộc Load-Use không lập lịch chèn lệnh được.\n- **$\\text{CPI}_{\\text{branch}}$ (Bài 8):** $f_{\\text{branch}} \\times \\text{MispredictRate} \\times \\text{BranchPenalty}$.\n- **$\\text{CPI}_{\\text{cache}}$ (Bài 9):** $\\text{I\\_MissRate} \\times \\text{Penalty} + f_{\\text{mem}} \\times \\text{D\\_MissRate} \\times \\text{Penalty}$.\n\n> Mọi thành phần của Kiến trúc Máy tính từ Chương 1 → Chương 5 đều quy tụ về **một phương trình hiệu suất thống nhất**!"
          },
          simSpotlight: 'Hãy quan sát chuỗi xen kẽ **`T,N,T,N,T,N,T,N`** ở bên phải: trong khi bộ 1-bit sập xuống **0%**, bộ 2-bit khởi tạo từ `10` vẫn giữ vững được **50%** nhờ hiệu ứng quán tính.',
          simConfig: { mode: 'branch', title: 'Chuỗi xen kẽ T,N × 4: 2-bit (50%) vs 1-bit (0%)', outcomes: 'T,N,T,N,T,N,T,N', bits: 2, initState: 2 },
          checkpoint: {
            question: 'Tại sao khi khởi tạo bộ dự đoán 2-bit ở trạng thái `10` và gặp chuỗi xen kẽ `T, N, T, N, ...`, nó luôn giữ được tỉ lệ đoán đúng 50% thay vì rơi xuống 0% như bộ 1-bit?',
            answer: 'Vì ở trạng thái `10`, khi gặp `T` (đúng) máy tăng lên `11`; tiếp theo gặp `N` (sai) máy chỉ tụt về `10` nên vẫn tiếp tục đoán `T`; rồi gặp `T` lại đúng và lên `11`. Máy chỉ dao động trong hai trạng thái `{10, 11}` nên luôn đoán đúng toàn bộ các lần `T` (50%).'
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
      subtitle: 'Vượt qua bức tường tốc độ CPU–RAM: từ nguyên lý cục bộ đến 3 kiểu ánh xạ Cache, thuật toán LRU, AMAT L1+L2, Bộ nhớ ảo và Chọn chip.',
      duration: '~24 phút',
      objectives: [
        'Phân biệt SRAM và DRAM, định nghĩa Cache Hit/Miss và hiểu Nguyên lý Cục bộ (Temporal & Spatial Locality).',
        'Hiểu bản chất 3 sơ đồ ánh xạ Cache (Direct-Mapped, K-way, Fully Associative), tách bit Tag/Index/Offset và tính tổng số bit phần cứng.',
        'Phân biệt 3 loại Cache Miss (3C), chạy chuẩn xác thuật toán thay thế LRU/FIFO và so sánh Write-Through với Write-Back.',
        'Tính chính xác AMAT và CPI cho Cache 1 cấp, 2 cấp (L1+L2 Local/Global), đồng thời nắm rõ Virtual Memory, TLB, Chip Select và Memory Banks.'
      ],
      steps: [
        {
          phase: 'foundation',
          title: 'Bức tường Bộ nhớ, SRAM vs DRAM & Nguyên lý Cục bộ',
          connection: 'Ở cuối Bài 8, ta thấy một chu kỳ CPU Pipeline chỉ dài khoảng `0.2 ns`, trong khi truy cập vào thanh RAM chính tốn tới `50–100 ns` (chậm hơn hàng trăm lần). Khoảng cách tốc độ ngày càng nới rộng này được gọi là **Bức tường Bộ nhớ (Memory Wall)**.',
          narrative: `Để hiểu cách các kỹ sư vượt qua bức tường này, trước hết ta phân biệt hai công nghệ chế tạo bộ nhớ bán dẫn cốt lõi:
- **SRAM (Static RAM):** Lưu mỗi bit bằng mạch flip-flop gồm 6 transistor nên đạt tốc độ siêu nhanh (ngang nhịp CPU), nhưng chiếm diện tích lớn, tiêu thụ nhiều điện và rất đắt tiền. Do đó, SRAM chỉ dùng để làm **Bộ nhớ đệm (Cache)** có dung lượng nhỏ (vài chục KB đến vài MB) đặt sát ngay cạnh lõi CPU.
- **DRAM (Dynamic RAM):** Chỉ cần 1 transistor và 1 tụ điện cho mỗi bit nên cực kỳ gọn nhẹ và rẻ, cho phép chế tạo thanh **RAM chính** hàng chục GB, nhưng tốc độ chậm hơn SRAM hàng chục đến hàng trăm lần.

Từ sự đánh đổi đó ra đời kiến trúc **Phân cấp Bộ nhớ (Memory Hierarchy)**: xếp các tầng nhớ theo hình kim tự tháp từ nhanh–nhỏ–đắt ở đỉnh (Thanh ghi → Cache L1 → Cache L2/L3) xuống chậm–lớn–rẻ ở đáy (RAM chính → Ổ cứng SSD/HDD). Khi CPU cần đọc một ô nhớ, nó luôn tìm trong Cache trước:
- Nếu dữ liệu đã có sẵn trong Cache, ta gọi là **Cache Hit (Trúng đệm)** và CPU nhận dữ liệu ngay chỉ sau 1–4 chu kỳ.
- Nếu dữ liệu chưa có trong Cache, ta gọi là **Cache Miss (Trượt đệm)** và hệ thống buộc phải xuống RAM lấy lên.

Nhưng tại sao một bộ Cache nhỏ xíu vài chục KB lại có thể đạt tỉ lệ Hit trên 95%, tạo ảo giác cho CPU như đang có 16 GB bộ nhớ siêu tốc? Bí mật nằm ở **Nguyên lý Cục bộ (Principle of Locality)** — một quy luật tự nhiên của mọi chương trình máy tính:
1. **Cục bộ theo Thời gian (Temporal Locality):** Một dữ liệu hay lệnh vừa được truy cập (như biến đếm \`i\`, biến tổng \`sum\`, hay thân một vòng lặp) rất có khả năng sẽ **được truy cập lại ngay sau đó**. Vì vậy, khi vừa dùng xong, Cache sẽ giữ nó lại trên tầng nhanh.
2. **Cục bộ theo Không gian (Spatial Locality):** Khi chương trình truy cập ô nhớ \`A[i]\`, khả năng rất cao các bước kế tiếp nó sẽ truy cập những ô nhớ **nằm liền kề \`A[i+1], A[i+2]\`**. Do đó, mỗi lần bị Cache Miss, phần cứng không chỉ tải lẻ tẻ 1 byte mà nạp nguyên một **Khối (Block hay Cache Line — thường rộng 16, 32 hoặc 64 byte)** liên tiếp từ RAM lên Cache!`,
          codeBlock: {
            title: 'Minh họa cả hai nguyên lý cục bộ trong một vòng lặp duyệt mảng C đơn giản',
            lang: 'c',
            code: `int sum = 0;
for (int i = 0; i < 1000; i++) {
    sum += A[i];   // Biến sum, i và mã lệnh vòng lặp: TEMPORAL LOCALITY (dùng lại liên tục)
}                  // Các phần tử A[0], A[1], A[2]...: SPATIAL LOCALITY (nằm kề nhau trong 1 Block!)
// Nếu 1 Block rộng 32 byte (= 8 số int): chỉ A[0] bị Miss để nạp trọn A[0..7], còn A[1..7] HIT 100%!`
          },
          simSpotlight: 'Hãy quan sát bảng Trace trên mô phỏng Cache Direct-Mapped bên phải: khi địa chỉ `100` bị Miss, cả Block chứa `100, 104, 108` được nạp lên cùng lúc nên hai địa chỉ kế tiếp `104` và `108` lập tức đạt **HIT** nhờ Spatial Locality!',
          simConfig: { mode: 'cache', title: 'Cache Direct-Mapped & Spatial Locality', addrBits: 32, cacheSizeBytes: 1024, blockSizeBytes: 16, mapping: 'direct', sampleAddr: '100', traceAddrs: '100,104,108,160,100' },
          checkpoint: {
            question: 'Việc tăng kích thước mỗi khối (`Block Size`) từ 16 byte lên 64 byte giúp khai thác tốt hơn loại cục bộ nào? Và nếu tăng kích thước Block quá lớn thì sẽ gặp nhược điểm gì?',
            answer: 'Tăng kích thước Block giúp khai thác mạnh hơn **Spatial Locality** vì một lần Miss kéo lên được nhiều phần tử kế tiếp hơn. Tuy nhiên, nếu tăng quá lớn với cùng dung lượng Cache thì tổng số lượng Block sẽ giảm mạnh (làm tăng xung đột đá nhau ra ngoài) và làm tăng **Miss Penalty** do tốn nhiều thời gian truyền một khối dữ liệu lớn từ RAM lên Cache.'
          }
        },
        {
          phase: 'build',
          title: '3 Cơ chế Ánh xạ Cache, Tách Bit `Tag | Index | Offset` & Tổng số Bit',
          connection: 'RAM chính có hàng triệu Block, trong khi Cache chỉ chứa được vài trăm hoặc vài ngàn Block. Vậy khi CPU đưa ra một địa chỉ 32-bit (ví dụ `19012021`), Cache tổ chức chỗ đứng thế nào để tìm ra ngay ô nhớ đó?',
          narrative: `Trước hết, hãy nắm chắc 3 khái niệm về cấu trúc tổ chức bên trong Cache: **Block (Cache Line)** là đơn vị dữ liệu nhỏ nhất truyền giữa RAM và Cache; toàn bộ các dòng trong Cache được nhóm thành các **Tập (Set)**; và mỗi vị trí chứa được 1 Block bên trong một Set gọi là một **Ngăn (Way)**. Tùy vào mức độ linh hoạt khi xếp một Block từ RAM vào Cache, ta có đúng **3 sơ đồ ánh xạ**:
1. **Ánh xạ trực tiếp (Direct-Mapped — $K = 1$):** Mỗi Block trong RAM chỉ có **duy nhất 1 vị trí cố định** trong Cache (mỗi Set chỉ có đúng 1 Way). Thiết kế này đơn giản và nhanh nhất, nhưng dễ xảy ra đụng độ nếu hai Block hay dùng lại rơi vào chung một chỗ.
2. **Ánh xạ kết hợp theo tập ($K$-way Set-Associative):** Mỗi Block từ RAM được ánh xạ vào **đúng 1 Set cố định**, nhưng bên trong Set đó nó được tự do nằm ở **bất kỳ ngăn nào trong $K$ ngăn** (phổ biến nhất là 2-way, 4-way, 8-way). Đây là thiết kế cân bằng tối ưu giữa tốc độ và tỉ lệ Hit.
3. **Ánh xạ kết hợp hoàn toàn (Fully Associative — $K = N_{\\text{blocks}}$):** Toàn bộ Cache chỉ có đúng **1 Set duy nhất**, nên một Block từ RAM có thể đặt ở bất kỳ ngăn trống nào. Thiết kế này giảm tối đa đụng độ nhưng mạch dò tìm tốn kém nhất.

Xét một bộ Cache có dung lượng dữ liệu $C$ byte, kích thước khối $B$ byte và độ kết hợp $K$-way. Khi đó tổng số khối là $N_{\\text{blocks}} = \\frac{C}{B}$ và tổng số tập là $N_{\\text{sets}} = \\frac{C}{B \\times K}$. Mọi địa chỉ $W$-bit (thường $W = 32$) do CPU gửi xuống đều được cắt gọn từ phải sang trái thành **3 trường bit**:
- **Offset** $= \\log_2(B)$ bit: Dùng để chọn chính xác vị trí byte cần đọc bên trong một Block.
- **Index** $= \\log_2(N_{\\text{sets}})$ bit: Dùng để chọn đúng **Set** chứa Block đó (với Fully Associative chỉ có 1 Set nên \`Index = 0 bit\`).
- **Tag** $= W - \\text{Index} - \\text{Offset}$ bit: Là "thẻ căn cước" lưu các bit bậc cao còn lại, giúp phân biệt hàng ngàn Block khác nhau trong RAM có chung giá trị \`Index\`.

**Công thức tính Tổng số Bit Phần cứng (dạng bài rất thường xuất hiện trong đề thi):**
Ngoài phần dữ liệu chính ($8B$ bit cho mỗi Block), phần cứng Cache còn phải tốn thêm bộ nhớ để lưu các bit quản lý: trường \`Tag\`, **\`1 bit Valid\`** (cho biết ngăn này đã chứa dữ liệu hợp lệ hay còn đang chứa rác lúc mới bật máy), và thêm **\`1 bit Dirty\`** nếu Cache dùng chính sách ghi **Write-Back**:
$$\\text{Total Bits} = N_{\\text{blocks}} \\times \\left( 8B + \\text{TagBits} + 1_{\\text{Valid}} + [1_{\\text{Dirty}}] \\right)$$`,
          codeBlock: {
            lang: 'text',
            badge: "📝 Giải mẫu Đề 201 CLC",
            title: "Giải mẫu Đề 201 CLC: Cache 4-way, 128 KB, Block 32 B, địa chỉ 32-bit (19012021)",
            code: "Cho Cache **4-way**, dung lượng $C = 128\\text{ KB} = 2^{17}\\text{ B}$, kích thước block $B = 32\\text{ B} = 2^5\\text{ B}$, số way $K = 4 = 2^2$, không gian địa chỉ **32-bit**:\n\n- **Tổng số Block:** $\\frac{2^{17}}{2^5} = 2^{12} = \\mathbf{4{,}096\\text{ blocks}}$.\n- **Tổng số Set:** $\\frac{4{,}096}{4} = 1{,}024\\text{ sets} = 2^{10}$.\n- **Offset:** $\\log_2(32) = \\mathbf{5\\text{ bit}}$ *(bits `4:0`)* · **Index:** $\\log_2(1024) = \\mathbf{10\\text{ bit}}$ *(bits `14:5`)* · **Tag:** $32 - 10 - 5 = \\mathbf{17\\text{ bit}}$ *(bits `31:15`)*.\n\n**Áp dụng cho địa chỉ `19012021` (`0x012219B5`):**\n- **Offset** $= 19012021 \\bmod 32 = \\mathbf{21}$\n- **Index** $= \\lfloor 19012021 / 32 \\rfloor \\bmod 1024 = \\mathbf{205}$\n- **Tag** $= \\lfloor 19012021 / (32 \\times 1024) \\rfloor = \\mathbf{580}$"
          },
          simSpotlight: 'Hãy kiểm chứng ngay ở khung bên phải trên cấu hình **4-way 128KB, Block 32B** với địa chỉ **`19012021`**: ba hộp tách bit `Tag (17b) | Index (10b) | Offset (5b)` cùng bảng **Tổng số bit phần cứng** được tính tự động chuẩn xác từng bit.',
          simConfig: { mode: 'cache', title: 'Tách Bit Cache 4-way 128KB (Đề 201 CLC)', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way', sampleAddr: '19012021', traceAddrs: '19012021,19012024,19012064,19012021' },
          checkpoint: {
            question: 'Nếu giữ nguyên tổng dung lượng Cache $C$ và kích thước khối $B$, khi ta tăng độ kết hợp từ Direct-Mapped (`1-way`) lên `4-way Set-Associative` thì số bit `Index`, `Tag` và `Offset` thay đổi như thế nào?',
            answer: 'Khi tăng từ `1-way` lên `4-way`, số lượng Set giảm đi 4 lần nên **`Index` giảm đi 2 bit**. Vì tổng chiều dài địa chỉ $W$ và kích thước khối $B$ không đổi, **`Offset` giữ nguyên** còn **`Tag` tăng thêm 2 bit**.'
          }
        },
        {
          phase: 'code',
          title: '3 Loại Cache Miss (3C), Thuật toán Thay thế LRU/FIFO & Chính sách Ghi',
          connection: 'Sau khi tách xong địa chỉ thành `Tag | Index | Offset`, bộ điều khiển Cache thực hiện tra cứu như thế nào, tại sao lại xảy ra các loại Miss khác nhau, và khi một Set đã đầy thì nó chọn đẩy Block nào ra ngoài?',
          narrative: `Mỗi lần CPU gửi địa chỉ xuống một bộ Cache $K$-way, phần cứng thực thi đúng 3 bước tuần tự:
1. **Định vị Set:** Dùng trường \`Index\` đi thẳng tới đúng Set tương ứng gồm $K$ ngăn (\`Way 0 .. Way K-1\`).
2. **So sánh Tag song song:** Đối chiếu đồng thời \`Tag\` yêu cầu với \`Tag\` của toàn bộ các ngăn có \`Valid == 1\` trong Set đó. Nếu trùng khớp một ngăn → **CACHE HIT!**, phần cứng dùng \`Offset\` trích đúng byte trả về CPU và cập nhật lại mốc sử dụng cho thuật toán thay thế. Nếu không ngăn nào khớp → **CACHE MISS!**.
3. **Nạp mới và Thay thế khi Miss:** Nếu Set còn ngăn trống (\`Valid == 0\`), nạp Block mới vào đó. Nếu cả $K$ ngăn đều đã đầy, Cache phải áp dụng **thuật toán thay thế (Replacement Policy)** để chọn một nạn nhân đẩy ra:
   - **LRU (Least Recently Used — Lâu dùng nhất):** Đuổi Block đã lâu nhất không được truy cập (dựa trực tiếp vào nguyên lý Temporal Locality nên cho hiệu quả cao nhất).
   - **FIFO (First-In, First-Out — Vào trước ra trước):** Đuổi Block được nạp vào Set sớm nhất, bất kể nó có vừa mới được dùng gần đây hay không.

Để phân tích và tối ưu hóa phần cứng, mọi lần Cache Miss đều được phân loại theo **Mô hình 3C**:
- **Compulsory Miss (hay Cold Miss — Lỗi bắt buộc):** Xảy ra khi một Block được truy cập **lần đầu tiên** trong đời nên chắc chắn chưa từng có mặt trong Cache.
- **Capacity Miss (Lỗi tràn dung lượng):** Xảy ra khi tập dữ liệu chương trình cần làm việc lớn hơn tổng dung lượng toàn bộ Cache, buộc các Block cũ bị đẩy ra rồi sau đó lại phải nạp vào.
- **Conflict Miss (Lỗi xung đột tập):** Xảy ra trên Cache Direct-Mapped hoặc Set-Associative khi nhiều Block cùng ánh xạ vào chung một Set và liên tục đẩy nhau ra ngoài dù các Set khác trong Cache vẫn còn chỗ trống.

Cuối cùng, khi CPU thực hiện thao tác **ghi** (\`sw\`), hệ thống cần chọn một trong hai **Chính sách Ghi (Write Policy)** để giữ dữ liệu giữa Cache và RAM nhất quán:
- **Write-Through (Ghi xuyên):** Mỗi khi ghi vào Cache, lập tức ghi đồng thời xuống RAM chính. Cách này đơn giản, không cần bit \`Dirty\`, nhưng tốn băng thông RAM (thường phải kèm thêm bộ đệm *Write Buffer* để CPU không bị chờ).
- **Write-Back (Ghi trả sau):** Chỉ ghi sửa đổi vào Cache và bật cờ **\`Dirty = 1\`** để đánh dấu Block này đã khác với bản gốc dưới RAM. Chỉ đến khi nào Block bẩn này bị đuổi khỏi Cache thì phần cứng mới ghi trả nó xuống RAM, giúp tiết kiệm đáng kể số lần truy cập RAM.`,
          codeBlock: {
            title: 'Thuật toán đầy đủ tra cứu và thay thế LRU cho Cache K-way',
            lang: 'javascript',
            code: `function accessCache(sets, addr, offsetBits, indexBits, K, tick) {
  const blockAddr = addr >>> offsetBits;
  const setIdx    = blockAddr & ((1 << indexBits) - 1);
  const tag       = blockAddr >>> indexBits;
  const set       = sets[setIdx]; // Tập gồm tối đa K ngăn (Way)

  // Bước 1: So sánh Tag song song trong Set
  const hitWay = set.find(w => w.valid && w.tag === tag);
  if (hitWay) {
    hitWay.lastUsed = tick;       // Đánh dấu ngăn này vừa được dùng gần nhất (MRU)
    return { hit: true, setIdx, tag };
  }
  // Bước 2: Cache Miss -> tìm ngăn trống hoặc đuổi ngăn có lastUsed nhỏ nhất (LRU)
  let victim = set.find(w => !w.valid)
            || set.reduce((a, b) => (a.lastUsed < b.lastUsed ? a : b));
  victim.valid = true; victim.tag = tag; victim.lastUsed = tick;
  return { hit: false, setIdx, tag, evicted: victim };
}`
          },
          simSpotlight: 'Hãy quan sát bảng Trace 6 địa chỉ **`0, 64, 0, 128, 0, 64`** trên Cache 2-way (128 B, Block 16 B, gồm 4 Set) ở nửa dưới cửa sổ bên phải — cả 3 địa chỉ `0`, `64`, `128` đều ánh xạ vào **Set 0**: hai lần đầu (`0`, `64`) là **Compulsory Miss**; bước 3 truy cập `0` đạt **HIT** và làm mới tuổi LRU của `0`; nên khi `128` vào bước 4, **LRU giữ lại `0` và đuổi `64`** (nhờ đó bước 5 truy cập `0` tiếp tục **HIT**, còn bước 6 truy cập lại `64` bị **Conflict Miss** dù Set 1, 2, 3 vẫn đang trống!).',
          simConfig: { mode: 'cache', title: 'Trace 3C Miss & Thuật toán LRU (2-way, Set 0)', addrBits: 32, cacheSizeBytes: 128, blockSizeBytes: 16, mapping: '2-way', sampleAddr: '64', traceAddrs: '0,64,0,128,0,64' },
          checkpoint: {
            question: 'Cache kiểu Fully Associative hoàn toàn không bao giờ bị Conflict Miss. Vậy tại sao người ta rất hiếm khi chế tạo bộ nhớ Cache L1/L2 dung lượng lớn (như 64 KB hay 256 KB) theo kiểu Fully Associative?',
            answer: 'Bởi vì khi không có trường `Index`, mỗi lần truy cập bộ nhớ phần cứng phải gắn bộ so sánh điện tử để **so sánh song song `Tag` với TẤT CẢ các dòng trong toàn bộ Cache** cùng lúc. Nếu Cache có hàng ngàn dòng, mạch so sánh này sẽ tiêu tốn quá nhiều transistor, diện tích silicon, điện năng và làm chậm Hit Time.'
          }
        },
        {
          phase: 'mechanism',
          title: 'Đo hiệu năng Bộ nhớ: AMAT, Local/Global Miss Rate & CPI_total',
          connection: 'Sau khi hiểu cấu tạo Cache, ta quay lại kết nối trực tiếp với **Bài 1 (Phương trình Hiệu suất)** để trả lời câu hỏi quan trọng nhất: hệ thống Cache ảnh hưởng chính xác bao nhiêu tới thời gian chạy và CPI thực tế của CPU?',
          narrative: `Để định lượng hiệu năng của hệ thống phân cấp bộ nhớ, ta cần nắm rõ bốn đại lượng nền tảng sau:
- **Hit Time ($t_{\\text{hit}}$):** Thời gian cần thiết để kiểm tra Cache và trả dữ liệu về CPU khi xảy ra Cache Hit.
- **Miss Rate ($MR$):** Tỉ lệ số lần bị trượt đệm trên tổng số lần truy xuất vào tầng Cache đang xét.
- **Miss Penalty:** Khoảng thời gian (hoặc số chu kỳ đồng hồ) phát sinh thêm khi bị Miss để nạp Block từ tầng bộ nhớ bên dưới lên.
- **AMAT (Average Memory Access Time — Thời gian truy cập bộ nhớ trung bình):** Là thời gian kỳ vọng trung bình cho mỗi lần CPU truy cập bộ nhớ, tính gộp cả trường hợp Hit lẫn Miss.

1. **Công thức AMAT cho Cache 1 cấp (L1) và 2 cấp (L1 + L2):**
   - Với **1 cấp Cache (chỉ có L1):**
     $$\\text{AMAT} = t_{L1} + MR_{L1} \\times \\text{Penalty}_{L1}$$
   - Với **2 cấp Cache (L1 nối tiếp L2 rồi mới xuống RAM — rất hay ra thi ở Đề 151 và Đề 201 CLC):**
     Bạn cần phân biệt thật kỹ hai cách đề bài cho tỉ lệ trượt của tầng L2:
     - **Local Miss Rate ($MR_{L2,\\text{local}} = \\frac{\\text{Số lần Miss ở L2}}{\\text{Số lần Miss từ L1 gửi xuống L2}}$):** Là tỉ lệ trượt tính riêng trên tập các yêu cầu bị hụt ở L1. Khi đó:
       $$\\text{AMAT} = t_{L1} + MR_{L1} \\times \\left( t_{L2} + MR_{L2,\\text{local}} \\times \\text{Penalty}_{\\text{RAM}} \\right)$$
     - **Global Miss Rate ($MR_{L2,\\text{global}} = MR_{L1} \\times MR_{L2,\\text{local}}$):** Là tỉ lệ số lần trượt xuyên qua cả L1 lẫn L2 ra tận RAM tính trên **tổng số truy xuất của CPU**. Khi đó:
       $$\\text{AMAT} = t_{L1} + MR_{L1} \\times t_{L2} + MR_{L2,\\text{global}} \\times \\text{Penalty}_{\\text{RAM}}$$

2. **Tính CPI thực tế khi cộng thêm chu kỳ chờ Cache ($CPI_{\\text{total}}$):**
   Khi tính CPI cho CPU có tách riêng Instruction Cache (\`I-Cache\`) và Data Cache (\`D-Cache\`), hãy nhớ rằng **100% các lệnh** đều phải đọc \`I-Cache\` ở tầng \`IF\`, nhưng chỉ có nhóm lệnh đọc/ghi bộ nhớ (\`lw/sw\`, chiếm tỉ lệ $f_{\\text{Load/Store}}$) mới truy cập \`D-Cache\`:
   $$CPI_{\\text{total}} = CPI_{\\text{base}} + \\left( MR_{I\\text{-cache}} + f_{\\text{Load/Store}} \\times MR_{D\\text{-cache}} \\right) \\times \\text{MissPenalty}$$`,
          codeBlock: {
            lang: 'text',
            badge: "⚠ Bẫy Local vs Global Miss Rate",
            title: "Phân biệt nhanh bẫy Local Miss Rate vs Global Miss Rate trên bài toán L1 + L2",
            code: "Cho CPU có $\\text{CPI}_{\\text{base}} = 1.0$, tỉ lệ miss L1 $= 5\\%$, phạt L1 → L2 $= 10\\text{ CC}$, phạt L2 → RAM $= 100\\text{ CC}$:\n\n- **Trường hợp 1 — Đề cho Global Miss Rate L2 = 2%** *(tính trên tổng số lệnh)*:\n  $$\\text{CPI}_{\\text{total}} = 1.0 + 0.05 \\times 10 + 0.02 \\times 100 = 1.0 + 0.5 + 2.0 = \\mathbf{3.50}$$\n- **Trường hợp 2 — Đề cho Local Miss Rate L2 = 40%** *(tính riêng trên các lần đã hụt ở L1)*:\n  $$\\text{Global} = 0.05 \\times 0.40 = 0.02\\; (2\\%) \\Rightarrow \\text{CPI}_{\\text{total}} = 1.0 + 0.05 \\times (10 + 0.40 \\times 100) = \\mathbf{3.50}$$\n\n> **Lưu ý khi đi thi:** luôn đọc thật kỹ xem đề bài ghi tỉ lệ miss L2 là **cục bộ (Local)** hay **toàn cục (Global)** để nhân đúng công thức!"
          },
          simSpotlight: 'Hãy xem bảng so sánh giữa **Cache 1 cấp L1** và **Cache 2 cấp L1 + L2** lấy từ Đề 201 CLC ở bên phải: chỉ cần bổ sung thêm tầng L2 đã kéo mạnh chỉ số `CPI_total` xuống và tạo ra Speedup rất rõ rệt.',
          simConfig: { mode: 'cache-perf', title: 'AMAT & CPI Cache L1 + L2 (Đề 201 CLC)', preset: 'exam201_clc' },
          checkpoint: {
            question: 'Một bộ xử lý có `CPI_base = 2`, tỉ lệ trượt `I-Cache = 2%`, tỉ lệ trượt `D-Cache = 4%`, tỉ lệ lệnh `lw/sw` là `36%` và `Miss Penalty = 100 CC`. Hãy tính `CPI_total` thực tế?',
            answer: 'Số chu kỳ chờ bộ nhớ trung bình trên mỗi lệnh là $CPI_{\\text{stall}} = (0.02 + 0.36 \\times 0.04) \\times 100 = (0.02 + 0.0144) \\times 100 = 3.44$. Vậy $CPI_{\\text{total}} = 2 + 3.44 = 5.44$ — nghĩa là hơn 63% thời gian CPU chỉ ngồi chờ bộ nhớ!'
          }
        },
        {
          phase: 'connect',
          title: 'Bức tranh Trọn vẹn Hệ thống: Virtual Memory, TLB, Chip Select & Memory Banks',
          connection: 'Chúng ta đã đi qua gần hết kiến trúc máy tính từ Chương 1 đến Chương 5. Ở bước cuối cùng này, hãy lắp ghép 4 mắt xích còn lại ở tầng hệ điều hành và phần cứng mạch RAM để thấy trọn vẹn hành trình của một địa chỉ bộ nhớ!',
          narrative: `Khi một chương trình C truy cập một con trỏ (chẳng hạn \`0x00401000\`), địa chỉ đó không đi thẳng vào thanh RAM mà trải qua chuỗi 4 lớp phần cứng–hệ điều hành phối hợp cực kỳ tinh vi:

1. **Bộ nhớ Ảo (Virtual Memory — Chương 5):** Để nhiều chương trình cùng chạy an toàn và có cảm giác sở hữu không gian bộ nhớ lớn hơn RAM thật, hệ điều hành cấp cho mỗi tiến trình một không gian **Địa chỉ Ảo (Virtual Address)** tách biệt với **Địa chỉ Vật lý (Physical Address)** trong thanh RAM. Cả hai không gian được chia thành các khối bằng nhau gọi là **Trang (Page — thường rộng 4 KB)**, và hệ điều hành duy trì một **Bảng trang (Page Table)** để dịch số hiệu trang ảo (\`VPN\`) sang khung trang vật lý (\`PPN\`). Nếu trang cần dùng chưa được nạp vào RAM mà vẫn đang nằm trên ổ cứng, ta gặp **Lỗi trang (Page Fault)**: hệ điều hành sẽ nạp trang đó từ đĩa lên RAM (và nếu các khung RAM đã đầy, nó dùng thuật toán thay trang như **LRU** hoặc **FIFO** để chọn trang cũ ghi trả xuống đĩa).
2. **TLB (Translation Lookaside Buffer — Bộ đệm dịch địa chỉ):** Vì Bảng trang nằm trong RAM chính, nếu mỗi lệnh đọc dữ liệu lại phải tra Bảng trang dưới RAM trước thì số lần truy cập RAM sẽ bị nhân đôi. Để khắc phục, CPU gắn thêm **TLB** — một bộ nhớ đệm siêu nhỏ và cực nhanh chuyên lưu lại những cặp ánh xạ \`VPN → PPN\` vừa dịch gần đây nhất, giúp phần lớn các phép dịch địa chỉ hoàn tất trong đúng 1 chu kỳ.
3. **Giải mã Chọn Chip (Chip Select — \`CS1/CS2/CS3\`, Chương 6):** Trên bo mạch thực tế, một vùng RAM lớn thường được ghép từ nhiều con chip nhớ nhỏ (ví dụ các chip 4 KiB hay 8 KiB). Do đó, khi một yêu cầu vượt qua Cache đi xuống bộ nhớ chính, mạch giải mã sẽ dùng các bit địa chỉ bậc cao để bật đúng **1 chân tín hiệu chọn chip (\`CS\`)** tương ứng với dải địa chỉ chứa ô nhớ đó (chẳng hạn địa chỉ \`15128\` rơi vào khoảng \`8 KiB .. 16 KiB - 1\` nên kích hoạt chip \`CS2\`).
4. **Tổ chức Dãy nhớ Song song (Memory Banks — Chương 6):** Bộ xử lý MIPS có bus dữ liệu rộng 32-bit (1 Word = 4 byte), nhưng nhiều chip nhớ lại chỉ xuất mỗi lần 1 byte (8-bit). Để CPU vẫn đọc trọn vẹn cả 1 Word chỉ trong 1 chu kỳ bus, RAM được chia thành **4 dãy nhớ song song (Bank 0 đến Bank 3)** theo quy tắc \`Bank = Addr mod 4\` và vị trí dòng bên trong chip là \`Offset = floor(Addr / 4)\`.

🎉 **Chúc mừng bạn đã hoàn thành trọn vẹn hành trình 9 bài giảng từ nền tảng đến toàn bộ hệ thống Kiến trúc Máy tính (Chương 1 → Chương 6)!**`,
          codeBlock: {
            lang: 'text',
            badge: "🧭 Hành trình từ CPU → RAM",
            title: "Hành trình đầy đủ của một lệnh lw từ lõi CPU xuống từng con chip RAM vật lý",
            code: "Khi chương trình thực thi lệnh `lw $t0, 0($s0)`, dữ liệu đi qua 4 tầng phần cứng liên tiếp:\n\n1. **CPU Pipeline (tầng EX):** ALU cộng `$s0 + 0` tạo ra **Địa chỉ Ảo (Virtual Address)**.\n2. **TLB & Page Table:** dịch nhanh `VPN → PPN` để có Địa chỉ Vật lý (nếu Page Fault → HĐH nạp trang từ đĩa bằng LRU/FIFO/OPT).\n3. **Cache L1 → L2:** tách `Tag | Index | Offset` (nếu **Cache Hit** → trả ngay dữ liệu về CPU mà không cần xuống RAM!).\n4. **Chip Select & Memory Banks:** nếu Cache Miss ra RAM → bộ giải mã địa chỉ (IC 74138/74139) bật đúng chân `CS` và đọc song song 4 Memory Banks."
          },
          simSpotlight: 'Hãy bấm qua lại giữa hai nút **`LRU`** và **`FIFO`** trên mô phỏng Thay trang Bộ nhớ Ảo bên phải để so sánh trực tiếp số lần **Page Fault** trên cùng một chuỗi truy cập trang! Bạn cũng có thể bấm **`🧪 Mở phòng Lab tương ứng`** ở thanh tiêu đề để thực hành thêm bài tập Chip Select và Memory Banks.',
          simConfig: { mode: 'vm', title: 'Virtual Memory: Thay trang LRU vs FIFO', pages: '7,0,1,2,0,3,0,4,2,3,0,3', frames: 3, algo: 'LRU' },
          checkpoint: {
            question: 'Tại sao bộ đệm dịch địa chỉ TLB (Translation Lookaside Buffer) thường được thiết kế với kích thước nhỏ (~32–128 mục) nhưng có độ kết hợp rất cao (Fully Associative hoặc Set-Associative bậc cao)?',
            answer: 'Bởi vì **mọi thao tác truy cập bộ nhớ** (từ nạp lệnh đến đọc/ghi dữ liệu) đều phải dịch địa chỉ ảo qua TLB trước khi tra Cache. TLB cần đạt tốc độ ngang thanh ghi và tỉ lệ Hit cực cao (>99%) để không làm chậm CPU, nên thiết kế kích thước nhỏ kết hợp độ kết hợp cao là lựa chọn tối ưu nhất.'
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
