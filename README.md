# Computer Architecture Visual Studio & Course Materials (CO2007 / CO2008)

> **Phòng thí nghiệm mô phỏng trực quan tương tác + Ngân hàng đề thi + Gia sư Gemini AI** cho môn **Kiến trúc Máy tính (Computer Architecture — ĐH Bách Khoa TP.HCM / HCMUT CO2007 & CO2008)**, đi kèm trọn bộ slide bài giảng, giáo trình, bài ôn tập và đề thi cuối kỳ.

- **Zero-Build & Zero-Backend:** 100% HTML5 / CSS3 / JavaScript thuần — mở trực tiếp bằng trình duyệt qua `file://` hoặc GitHub Pages, không cần cài đặt thư viện hay chạy server.
- **Bao phủ toàn diện L.O.1 → L.O.4 (Chương 1 → Chương 6):** **Giảng đường Toàn màn hình 45 bước từ gốc tới ngọn + 18 Mẹo SVG tương tác + 18 bài Thực hành MIPS-32 (90 testcases Run & Check tự động) + 27 Thử thách Nâng cao**, **9 phòng Lab mô phỏng sắp xếp chuẩn lộ trình Ch1 → Ch6 (đủ trace từng bước + sơ đồ SVG luồng phần cứng)**, **266 câu hỏi thi thật & đề thi thử (14 bộ đề gồm trọn bộ HK202, HK211, HK182/1922, 201 CLC, 201 Mã 2002, 151/142, Test 115, 2 Đề thi thử Gemini & Chuyên sâu Mở rộng)**, **Phòng Thi thật CBT toàn màn hình + Kho câu gắn cờ**, **Cây Tiến độ Học tập SVG**, **35 dạng bài tập hệ thống hóa**, **71 mục tra cứu lệnh MIPS-32**, **7 widget trang trí dễ thương kèm Quick Note "Tạm gác lại"**, và **Gia sư Gemini AI đồng bộ màn hình 2 chiều**.

---

## 🚀 Cách mở và sử dụng nhanh

Tải (hoặc `git clone`) repository về máy rồi mở trực tiếp một trong các tệp sau bằng trình duyệt (Chrome, Edge, Safari, Firefox):

| Điểm vào | Mô tả |
|---|---|
| **[`CPU_Simulator.html`](CPU_Simulator.html)** | Trang khởi động nhanh ở thư mục gốc (tự chuyển vào Studio tổng hợp) |
| **[`cpu-simulator/index.html`](cpu-simulator/index.html)** | Ứng dụng tổng hợp đầy đủ (3 Tab chính + Giảng đường + Phòng Thi CBT + 4 Ngăn kéo + Theme Studio) |
| **[`cpu-simulator/lecture-studio.html`](cpu-simulator/lecture-studio.html)** | Mở thẳng **Giảng đường Toàn màn hình** (45 bước + 18 Mẹo SVG + 18 bài Thực hành MIPS + 27 Thử thách Nâng cao) |
| [`cpu-simulator/single-cycle.html`](cpu-simulator/single-cycle.html) | Mở thẳng **Chương 4:** Single-Cycle CPU & 5 giai đoạn thực thi |
| [`cpu-simulator/pipeline.html`](cpu-simulator/pipeline.html) | Mở thẳng **Chương 4:** 5-Stage Pipeline, Hazard, Stall & Forwarding |
| [`cpu-simulator/cache-memory.html`](cpu-simulator/cache-memory.html) | Mở thẳng **Chương 5–6:** Cache, AMAT, Virtual Memory, Chip Select & Memory Banks |
| [`cpu-simulator/isa-memory.html`](cpu-simulator/isa-memory.html) | Mở thẳng **Chương 2:** Bộ nhớ từng Byte (Big/Little-Endian), Alignment & Stack `$sp` |
| [`cpu-simulator/arithmetic-perf.html`](cpu-simulator/arithmetic-perf.html) | Mở thẳng **Chương 1 & 3:** IEEE 754, Tràn số bù 2, Nhân/Chia phần cứng, Hiệu suất & Amdahl |
| [`cpu-simulator/exam-practice.html`](cpu-simulator/exam-practice.html) | Mở thẳng **Tab 2:** Ngân hàng 266 câu Đề thi HCMUT & Thi thử CBT kèm mô phỏng song song |
| [`cpu-simulator/gemini-tutor.html`](cpu-simulator/gemini-tutor.html) | Mở thẳng **Tab 3:** Gia sư Gemini AI kèm cửa sổ mô phỏng đồng bộ & Sổ tay bên phải |

