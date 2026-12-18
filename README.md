# Computer Architecture Visual Studio & Course Materials (CO2007 / CO2008)

> **Phòng thí nghiệm mô phỏng trực quan tương tác + Ngân hàng đề thi + Gia sư Gemini AI** cho môn **Kiến trúc Máy tính (Computer Architecture — ĐH Bách Khoa TP.HCM / HCMUT CO2007 & CO2008)**, đi kèm trọn bộ slide bài giảng, giáo trình, bài ôn tập và đề thi cuối kỳ.

- **Zero-Build & Zero-Backend:** 100% HTML5 / CSS3 / JavaScript thuần — mở trực tiếp bằng trình duyệt qua `file://` hoặc GitHub Pages, không cần cài đặt thư viện hay chạy server.
- **Bao phủ toàn diện L.O.1 → L.O.4 (Chương 1 → Chương 6):** 9 phân hệ mô phỏng tương tác, **93 câu hỏi thi thật (8 bộ đề)**, **35 dạng bài tập hệ thống hóa**, **71 mục tra cứu lệnh MIPS-32**, và **Gia sư Gemini AI đồng bộ màn hình 2 chiều**.

---

## 🚀 Cách mở và sử dụng nhanh

Tải (hoặc `git clone`) repository về máy rồi mở trực tiếp một trong các tệp sau bằng trình duyệt (Chrome, Edge, Safari, Firefox):

| Điểm vào | Mô tả |
|---|---|
| **[`CPU_Simulator.html`](CPU_Simulator.html)** | Trang khởi động nhanh ở thư mục gốc (tự chuyển vào Studio tổng hợp) |
| **[`cpu-simulator/index.html`](cpu-simulator/index.html)** | Ứng dụng tổng hợp đầy đủ (3 Tab chính + 3 Ngăn kéo tiện ích + Theme Studio) |
| [`cpu-simulator/single-cycle.html`](cpu-simulator/single-cycle.html) | Mở thẳng **Chương 4:** Single-Cycle CPU & 5 giai đoạn thực thi |
| [`cpu-simulator/pipeline.html`](cpu-simulator/pipeline.html) | Mở thẳng **Chương 4:** 5-Stage Pipeline, Hazard, Stall & Forwarding |
| [`cpu-simulator/cache-memory.html`](cpu-simulator/cache-memory.html) | Mở thẳng **Chương 5–6:** Cache, AMAT, Virtual Memory, Chip Select & Memory Banks |
| [`cpu-simulator/isa-memory.html`](cpu-simulator/isa-memory.html) | Mở thẳng **Chương 2:** Bộ nhớ từng Byte (Big/Little-Endian), Alignment & Stack `$sp` |
| [`cpu-simulator/arithmetic-perf.html`](cpu-simulator/arithmetic-perf.html) | Mở thẳng **Chương 1 & 3:** IEEE 754, Tràn số bù 2, Nhân/Chia phần cứng, Hiệu suất & Amdahl |
| [`cpu-simulator/exam-practice.html`](cpu-simulator/exam-practice.html) | Mở thẳng **Tab 2:** Ngân hàng 93 câu đề thi & slide HCMUT kèm mô phỏng song song |
| [`cpu-simulator/gemini-tutor.html`](cpu-simulator/gemini-tutor.html) | Mở thẳng **Tab 3:** Gia sư Gemini AI kèm cửa sổ mô phỏng đồng bộ & Sổ tay bên phải |

---

## ✨ Chi tiết Toàn bộ Chức năng của Hệ thống

### 1. Tab 1 — Lý thuyết & 9 Phân hệ Mô phỏng Trực quan (Chương 1 → 6)

Mỗi phân hệ đều có **bộ ví dụ mẫu (preset) trích trực tiếp từ Slide, Đề thi cuối kỳ và Sổ tay Lý thuyết**, nút chạy từng bước, trực quan hóa tương tác và **Khối Giải thích Từng bước Có Thanh Cuộn đặt song song ngay bên phải khung mô phỏng (ghim sticky)** — giúp bạn vừa nhìn trực tiếp sơ đồ/bảng đang chạy vừa cuộn đọc lời giải thích chi tiết (có nút `⤢ Mở rộng` / `⤡ Thu gọn`, tự xếp gọn ngay sát dưới khung mô phỏng khi mở Drawer bên phải hoặc ở màn hình hẹp):

