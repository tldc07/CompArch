# Reverse Engineering & Agentic Coding Guide — Interactive Course Visual Studio

> **Hệ thống tham chiếu:** Computer Architecture Visual Studio (`CO2007 / CO2008` — ĐH Bách Khoa TP.HCM / HCMUT)  
> **Repository:** `https://github.com/tldc07/CompArch`  
> **Mục đích tài liệu:** Tài liệu giải mã kiến trúc (Reverse Engineering Blueprint) từ tổng quan đến từng chi tiết triển khai, kèm toàn bộ lịch sử lỗi/fix thực tế và quy trình chuẩn để **AI Coding Agent** nhân bản nhanh kiến trúc này cho các môn học đại học khác (Hệ điều hành, Mạng máy tính, Cấu trúc dữ liệu & Giải thuật, Cơ sở dữ liệu, Thiết kế Luận lý, Vi xử lý, Trình biên dịch...).

---

## Mục lục

1. [Tổng quan & Triết lý Kiến trúc](#1-tổng-quan--triết-lý-kiến-trúc)
2. [Bản đồ Mã nguồn & Phân rã Core vs Domain](#2-bản-đồ-mã-nguồn--phân-rã-core-vs-domain)
3. [PHẦN I — Kiến trúc Nền tảng Dùng chung (Core Platform — Tái sử dụng 100%)](#3-phần-i--kiến-trúc-nền-tảng-dùng-chung-core-platform)
   - [3.1. Bố cục 3 Tab Chính & 3 Drawer Song song](#31-bố-cục-3-tab-chính--3-drawer-song-song)
   - [3.2. Trung tâm Điều phối `window.AppBridge` & Đồng bộ Ngữ cảnh Trực tiếp](#32-trung-tâm-điều-phối-windowappbridge--đồng-bộ-ngữ-cảnh-trực-tiếp)
   - [3.3. Kiến trúc Gia sư Gemini AI (BYOK, Auto-Fallback, Structured Actions & Study Links)](#33-kiến-trúc-gia-sư-gemini-ai)
   - [3.4. Bộ dựng Markdown + LaTeX Offline không cần CDN](#34-bộ-dựng-markdown--latex-offline)
   - [3.5. Sổ tay Lý thuyết, Công thức & Dạng bài (Handbook Architecture)](#35-sổ-tay-lý-thuyết-công-thức--dạng-bài)
   - [3.6. Khối Giải thích Từng Bước Đặt Song song Có Thanh Cuộn (`Walkthrough Block`)](#36-khối-giải-thích-từng-bước-đặt-song-song-có-thanh-cuộn-side-by-side-walkthrough)
   - [3.6b. Giảng đường Tương tác Toàn màn hình (`Fullscreen Lecture Studio`) & Drawer Gemini Góc dưới Phải](#36b-giảng-đường-tương-tác-toàn-màn-hình-fullscreen-lecture-studio)
   - [3.7. Appearance & Theme Studio 4 Trục Độc Lập](#37-appearance--theme-studio-4-trục-độc-lập)
   - [3.8. Hệ thống CSS Phòng thủ Chống Tràn Viền (Anti-Overflow Rules)](#38-hệ-thống-css-phòng-thủ-chống-tràn-viền)
   - [3.9. Lưu trữ Cục bộ (`localStorage`) & Quy tắc Bảo mật Git](#39-lưu-trữ-cục-bộ-localstorage--quy-tắc-bảo-mật-git)
4. [PHẦN II — Đặc thù Môn học Tham chiếu: Computer Architecture (Domain Plugin)](#4-phần-ii--đặc-thù-môn-học-computer-architecture-domain-plugin)
   - [4.1. Ma trận Bao phủ Đề thi (L.O.1 → L.O.4)](#41-ma-trận-bao-phủ-đề-thi)
   - [4.2. Chi tiết 6 Pure Simulation Engines](#42-chi-tiết-6-pure-simulation-engines)
   - [4.3. Chi tiết Dữ liệu Đề thi, Sổ tay & Bảng Tra cứu MIPS-32](#43-dữ-liệu-đề-thi-sổ-tay--bảng-tra-cứu-mips-32)
   - [4.4. Tối ưu Sư phạm Đặc thù cho Kiến trúc Máy tính](#44-tối-ưu-sư-phạm-đặc-thù)
5. [PHẦN III — Nhật ký 14 Lỗi & Bài học Thực chiến (Bugs, Root Causes & Fixes)](#5-phần-iii--nhật-ký-14-lỗi--bài-học-thực-chiến)
6. [PHẦN IV — Agentic Coding Playbook: Nhân bản sang Môn học Khác](#6-phần-iv--agentic-coding-playbook-nhân-bản-sang-môn-học-khác)
   - [6.1. Quy trình 7 Giai đoạn (Phase 0 → Phase 6)](#61-quy-trình-7-giai-đoạn)
   - [6.2. Bảng Quy đổi Mẫu cho 3 Môn học Khác (OS, CN, DSA)](#62-bảng-quy-đổi-mẫu-cho-3-môn-học-khác)
   - [6.3. Bộ Cổng Kiểm thử Tự động Bắt buộc (Verification Gates)](#63-bộ-cổng-kiểm-thử-tự-động-bắt-buộc)
   - [6.4. Prompt Khởi tạo Mẫu cho Session Agentic Coding Mới](#64-prompt-khởi-tạo-mẫu)

---

## 1. Tổng quan & Triết lý Kiến trúc

### 1.1. Mô hình "Course-to-Interactive-Studio"
Hệ thống chuyển hóa trực tiếp một thư mục tài liệu đại học (Slide bài giảng PDF, giáo trình, bộ đề thi giữa kỳ/cuối kỳ) thành một **phòng thí nghiệm ôn thi tương tác hoàn chỉnh** xoay quanh 4 trụ cột liên kết chặt chẽ với nhau:

1. **Học & Mô phỏng trực quan (Tab 1):** Người học bấm chạy từng bước (step-by-step) trên dữ liệu thật lấy từ slide/đề thi, nhìn thấy trạng thái biến đổi bằng SVG/bảng màu kèm **khối giải thích từng bước có thanh cuộn**.
2. **Sổ tay Hệ thống & Tra cứu song song (Drawers):** Ngăn kéo **Sổ tay Lý thuyết / Công thức / Dạng bài** và ngăn kéo **Bảng Tra cứu Nhanh (Reference Sheet)** mở song song không che/không làm mờ màn hình chính.
3. **Luyện đề thi thật có Cửa sổ Trực quan kế bên (Tab 2):** Chọn câu hỏi đề thi bên trái → cửa sổ bên phải tự động nạp đúng bài toán đó lên bộ mô phỏng để tự kiểm chứng đáp án thay vì học vẹt.
4. **Gia sư AI đồng bộ ngữ cảnh 2 chiều (Tab 3 + Drawer AI nổi):** AI đọc trực tiếp trạng thái màn hình hiện tại (bước đang xem, đề đang làm, sổ tay đang mở) **và** tự gửi lệnh điều khiển cửa sổ mô phỏng bên phải, cuối câu trả lời kèm nút điều hướng sâu dẫn về đúng phần cần ôn lại.

### 1.2. Ràng buộc Kỹ thuật Cốt lõi (Zero-Friction Delivery)
- **Zero-Build, Zero-Backend, Zero-Dependency Runtime:** 100% HTML5 + Vanilla CSS3 + Vanilla JS thuần. Không cần `npm install`, không cần bundler, không cần backend server.
- **Chạy trực tiếp qua `file://` lẫn static hosting (GitHub Pages):** Dùng thẻ `<script src="...">` cổ điển theo thứ tự phụ thuộc kết hợp mô hình **IIFE namespace (`window.ModuleName = ...`)** thay vì ES Modules (`type="module"`), tránh hoàn toàn lỗi CORS khi sinh viên double-click mở file `.html` trực tiếp từ máy tính.
- **BYOK (Bring Your Own Key):** Mỗi người dùng tự dán Gemini API Key miễn phí vào trình duyệt (`localStorage`), gọi thẳng Google Gemini REST API → không tốn phí duy trì server và tuyệt đối an toàn khi chia sẻ mã nguồn công khai trên GitHub.

### 1.3. Kiến trúc Phân tầng Tổng thể

```mermaid
flowchart TB
    subgraph L1["LAYER 1: CORE PLATFORM SHELL (Tái sử dụng ~70% cho mọi môn)"]
        UI["HTML Shell & 3 Main Tabs<br/>(Theory · Exam · Gemini AI)"]
        DRW["4 Non-Blocking Drawers & Overlays<br/>(Theory · AI · Reference · Progress Tree · CBT Exam)"]
        THM["Appearance & Theme Studio<br/>(10 Styles × 16 Palettes × 8 Fonts + 7 Cute Widgets)"]
        BRG["window.AppBridge<br/>(Context Registry · Deep-Link Router · Walkthrough Renderer)"]
        AI["GeminiTutor Client<br/>(BYOK · Auto-Fallback · Markdown+LaTeX · SIM_ACTION · STUDY_LINKS)"]
    end

    subgraph L2["LAYER 2: DOMAIN PLUGIN (Thay thế ~30% theo từng môn học)"]
        ENG["Pure Simulation Engines<br/>(MIPSCore · Cache · ISA · ArithPerf)"]
        RND["Visual Renderers<br/>(Datapath SVG · Pipeline Gantt · Lab UIs)"]
        DAT["Course Datasets<br/>(266 Exam Qs · 45 Lecture Steps · 18 Tips · 18 MIPS Labs · 27 Challenges · 71 Ref Items)"]
    end

    UI <--> BRG
    DRW <--> BRG
    BRG <--> AI
    BRG <--> RND
    RND --> ENG
    RND --> DAT
    AI -- "[SIM_ACTION]" --> RND
    AI -- "[STUDY_LINKS]" --> BRG
    THM -. "body[data-*]" .-> UI
```

---

## 2. Bản đồ Mã nguồn & Phân rã Core vs Domain

Hệ thống tham chiếu gồm **28 tệp mã nguồn & tài liệu (~25.696 dòng)** cùng kho tài liệu môn học gốc (PDF slide, giáo trình, đề thi).

### 2.1. Bảng Kiểm kê Toàn bộ Tệp Mã nguồn

| Tệp | Số dòng | Global Export | Phân loại | Vai trò & Mức độ tái sử dụng |
|---|---:|---|---|---|
| `CPU_Simulator.html` | 30 | — | `[CORE]` | File launcher ở thư mục gốc, tự chuyển hướng vào `cpu-simulator/index.html`. |
| `cpu-simulator/index.html` | 1.059 | — | `[HYBRID]` | Khung DOM chính chứa Header, 3 Tab, 3 Drawer, Fullscreen `#lecture-overlay` và 15 thẻ `<script>`. Khung Shell là `[CORE]`, các `<div id="sub-*">` là `[DOMAIN]`. |
| `cpu-simulator/*.html` (7 tệp) | 1.059 × 7 | — | `[CORE]` | 7 điểm vào chuyên biệt (`single-cycle`, `pipeline`, `cache-memory`, `isa-memory`, `arithmetic-perf`, `exam-practice`, `gemini-tutor`). Khác duy nhất thuộc tính `data-default-tab` / `data-default-subtab` trên `<body>`. |
| `cpu-simulator/css/style.css` | 2.446 | — | `[CORE]` | Toàn bộ layout, Grid, Cards, Drawers, Fullscreen Lecture Studio, Chat, Markdown/LaTeX, Side-by-Side Walkthrough, Study Links, Anti-Overflow. Tái sử dụng ~95%. |
| `cpu-simulator/css/themes.css` | ~1.900 | — | `[CORE]` | Hệ thống Theme Studio 4 trục độc lập (10 Style, 16 Palette, 8 Font Việt, 3 cỡ chữ) + CSS 7 widget trang trí kéo thả (gồm Quick Note). Tái sử dụng **100% nguyên vẹn**. |
| `cpu-simulator/js/gemini-tutor.js` | 873 | `window.GeminiTutor` | `[CORE+CFG]` | Client gọi Gemini API, retry/fallback model, parser Markdown+LaTeX, lưu lịch sử `localStorage`, parse `[SIM_ACTION]` & `[STUDY_LINKS]`. Khi đổi môn chỉ thay `SYSTEM_INSTRUCTION`, `inferStudyLinks()` và `getDemoResponse()`. |
| `cpu-simulator/js/lecture-studio.js` | 427 | `window.LectureStudio` | `[CORE]` | Controller Giảng đường Toàn màn hình: điều hướng 9 bài × 5 bước, thanh tiến độ `localStorage`, nối `createSideVisualizer('lec')`, đăng ký ngữ cảnh sống cho Drawer Gemini góc dưới phải. Tái sử dụng **100%**. |
| `cpu-simulator/js/app.js` | 3.196 | `window.AppBridge` | `[HYBRID]` | Controller chính: `AppBridge`, 3 Drawers, Theme Studio, Exam Tab, Gemini Tab là `[CORE]`; phần khởi tạo Lab và `sideViz` là `[DOMAIN]`. |
| `cpu-simulator/js/extended-labs-ui.js` | 1.248 | `window.ExtendedLabsUI` | `[DOMAIN]` | UI + Walkthrough + `sideViz` handler cho các lab mở rộng (Cache/VM/CS/Banks, ISA/Endian/Stack, IEEE 754/Arith, Performance/Amdahl). |
| `cpu-simulator/js/mips-core.js` | 1.032 | `window.MIPSCore` | `[DOMAIN]` | Bộ lắp ráp/giải mã MIPS 32-bit, mô phỏng Single-Cycle, Pipeline 5 tầng (Hazard/Forwarding/Stall/Flush), Timing & Branch Predictor. |
| `cpu-simulator/js/datapath-renderer.js` | 431 | `window.DatapathRenderer` | `[DOMAIN]` | Bộ dựng SVG Datapath MIPS đơn chu kỳ tương tác (highlight wire/stage/Critical Path, click inspect từng khối phần cứng). |
| `cpu-simulator/js/pipeline-renderer.js` | 270 | `window.PipelineRenderer` | `[DOMAIN]` | Bộ dựng bảng Gantt Pipeline theo chu kỳ CC1..CCn và sơ đồ mũi tên Forwarding EX-EX / MEM-EX. |
| `cpu-simulator/js/cache-memory-engine.js` | 496 | `window.CacheMemoryEngine` | `[DOMAIN]` | Engine Cache (tách Tag/Index/Offset, tổng số bit, Trace Hit/Miss LRU/FIFO), AMAT/CPI L1+L2, Virtual Memory, Chip Select, Memory Banks. |
| `cpu-simulator/js/isa-memory-engine.js` | 241 | `window.ISAMemoryEngine` | `[DOMAIN]` | Engine Big/Little-Endian, căn lề byte (`lb/lbu/lh/lhu/lw/sb/sw`), mô phỏng Stack `$sp`/`jal`/`jr $ra`, tầm với Branch/Jump. |
| `cpu-simulator/js/arithmetic-perf-engine.js` | 407 | `window.ArithmeticPerfEngine` | `[DOMAIN]` | Engine IEEE 754 (32/64-bit, NaN, `±∞`), tràn số bù 2, `mult/div` HI/LO, nhân dịch bit / chia phục hồi 4-bit, CPU Time & Amdahl. |
| `cpu-simulator/js/exam-bank.js` | 835 | `window.ExamBank` | `[DOMAIN]` | Schema bộ đề + nhóm câu hỏi cốt lõi (Slide + Test 115 + Ôn tập) gắn `vizConfig` trực quan hóa tự động. |
| `cpu-simulator/js/full-exams-data.js` | ~1,300 | *(nối vào `ExamBank`)* | `[DOMAIN]` | Đề cuối kỳ 201 CLC, 201, trọn bộ HK202 (29 câu), HK211 (32 câu), HK182/1922 (30 câu), 151/142, Slide & Chuyên sâu Mở rộng — kết hợp `exam-bank.js` & `gemini-mock-exams-data.js` thành **266 câu / 14 bộ đề** có đếm số câu động chính xác. |
| `cpu-simulator/js/gemini-mock-exams-data.js` | ~815 | `window.GeminiMockExams` | `[DOMAIN]` | 2 Bộ Đề Thi Thử Cuối kỳ Mới (2×30 = 60 câu) có lời giải & `simConfig` đồng bộ. |
| `cpu-simulator/js/real-exam-ui.js` | ~700 | `window.RealExamUI` | `[CORE]` | Phòng Thi thật CBT toàn màn hình (ẩn gợi ý/AI/widget, đếm ngược, chấm `/10`, phân tích chuyên đề) & Kho Câu Gắn Cờ (`ExamFlags`). |
| `cpu-simulator/js/progress-tree-ui.js` | ~380 | `window.ProgressTreeUI` | `[CORE]` | Cây Tiến độ Học tập SVG (2 thanh Cơ bản 40/30/20/10 & Nâng cao 80/20). |
| `cpu-simulator/js/mips-ide.js` & `mips-practice-*.js` | ~1.100 | `window.MIPSPractice*` | `[DOMAIN]` | MIPS-32 IDE tô màu cú pháp + 18 bài tập × 5 testcases = 90 testcases chấm tự động (gồm 0-Stall Pipeline). |
| `cpu-simulator/js/visual-tips-data.js` & `ca-challenges-data.js` | ~900 | `window.CAVisualTips` / `CAChallengesData` | `[DOMAIN]` | 18 Mẹo SVG tương tác & 27 Thử thách thiết kế nâng cao (P&H / HDLBits). |
| `cpu-simulator/js/cute-decorations.js` | ~1.050 | `window.CuteDecorations` | `[CORE]` | 7 widget kéo thả SVG/HTML (Mèo sữa, Cây xanh, Quote, Matcha, Capy Pomodoro, Hạt nền, **Quick Note "Tạm gác lại"**) tự lưu `localStorage`, tự ẩn trong CBT. |
| `cpu-simulator/js/theory-notes-data.js` | 689 | `window.TheoryNotesData` | `[DOMAIN]` | Nội dung Sổ tay cho 9 phân hệ (xếp đúng thứ tự 1 → 9 từ Ch1 → Ch6): Lý thuyết trọng tâm, Công thức, **35 dạng bài tập**. |
| `cpu-simulator/js/mips-reference-data.js` | 1.021 | `window.MIPSReferenceData` | `[DOMAIN]` | Dữ liệu Bảng tra cứu nhanh: **71 lệnh MIPS-32** (8 nhóm), 12 nhóm thanh ghi (đủ `$0–$31` & `$f0–$f31`), 10 Syscall. |
| `cpu-simulator/js/lecture-data.js` | 1.688 | `window.LectureData` | `[DOMAIN]` | Giáo trình giảng dạy từ gốc tới ngọn cho Giảng đường Toàn màn hình: **9 bài × 5 bước = 45 bước** kèm code chú thích, `simConfig` sống & câu kiểm tra nhanh. |

### 2.2. Thứ tự Nạp Script Bắt buộc (Dependency Order)
Để chạy không lỗi trên `file://`, thẻ `<script>` ở cuối `<body>` **phải tuân theo đúng 4 tầng thứ tự**:

```html
<!-- Tầng 1: Pure Domain Engines & Visual Renderers (không chạm DOM toàn cục) -->
<script src="js/mips-core.js"></script>
<script src="js/datapath-renderer.js"></script>
<script src="js/pipeline-renderer.js"></script>
<script src="js/cache-memory-engine.js"></script>
<script src="js/isa-memory-engine.js"></script>
<script src="js/arithmetic-perf-engine.js"></script>

<!-- Tầng 2: Datasets (Exam Bank -> Full Exams -> Theory Handbook -> Reference Sheet -> Lecture Curriculum) -->
<script src="js/exam-bank.js"></script>
<script src="js/full-exams-data.js"></script>
<script src="js/theory-notes-data.js"></script>
<script src="js/mips-reference-data.js"></script>
<script src="js/lecture-data.js"></script>

<!-- Tầng 3: AI Client & Markdown/LaTeX Engine -->
<script src="js/gemini-tutor.js"></script>

<!-- Tầng 4: UI Controllers (Extended Labs -> Lecture Studio -> Main App Controller) -->
<script src="js/extended-labs-ui.js"></script>
<script src="js/lecture-studio.js"></script>
<script src="js/app.js"></script>
```

### 2.3. Cơ chế Đồng bộ Nhiều Trang Module (`Single Source of Truth`)
Tất cả 7 tệp HTML chuyên biệt (`single-cycle.html`, `pipeline.html`, ...) chia sẻ **100% cùng phần `<body>`** với `index.html`, chỉ khác 2 thuộc tính trên `<body>`:
```html
<body data-default-tab="theory" data-default-subtab="pipeline">
```
Khi chỉnh sửa DOM trong `index.html`, chỉ cần chạy một đoạn Node script 10 dòng để thay nội dung bên trong `<body>...</body>` cho cả 7 tệp kia mà vẫn giữ nguyên thẻ mở `<body data-default-tab="...">` của từng tệp.

---

## 3. PHẦN I — Kiến trúc Nền tảng Dùng chung (Core Platform)

> **Chỉ dẫn cho AI Agent:** Toàn bộ Phần I là **khung xương bất biến** nên giữ nguyên kiến trúc, tên class CSS và hợp đồng API khi xây dựng ứng dụng cho bất kỳ môn học nào khác.

### 3.1. Bố cục 3 Tab Chính & 3 Drawer Song song

#### A. Header tối giản (`.app-header`)
- **Trái:** Logo + Tên môn học & mã môn (`.brand`).
- **Giữa:** 3 nút Tab chính (`.main-tabs`):
  1. `🧠 Lý thuyết & Mô phỏng` (`#tab-theory`)
  2. `📝 Đề thi & Slide + Trực quan` (`#tab-exam`)
  3. `✨ Gia sư Gemini AI` (`#tab-gemini`)
- **Phải:** 2 nút tiện ích toàn cục (`.header-actions`):
  - `📋 Bảng Tra cứu` (`#mips-ref-open-btn` — mở từ mọi tab)
  - `🎨 Giao diện` (`#theme-studio-btn` — mở Popover Theme Studio)
- *Lưu ý thiết kế:* **Không** đặt thêm hàng pill chọn module trên Header nếu phía dưới đã có `.sub-nav` (tránh lặp chức năng và làm chật header).

#### B. Kiến trúc 3 Slide-Over Drawers Không Xung đột

| Drawer | Vị trí neo | Chiều rộng | Làm mờ nền? | Đẩy `.app-main`? | Quy tắc tự động chống xung đột |
|---|---|---|---|---|---|
| **1. Sổ tay Lý thuyết** (`#theory-drawer`) | **Trái** ở Tab 1;<br>**Phải** (`.side-right`) ở Tab 3;<br>Ẩn ở Tab 2 | `min(550px, 95vw)` | **Không** | Có (`padding-left/right: 568px` khi `≥ 1500px`) | Khi mở ở Tab 3 (phải) → tự đóng Reference Drawer. Khi mở ở Tab 1 (trái) trên màn `< 1500px` → tự đóng AI Drawer & Reference Drawer. |
| **2. Trợ lý Gemini nổi** (`#ai-drawer`) | **Phải** (chỉ Tab 1 & 2; tự ẩn ở Tab 3) | `min(420px, 94vw)` | **Không** | Có (`padding-right: 438px` khi `≥ 1180px`) | Khi mở → tự đóng Reference Drawer; nếu `< 1500px` → tự đóng Theory Drawer. |
| **3. Bảng Tra cứu Nhanh** (`#mips-ref-drawer`) | **Phải** (mở được ở **mọi tab**) | `min(500px, 94vw)` | **Không** (`.mips-ref-backdrop { display: none !important }`) | Có (`padding-right: 518px` khi `≥ 1180px`) | Khi mở → tự đóng AI Drawer; nếu đang ở Tab 3 hoặc `< 1500px` → tự đóng Theory Drawer. Các nút FAB bên phải tự trượt sang `right: 522px` để không bị che. |

#### C. Chế độ "Vừa dò Sổ tay bên phải vừa hỏi Gemini bên trái" (Tab 3)
Khi chuyển sang Tab 3 (`#tab-gemini`), `#theory-drawer` tự gắn class `.side-right`:
- Xuất hiện thanh `#td-gemini-askbar` với nút `✨ Hỏi Gemini phần này`.
- Mọi tiêu đề mục `###` và mỗi thẻ Dạng bài (`.ex-type-card`) trong Sổ tay tự động gắn nút mini `✨ Hỏi Gemini` — bấm vào sẽ điền sẵn câu hỏi có trích ngữ cảnh và gửi ngay sang khung chat Tab 3 bên trái.

---

### 3.2. Trung tâm Điều phối `window.AppBridge` & Đồng bộ Ngữ cảnh Trực tiếp

`window.AppBridge` (khai báo đầu `js/app.js`) là **Event Bus + Context Registry + Deep-Link Router** duy nhất kết nối toàn bộ ứng dụng mà không tạo vòng phụ thuộc giữa các module:

```javascript
const appBridge = {
  // 1. Trạng thái điều hướng hiện hành
  activeMainTab: 'theory',       // 'theory' | 'exam' | 'gemini'
  activeSubTab: 'single-cycle',  // id của sub-tab đang mở trong Tab 1

  // 2. Live Context Providers — mỗi Lab, Tab 2, Tab 3 đăng ký 1 hàm trả về { badge, summary }
  providers: {},                 // providers[key] = () => ({ badge: string, summary: string })
  onContextChanged: [],          // listeners (Drawer AI, Thanh Live Sync Tab 3, Sổ tay Lý thuyết)
  onKeyChanged: [],              // đồng bộ trạng thái API Key giữa Tab 3 và Drawer AI nổi
  examAnswers: {},               // đáp án người dùng đã chọn ở Tab 2
  onExamAnswersChanged: [],

  // 3. Control Hooks (được các init* đăng ký khi khởi động)
  switchMainTab: null,
  switchSubTab: null,
  openExamQuestion: null,
  openExamTopic: null,
  closeAiDrawer: null,
  closeTheoryDrawer: null,
  closeMipsRefDrawer: null,
  openDecoderWithAsm: null,      // domain hook: nạp thẳng lệnh từ bảng tra cứu sang decoder
  openTheoryHandbook: null,      // (drawerTab: 'theory'|'formulas'|'exercises') => void
  openMipsRef: null,             // (searchQuery: string) => void
  getTheoryDrawerState: null,    // trả về { isOpen, side, sectionTitle, tabLabel, excerpt }
  getMipsRefDrawerState: null,   // trả về { isOpen, activeTab, tabLabel, query, topMatches }
  tab3SideViz: null,             // trạng thái hiện tại của cửa sổ mô phỏng bên phải Tab 3

  // 4. Deep-Link Router cho nút "🧭 Gợi ý ôn tập thêm" của Gemini
  navigateStudyLink(link) { /* hỗ trợ type: 'theory' | 'handbook' | 'exam' | 'mips-ref' */ },
  buildStudyLinksElement(links) { /* dựng DOM .study-links-card */ },

  // 5. Tổng hợp ngữ cảnh màn hình + Drawer đang mở -> bơm vào prompt Gemini
  getOpenDrawersContext() { ... },
  getActiveContext() { ... },
  notifyContext() { ... },

  // 6. Trình dựng dùng chung cho Khối Giải thích Từng Bước Có Thanh Cuộn
  renderWalkthroughBox(containerEl, { title, subtitle, steps }) { ... }
};
```

**Cơ chế Live Context Sync hoạt động ra sao?**
1. Mỗi khi người dùng đổi preset, bấm bước kế tiếp, sửa input, chọn câu hỏi đề thi, đổi chế độ `sideViz` ở Tab 3, hoặc mở/cuộn Sổ tay & Bảng tra cứu → gọi `appBridge.notifyContext()`.
2. Thanh trạng thái Live Sync (`#ai-tab3-ctx-label` ở Tab 3 và `#drawer-context-label` ở Drawer AI nổi) lập tức cập nhật dòng tóm tắt `📍 ...`.
3. Khi người dùng gửi câu hỏi cho Gemini, `appBridge.getActiveContext()` ghép:
   - `base.summary` (dữ liệu thực tế đang hiển thị trên màn hình: lệnh đang chạy, tín hiệu điều khiển, bảng Hit/Miss, câu đề đang chọn, đáp án người dùng vừa bấm...)
   - `+ drawers.summary` (trích đoạn tối đa ~1600 ký tự từ Sổ tay Lý thuyết hoặc danh sách kết quả tìm kiếm đang mở trong Bảng tra cứu).
4. Nhờ đó, người dùng chỉ cần gõ ngắn gọn *"Giải thích bước này"* hoặc *"Tại sao công thức bên phải ra kết quả đó?"* là Gemini hiểu chính xác 100%.

---

### 3.3. Kiến trúc Gia sư Gemini AI

Triển khai trọn vẹn trong `js/gemini-tutor.js`:

1. **Quản lý API Key & Model (BYOK):**
   - Lưu trong `localStorage` (`hcmut_cpu_sim_gemini_key`, `hcmut_cpu_sim_gemini_model`).
   - Tự động di trú (auto-migrate) model cũ bị Google ngừng hỗ trợ (`gemini-2.5-flash`, `gemini-2.0-flash`) sang mặc định `gemini-3.5-flash-lite`.
   - Có nút `🔄 DS Model` gọi `GET /v1beta/models?key=...` để tải danh sách model thực sự khả dụng với key của người dùng.

2. **Tự động Chống Quá tải (`503 / 429 / High Demand`):**
   - `isTransientOverload(status, msg)` phát hiện lỗi `503`, `429`, `500` hoặc thông điệp chứa `high demand`, `overloaded`, `unavailable`, `temporarily`.
   - `getFallbackCandidates(apiKey, primaryModel)` dựng hàng đợi tối đa 5 model (bắt đầu từ model đang chọn → các model flash/pro khả dụng khác, lọc bỏ `live`/`transcribe`/`robotics`, có cache theo API key).
   - Khi model chính gặp quá tải, tự động retry với backoff ngắn rồi luân chuyển sang model dự phòng tiếp theo, đồng thời báo trạng thái trực tiếp trên UI qua callback `onStatus(...)`.

3. **Giao thức Điều khiển Hai chiều (Structured Tags):**
   - **`[SIM_ACTION]{...}[/SIM_ACTION]`**: Gemini nhúng đúng 1 JSON để điều khiển cửa sổ mô phỏng bên phải. Client tách sạch thẻ này khỏi văn bản hiển thị (`cleanText`), parse JSON thành `action`, tự cập nhật cửa sổ bên phải và hiển thị thẻ xanh `⚡ Mô phỏng kèm theo` kèm nút `▶ Mở bên phải`.
   - **`[STUDY_LINKS][...][/STUDY_LINKS]`**: Gemini nhúng mảng 2–3 đối tượng gợi ý ôn tập:
     ```json
     [
       { "type": "handbook", "subTab": "pipeline", "drawerTab": "formulas", "label": "📐 Công thức Forwarding", "reason": "Xem lại điều kiện ForwardA=10/01" },
       { "type": "theory",   "subTab": "pipeline", "label": "🔀 Mô phỏng Pipeline 5 tầng", "reason": "Tự bấm CC1..CCn kiểm chứng" },
       { "type": "exam",     "examTopic": "forwarding", "label": "📝 Luyện đề Forwarding (Tab 2)", "reason": "Làm nhanh Đề 201 CLC & Test 115" }
     ]
     ```
   - **Cơ chế dự phòng 2 lớp (`sanitizeStudyLinks` + `inferStudyLinks`):** Luôn cắt sạch thẻ `[STUDY_LINKS]` (kể cả khi JSON bị lỗi/cắt dở). Nếu LLM quên sinh thẻ hoặc JSON không hợp lệ (hoặc ở Chế độ Demo không có Key), `inferStudyLinks(userMessage, cleanText, simContext)` tự chấm điểm từ khóa để tạo 2–3 gợi ý chính xác theo đúng chủ đề.

4. **Chế độ Demo Offline (`getDemoResponse`):**
   - Người dùng chưa nhập API Key vẫn trải nghiệm được toàn bộ luồng chat, bấm chip gợi ý, xem cửa sổ mô phỏng tự đổi theo `[SIM_ACTION]`, và bấm các thẻ `[STUDY_LINKS]`.

---

### 3.4. Bộ dựng Markdown + LaTeX Offline

Hàm `GeminiTutor.formatMarkdown(md)` được dùng thống nhất cho **toàn bộ ứng dụng**: bóng chat AI (Tab 3 + Drawer AI), giải thích đáp án Tab 2, nội dung Sổ tay Lý thuyết/Công thức/Dạng bài, và Khối Walkthrough từng bước.

**Pipeline xử lý nội tuyến 7 bước (bắt buộc đúng thứ tự để không vỡ cú pháp):**
1. **Bảo vệ inline code** `` `...` `` → thay bằng placeholder `\u0000PH{i}\u0000`.
2. **Bảo vệ ký hiệu đặc thù môn học chứa `$`** (ở CA là tên thanh ghi MIPS như `$t0`, `$s1`, `$sp`, `$zero`, `$f0`) trước khi tìm LaTeX để tránh `$t0 ... $s1` bị hiểu nhầm là `$math$`.
3. **Dựng inline LaTeX** `\(...\)` và `$...$` (có heuristic `hasMathHints` & `!looksLikeProse` để tránh khớp nhầm văn bản tiếng Việt chứa 2 ký tự `$`).
4. **Bảo vệ thanh ghi dạng số** `$0..$31` đứng độc lập trong câu (sau bước math để `$10 + 20 = 30$` vẫn được hiểu là công thức toán).
5. **Escape HTML** phần văn bản còn lại (chống XSS).
6. **Dựng Link `[text](url)`, Bold `**...**`, Italic `*...*`, Strikethrough `~~...~~`** (bảo vệ `snake_case` bằng kiểm tra ranh giới từ).
7. **Khôi phục toàn bộ placeholder** `\u0000PH{i}\u0000`.

**Các tính năng khối (Block-level):**
- Code fence ` ```...``` `, Display math `$$...$$` và `\[...\]`, Bảng Markdown (tự bọc `.md-table-wrap` cuộn ngang), Heading `#..####`, Blockquote `>`, Horizontal Rule `---`.
- **Danh sách có thứ tự thông minh:** Khi `<ol>` bị ngắt giữa chừng bởi danh sách con `<ul>` hoặc đoạn văn, bộ parser giữ nguyên chỉ số bắt đầu bằng `<ol start="${startNum}">` thay vì reset về `1.`.
- **`renderLatexToHtml`:** Hỗ trợ `\frac{a}{b}` (xử lý ngoặc lồng nhau bằng bộ đếm độ sâu chứ không dùng regex đơn giản), `\sqrt{...}`, `\overline{...}`, `\textbf/\textit/\texttt/\text` (đặt lệnh dài trước lệnh ngắn!), chỉ số trên/dưới `^{...}`/`_{...}`, cùng đầy đủ ký hiệu Hy Lạp và toán tử (`\times`, `\div`, `\pm`, `\le`, `\ge`, `\neq`, `\approx`, `\to`, `\Rightarrow`, `\infty`, `\sum`, `\log`, ...).

---

### 3.5. Sổ tay Lý thuyết, Công thức & Dạng bài

Thiết kế trong `js/theory-notes-data.js`:
- **Cấu trúc chuẩn mỗi chương (`SECTIONS[subTabKey]`):**
  ```javascript
  'single-cycle': {
    title: '1. CPU Đơn chu kỳ (Single-Cycle Datapath — Chương 4)',
    shortLabel: 'Single-Cycle CPU (Ch4)',
    examTopic: 'single-cycle',
    theory: `### ... Markdown + LaTeX + Bảng ...`,
    formulas: `### ... Tổng hợp công thức ...`,
    exerciseTypes: [
      {
        id: 'sc-type-1',
        name: 'Dạng 1: Xác định giá trị bảng Tín hiệu Điều khiển',
        frequency: 'Rất hay ra thi',
        method: `... Quy trình giải từng bước ...`,
        example: `... Đề bài ví dụ cụ thể ...`,
        solution: `... Lời giải chi tiết (hiển thị trong <details>) ...`,
        relatedExamIds: ['sc-1', 't115-17']
      }
    ]
  }
  ```
- **Nguyên tắc sư phạm quan trọng:**
  1. Tab `📝 Dạng bài` **phân loại theo dạng bài tập & phương pháp giải** kèm ví dụ minh họa có lời giải đóng/mở (`<details class="slide-ex-answer">`) — không đơn thuần liệt kê lại đề thi (việc đó đã có Tab 2).
  2. **Mọi ví dụ có trong Sổ tay Lý thuyết đều phải có preset tương ứng trong bộ chọn ví dụ (preset selector) của Tab mô phỏng** để sinh viên đọc xong ví dụ là bấm chạy mô phỏng kiểm chứng ngay được.

---

### 3.6. Khối Giải thích Từng Bước Đặt Song song Có Thanh Cuộn (Side-by-Side Walkthrough)

Mỗi tab mô phỏng trong Tab 1 đặt khung trực quan và container `<div id="<lab>-walkthrough" class="wt-pane"></div>` **cạnh nhau trong lưới `.wt-split`** (dùng thêm `.wt-split-svg` cho các sơ đồ SVG rộng như Single-Cycle Datapath và Pipeline):

```html
<div class="wt-split wt-split-svg">
  <div class="svg-stage-wrap" id="sc-svg-container"></div>
  <div id="sc-walkthrough" class="wt-pane"></div>
</div>
```

Controller gọi hàm dựng dùng chung:
```javascript
window.AppBridge.renderWalkthroughBox(el, {
  title: 'Giải thích chi tiết từng bước: ...',
  subtitle: 'Lệnh 2/5 · EX',
  steps: [
    { title: 'Bước 1 — ...', badge: 'IF', badgeCls: 'badge-cyan', tone: 'active', body: 'Markdown + LaTeX...' },
    { title: 'Bước 2 — ...', badge: 'OK', badgeCls: 'badge-emerald', tone: 'ok', body: '...' }
  ]
});
```
- **Bố cục vừa xem vừa đọc:** `.wt-split` đặt khối trực quan bên trái (`minmax(0, 1.45fr)` hoặc `1.65fr` cho SVG) và `.wt-pane` bên phải (`minmax(275px, 370px)`, `position: sticky; top: 72px`) — giúp người học nhìn đồng thời hình ảnh mô phỏng và từng bước giải thích mà không cần cuộn đi cuộn lại qua các bảng phụ bên dưới.
- **Tự co giãn thông minh không tràn viền:** Tự động gập về 1 cột (khối giải thích vẫn nằm ngay sát dưới khung trực quan, phía trên các bảng phụ) ở màn hình `≤ 1180px` hoặc khi đang mở Drawer bên trái/phải ở màn hình `≤ 1560px` (`body.drawer-open`, `body.mips-ref-open`, `body.theory-drawer-open`).
- **4 sắc thái bước (`tone`):** mặc định, `'active'` (viền xanh cyan nổi bật bước hiện hành), `'warn'` (viền đỏ cho hazard/miss/overflow), `'ok'` (viền xanh lá cho kết quả chốt).
- **Trải nghiệm mượt:** Khối mặc định cao tối đa `360px` (`410px` với `.wt-split-svg`) có thanh cuộn dọc (`.sim-walkthrough-scroll`), kèm nút `⤢ Mở rộng` (`680px`) / `⤡ Thu gọn`. Khi dữ liệu re-render lúc người dùng bấm nút bước tiếp theo, `renderWalkthroughBox` tự lưu và khôi phục cả trạng thái `expanded` lẫn vị trí cuộn `scrollTop`.

---

### 3.6b. Giảng đường Tương tác Toàn màn hình (Fullscreen Lecture Studio)

Khác với **Sổ tay Lý thuyết** (rút gọn trọng tâm ôn thi), **Giảng đường Toàn màn hình (`#lecture-overlay`, `lecture-data.js` + `lecture-studio.js`)** giảng dạy bài bản từ khái niệm nền tảng đến xây dựng cơ chế, luồng chạy, thuật toán và code chi tiết:

- **Schema chuẩn cho mọi môn học (`window.LectureData.MODULES`):**
  - Danh sách chuyên đề xếp đúng **trình tự kiến thức phụ thuộc (`Bài 1 → Bài N`)**, khớp 1-1 với thứ tự `sub-nav` của Phòng Lab và Sổ tay Lý thuyết.
  - Mỗi chuyên đề gồm 5 bước tuần tự theo 5 pha tư duy (`foundation` → `build` → `mechanism` → `code` → `connect`), mỗi bước có: `connection` (cầu nối nhân quả từ bước trước), `narrative` (Markdown+LaTeX sâu), `codeBlock` (code/RTL chú thích từng dòng + nút Copy + nút `✨ Hỏi Gemini về code này`), `simSpotlight` (chỉ dẫn điểm cần quan sát trên mô phỏng), `simConfig` (nạp trực tiếp vào `AppBridge.createSideVisualizer('lec')`), và `checkpoint` (câu tự kiểm tra nhanh có đáp án gập mở).
- **Drawer Hỏi Gemini Góc Dưới Bên Phải ngay trong Chế độ Toàn màn hình:**
  - Khi `body.lecture-open` bật, `AppBridge.getActiveContext()` tự chuyển sang `providers['lecture']` (gửi trọn tên bài, bước giảng, đoạn code và trạng thái mô phỏng bên phải), `#ai-drawer-fab` giữ nguyên ở góc dưới phải (`z-index: 265`), và `#ai-drawer` (`z-index: 270`) chuyển sang giao diện **bottom-right collapsible panel** kèm 4 chip hỏi nhanh chuyên biệt cho bài giảng mà không làm mờ màn hình chiếu.
  - Trên màn hình hẹp (`≤ 940px`) hoặc khi mở Drawer bên phải (`≤ 1480px`), `.lec-stage` chuyển từ Grid 2 cột sang **`display: flex; flex-direction: column; overflow-y: auto`** với `flex-shrink: 0` để 2 thẻ xếp dọc mượt mà, tuyệt đối không đè lên nhau.

---

### 3.7. Appearance & Theme Studio 4 Trục Độc Lập

Kiến trúc tách biệt hoàn toàn 4 trục trên thuộc tính `data-*` của `<body>` (`css/themes.css` + `initThemeStudio()` trong `app.js`):

| Trục (`body[data-*]`) | Giá trị hỗ trợ | Cơ chế CSS |
|---|---|---|
| `data-style` | `modern`, `cartoon`, `minimal`, `sketch`, `technical` | Thay đổi border, border-radius (kể cả nét vẽ tay bất đối xứng ở `sketch`), box-shadow neo-brutalism ở `cartoon`, lưới nền chấm bi / ô ly / CAD blueprint. |
| `data-palette` | **4 Dark:** `midnight`, `blueprint`, `dracula`, `matrix`<br>**4 Light:** `daylight`, `parchment`, `pastel`, `nord-light` | Override bộ CSS custom properties `--bg-*`, `--border*`, `--text-*`, `--cyan/--emerald/--amber/--rose/--violet`, `--border-ink`, `--svg-bg`; bật thêm `body.light-theme` cho 4 bảng màu sáng. |
| `data-font` | `sans` (`Inter`), `comic` (`Baloo 2`), `handwritten` (`Patrick Hand`), `serif` (`Merriweather`), `mono` (`JetBrains Mono`), `geometric` (`Be Vietnam Pro`) | Đều hỗ trợ đầy đủ dấu tiếng Việt + có chuỗi font hệ thống dự phòng khi chạy offline. |
| `data-fontsize` | `sm` (`13px`), `md` (`14px`), `lg` (`15.5px`) | Co giãn đồng bộ kích thước chữ giao diện và nội dung Sổ tay/Tra cứu. |

Kèm **6 Combo Preset bấm 1 phát** (Chuẩn Studio, Hoạt hình Comic, Tranh vẽ Sổ tay, Blueprint Kỹ thuật, Minimal Tối giản, Hacker Terminal) và lưu vĩnh viễn trong `localStorage` (`ca_studio_appearance_v1`).

---

### 3.8. Hệ thống CSS Phòng thủ Chống Tràn Viền

Khi hỗ trợ nhiều bộ font, cỡ chữ `lg`, viền dày (`cartoon`/`sketch`) và Drawer chia đôi màn hình, **7 quy tắc CSS sau là bắt buộc phải đưa vào ngay từ đầu** cho mọi dự án tương tự:

```css
/* 1. Mọi Card & con trực tiếp của CSS Grid phải có min-width: 0 */
.card { min-width: 0; max-width: 100%; }
.grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.grid-sidebar-left { grid-template-columns: minmax(290px, 340px) minmax(0, 1fr); }
.split-workspace { grid-template-columns: minmax(0, 44%) minmax(0, 56%); }
.grid-2 > *, .grid-2-compact > *, .grid-sidebar-left > *, .grid-sidebar-right > *, .split-workspace > * {
  min-width: 0;
}

/* 2. Toàn bộ form controls không được giữ intrinsic min-width làm phình container */
input[type="text"], input[type="password"], input[type="number"], select, textarea {
  max-width: 100%;
  min-width: 0;
}

/* 3. Cho phép xuống dòng mềm ở Header, Card Header, Button & Badge khi bị bó hẹp */
.app-header, .main-tabs, .header-actions, .card-header, .card-title, .sim-trigger-card, .wt-step-head {
  flex-wrap: wrap;
}
.btn { max-width: 100%; white-space: normal; text-align: center; line-height: 1.3; overflow-wrap: break-word; }
.badge { max-width: 100%; white-space: normal; overflow-wrap: break-word; }

/* 4. Cụm <select> + <button> trong cột hẹp (340px) luôn phải flex-wrap */
/* HTML: <div class="flex flex-wrap items-center gap-2">
           <select style="flex:1 1 190px;min-width:0">...</select>
           <button style="flex:1 0 auto">▶ Nạp & Chạy</button>
         </div> */

/* 5. Hàng nhập nhiều cột trong sidebar hẹp dùng Grid thay vì Flex cố định px */
/* style="display:grid;grid-template-columns:minmax(0,1fr) 68px 62px;gap:6px" */

/* 6. Tự sập lưới đa cột sang 1fr khi Drawer phải đang mở ở màn hình trung bình */
@media (max-width: 1420px) { body.drawer-open .grid-sidebar-left, body.drawer-open .split-workspace, body.drawer-open .grid-2 { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 1520px) { body.mips-ref-open .grid-sidebar-left, body.mips-ref-open .split-workspace, body.mips-ref-open .grid-2 { grid-template-columns: minmax(0, 1fr); } }

/* 7. Bảng dữ liệu rộng & sơ đồ SVG luôn bọc container cuộn ngang riêng */
/* .md-table-wrap, .svg-stage-wrap, .pipeline-gantt-wrap { overflow-x: auto; } */
```

---

### 3.9. Lưu trữ Cục bộ (`localStorage`) & Quy tắc Bảo mật Git

| Khóa `localStorage` | Kiểu dữ liệu | Định nghĩa tại | Mục đích |
|---|---|---|---|
| `hcmut_cpu_sim_gemini_key` | `string` | `js/gemini-tutor.js` | API Key Gemini của riêng người dùng (không bao giờ rời khỏi trình duyệt trừ khi gọi Google API). |
| `hcmut_cpu_sim_gemini_model` | `string` | `js/gemini-tutor.js` | Tên model Gemini người dùng chọn (mặc định `gemini-3.5-flash-lite`). |
| `hcmut_cpu_sim_chat_tab3` / `..._drawer` | `JSON Array` (tối đa `80` tin) | `js/gemini-tutor.js` | Lịch sử hội thoại riêng cho Tab 3 và Drawer AI nổi (lưu cả `role`, `text`, `action`, `studyLinks`). |
| `hcmut_cpu_sim_lecture_progress_v1` | `JSON Object` | `js/lecture-studio.js` | Tiến độ các bước đã học trong Giảng đường Toàn màn hình (`{ [moduleId]: number[] }`). |
| `ca_studio_appearance_v1` | `JSON Object` | `js/app.js` | Cấu hình `{ style, palette, font, fontsize }` của Theme Studio. |

**Quy tắc bảo mật bắt buộc trước khi push GitHub:**
- Chạy `git grep -n "AIza"` để đảm bảo **không có API key thật** nào dính trong mã nguồn (chỉ cho phép chuỗi placeholder `"Dán AIzaSy..."`).
- Lịch sử chat chỉ tồn tại trong `localStorage` của trình duyệt người dùng, không bao giờ xuất file dump vào repo.
- Cấu hình `.gitignore` chặn `.DS_Store`, `.env`, `*.log`, `node_modules/`.

---

## 4. PHẦN II — Đặc thù Môn học: Computer Architecture (Domain Plugin)

> **Chỉ dẫn cho AI Agent:** Đây là phần **đặc thù 100% cho môn Kiến trúc Máy tính (`CO2007/CO2008`)**. Khi xây dựng cho môn học khác, hãy thay thế toàn bộ lớp này theo cùng các hợp đồng giao tiếp (contracts) ở Phần I.

### 4.1. Ma trận Bao phủ Đề thi (L.O.1 → L.O.4)

| Chương & Chuẩn đầu ra | Sub-tab Mô phỏng (`Tab 1`) | Pure Engine | Chế độ `sideViz` AI (`SIM_ACTION`) | Dạng bài Sổ tay | Chủ đề Tab 2 (`examTopic`) |
|---|---|---|---|---:|---|
| **Ch1 (L.O.1):** Hiệu suất CPU & Amdahl | `1. Hiệu suất & Amdahl` (`perf`) | `ArithmeticPerfEngine` | `amdahl` | 4 | `perf` |
| **Ch2 (L.O.2):** Tập lệnh MIPS, Endian, Stack, Branch/Jump | `2. ISA, Endian & Stack` (`isa`) | `ISAMemoryEngine` | `endian`, `stack` | 4 | `isa` |
| **Ch2 & Ch4:** Khuôn dạng mã máy 32-bit | `3. Giải mã 32-bit` (`decoder`) | `MIPSCore` | `decoder` | 3 | `decoder` |
| **Ch3 (L.O.2/3):** IEEE 754, Bù 2, `mult/div`, Shift-Add/Div | `4. IEEE 754 & Số học` (`ieee754`) | `ArithmeticPerfEngine` | `ieee754`, `arith`, `mult-hw` | 4 | `ieee754` |
| **Ch4 (L.O.3):** Single-Cycle Datapath & Control Signals | `5. Single-Cycle CPU` (`single-cycle`) | `MIPSCore` + `DatapathRenderer` | `single-cycle` | 4 | `single-cycle` |
| **Ch4 (L.O.3):** Critical Path & So sánh Multi/Pipeline | `6. Critical Path` (`timing`) | `MIPSCore` | `timing` | 3 | `timing` |
| **Ch4 (L.O.3):** Pipeline 5 tầng, Hazard, Forwarding, Stall | `7. Pipeline & Forwarding` (`pipeline`) | `MIPSCore` + `PipelineRenderer` | `pipeline` | 5 | `pipeline`, `forwarding` |
| **Ch4 (L.O.3):** Branch Prediction 1-bit / 2-bit FSM | `8. Branch Predictor` (`branch`) | `MIPSCore` | `branch` | 3 | `branch` |
| **Ch5 & Ch6 (L.O.4):** Cache, AMAT L1+L2, VM, CS, Banks | `9. Cache, AMAT & VM` (`cache`) | `CacheMemoryEngine` | `cache`, `cache-perf`, `vm`, `cs-decoder`, `banks` | 5 | `cache` |
| **Tổng cộng** | **9 Sub-tabs** | **6 Engines/Renderers** | **16 `sideViz` modes** | **35 dạng bài** | **93 câu / 8 bộ đề** |

### 4.2. Chi tiết 6 Pure Simulation Engines
Toàn bộ các engine đều được thiết kế theo nguyên tắc **Pure Function (đầu vào tham số → đầu ra dữ liệu có cấu trúc)**, không phụ thuộc DOM, nên có thể chạy unit test trực tiếp trong Node.js lẫn gọi dùng chung từ cả Tab 1, Tab 2 (`exam-viz`) và Tab 3 (`ai-viz`):

1. **`MIPSCore` (`mips-core.js`):** Assembler/Disassembler R/I/J đầy đủ (`add, sub, addu, subu, and, or, nor, slt, sll, srl, jr, addi, andi, ori, lui, lw, sw, beq, bne, j, jal, nop`), thực thi Single-Cycle với 32 thanh ghi + Data Memory + 12 tín hiệu điều khiển, mô phỏng Pipeline 5 tầng chính xác từng chu kỳ (`IF/ID/EX/MEM/WB`, Stall, Flush, `ForwardA/F1`, `ForwardB/F2`, Load-Use detection), tính Critical Path & Speedup, máy trạng thái Branch Predictor 1-bit/2-bit.
2. **`DatapathRenderer` (`datapath-renderer.js`):** Sinh SVG Datapath MIPS chuẩn Patterson & Hennessy, tô sáng đường dây đang truyền dữ liệu, tín hiệu điều khiển hoạt động, đường Critical Path đỏ, và cho phép click từng khối phần cứng (PC, IMem, Control, RegFile, ALU, DMem, MUX...) để đọc giải thích tức thì.
3. **`PipelineRenderer` (`pipeline-renderer.js`):** Sinh bảng Gantt Pipeline cho phép click chọn từng chu kỳ `CC`, hiển thị thẻ nguồn Forwarding (`EX→EX`, `MEM→EX`) và tô sáng đồng thời tất cả lệnh đang chạy tại chu kỳ đó.
4. **`CacheMemoryEngine` (`cache-memory-engine.js`):** Tách bit `Tag / Index / Offset`, tính tổng số bit phần cứng (Data + Tag + Valid + Dirty), chạy Trace Hit/Miss (Direct-Mapped / K-way / Fully Associative với LRU & FIFO), tính `AMAT` & `CPI Stall` (1 cấp và 2 cấp L1+L2 cả chế độ Local lẫn Global Miss), mô phỏng thay trang Virtual Memory (LRU/FIFO), giải mã địa chỉ Chip Select (`CS`) và tính Bank/Offset cho Memory Banks 32/64-bit.
5. **`ISAMemoryEngine` (`isa-memory-engine.js`):** Mô phỏng mảng bộ nhớ theo từng byte hỗ trợ đảo qua lại Big-Endian / Little-Endian, kiểm tra Alignment Error cho `lh/lw/sw`, mô phỏng Stack `$sp` 7 bước cho lời gọi hàm `jal / jr $ra`, tính tầm với rẽ nhánh `±2¹⁵` lệnh và địa chỉ nhảy `j`.
6. **`ArithmeticPerfEngine` (`arithmetic-perf-engine.js`):** Chuyển đổi hai chiều Decimal ↔ IEEE 754 (32-bit Single & 64-bit Double, phân tách Sign/Exponent/Fraction, nhận diện `0`, `±∞`, `NaN`, Denormalized), phát hiện Overflow cộng/trừ số bù 2, mô phỏng thanh ghi `HI/LO` của `mult/div`, bảng từng vòng lặp cho phần cứng Nhân dịch bit (Shift-Add) & Chia phục hồi (Restoring Division) 4-bit, và bộ tính CPU Time / Weighted CPI / Amdahl's Law.

### 4.3. Dữ liệu Đề thi, Sổ tay & Bảng Tra cứu MIPS-32
- **Ngân hàng Đề thi (`exam-bank.js` + `full-exams-data.js`):** **93 câu hỏi** chia thành **8 bộ đề** (Slide Ch1–5, Practice Test 115, Đề 201 CLC, Đề 201 Mã 2002, Đề 151, Đề 1 L03, Bài tập Ôn tập, Đáp án Chương 6). Mỗi câu có `vizConfig` để Tab 2 tự mở đúng bộ mô phỏng tương ứng kế bên.
- **Sổ tay Lý thuyết (`theory-notes-data.js`):** **9 chương**, **35 dạng bài tập** có đầy đủ phương pháp + ví dụ + lời giải chi tiết + liên kết nhanh sang câu đề thi liên quan.
- **Bảng Tra cứu Tập lệnh (`mips-reference-data.js`):** **71 lệnh MIPS-32** chia 8 nhóm (Số học, Logic & Dịch bit, Bộ nhớ, Rẽ nhánh & Nhảy, Số thực FP, Lệnh giả Pseudo, Hệ thống...), kèm **32 thanh ghi nguyên + 32 thanh ghi FP**, **10 Syscall**, bảng tra ngược Hex Opcode/Funct, nút `📋 Copy` và nút `🔢 Giải mã` đẩy trực tiếp sang công cụ Giải mã 32-bit bên trái.

### 4.4. Tối ưu Sư phạm Đặc thù
- **Sắp xếp Bảng 12 Tín hiệu Điều khiển theo đúng luồng phần cứng (Pipeline Stage Flow):**
  - Hàng 1 (Giai đoạn `ID/EX`): `RegDst`, `ALUSrc`, `ALUOp`, `ALUCtrl`, `Zero`
  - Hàng 2 (Giai đoạn `MEM/PC` → `WB`): `Branch`, `Jump`, `PCSrc`, `MemRead`, `MemWrite`, `MemtoReg`, `RegWrite`
  - Mỗi ô gắn badge màu giai đoạn (`EX`, `MEM`, `WB`) để sinh viên hiểu ngay vì sao thanh ghi pipeline `ID/EX`, `EX/MEM`, `MEM/WB` giữ các nhóm tín hiệu khác nhau.

---

## 5. PHẦN III — Nhật ký 14 Lỗi & Bài học Thực chiến

> **Chỉ dẫn cho AI Agent:** Đọc kỹ toàn bộ 14 mục dưới đây **trước khi viết code** cho dự án mới để không bao giờ lặp lại bất kỳ lỗi nào đã từng xảy ra.

| # | Hạng mục | Triệu chứng thực tế | Nguyên nhân gốc (Root Cause) | Giải pháp đã áp dụng | Quy tắc phòng tránh cho môn mới |
|---|---|---|---|---|---|
| **1** | **Gemini Model Deprecated** | Lỗi kết nối: `models/gemini-2.5-flash is no longer available to new users`. | Google ngừng cấp `gemini-2.5-flash` cho khóa mới, yêu cầu chuyển sang dòng `gemini-3.5-flash-lite`. | Đổi mặc định sang `gemini-3.5-flash-lite`, auto-migrate key cũ trong `getSavedModel()`, thêm nút `🔄 DS Model` gọi `/v1beta/models`. | Luôn dùng model mới nhất + cung cấp nút tải danh sách model động từ API thay vì hardcode cứng 1 model duy nhất. |
| **2** | **Gemini API `503 / High Demand`** | Liên tục báo lỗi tạm thời quá tải server khi hỏi dồn dập. | Gọi 1 lần duy nhất tới 1 model duy nhất, không có cơ chế retry/fallback. | Thêm `isTransientOverload()` + hàng đợi fallback động 5 model (`getFallbackCandidates`) + retry backoff + hiển thị trạng thái đang chuyển model. | Mọi AI client trình duyệt phải có hàng đợi fallback đa model + thông báo tiến độ rõ ràng cho người dùng. |
| **3** | **Xung đột `$` của thanh ghi với LaTeX** | Câu có 2 thanh ghi như `từ $t0 đến $s1` bị biến thành công thức toán méo mó. | Regex tìm inline math `$...$` khớp luôn cặp dấu `$` của tên thanh ghi MIPS. | Đưa bước bảo vệ tên thanh ghi (`$t0..$ra, $f0..$f31`) chạy **trước** bước math, và thanh ghi số (`$0..$31`) chạy **sau** bước math trong pipeline placeholder. | Với môn có ký hiệu dùng `$` (Shell, Regex, Assembly, Tài chính), luôn thiết kế thứ tự placeholder rõ ràng giữa domain tokens và LaTeX. |
| **4** | **Regex `\text` nuốt `\texttt` / `\textbf`** | `\texttt{beq}` hiển thị sai thành `textttbeq`. | Nhánh `text` nằm trước `texttt\|textbf\|textit` trong biểu thức chính quy nên khớp sớm. | Sắp xếp nhánh dài trước ngắn (`textbf\|textit\|texttt\|text`) kèm ranh giới `\b` và bộ tách ngoặc cân bằng. | Luôn đặt chuỗi dài trước chuỗi ngắn trong regex alternation và chạy unit test trên chuỗi LaTeX thật. |
| **5** | **Danh sách `<ol>` bị reset về `1.`** | Danh sách bước `1., 2., 3.` có bullet con xen giữa bị render lại thành `1., 1., 1.`. | Parser Markdown đóng `<ol>` khi gặp dòng bullet lồng nhau rồi mở `<ol>` mới không có `start`. | Lưu số thứ tự gốc của mục danh sách và sinh `<ol start="${startNum}">`. | Kiểm thử Markdown renderer trên các bài giải nhiều cấp lồng nhau trước khi đưa vào Sổ tay & AI. |
| **6** | **Backtick chưa escape & raw `<td colspan>`** | Lỗi cú pháp JS trong `theory-notes-data.js` và bảng vỡ khi chạy qua `escapeHtml`. | Dùng dấu `` ` `` bên trong template literal `` `...` `` mà quên escape `` \` ``; trộn raw HTML vào Markdown. | Escape toàn bộ backtick nội tuyến, dùng bảng Markdown chuẩn đồng nhất, và kiểm tra bằng `node --check`. | Bắt buộc chạy `node --check` sau mọi chỉnh sửa tệp dữ liệu lớn. |
| **7** | **Hiển thị `[object Object]` trong Walkthrough** | Khối giải thích Cache in `đẩy block [object Object] ra ngoài`. | Thuộc tính `st.evicted` từ engine trả về object `{ tag, blockAddr }` chứ không phải số/chuỗi nguyên thủy. | Đọc đúng `st.evicted.blockAddr` và `st.evicted.tag`. | Viết smoke test Node duyệt toàn bộ kết quả render text để khẳng định 0 xuất hiện `[object Object]`, `undefined`, `NaN`. |
| **8** | **Thanh ghi `$s0` nằm bên trong `$...$` toán** | Công thức `$\text{EA} = \$s0 + 6$` bị gãy hiển thị trong Walkthrough ISA. | Bước bảo vệ tên thanh ghi chạy trước inline math nên cắt đôi cặp `$...$`. | Tách biểu thức chứa tên thanh ghi thành inline code `` `EA = $s0 + 6` `` bên ngoài `$...$`. | Không đặt domain token chứa `$` vào bên trong cặp `$...$` LaTeX; dùng backtick cho biểu thức có tên thanh ghi/biến `$`. |
| **9** | **Thứ tự bảng Control Signals thiếu trực quan** | 12 tín hiệu điều khiển xếp rời rạc, khó liên hệ với sơ đồ Datapath/Pipeline. | Xếp theo thứ tự chữ cái/tùy ý ban đầu thay vì luồng dữ liệu thực. | Sắp lại theo đúng trình tự phần cứng (`ID/EX` → `MEM/PC` → `WB`) kèm badge giai đoạn màu riêng. | Mọi bảng thông số kỹ thuật nên sắp xếp theo luồng xử lý logic (pipeline/lifecycle/protocol layer) của môn học. |
| **10** | **Tràn viền ngang ở Theme Sketch/Cartoon & Màn hình hẹp** | Nút `▶ Nạp & Chạy` chòi ra ngoài viền `.card`; 4 hàng CPI tràn `+12.5px`; màn hình `628px` bị cuộn ngang `+368px`. | Hàng `.flex` thiếu `flex-wrap`; `<select>`/`<input>` giữ `min-width: auto`; Grid thiếu `min-width: 0`; `.app-header` không wrap. | Áp dụng trọn bộ 7 quy tắc CSS chống tràn viền (§3.8), đổi hàng CPI sang CSS Grid `minmax(0,1fr) 68px 62px`, đồng bộ cả 8 tệp HTML. | Chạy **Automated DOM Bounding-Box Overflow Audit** trên đủ theme (`sketch`, `cartoon`, `lg`) và màn hình `640px` trước khi chốt giao diện. |
| **11** | **Drawer Tra cứu làm mờ & chặn màn hình chính** | Khi mở Bảng lệnh MIPS, nền bị tối mờ không bấm hay đọc lý thuyết/đề thi cùng lúc được. | Thiết kế ban đầu dùng modal backdrop (`.mips-ref-backdrop`) che phủ toàn màn hình. | Tắt hẳn backdrop, đổi sang Docked Side-by-Side (`body.mips-ref-open`, rộng `500px`, đẩy `.app-main` sang trái `518px`, giữ drawer mở khi bấm `🔢 Giải mã`). | Mọi công cụ tra cứu phục vụ làm bài/học tập phải là **non-blocking side-by-side**, không dùng modal che mờ nội dung chính. |
| **12** | **Walkthrough đặt cuối thẻ xa khung mô phỏng** | Phải cuộn qua hết sơ đồ, bảng tín hiệu & bảng phụ mới đọc được khối giải thích từng bước. | Ban đầu chèn `#*-walkthrough` ở cuối mỗi `.card` thay vì đặt song song với phần hình ảnh. | Tạo lưới `.wt-split` / `.wt-split-svg` đặt khối giải thích (sticky, cuộn được) nằm ngay bên phải khung trực quan trên cả 9 tab, tự gập về ngay dưới khung trực quan khi mở Drawer hoặc màn hình `≤ 1180px`. | Luôn thiết kế vùng giải thích từng bước **song song ngay cạnh** khung trực quan ngay từ bản phác thảo DOM đầu tiên. |
| **13** | **Header dư nút trùng lặp & lỗi `git push` 403 trên macOS** | Header thừa hàng `.module-links` trùng với `.sub-nav`; `git push` báo 403 do macOS `osxkeychain` nhớ tài khoản GitHub cũ. | Giữ lại thanh link cũ sau khi gộp SPA; git ưu tiên credential cũ trong keychain trước `gh`. | Xóa hẳn `.module-links` thừa trên header; khi push dùng `git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main`. | Kiểm tra `gh auth status` trước khi push và dọn sạch UI dư thừa ngay khi cấu trúc điều hướng thay đổi. |
| **14** | **Xếp dọc Grid Toàn màn hình bị đè thẻ & Thứ tự Lab lệch mạch học** | Khi `.lec-stage` đổi từ 2 cột sang `grid-template-columns: 1fr` có `overflow: visible`, 2 thẻ đè lên nhau; các Lab ban đầu xếp theo lịch sử code (Ch4 → Ch2 → Ch5 → Ch1). | CSS Grid trong flex container cao cố định tự chia đều chiều cao hàng (`1fr`) khiến nội dung dài tràn xuống thẻ dưới; chưa đồng bộ thứ tự chương học ngay từ đầu. | Chuyển breakpoint xếp dọc sang `display: flex; flex-direction: column; overflow-y: auto` với `flex-shrink: 0`; đồng bộ thứ tự `1 → 9` (Ch1 → Ch6) xuyên suốt Lab, Sổ tay, Bộ lọc Đề thi và Giảng đường. | Dùng `flex-direction: column` (không dùng Grid `1fr`) khi xếp dọc khung full-height có cuộn; luôn khóa thứ tự chương trình học từ Phase 0. |

---

## 6. PHẦN IV — Agentic Coding Playbook: Nhân bản sang Môn học Khác

### 6.1. Quy trình 7 Giai đoạn (Phase 0 → Phase 6)

Khi bắt đầu xây dựng một Visual Studio mới từ thư mục tài liệu môn học (slide PDF + đề thi):

- **Phase 0 — Khảo sát Tài liệu & Lập Bản đồ Bao phủ (Course Audit):**
  - Đọc mục lục toàn bộ slide PDF và rà soát toàn bộ đề thi cũ.
  - Liệt kê tất cả **Chuẩn đầu ra (L.O.)**, các **cơ chế có thể mô phỏng trực quan** (mỗi cơ chế → 1 Sub-tab), các **dạng bài tập thi lặp lại** (cho Sổ tay), và danh mục **bảng tra cứu nhanh** (Reference Sheet).
- **Phase 1 — Sao chép & Đổi tên Core Platform Shell:**
  - Giữ nguyên cấu trúc `css/style.css`, `css/themes.css`, `AppBridge`, 3 Tab chính, 3 Drawer song song, Theme Studio và bộ Markdown+LaTeX trong `gemini-tutor.js`.
  - Đổi prefix khóa `localStorage` theo mã môn mới (VD: `hcmut_os_sim_*`, `os_studio_appearance_v1`) để không đụng dữ liệu giữa các môn.
- **Phase 2 — Xây dựng Pure Simulation Engines (Không dính DOM):**
  - Viết các file `js/*-engine.js` thuần hàm (tính toán từng bước, trả về cấu trúc đầy đủ cho cả visual lẫn Walkthrough).
  - Kiểm thử 100% logic bằng Node.js trực tiếp trên các bài mẫu có đáp án thật từ slide/đề thi trước khi nối UI.
- **Phase 3 — Dựng UI 9 (hoặc N) Lab + Khối Walkthrough + Preset đồng bộ:**
  - Mỗi lab đều có: Preset từ slide/đề thi + ví dụ từ Sổ tay, nút điều khiển trực quan (chạy/lùi/tiến từng bước), sơ đồ/bảng trực quan hóa, **Khối Walkthrough cuộn được** (`AppBridge.renderWalkthroughBox`), và đăng ký `appBridge.providers[subTabKey]`.
- **Phase 4 — Xây dựng 3 Bộ Dữ liệu Giáo trình:**
  - `exam-bank.js` (+ `full-exams-data.js`): Trích câu hỏi thật từ đề thi + giải thích chi tiết + `vizConfig` tự nạp vào cửa sổ trực quan bên phải Tab 2.
  - `theory-notes-data.js`: Lý thuyết hệ thống + Công thức + Dạng bài tổng quát (phương pháp + ví dụ + lời giải gập mở).
  - `<subject>-reference-data.js`: Bảng tra cứu nhanh toàn cục (mở song song không làm mờ nền, có tìm kiếm, lọc nhóm, nút copy và nút gửi thử sang công cụ mô phỏng).
- **Phase 5 — Tích hợp Gia sư Gemini AI 2 Chiều:**
  - Cập nhật `SYSTEM_INSTRUCTION` với danh mục chương môn mới + đầy đủ mẫu `[SIM_ACTION]` tương ứng các chế độ `sideViz` + danh mục `[STUDY_LINKS]`.
  - Cập nhật `inferStudyLinks()` (bộ từ khóa dự phòng theo từng chương) và `getDemoResponse()` (trải nghiệm mượt ngay cả khi chưa nhập API Key).
  - Nối tất cả chế độ `sideViz` vào `AppBridge` để Gemini luôn đọc được chính xác màn hình đang mở.
- **Phase 6 — Chạy 4 Cổng Kiểm thử Tự động (Verification Gates) & Đẩy GitHub:**
  - Chạy đủ 4 Gate dưới đây, sửa sạch 100% lỗi rồi mới commit & push.

---

### 6.2. Bảng Quy đổi Mẫu cho 3 Môn học Khác

| Thành phần Domain Plugin | Computer Architecture (Hiện tại) | Hệ điều hành (Operating Systems) | Mạng máy tính (Computer Networks) | Cấu trúc Dữ liệu & Giải thuật (DSA) |
|---|---|---|---|---|
| **Các Sub-tab Mô phỏng (Tab 1)** | Single-Cycle, Pipeline, Decoder 32-bit, Critical Path, Branch Predictor, Cache/VM, Endian/Stack, IEEE 754, Amdahl | CPU Scheduling (FCFS/SJF/RR/MLFQ), Deadlock & Banker's Algorithm, Synchronization (Mutex/Semaphore), Paging & Page Replacement, Disk Scheduling, File System Inode | Subnetting & CIDR/VLSM, TCP 3-Way Handshake & Congestion Control (AIMD), Go-Back-N / Selective Repeat, Dijkstra & Distance Vector Routing, DNS/HTTP Flow, CRC & Framing | Sorting Visualizer (Quick/Merge/Heap), BST / AVL / Red-Black Tree Rotations, B-Tree, Graph BFS/DFS/Dijkstra/MST, Hash Table Collision, Dynamic Programming Table |
| **Bảng Tra cứu Toàn cục (Drawer Phải Song song)** | 71 Lệnh MIPS-32, 32 Thanh ghi, 10 Syscall, Tra ngược Hex | Linux/POSIX Syscalls (`fork/exec/wait/pipe/mmap`), Process States, Scheduling Formulas, Lock Primitives | Well-known Ports, OSI/TCP-IP Header Fields (IPv4/TCP/UDP), HTTP Status Codes, Subnet Mask Quick Table | Big-O Time/Space Cheatsheet, Recurrence Master Theorem, Tree/Graph Traversal Templates, STL/C++ Complexity |
| **Khối Giải thích Từng Bước (Walkthrough)** | Từng giai đoạn IF→WB, từng CC Pipeline, từng địa chỉ Cache Trace | Từng time-slice Gantt CPU, từng bước Safe Sequence của Banker, từng Page Fault | Từng gói tin gửi/ACK/timeout, từng vòng cập nhật bảng định tuyến Dijkstra | Từng bước so sánh/hoán đổi, từng phép xoay LL/RR/LR/RL trên AVL, từng ô bảng DP |
| **Cửa sổ Trực quan AI (`[SIM_ACTION]`)** | 17 modes (`single-cycle`, `pipeline`, `cache`, `fp-arith`, ...) | `cpu-sched`, `banker`, `page-repl`, `disk-sched`, `sync` | `subnet`, `tcp-cwnd`, `sliding-window`, `dijkstra`, `crc` | `sort`, `avl-tree`, `graph-path`, `hash-probe`, `dp-grid` |

---

### 6.3. Bộ Cổng Kiểm thử Tự động Bắt buộc (Verification Gates)

Trước khi báo hoàn thành hoặc push lên GitHub, AI Agent **bắt buộc** xác nhận vượt qua cả 4 cổng sau:

1. **Gate 1 — Syntax Check (Node.js):**
   ```bash
   for f in <app-dir>/js/*.js; do node --check "$f" || exit 1; done
   ```
2. **Gate 2 — Engine, Markdown & AI Parser Smoke Test (Node VM):**
   - Nạp toàn bộ engine + dataset + `gemini-tutor.js` vào `vm.createContext`.
   - Khẳng định mọi preset đều chạy ra kết quả hợp lệ, chuỗi HTML/Walkthrough **không chứa** `"[object Object]"`, `"undefined"`, `"NaN"`.
   - Khẳng định `callGemini` (mock fetch) cắt sạch 100% thẻ `[SIM_ACTION]` và `[STUDY_LINKS]` (kể cả khi JSON lỗi) và `inferStudyLinks()` trả về ≥ 2 gợi ý hợp lệ cho mọi chương.
3. **Gate 3 — Automated Browser DOM Overflow & Interaction Audit:**
   - Chạy trên trình duyệt thật ở **2 kích thước màn hình**: `1280×900` (desktop) và `640×900` (chia đôi màn hình), trên ít nhất 3 phong cách (`modern`, `sketch`, `cartoon`) và cỡ chữ lớn (`data-fontsize="lg"`).
   - Khẳng định `document.documentElement.scrollWidth <= window.innerWidth + 1` (**0 cuộn ngang trang**).
   - Khẳng định mọi phần tử tương tác trong `.card`, `.app-header`, các Drawer có `el.right <= container.right + 1.5` (**0 tràn viền container**).
   - Khẳng định Drawer Tra cứu mở **song song không làm mờ nền**, thao tác song song trên Tab 1 & Tab 2 mượt mà, các thẻ `🧭 Gợi ý ôn tập thêm` điều hướng đúng và bền vững sau khi reload (`localStorage`).
   - Khẳng định **0 console errors**.
4. **Gate 4 — Security & Clean Repo Check:**
   - `git grep -n "AIza"` không trả về API key thật.
   - Đồng bộ đầy đủ các trang HTML chuyên biệt nếu có sửa `index.html`.
   - Kiểm tra `git status` sạch file tạm trước khi commit & push.

---

### 6.4. Prompt Khởi tạo Mẫu cho Session Agentic Coding Mới

Khi muốn tạo một hệ thống tương tự cho môn học mới (ví dụ: *Hệ điều hành* hoặc *Mạng máy tính*), bạn chỉ cần đặt file `reverseEngineeringGuide.md` này vào thư mục chứa slide/đề thi của môn học đó và gửi prompt sau cho Agent:

```text
Hãy đọc kỹ file reverseEngineeringGuide.md trong thư mục hiện tại để nắm toàn bộ kiến trúc
Core Platform (Zero-Build file://, 3 Tab chính, 3 Drawer song song không làm mờ nền, Giảng đường
Tương tác Toàn màn hình kèm Drawer Gemini góc dưới phải, AppBridge Live Context Sync, Gia sư
Gemini BYOK có Auto-Fallback + [SIM_ACTION] + [STUDY_LINKS], Sổ tay Lý thuyết/Công thức/Dạng bài,
Khối Walkthrough song song có thanh cuộn, Theme Studio 4 trục, hệ thống CSS chống tràn viền và
4 Verification Gates).

Dựa vào toàn bộ file slide PDF và đề thi môn [TÊN MÔN HỌC] trong thư mục này, hãy thực hiện
đúng quy trình Phase 0 -> Phase 6 trong reverseEngineeringGuide.md:
1. Lập ma trận bao phủ 100% đề thi & slide theo đúng trình tự kiến thức phụ thuộc từ gốc tới ngọn
   (Phase 0) và đề xuất danh sách các Lab mô phỏng + Giáo trình Giảng đường + Bảng tra cứu nhanh.
2. Tái sử dụng trọn vẹn kiến trúc Core Platform (Phần I) và triển khai toàn bộ Domain Plugin
   đặc thù cho môn [TÊN MÔN HỌC] (Phần II).
3. Tránh lặp lại toàn bộ 14 lỗi đã ghi nhận ở Phần III và chạy đủ 4 Verification Gates ở §6.3
   (bao gồm quét tràn viền DOM tự động ở 1280×900 & 640×900 trên theme sketch/cartoon/lg).
```