---

## ✨ Chi tiết Toàn bộ Chức năng của Hệ thống

### 1. 🎓 Giảng đường Tương tác Toàn màn hình (Giảng bài Từ gốc tới ngọn)

Tách biệt hoàn toàn với **Sổ tay Lý thuyết** (vốn rút gọn tập trung ôn thi), chế độ **🎓 Giảng bài** chiếu toàn màn hình giúp bạn học thật bài bản từ khái niệm nền tảng đến luồng chạy phần cứng, thuật toán và code chi tiết:

- **9 Chuyên đề × 5 Bước nối tiếp = 45 Bước giảng sâu (Bài 1 → Bài 9, khớp 1-1 với 9 phòng Lab Ch1 → Ch6):**
  - Mỗi bước đi theo mạch tư duy rõ ràng: **`🌱 Khái niệm Nền tảng`** → **`🔧 Xây dựng Hệ thống`** → **`⚙️ Luồng chạy & Thuật toán`** → **`💻 Code & RTL Chi tiết`** → **`🔗 Kết nối Toàn hệ thống`**.
  - Có khối **🔗 Kết nối mạch tư duy** giải thích *tại sao từ bước trước cần cơ chế bước này*, **đoạn code MIPS / C / Verilog RTL chú thích từng dòng** (có nút `📋 Copy` & `✨ Hỏi Gemini về code này`), và câu hỏi **🧠 Tự kiểm tra nhanh** (đáp án gập mở).
- **Mô phỏng Sống Song song Ngay Cạnh Bài Giảng:**
  - Cột phải hiển thị trực tiếp **mô phỏng tương tác thật** (SVG Datapath, Pipeline Gantt & Forwarding, Giải mã 32-bit, Critical Path, Branch FSM, Cache/AMAT/VM, Endian/Stack, IEEE 754, Shift-Add/Div, Amdahl) tự đồng bộ theo đúng bước giảng, kèm hộp **👀 Quan sát & Thao tác trực tiếp**, nút `↺ Đặt lại bước`, `🧪 Mở Phòng Lab` và `📋 Lệnh MIPS` song song.
  - Hỗ trợ phím tắt `←` / `→` chuyển bước, `Esc` thoát, và tự lưu tiến độ đã học trong `localStorage`.
- **💡 18 Mẹo Đọc nhanh & Sơ đồ SVG Trực quan Tương tác (`visual-tips-data.js`):**
  - Tích hợp ngay trên thanh lộ trình Giảng đường (**2 mẹo/bài × 9 bài**), cho phép bấm đổi chế độ trực tiếp trên SVG (`Little/Big-Endian`, thước cắt 32-bit `R/I/J`, bản đồ 7 Control Signals, dây Forwarding `10/01` & Double Hazard, thước tách `Tag|Index|Offset` Direct/4-way/FA...) kèm danh sách bẫy hay mất điểm nhất khi đi thi.
- **💻 18 Bài Thực hành Viết & Tối ưu MIPS-32 + Chấm Tự động (`Run & Check` — 90 Testcases):**
  - Mỗi chuyên đề tích hợp **2 bài thực hành MIPS-32** kèm trình soạn thảo **MIPS-32 IDE tô màu cú pháp + đánh số dòng** (`mips-ide.js`), chạy trực tiếp 100% offline trên bộ mô phỏng `MIPSCore` (`mips-practice-runner.js`).
  - Tự động chấm thanh ghi, Data Memory, `HI/LO`, ngân sách số lệnh $IC$ và cả ràng buộc **đạt đúng `0` Stall trên Pipeline 5 tầng có Forwarding** (Code Scheduling), tự lưu bài nháp & huy hiệu `✓ PASS 5/5`, đồng bộ trực tiếp sang Drawer Gemini để nhờ gợi ý sửa lỗi!
- **🚀 27 Thử thách Thiết kế & Tự luận Nâng cao Tùy chọn (`ca-challenges-data.js`):**
  - Nhánh nâng cao tách biệt (3 thử thách/chuyên đề): bài tập mở rộng Patterson & Hennessy, thiết kế Datapath `jal`/`jr`, VIPT Cache, và bài tương ứng trên **HDLBits Verilog**.