1. **⚡ Single-Cycle CPU & 5 Giai đoạn (Ch4):**
   - Nhập/chỉnh sửa tự do mã hợp ngữ MIPS (`add, sub, addi, lw, sw, beq, bne, j, jal, ...`), chọn bộ giá trị thanh ghi khởi tạo (`2×i`, `3×i`, `0`).
   - Sơ đồ **SVG Datapath tương tác**: bấm từng bước qua `IF → ID → EX → MEM → WB`, tô sáng đường dây đang hoạt động, tô đỏ **Critical Path**, và click vào từng khối phần cứng (PC, Control, Registers, ALU, Data Memory, MUX...) để xem giải thích chi tiết.
   - Bảng **12 Tín hiệu Điều khiển** sắp xếp theo đúng trình tự luồng phần cứng (`ID/EX` → `MEM/PC` → `WB`) kèm tập 32 thanh ghi tô màu đọc/ghi tức thì.
2. **🔀 Pipeline 5 Tầng, Hazards & Forwarding (Ch4):**
   - Chạy mô phỏng từng chu kỳ `CC1..CCn` với bảng Gantt tương tác (bấm vào bất kỳ cột chu kỳ nào để xem toàn bộ trạng thái các lệnh đang song song trên ống dẫn).
   - Bật/tắt **Forwarding Unit** và **Branch Decision tại ID**, tự động phát hiện **Load-Use Hazard**, chèn **Stall (Bubble)**, **Flush**, và hiển thị chính xác tín hiệu `ForwardA / F1`, `ForwardB / F2` (`00 / 10 / 01`) cùng **CPI & Speedup**.
3. **🔢 Bộ Mã hóa & Giải mã Lệnh MIPS 32-bit (Ch2 & Ch4):**
   - Chuyển đổi 2 chiều **Mã máy Hex/Nhị phân 32-bit ↔ Hợp ngữ MIPS** cho cả 3 khuôn dạng **R-type, I-type, J-type**.
   - Tách màu từng trường bit (`opcode`, `rs`, `rt`, `rd`, `shamt`, `funct`, `immediate/offset`, `target`) và tính tự động địa chỉ đích cho lệnh rẽ nhánh (`beq/bne`) và nhảy (`j/jal`) theo giá trị `PC`.
4. **⏱ Critical Path & So sánh Kiến trúc (Ch4):**
   - Tùy chỉnh độ trễ từng khối phần cứng (`I-Mem`, `Regs`, `ALU`, `D-Mem`, `Mux`, `Sign-Ext`...) theo bộ thông số slide/đề thi.
   - Tự động tính chu kỳ đồng hồ tối thiểu, đường tới hạn cho từng loại lệnh và so sánh hiệu năng giữa **Single-Cycle**, **Multi-Cycle** và **Pipeline 5 tầng**.
5. **🌿 Branch Predictor — Dự đoán Nhánh 1-bit & 2-bit (Ch4):**
   - Mô phỏng trực quan máy trạng thái **2-bit Saturating Counter (`00 → 01 → 10 → 11`)** và bộ dự đoán 1-bit trên chuỗi kết quả `T/N` tùy chỉnh, tính tỷ lệ đoán đúng/sai và số lần mispredict.
6. **💾 Hệ thống Bộ nhớ, Cache, AMAT, VM & Chương 6 (Ch5–6):**
   - **Cache Mapping & Trace:** Tách bit `Tag / Index / Offset`, tính tổng số bit phần cứng (`Data + Tag + Valid + Dirty`), chạy Trace **Hit/Miss** từng địa chỉ (Direct-Mapped, K-way Set-Associative, Fully Associative với LRU/FIFO).
   - **AMAT & CPI Cache L1 + L2:** Hỗ trợ cả chế độ **Local Miss Rate** lẫn **Global Miss Rate** (chuẩn Đề 151 & Đề 201 CLC).
   - **Virtual Memory (Thay trang):** Bảng từng bước **Page Hit / Page Fault** cho thuật toán **LRU** và **FIFO**.
   - **Chip Select (`CS1/CS2/CS3`) & Memory Banks:** Giải mã địa chỉ chọn chip bộ nhớ và tính Bank / Offset cho bus 32-bit & 64-bit.
7. **📦 Bộ nhớ theo Byte, Big/Little-Endian, Alignment & Stack (Ch2):**
   - Trực quan hóa từng ô byte trong bộ nhớ, đảo tức thì giữa **Big-Endian** và **Little-Endian**, thử trực tiếp `lb, lbu, lh, lhu, lw, sb, sw` kèm phát hiện lỗi **Alignment Exception**.
   - Mô phỏng từng bước con trỏ ngăn xếp **Stack (`$sp`)** khi gọi hàm lồng nhau (`jal / jr $ra`) và công cụ tính tầm với rẽ nhánh/nhảy.
8. **🧮 Số thực IEEE 754 & Số học Máy tính (Ch3):**
   - Đổi 2 chiều **Thập phân ↔ IEEE 754** chuẩn **32-bit Single (Bias 127)** và **64-bit Double (Bias 1023)**, nhận diện đầy đủ `0`, `±∞`, `NaN`, Denormalized.
   - Kiểm tra **Tràn số bù 2 (Overflow)** cho cộng/trừ, mô phỏng thanh ghi **`HI / LO`** của `mult/div`, và bảng từng vòng lặp cho phần cứng **Nhân dịch bit (Shift-Add)** & **Chia phục hồi (Restoring Division)** 4-bit.