- **🌳 Cây Tiến độ Học tập SVG (`#progress-tree-drawer`):**
  - Mở từ Header (`🌳 Tiến độ (X%)`) hoặc trong Giảng đường (`🌳 X%`) — trực quan hóa DAG phụ thuộc **9 chuyên đề Ch1 → Ch6** với vòng tròn tiến độ SVG và 2 thanh độc lập: **Tiến độ Cơ bản** (`40%` Bài giảng · `30%` Thực hành MIPS · `20%` Đề thi · `10%` Mẹo SVG) và **Tiến độ Nâng cao** (`80%` Cơ bản + `20%` 27 Thử thách thiết kế).
- **Drawer Hỏi Gemini Đóng/Mở ngay Góc Dưới Bên Phải:**
  - Bấm nút nổi **`✨ Hỏi Gemini về bài giảng này`** ở góc dưới bên phải ngay trong màn hình chiếu để mở Drawer Gemini không làm mờ bài giảng — tự động đồng bộ bài học, mẹo SVG, mã MIPS sinh viên đang gõ & kết quả `Run & Check`, tích hợp sẵn **bộ chọn Model Gemini (`<select>`) + nút `🔄 DS Model`** đồng bộ 2 chiều với Tab 3.

---

### 2. Tab 1 — Lý thuyết & 9 Phòng Lab Mô phỏng theo Đúng Lộ trình Kiến thức (Ch1 → Ch6)

Cả 9 phòng Lab được sắp xếp **liền mạch theo thứ tự học từ nền tảng lên hệ thống** (đồng bộ 1-1 với Sổ tay Lý thuyết, Bộ lọc Đề thi và Giảng đường). Mỗi Lab có **bộ preset từ Slide/Đề thi/Sổ tay**, nút mở nhanh **🎓 Giảng bài Từ gốc tới ngọn**, và **Khối Giải thích Từng bước Có Thanh Cuộn đặt song song ngay bên phải khung mô phỏng (ghim sticky)**:

1. **📈 1. Hiệu suất CPU & Định luật Amdahl (Ch1):**
   - Nhập bảng phân bố nhóm lệnh (`Tên | % | CPI`), tần số CPU và tổng số lệnh `IC` → tính tự động **Weighted CPI**, **CPU Time**, **MIPS**, **Speedup** và **Định luật Amdahl** (gồm giới hạn trần khi $S \to \infty$).
2. **📦 2. ISA, Bộ nhớ theo Byte, Big/Little-Endian & Stack (Ch2):**
   - Trực quan hóa từng ô byte trong bộ nhớ, đảo tức thì giữa **Big-Endian** và **Little-Endian**, thử trực tiếp `lb, lbu, lh, lhu, lw, sb, sw` kèm phát hiện lỗi **Alignment Exception**.
   - Mô phỏng từng bước con trỏ ngăn xếp **Stack (`$sp`)** khi gọi hàm lồng nhau (`jal / jr $ra`) và công cụ tính tầm với rẽ nhánh/nhảy.
3. **🔢 3. Bộ Mã hóa & Giải mã Lệnh MIPS 32-bit (Ch2 & Ch4):**
   - Chuyển đổi 2 chiều **Mã máy Hex/Nhị phân 32-bit ↔ Hợp ngữ MIPS** cho cả 3 khuôn dạng **R-type, I-type, J-type**.
   - Tách màu từng trường bit (`opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`, `immediate/offset`, `target`) và tính tự động địa chỉ đích cho `beq/bne` và `j/jal` theo `PC`.
4. **🧮 4. Số thực IEEE 754 & Số học Máy tính (Ch3):**
   - Đổi 2 chiều **Thập phân ↔ IEEE 754** chuẩn **32-bit Single (Bias 127)** và **64-bit Double (Bias 1023)**, nhận diện đầy đủ `0`, `±∞`, `NaN`, Denormalized.
   - **Cộng / Trừ Số thực IEEE 754 từng bước (5 bước):** Căn mũ → Cộng định trị → Chuẩn hóa → Làm tròn Float32.
   - Kiểm tra **Tràn số bù 2 (Overflow)**, thanh ghi **`HI / LO`** của `mult/div`, và trace từng vòng lặp phần cứng **Shift-Add Multiplier**, **Thuật toán Booth có dấu 4-bit (`−8..+7`)** & **Chia phục hồi (Restoring Division)**.
5. **⚡ 5. Single-Cycle CPU & 5 Giai đoạn (Ch4):**
   - Nhập/chỉnh sửa mã hợp ngữ MIPS (hỗ trợ cả `sllv/srlv/srav`, `multu/divu`, `mthi/mtlo`, `jalr`, `blez/bgtz/bltz/bgez`, `syscall`), chạy từng giai đoạn `IF → ID → EX → MEM → WB` trên **SVG Datapath tương tác**, tô đỏ **Critical Path**, click từng khối phần cứng để xem giải thích, cùng bảng **12 Tín hiệu Điều khiển** xếp đúng luồng `ID/EX → MEM/PC → WB` và 32 thanh ghi.
6. **⏱ 6. Critical Path & So sánh Kiến trúc (Ch4):**
   - Tùy chỉnh độ trễ từng khối phần cứng (`I-Mem`, `Regs`, `ALU`, `D-Mem`, `Mux`, `Sign-Ext`...), hiển thị **biểu đồ thanh ngang SVG so sánh Single-Cycle vs Pipeline 5 tầng** (nổi bật tầng nghẽn cổ chai & thời gian chờ xung), tính chu kỳ đồng hồ tối thiểu và Speedup.
7. **🔀 7. Pipeline 5 Tầng, Hazards & Forwarding (Ch4):**
   - Chạy từng chu kỳ `CC1..CCn` trên bảng Gantt tương tác + SVG dây Forwarding, bật/tắt **Forwarding Unit** & **Internal RegFile Bypass**, phát hiện **Load-Use Hazard**, chèn **Stall/Flush** và hiển thị `ForwardA/F1`, `ForwardB/F2`.
8. **🌿 8. Branch Predictor — Dự đoán Nhánh 1-bit & 2-bit (Ch4):**
   - Trace từng bước máy trạng thái **2-bit Saturating Counter (`00 → 01 → 10 → 11`)** (tự đổi highlight `↩ Trước đó` → `● Hiện tại` theo từng nhánh) đối chiếu trực tiếp với bộ 1-bit trên chuỗi `T/N` tùy chỉnh.
9. **💾 9. Hệ thống Bộ nhớ, Cache, AMAT, VM & Chương 6 (Ch5–6):**
   - **Cache Mapping & Trace từng bước:** Tách `Tag / Index / Offset`, tính tổng số bit phần cứng, chạy stepper **Hit/Miss** hiển thị lưới **Cache (Set × Way)** sống ngay sau mỗi bước (Direct-Mapped, K-way, Fully Associative với LRU/FIFO).
   - **AMAT & CPI Cache L1 + L2** kèm **sơ đồ SVG phân cấp `CPU → L1 → L2 → RAM`** (cả Local & Global Miss).
   - **Virtual Memory toàn diện:** Stepper khung RAM vật lý (**LRU / FIFO / OPT** + thử nhanh **Nghịch lý Belady**), **luồng dịch 5 bước `VA → TLB → Page Table → PA → Cache`**, và **máy tính kích thước Page Table 1 cấp vs 2 cấp**.
   - **Chip Select (`CS1..CS4`)** kèm **sơ đồ cổng logic SVG + thanh bản đồ vùng nhớ** (hỗ trợ cả `74139 + 7408` Đề 182/1922 & Aliasing Đề 202) và **Memory Banks (32/64-bit)** kèm **lưới mảng 2D `B[i, j]` → Bank**.

---

### 3. Tab 2 — Ngân hàng 266 Câu hỏi Đề thi, Phòng Thi thật CBT & Kho Câu gắn cờ