9. **📈 Hiệu suất CPU & Định luật Amdahl (Ch1):**
   - Nhập bảng phân bố nhóm lệnh (`Tên | % | CPI`), tần số CPU và tổng số lệnh `IC` → tính tự động **Weighted CPI**, **CPU Time**, **MIPS**, **Speedup** và **Định luật Amdahl** (gồm giới hạn trần khi $S \to \infty$).

---

### 2. Tab 2 — Ngân hàng 93 Câu hỏi Đề thi & Slide + Trực quan Song song

- Tập hợp **93 câu hỏi trích từ 8 bộ đề & tài liệu thật của HCMUT** (Slide Ch1–5, Practice Test 115, Đề 201 CLC, Đề 201 Mã 2002, Đề 151, Đề 1 L03, Bài tập Ôn tập, Đáp án Chương 6).
- **Lọc đa chiều:** Lọc theo bộ đề, lọc theo 10 chủ đề kiến thức, hoặc tìm kiếm tức thì theo từ khóa (VD: `19012021`, `ForwardA`, `lw`, `NaN`).
- **Cửa sổ Trực quan hóa đồng bộ kế bên:** Khi chọn bất kỳ câu hỏi nào bên trái, cửa sổ bên phải tự động nạp đúng bài toán đó lên bộ mô phỏng tương ứng (`Single-Cycle`, `Pipeline`, `Cache`, `Endian`, `IEEE 754`, `Amdahl`...) để bạn tự kiểm chứng lời giải từng bước.
- Chấm điểm trực tiếp, lưu tiến độ làm bài trong phiên, hiển thị lời giải chi tiết có định dạng Markdown + công thức toán học rõ nét.

---

### 3. Tab 3 & Drawer AI nổi — Gia sư Gemini AI Đồng bộ 2 Chiều

- **Đồng bộ Ngữ cảnh Trực tiếp (`Live Sync`):**
  - Ở cả **Tab 3 (toàn màn hình)** lẫn **Drawer AI nổi (Tab 1 & 2)**, hệ thống tự động đọc trạng thái hiện tại trên màn hình (lệnh đang chạy, chu kỳ CC, tín hiệu điều khiển, bảng Cache, câu hỏi đề thi đang chọn, cũng như **Sổ tay Lý thuyết** hoặc **Bảng lệnh MIPS** đang mở) và gửi kèm ngữ cảnh cho Gemini.
  - Bạn chỉ cần bấm chip nhanh hoặc hỏi ngắn gọn *"Giải thích bước này"* / *"Tại sao ForwardA = 10?"* là AI hiểu ngay màn hình bạn đang xem.
- **AI tự điều khiển Cửa sổ Mô phỏng (`[SIM_ACTION]`):**
  - Khi bạn yêu cầu ra câu hỏi kiểm tra (Quiz) hoặc giải thích ví dụ mới, Gemini tự động nạp bài toán tương ứng sang cửa sổ mô phỏng bên phải (hỗ trợ **16 chế độ mô phỏng**).
- **🧭 Gợi ý Ôn tập Thêm cuối mỗi Câu trả lời:**
  - Cuối mỗi câu trả lời, hệ thống gắn **2–3 thẻ điều hướng sâu** dẫn thẳng đến đúng **Tab mô phỏng**, **Sổ tay Công thức/Dạng bài**, **Bộ câu hỏi Đề thi** hoặc **Bảng tra cứu lệnh MIPS** liên quan để bạn ôn lại ngay chỉ với 1 click.
- **Vận hành Bền bỉ & Dễ dùng:**
  - Tự động **retry & fallback đa model** khi gặp lỗi quá tải tạm thời (`503 / 429 / High Demand`), kèm nút `🔄 DS Model` tải danh sách model thực sự khả dụng từ key của bạn.
  - Bộ dựng **Markdown + LaTeX offline** mượt mà (phân số, căn bậc hai, ký hiệu toán, bảng, danh sách nhiều cấp, không xung đột với tên thanh ghi `$t0, $s0`).
  - **Lưu lịch sử hội thoại cục bộ** trong `localStorage` của trình duyệt (giữ nguyên cuộc trò chuyện và các thẻ gợi ý sau khi tải lại trang).
  - **Chế độ Demo tích hợp:** Chưa nhập API Key vẫn dùng thử được các chip gợi ý, mô phỏng tự đồng bộ và thẻ gợi ý ôn tập.

---

### 4. Ba Ngăn kéo Tiện ích Song song (Không làm mờ màn hình chính)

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