- Tập hợp **266 câu hỏi (14 bộ đề, hiển thị đúng số câu thực tế trên dropdown)** bao gồm **184 câu đề thi & slide thật HCMUT** (trọn bộ 29 câu Đề HK202, 32 câu Đề HK211, 30 câu Đề HK182/1922, cùng Slide Ch1–5, Practice Test 115, Đề 201 CLC, Đề 201 Mã 2002, Đề 151/142, Đề Anh Tuấn, Đáp án Ch6), **22 câu Chuyên sâu Mở rộng** (Branch, VM/TLB/Belady/OPT, Booth, IEEE 754 Add/Sub, Write-Allocate, Chip Select, Banks, I/O Polling/Interrupt/DMA/MMIO, RAID, Multicore/Cache Coherence/SIMD, Exception EPC/Cause), cộng thêm **2 Bộ Đề Thi Thử Cuối kỳ Mới (60 câu = 2×30) do Gemini biên soạn & kiểm chứng bằng Engine**.
- **⏱ Phòng Thi thật Toàn màn hình CBT (`#real-exam-overlay`):**
  - Mở từ nút `⏱ Thi thử` trên thanh tiêu đề hoặc `⏱ Thi thật CBT` ở Tab 2 — mô phỏng nghiêm túc phòng thi BKEL/CBT (**ẩn hoàn toàn tên câu, chủ đề, gợi ý, mô phỏng & AI trong lúc thi**).
  - Đếm ngược thời gian, màn che **⏸ Tạm dừng**, bản đồ câu hỏi tương tác, gắn cờ xem lại, tự động lưu bài làm dở (`localStorage`), tự nộp khi `00:00`, chấm thang **`/10`**, biểu đồ **Độ chính xác theo từng Chuyên đề**, và chữa đề chi tiết có nút `🔬 Xem mô phỏng` + `🚩 Lưu câu sai vào Kho`.
- **🚩 Kho Câu Gắn Cờ & Ghi chú Cá nhân (`ExamFlags`):**
  - Bấm `🏳 Gắn cờ` ở bất kỳ câu hỏi nào tại Tab 2 hoặc Phòng Thi CBT để lưu vào Kho ôn tập kèm ô ghi chú cá nhân tự động lưu, lọc theo Đề thật / Đề Gemini và hỗ trợ **tạo bài thi thử mini từ đúng các câu đã gắn cờ**.
- **Lọc đa chiều & Cửa sổ Trực quan hóa song song:**
  - Lọc theo bộ đề, 10 chủ đề hoặc tìm kiếm tức thì; tự động lưu đáp án vào `localStorage` và đồng bộ mô phỏng trực quan bên phải.

---

### 4. Tab 3 & Drawer AI nổi — Gia sư Gemini AI Đồng bộ 2 Chiều

- **Đồng bộ Ngữ cảnh Trực tiếp (`Live Sync`):**
  - Ở cả **Tab 3 (toàn màn hình)** lẫn **Drawer AI nổi (Tab 1 & 2)**, hệ thống tự động đọc trạng thái hiện tại trên màn hình (lệnh đang chạy, chu kỳ CC, tín hiệu điều khiển, bảng Cache, câu hỏi đề thi đang chọn, cũng như **Sổ tay Lý thuyết** hoặc **Bảng lệnh MIPS** đang mở) và gửi kèm ngữ cảnh cho Gemini.
  - Bạn chỉ cần bấm chip nhanh hoặc hỏi ngắn gọn *"Giải thích bước này"* / *"Tại sao ForwardA = 10?"* là AI hiểu ngay màn hình bạn đang xem.
- **AI tự điều khiển Cửa sổ Mô phỏng (`[SIM_ACTION]`):**
  - Khi bạn yêu cầu ra câu hỏi kiểm tra (Quiz) hoặc giải thích ví dụ mới, Gemini tự động nạp bài toán tương ứng sang cửa sổ mô phỏng bên phải (hỗ trợ **17 chế độ mô phỏng**).
- **🧭 Gợi ý Ôn tập Thêm cuối mỗi Câu trả lời:**
  - Cuối mỗi câu trả lời, hệ thống gắn **2–3 thẻ điều hướng sâu** dẫn thẳng đến đúng **Tab mô phỏng**, **Sổ tay Công thức/Dạng bài**, **Bộ câu hỏi Đề thi** hoặc **Bảng tra cứu lệnh MIPS** liên quan để bạn ôn lại ngay chỉ với 1 click.
- **Vận hành Bền bỉ & Dễ dùng:**
  - Tự động **retry & fallback đa model** khi gặp lỗi quá tải tạm thời (`503 / 429 / High Demand`), kèm nút `🔄 DS Model` tải danh sách model thực sự khả dụng từ key của bạn.
  - Bộ dựng **Markdown + LaTeX offline** mượt mà (phân số, căn bậc hai, ký hiệu toán, bảng, danh sách nhiều cấp, không xung đột với tên thanh ghi `$t0, $s0`).
  - **Lưu lịch sử hội thoại cục bộ** trong `localStorage` của trình duyệt (giữ nguyên cuộc trò chuyện và các thẻ gợi ý sau khi tải lại trang).
  - **Chế độ Demo tích hợp:** Chưa nhập API Key vẫn dùng thử được các chip gợi ý, mô phỏng tự đồng bộ và thẻ gợi ý ôn tập.

---

### 5. Ba Ngăn kéo Tiện ích Song song (Không làm mờ màn hình chính)

1. **📖 Sổ tay Lý thuyết, Công thức & 35 Dạng bài tập (`#theory-drawer`):**
   - Gồm 3 tab con cho từng chương: **Hệ thống Lý thuyết**, **Tổng hợp Công thức**, và **35 Dạng bài tập** (mỗi dạng trình bày *Phương pháp giải* + *Ví dụ* + *Lời giải chi tiết đóng/mở* + nút mở câu đề thi liên quan).
   - Ở **Tab 1**, Sổ tay mở từ **bên trái** và tự đồng bộ theo chương đang mô phỏng.
   - Ở **Tab 3 (Gia sư Gemini)**, Sổ tay tự chuyển sang **bên phải** kèm nút `✨ Hỏi Gemini` ngay trên từng mục lý thuyết & từng dạng bài để vừa dò vừa hỏi tức thì.
2. **📋 Bảng Tra cứu Toàn bộ Tập lệnh MIPS-32 (`#mips-ref-drawer`):**
   - Mở được từ **mọi tab** qua nút `📋 Lệnh MIPS` trên thanh tiêu đề.
   - **Hiển thị song song bên phải (không làm mờ nền, không chặn click)** để bạn vừa đọc lý thuyết / làm đề thi / chạy mô phỏng bên trái vừa tra cứu lệnh bên phải.
   - Bao gồm **71 mục lệnh MIPS-32** (lọc theo 8 nhóm + tìm kiếm tức thì theo tên lệnh, Hex opcode/funct, công dụng), **32 thanh ghi nguyên + 32 thanh ghi số thực FP**, **10 mã Syscall MARS/SPIM**, bảng **Tra ngược Hex Opcode/Funct & Control Signals**, nút `📋 Copy` cú pháp và nút `🔢 Giải mã` đẩy thẳng lệnh mẫu sang công cụ Giải mã 32-bit bên trái.
3. **✨ Trợ lý Gemini AI nổi (`#ai-drawer`):**
   - Mở nhanh ở góc phải dưới của Tab 1 & Tab 2 để hỏi trực tiếp về sơ đồ hoặc câu đề đang làm.

---

### 6. 🎨 Appearance & Theme Studio (10 Phong cách × 16 Bảng màu × 8 Font) & 🎀 Trang trí Dễ thương

Bấm nút `Giao diện` trên thanh tiêu đề (hoặc nút `🎨` trong Giảng đường toàn màn hình) để phối hợp tự do 4 trục độc lập và bật/tắt các **widget trang trí kéo thả được** (tất cả tự lưu trên trình duyệt):
- **10 Phong cách hiển thị độc đáo:** `⚡ Hiện đại`, `🎨 Hoạt hình (Comic)`, `◻ Minimalism`, `✏️ Tranh vẽ (Sketch)`, `📐 Technical (Blueprint)`, **`🫧 Kính mờ (Glassmorphism)`**, **`💾 Retro Win98`**, **`📰 Báo In Cổ điển`**, **`🎀 Kawaii Gingham`**, **`📺 Arcade CRT`**.
- **16 Bảng màu tương phản cao:**
  - *8 Tối:* `Midnight Tech`, `CAD Blueprint`, `Cyber Violet`, `Terminal Hacker`, **`Hoàng hôn Synthwave`**, **`Thủy cung Sâu`**, **`Cà phê Đêm Ấm`**, **`Tokyo Neon 2099`**.
  - *8 Sáng:* `Daylight Clean`, `Giấy Vintage`, `Pastel Hoạt hình`, `Nordic Minimal`, **`Matcha Latte`**, **`Sakura Mochi`**, **`Thảo nguyên Ghibli`**, **`Oải hương Mơ`**.