### 5. 🎨 Appearance & Theme Studio (Tùy biến Giao diện 4 Trục)

Bấm nút `🎨 Giao diện` trên thanh tiêu đề để phối hợp tự do 4 trục độc lập (lưu vĩnh viễn trên trình duyệt):
- **5 Phong cách hiển thị:** `⚡ Hiện đại`, `🎨 Hoạt hình (Comic)`, `◻ Minimalism`, `✏️ Tranh vẽ (Sketch)`, `📐 Technical (Blueprint)`.
- **8 Bảng màu tương phản cao:** 4 giao diện tối (*Midnight Tech, CAD Blueprint, Cyber Violet, Terminal Hacker*) + 4 giao diện sáng (*Daylight Clean, Giấy Vintage, Pastel Hoạt hình, Nordic Minimal*).
- **6 Bộ Font chữ chuẩn tiếng Việt:** `Inter`, `Baloo 2`, `Patrick Hand`, `Merriweather`, `JetBrains Mono`, `Be Vietnam Pro` (có font hệ thống dự phòng khi offline).
- **3 Cỡ chữ (`Nhỏ / Vừa / Lớn`)** cùng **6 Combo Preset bấm 1 chạm**, tối ưu chống tràn viền trên cả màn hình rộng lẫn chia đôi cửa sổ.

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
│   ├── index.html                  # Ứng dụng tổng hợp + 7 trang chuyên đề (*.html)
│   ├── css/
│   │   ├── style.css               # Layout, 3 Tab, 3 Drawer song song, Walkthrough, Anti-Overflow
│   │   └── themes.css              # Appearance & Theme Studio (5 Styles × 8 Palettes × 6 Fonts)
│   └── js/
│       ├── mips-core.js            # Assembler/Disassembler 32-bit, Single-Cycle, Pipeline, Timing, Branch
│       ├── datapath-renderer.js    # Sơ đồ SVG Single-Cycle Datapath tương tác
│       ├── pipeline-renderer.js    # Bảng Gantt Pipeline & mũi tên Forwarding
│       ├── cache-memory-engine.js  # Cache Mapping/Trace, AMAT L1+L2, VM, Chip Select, Memory Banks
│       ├── isa-memory-engine.js    # Big/Little-Endian, Alignment, Stack $sp, Branch/Jump Reach
│       ├── arithmetic-perf-engine.js # IEEE 754 (32/64b), Overflow, HI/LO, Shift-Add/Div, Amdahl
│       ├── exam-bank.js            # Khung ngân hàng đề thi & bộ câu hỏi Slide / Test 115 / Ôn tập
│       ├── full-exams-data.js      # Các đề thi cuối kỳ đầy đủ (nâng tổng lên 93 câu / 8 bộ đề)
│       ├── theory-notes-data.js    # Sổ tay Lý thuyết, Công thức & 35 Dạng bài tập có lời giải
│       ├── mips-reference-data.js  # Dữ liệu 71 lệnh MIPS-32, 32 thanh ghi, 10 Syscall
│       ├── gemini-tutor.js         # Gemini Client (BYOK, Auto-Fallback, Markdown+LaTeX, Study Links)
│       ├── extended-labs-ui.js     # UI, Walkthrough & sideViz cho các lab mở rộng (Ch1–3, Ch5–6)
│       └── app.js                  # Controller trung tâm, AppBridge, 3 Drawers & Theme Studio
├── Introduction.pdf                # Slide giới thiệu môn học
├── Chapter1-2.pdf → Chapter5.pdf   # Slide bài giảng Chương 1 → Chương 5
├── dap-an-chuong-6-dap-an-chuong-6.pdf # Đáp án bài tập Chương 6
├── Giao trinh KTMT/                # Giáo trình & đề cương môn Kiến trúc Máy tính
├── Final/                          # Tài liệu ôn tập (ktmt_OnTap.pdf, KTMT_Quizes.pdf, đề có & không đáp án)
└── Test_KTMT_v1_0.pdf, anh-tuan-10-546-de-1-l03.pdf
```

---

## 🛠 Dành cho Nhà phát triển & Nhân bản sang Môn học Khác

Nếu bạn muốn tìm hiểu chi tiết kiến trúc bên trong (`AppBridge`, `localStorage`, giao thức `[SIM_ACTION]` / `[STUDY_LINKS]`, nhật ký 13 lỗi & cách khắc phục) hoặc muốn dùng **AI Coding Agent** để nhân bản hệ thống tương tự cho các môn học khác (*Hệ điều hành, Mạng máy tính, CTDL & Giải thuật, Cơ sở dữ liệu...*), hãy xem tài liệu chuyên sâu tại:

👉 **[`reverseEngineeringGuide.md`](reverseEngineeringGuide.md)**