- **8 Bộ Font chữ chuẩn tiếng Việt:** `Inter`, `Baloo 2`, `Patrick Hand`, `Quicksand`, `Merriweather`, `Playfair Display`, `JetBrains Mono`, `Be Vietnam Pro` + **3 Cỡ chữ** + **12 Combo Preset 1 chạm**.
- **🎀 7 Tính năng Trang trí Dễ thương & Tập trung (Tắt/mở riêng & Kéo thả tự do — `cute-decorations.js`):**
  1. **🐱 Mèo uống sữa:** Mèo mướp động SVG tự cúi đầu liếm sữa, vẫy đuôi, gợn sữa & tim bay (click để vuốt ve!).
  2. **🌱 Cây xanh tưới nước:** Chậu cây có mặt cười & bình tưới tự nghiêng rót giọt nước (click để tưới thêm!).
  3. **💬 Quote động lực:** Giấy note dán 22 câu cổ vũ ấm áp & hài hước chuẩn Kiến trúc Máy tính, tự xoay vòng.
  4. **🍵 Matcha chill:** Ly matcha latte bốc khói nhắc uống nước & nghỉ mắt.
  5. **🍊 Capybara Pomodoro:** Capybara đội quả cam kèm đồng hồ tập trung `25p / 5p` (`▶ / ⏸ / ↺`) thật.
  6. **🌸 Hạt nền bay:** 5 hiệu ứng nền nhẹ không cản click (`Hoa đào`, `Đom đóm`, `Tuyết`, `Bong bóng`, `Lá thu`).
  7. **📝 Quick Note · Tạm gác lại:** Giấy note dán ghi nhanh việc vướng bận / reminder (3 nhãn `💭 / ⏰ / ❓`, tick xong, dọn xong), tab `✎ Sổ tay` tự lưu `localStorage`, và thu gọn thành pill đếm việc gọn gàng.
  *(Hỗ trợ chọn cỡ `Nhỏ / Vừa / Lớn`, nút `Combo Chill` / `Góc Tĩnh` / `Tắt hết` / `Xếp lại`, và tự động ẩn sạch khi vào **Phòng Thi thật CBT**!)*

---

## 🔑 Cài đặt Gemini API Key (BYOK — Miễn phí & An toàn)

1. Truy cập **[Google AI Studio — API Keys](https://aistudio.google.com/app/apikey)** và tạo 1 API Key miễn phí bằng tài khoản Google cá nhân.
2. Mở **Tab 3 (`✨ Gia sư Gemini AI`)** (hoặc nút `🔑 Cài Key` trong Drawer AI nổi), dán key vào ô **Gemini API Key** → bấm **`💾 Lưu Key`** → bấm **`🔌 Kiểm tra kết nối`**.
3. **Quyền riêng tư & Chi phí:**
   - API Key và lịch sử trò chuyện chỉ được lưu cục bộ trong `localStorage` của trình duyệt trên máy bạn, gửi trực tiếp tới Google Gemini API — **không qua server trung gian và không bao giờ được lưu trên repository này**.
   - Nếu người khác mở website này từ repo, họ tự nhập API Key của riêng họ (hoặc dùng Chế độ Demo).

---

## 📚 Tài liệu Môn học & Cấu trúc Thư mục

```text
.
├── CPU_Simulator.html              # Launcher mở nhanh Studio
├── README.md                       # Tài liệu giới thiệu & hướng dẫn sử dụng (file này)
├── reverseEngineeringGuide.md      # Tài liệu giải mã kiến trúc & Agentic Coding Playbook
├── cpu-simulator/                  # Toàn bộ mã nguồn ứng dụng web tĩnh (Zero-Build)
│   ├── index.html                  # Ứng dụng tổng hợp + 8 trang chuyên đề & lecture-studio.html
│   ├── css/
│   │   ├── style.css               # Layout, 3 Tab, 4 Drawer song song, Giảng đường, MIPS IDE, CBT Exam, SVG Stepper
│   │   └── themes.css              # Appearance & Theme Studio (10 Styles × 16 Palettes × 8 Fonts) + Cute Widgets
│   └── js/
│       ├── mips-core.js            # Assembler/Disassembler 32-bit, Single-Cycle (đủ mult/div/sllv/jalr/syscall), Pipeline, Branch
│       ├── datapath-renderer.js    # Sơ đồ SVG Single-Cycle Datapath tương tác
│       ├── pipeline-renderer.js    # Bảng Gantt Pipeline & mũi tên Forwarding
│       ├── cache-memory-engine.js  # Cache Mapping/Trace, AMAT L1+L2, VM (LRU/FIFO/OPT + TLB/PT), Chip Select, Banks
│       ├── isa-memory-engine.js    # Big/Little-Endian, Alignment, Stack $sp, Branch/Jump Reach
│       ├── arithmetic-perf-engine.js # IEEE 754 (32/64b + Add/Sub 5 bước), Overflow, Shift-Add/Booth/Div, Amdahl
│       ├── exam-bank.js            # Khung ngân hàng đề thi & bộ câu hỏi Slide / Test 115 / Ôn tập
│       ├── full-exams-data.js      # Đề cuối kỳ 201 CLC, 201, 202, 211, 182/1922, 151/142 & Chuyên sâu Mở rộng (131 câu)
│       ├── gemini-mock-exams-data.js # 2 Bộ Đề Thi Thử Cuối kỳ Mới do Gemini biên soạn (60 câu xác thực)
│       ├── theory-notes-data.js    # Sổ tay Lý thuyết (gồm Booth, I/O, RAID, Coherence, Belady), Công thức & 35 Dạng bài
│       ├── mips-reference-data.js  # Dữ liệu 71 lệnh MIPS-32, 32 thanh ghi, 10 Syscall
│       ├── lecture-data.js         # Giáo trình Giảng đường Toàn màn hình (9 bài × 5 bước = 45 bước)
│       ├── visual-tips-data.js     # 18 Mẹo Đọc nhanh & Sơ đồ SVG Tương tác (2 mẹo × 9 chuyên đề)
│       ├── ca-challenges-data.js   # 27 Thử thách Thiết kế & Tự luận Nâng cao (P&H / HDLBits)
│       ├── mips-ide.js             # Trình soạn thảo MIPS-32 tô màu cú pháp offline + đánh số dòng
│       ├── mips-practice-runner.js # Bộ chấm tự động MIPS-32 (Thanh ghi, RAM, IC, 0 Stall Pipeline)
│       ├── mips-practice-data.js   # 18 Bài Thực hành MIPS-32 × 5 testcases = 90 testcases chuẩn CO2007/08
│       ├── gemini-tutor.js         # Gemini Client (BYOK, Model Sync, Fallback, Markdown+LaTeX, Study Links)
│       ├── extended-labs-ui.js     # UI, SVG Diagrams, Step Tracers & sideViz cho các lab mở rộng (Ch1–3, Ch5–6)
│       ├── lecture-studio.js       # Controller Giảng đường (4 chế độ: Giảng / Mẹo SVG / MIPS / Nâng cao)
│       ├── progress-tree-ui.js     # Cây Tiến độ Học tập SVG (2 thanh Cơ bản & Nâng cao)
│       ├── real-exam-ui.js         # Phòng Thi thật CBT toàn màn hình & Kho Câu gắn cờ (ExamFlags)
│       ├── cute-decorations.js     # 7 widget trang trí dễ thương SVG kéo thả (gồm Quick Note & Capy Pomodoro)
│       └── app.js                  # Controller trung tâm, AppBridge, 4 Drawers & Theme Studio
├── Introduction.pdf                # Slide giới thiệu môn học
├── Chapter1-2.pdf → Chapter5.pdf   # Slide bài giảng Chương 1 → Chương 5
├── dap-an-chuong-6-dap-an-chuong-6.pdf # Đáp án bài tập Chương 6
├── Giao trinh KTMT/                # Giáo trình & đề cương môn Kiến trúc Máy tính
├── Final/                          # Tài liệu ôn tập (ktmt_OnTap.pdf, KTMT_Quizes.pdf, đề có & không đáp án)
└── Test_KTMT_v1_0.pdf, anh-tuan-10-546-de-1-l03.pdf
```

---

## 🛠 Dành cho Nhà phát triển & Nhân bản sang Môn học Khác

Nếu bạn muốn tìm hiểu chi tiết kiến trúc bên trong (`AppBridge`, `localStorage`, giao thức `[SIM_ACTION]` / `[STUDY_LINKS]`, kiến trúc Giảng đường Toàn màn hình, nhật ký 14 lỗi & cách khắc phục) hoặc muốn dùng **AI Coding Agent** để nhân bản hệ thống tương tự cho các môn học khác (*Hệ điều hành, Mạng máy tính, CTDL & Giải thuật, Cơ sở dữ liệu...*), hãy xem tài liệu chuyên sâu tại:

👉 **[`reverseEngineeringGuide.md`](reverseEngineeringGuide.md)**
