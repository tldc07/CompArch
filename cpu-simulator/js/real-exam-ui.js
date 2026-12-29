/* ==========================================================================
   Computer Architecture Visual Studio — Fullscreen CBT Real Exam Mode
   + Persistent Flagged Question Archive (Chế độ Thi thật CO2007/CO2008)
   Features:
   - Official HCMUT papers (CK 201 CLC, CK 201-2002, Test 115, CK 151/142, Curated)
   - 2 Gemini-authored Mock Final Exams (2×30 = 60 verified questions)
   - Random Balanced 35-question Final Simulator & Custom Flagged-Only Mini-Test
   - Strictly ZERO spoilers during exam (no title, topic, source, hints, viz or AI)
   - Live countdown timer, pause shield, interactive question map, flag-for-review,
     auto-save session, auto-submit at 00:00, /10 grading, per-topic accuracy chart,
     full post-exam review with 1-click jump to live simulator, & persistent notes!
   Zero-build, 100% file:// safe IIFE exposing window.ExamFlags & window.RealExamUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const ACTIVE_KEY = 'hcmut_cpu_sim_real_exam_active_v1';
  const HISTORY_KEY = 'hcmut_cpu_sim_real_exam_history_v1';
  const FLAGS_KEY = 'hcmut_cpu_sim_flagged_archive_v1';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  const TOPIC_LABELS = {
    perf: 'Ch1 · Hiệu suất & Amdahl',
    isa: 'Ch2 · MIPS ISA, Endian & Stack',
    decoder: 'Ch2/4 · Mã máy 32-bit',
    ieee754: 'Ch3 · Số học & IEEE 754',
    'single-cycle': 'Ch4 · Single-Cycle Datapath',
    timing: 'Ch4 · Critical Path & Timing',
    pipeline: 'Ch4 · Pipeline & Stalls',
    forwarding: 'Ch4 · Forwarding & Hazard',
    branch: 'Ch4 · Branch Prediction',
    cache: 'Ch5–6 · Cache, AMAT, VM & CS'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmtMd(s) {
    return (global.GeminiTutor && typeof global.GeminiTutor.formatMarkdown === 'function')
      ? global.GeminiTutor.formatMarkdown(s)
      : esc(s).replace(/\n/g, '<br>');
  }
  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* -------------------- PERSISTENT FLAGGED QUESTIONS STORE -------------------- */
  const flagListeners = [];
  function readFlagsMap() {
    const obj = readJson(FLAGS_KEY, {});
    return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
  }
  function writeFlagsMap(map) {
    writeJson(FLAGS_KEY, map);
    flagListeners.forEach(fn => { try { fn(map); } catch (_) {} });
  }

  const ExamFlags = {
    STORAGE_KEY: FLAGS_KEY,
    getAll: () => readFlagsMap(),
    get: (qid) => readFlagsMap()[qid] || null,
    has: (qid) => !!readFlagsMap()[qid],
    count: () => Object.keys(readFlagsMap()).length,
    toggle(q, origin = 'quiz') {
      if (!q || !q.id) return false;
      const map = readFlagsMap();
      let nowFlagged = false;
      if (map[q.id]) {
        delete map[q.id];
      } else {
        map[q.id] = {
          id: q.id,
          note: '',
          flaggedAt: new Date().toISOString(),
          origin,
          isGeminiMock: q.id.startsWith('m1-') || q.id.startsWith('m2-') || q.examSet === 'mock_gemini_1' || q.examSet === 'mock_gemini_2'
        };
        nowFlagged = true;
      }
      writeFlagsMap(map);
      return nowFlagged;
    },
    addMany(questions, origin = 'exam') {
      const map = readFlagsMap();
      let added = 0;
      (questions || []).forEach(q => {
        if (!q || !q.id || map[q.id]) return;
        map[q.id] = {
          id: q.id,
          note: '',
          flaggedAt: new Date().toISOString(),
          origin,
          isGeminiMock: q.id.startsWith('m1-') || q.id.startsWith('m2-') || q.examSet === 'mock_gemini_1' || q.examSet === 'mock_gemini_2'
        };
        added++;
      });
      if (added > 0) writeFlagsMap(map);
      return added;
    },
    setNote(qid, note) {
      const map = readFlagsMap();
      if (!map[qid]) return;
      map[qid].note = String(note ?? '');
      writeFlagsMap(map);
    },
    remove(qid) {
      const map = readFlagsMap();
      if (!map[qid]) return;
      delete map[qid];
      writeFlagsMap(map);
    },
    clear() {
      writeFlagsMap({});
    },
    onChanged(fn) {
      if (typeof fn === 'function') flagListeners.push(fn);
    }
  };
  global.ExamFlags = ExamFlags;

  /* -------------------- QUESTION CATALOG BUILDER -------------------- */
  function getAllQuestionsMap() {
    const map = {};
    const EB = global.ExamBank;
    const GM = global.GeminiMockExams;
    if (EB && Array.isArray(EB.QUESTIONS)) {
      EB.QUESTIONS.forEach(q => { if (q && q.id) map[q.id] = q; });
    }
    if (GM && Array.isArray(GM.MOCK_QUESTIONS)) {
      GM.MOCK_QUESTIONS.forEach(q => { if (q && q.id) map[q.id] = q; });
    }
    return map;
  }

  function getExamCatalog() {
    const EB = global.ExamBank;
    const GM = global.GeminiMockExams;
    const allEB = (EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS : [];
    const bySet = (setId) => allEB.filter(q => q.examSet === setId);

    const mockPapers = (GM && Array.isArray(GM.MOCK_SETS)) ? GM.MOCK_SETS.map(ms => ({
      id: ms.id,
      group: 'gemini',
      name: ms.name,
      badge: ms.badge || '✨ Do Gemini tạo',
      durationMin: ms.durationMin || 75,
      description: ms.description,
      questions: (GM.MOCK_QUESTIONS || []).filter(q => q.examSet === ms.id)
    })) : [];

    const officialAll = allEB.filter(q => q.examSet !== 'mock_gemini_1' && q.examSet !== 'mock_gemini_2');

    const officialPapers = [
      {
        id: 'curated',
        group: 'official',
        name: '⭐ Đề Tổng hợp Trọng tâm (Trích Đề thi & Slide HCMUT)',
        badge: 'Đề chuẩn HCMUT',
        durationMin: 75,
        description: 'Bộ câu hỏi tuyển chọn trọng tâm trải đều 9 chuyên đề từ Ch1 đến Ch6 kèm lời giải chi tiết.',
        questions: bySet('curated')
      },
      {
        id: 'exam_202',
        group: 'official',
        name: '📄 Đề cuối kỳ HK202 (Thiếu Q14 bản gốc)',
        badge: 'Đề thi thật',
        durationMin: 60,
        description: 'Trọn bộ 29 câu đề thi cuối kỳ HK202 (đủ đề thật, thiếu Q14 bản chụp gốc): Cache Direct/Fully/4-way, RAM 32M×8, 74139 Aliasing A16, L1+L2 CPI, Critical Path & Pipeline.',
        questions: bySet('exam_202')
      },
      {
        id: 'exam_211',
        group: 'official',
        name: '📄 Đề cuối kỳ HK211 (Full)',
        badge: 'Đề thi thật',
        durationMin: 60,
        description: 'Trọn bộ 32 câu đề thi cuối kỳ HK211: Amdahl/CPI, vòng lặp MIPS, bẫy xori Zero-Extend, IEEE-754 Double NaN, Pipeline so sánh ID, Cache 2048×16B & AMAT.',
        questions: bySet('exam_211')
      },
      {
        id: 'exam_182',
        group: 'official',
        name: '📄 Đề cuối kỳ HK182 – Đề 1922 (Full)',
        badge: 'Đề thi thật',
        durationMin: 60,
        description: 'Trọn bộ 30 câu đề thi cuối kỳ HK182 (Đề 1922): Single/Multi-Cycle Critical Path, Pipeline Forwarding Mux (ForwardA/B), 74139+7408 Chip Select, L1+L2 CPI & Cache 4-way 16KB.',
        questions: bySet('exam_182')
      },
      {
        id: 'exam_201_clc',
        group: 'official',
        name: '📄 Đề cuối kỳ 201 CLC (Code 201F01)',
        badge: 'Đề thi thật',
        durationMin: 60,
        description: 'Trích đề thi cuối kỳ HK201 chất lượng cao: Hiệu suất, MIPS, IEEE 754, Pipeline & Cache 4-way 128KB.',
        questions: bySet('exam_201_clc')
      },
      {
        id: 'test_115_final',
        group: 'official',
        name: '📄 Practice Test Code 115 (Final + Midterm)',
        badge: 'Đề luyện tập',
        durationMin: 45,
        description: 'Gộp các câu hỏi tiêu biểu từ Practice Test 115 (Critical Path, Pipeline, Forwarding, Cache & ISA).',
        questions: [...bySet('test_115_final'), ...bySet('test_115_mid')]
      },
      {
        id: 'exam_201_151_142',
        group: 'official',
        name: '📄 Tổ hợp Đề CK 201 (Mã 2002) · CK 151 & CK 142',
        badge: 'Đề thi thật',
        durationMin: 60,
        description: 'Gộp các câu hỏi kinh điển từ CK 201-2002, CK 151 (Đề 1) & CK 142 (Đề 521) — nổi bật L1+L2 Local Miss & Chip Select.',
        questions: [...bySet('exam_201_2002'), ...bySet('exam_151_142'), ...bySet('slides_ch1_6')]
      },
      {
        id: 'random_35',
        group: 'random',
        name: '🎲 Đề Trộn Ngẫu nhiên Toàn diện (35 câu · Đủ 9 chuyên đề)',
        badge: 'Ngẫu nhiên',
        durationMin: 90,
        description: 'Tự động bốc ngẫu nhiên 35 câu trải đều tất cả các chương (từ kho đề thật + đề thi thử) để rèn phản xạ phòng thi.',
        questions: officialAll,
        isRandomSample: true,
        sampleSize: 35
      }
    ].filter(p => p.questions.length > 0);

    return { mockPapers, officialPapers };
  }

  /* -------------------- OVERLAY DOM BUILDER -------------------- */
  function buildOverlayDOM() {
    if ($('real-exam-overlay')) return $('real-exam-overlay');
    const el = document.createElement('div');
    el.id = 'real-exam-overlay';
    el.className = 'rex-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Phòng Thi thật CBT & Kho Câu gắn cờ CO2007/CO2008');
    el.innerHTML = `
      <div class="rex-topbar" id="rex-topbar"></div>
      <div class="rex-body" id="rex-body"></div>
      <div class="rex-pause-shield" id="rex-pause-shield" style="display:none">
        <div class="rex-pause-card">
          <div style="font-size:36px;margin-bottom:8px">⏸</div>
          <h3>Bài thi đang được tạm dừng</h3>
          <p class="text-muted text-sm mt-2 mb-3">Đồng hồ đếm ngược đã tạm ngừng và nội dung đề thi đang được che để bảo đảm tính nghiêm túc.</p>
          <button type="button" class="btn btn-primary" id="rex-resume-btn">▶ Tiếp tục làm bài</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    return el;
  }

  /* -------------------- INJECT LAUNCH BUTTONS -------------------- */
  function injectLaunchButtons(openLauncherFn, openArchiveFn) {
    // 1. Tab 2 toolbar buttons
    const scoreBadge = $('exam-score-badge');
    if (scoreBadge && scoreBadge.parentElement) {
      if (!$('rex-open-tab2-btn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'rex-open-tab2-btn';
        btn.className = 'btn btn-sm btn-primary';
        btn.textContent = '⏱ Thi thật CBT';
        btn.title = 'Mở Phòng Thi thật Toàn màn hình (đếm giờ, ẩn gợi ý & mô phỏng, chấm thang 10)';
        btn.addEventListener('click', () => openLauncherFn());
        scoreBadge.parentElement.insertBefore(btn, scoreBadge);
      }
      if (!$('rex-open-archive-tab2-btn')) {
        const abtn = document.createElement('button');
        abtn.type = 'button';
        abtn.id = 'rex-open-archive-tab2-btn';
        abtn.className = 'btn btn-sm btn-amber';
        abtn.textContent = `🚩 Đã gắn cờ (${ExamFlags.count()})`;
        abtn.title = 'Mở Kho câu hỏi đã gắn cờ & ghi chú cá nhân';
        abtn.addEventListener('click', () => openArchiveFn());
        scoreBadge.parentElement.insertBefore(abtn, scoreBadge);
      }
    }

    // 2. Compact header shortcut
    const headerActions = document.querySelector('.header-actions');
    if (headerActions && !$('rex-header-btn')) {
      const hbtn = document.createElement('button');
      hbtn.type = 'button';
      hbtn.id = 'rex-header-btn';
      hbtn.className = 'btn btn-sm';
      hbtn.textContent = '⏱ Thi thử';
      hbtn.title = 'Mở Phòng Thi thật CBT toàn màn hình (đếm giờ, chấm thang /10)';
      hbtn.addEventListener('click', () => openLauncherFn());
      const mipsBtn = $('mips-ref-open-btn');
      if (mipsBtn) headerActions.insertBefore(hbtn, mipsBtn);
      else headerActions.appendChild(hbtn);
    }
  }

  /* -------------------- MAIN CONTROLLER -------------------- */
  function init() {
    if (!global.ExamBank) return;
    const overlay = buildOverlayDOM();
    const topbar = $('rex-topbar');
    const body = $('rex-body');
    const pauseShield = $('rex-pause-shield');

    let isOpen = false;
    let view = 'launcher'; // 'launcher' | 'exam' | 'result' | 'archive'
    let activeSession = null; // { paperId, paperName, isGemini, qIds, answers, flags, currentIdx, durationSec, remainingSec, startedAt, paused }
    let timerId = null;
    let lastResult = null;
    let reviewFilter = 'all';
    let archiveFilter = 'all';
    let shuffleOpt = false;
    let timeModeOpt = 'standard'; // 'standard' | 'fast45' | 'unlimited'

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function persistActiveSession() {
      if (activeSession) writeJson(ACTIVE_KEY, activeSession);
      else try { localStorage.removeItem(ACTIVE_KEY); } catch (_) {}
    }

    function syncArchiveBadges() {
      const cnt = ExamFlags.count();
      const t2 = $('rex-open-archive-tab2-btn');
      if (t2) t2.textContent = `🚩 Đã gắn cờ (${cnt})`;
    }
    ExamFlags.onChanged(syncArchiveBadges);

    function openOverlay(initialView = 'launcher') {
      isOpen = true;
      view = initialView;
      overlay.classList.add('open');
      document.body.classList.add('rex-open');
      render();
      if (global.AppBridge && global.AppBridge.scheduleSaveViewState) {
        global.AppBridge.scheduleSaveViewState();
      }
    }

    function closeOverlay() {
      if (view === 'exam' && activeSession) {
        activeSession.paused = true;
        persistActiveSession();
        stopTimer();
      }
      isOpen = false;
      overlay.classList.remove('open');
      document.body.classList.remove('rex-open');
      if (pauseShield) pauseShield.style.display = 'none';
      if (global.AppBridge && global.AppBridge.scheduleSaveViewState) {
        global.AppBridge.scheduleSaveViewState();
      }
    }

    function startPaper(paper) {
      if (!paper || !paper.questions || !paper.questions.length) return;
      let qs = paper.questions.slice();
      if (paper.isRandomSample) {
        const allPool = Object.values(getAllQuestionsMap());
        qs = shuffleArr(allPool).slice(0, paper.sampleSize || 35);
      } else if (shuffleOpt) {
        qs = shuffleArr(qs);
      }

      let durMin = paper.durationMin || Math.max(15, Math.round(qs.length * 2.2));
      if (timeModeOpt === 'fast45') durMin = Math.min(durMin, 45);
      const durSec = timeModeOpt === 'unlimited' ? 0 : durMin * 60;

      activeSession = {
        paperId: paper.id,
        paperName: paper.name,
        isGemini: paper.group === 'gemini',
        qIds: qs.map(q => q.id),
        answers: {}, // qid -> choiceIdx
        flags: {},   // qid -> true
        currentIdx: 0,
        durationSec: durSec,
        remainingSec: durSec,
        unlimited: timeModeOpt === 'unlimited',
        startedAt: Date.now(),
        paused: false
      };
      persistActiveSession();
      view = 'exam';
      startTimer();
      render();
    }

    function resumeSavedSession() {
      const saved = readJson(ACTIVE_KEY, null);
      if (!saved || !Array.isArray(saved.qIds) || !saved.qIds.length) return;
      activeSession = saved;
      activeSession.paused = false;
      view = 'exam';
      startTimer();
      render();
    }

    function startTimer() {
      stopTimer();
      if (!activeSession || activeSession.unlimited) return;
      timerId = setInterval(() => {
        if (!activeSession || activeSession.paused || view !== 'exam') return;
        activeSession.remainingSec = Math.max(0, activeSession.remainingSec - 1);
        const tEl = $('rex-timer-val');
        if (tEl) {
          tEl.textContent = fmtTime(activeSession.remainingSec);
          tEl.classList.toggle('is-warn', activeSession.remainingSec <= 600 && activeSession.remainingSec > 180);
          tEl.classList.toggle('is-danger', activeSession.remainingSec <= 180);
        }
        if (activeSession.remainingSec % 5 === 0) persistActiveSession();
        if (activeSession.remainingSec <= 0) {
          submitExam(true);
        }
      }, 1000);
    }

    function submitExam(autoTriggered = false) {
      if (!activeSession) return;
      stopTimer();
      const qMap = getAllQuestionsMap();
      const qs = activeSession.qIds.map(id => qMap[id]).filter(Boolean);

      let right = 0, wrong = 0, skipped = 0;
      const byTopic = {};
      const wrongQs = [];

      qs.forEach(q => {
        const t = q.topic || 'other';
        if (!byTopic[t]) byTopic[t] = { right: 0, total: 0 };
        byTopic[t].total++;

        const chosen = activeSession.answers[q.id];
        if (chosen === undefined) {
          skipped++;
          wrongQs.push(q);
        } else if (chosen === q.correct) {
          right++;
          byTopic[t].right++;
        } else {
          wrong++;
          wrongQs.push(q);
        }

        // Sync answered questions back into shared AppBridge.examAnswers so Progress Tree updates!
        if (chosen !== undefined && global.AppBridge && global.AppBridge.examAnswers) {
          global.AppBridge.examAnswers[q.id] = chosen;
        }
      });

      if (global.AppBridge && typeof global.AppBridge.notifyExamAnswers === 'function') {
        global.AppBridge.notifyExamAnswers();
      }

      // Auto-sync any questions flagged during exam into ExamFlags archive
      const flaggedQs = qs.filter(q => activeSession.flags[q.id]);
      if (flaggedQs.length) ExamFlags.addMany(flaggedQs, 'exam');

      const total = qs.length || 1;
      const score10 = +((right / total) * 10).toFixed(2);
      const elapsedSec = activeSession.unlimited
        ? Math.floor((Date.now() - activeSession.startedAt) / 1000)
        : Math.max(1, activeSession.durationSec - activeSession.remainingSec);

      lastResult = {
        id: 'res_' + Date.now(),
        paperId: activeSession.paperId,
        paperName: activeSession.paperName,
        isGemini: activeSession.isGemini,
        submittedAt: new Date().toISOString(),
        autoSubmitted: !!autoTriggered,
        qIds: activeSession.qIds.slice(),
        answers: { ...activeSession.answers },
        flags: { ...activeSession.flags },
        right, wrong, skipped, total,
        score10,
        elapsedSec,
        byTopic
      };

      const hist = readJson(HISTORY_KEY, []);
      hist.unshift(lastResult);
      writeJson(HISTORY_KEY, hist.slice(0, 20));

      activeSession = null;
      persistActiveSession();
      reviewFilter = 'all';
      view = 'result';
      render();
    }

    function jumpToTab2Question(qid) {
      closeOverlay();
      if (global.AppBridge) {
        if (global.AppBridge.switchMainTab) global.AppBridge.switchMainTab('exam');
        if (global.AppBridge.openExamQuestion) global.AppBridge.openExamQuestion(qid);
      }
    }

    /* -------------------- RENDERERS -------------------- */
    function renderTopbar() {
      if (view === 'launcher') {
        topbar.innerHTML = `
          <div class="rex-top-left">
            <span class="rex-brand-pill">⏱ Phòng Thi thật CBT · CO2007/CO2008</span>
            <span class="text-sm text-muted">Không gợi ý · Không mô phỏng · Đếm ngược &amp; Chấm thang /10</span>
          </div>
          <div class="rex-top-actions">
            <button type="button" class="btn btn-sm btn-amber" id="rex-tb-archive-btn">🚩 Kho câu gắn cờ (${ExamFlags.count()})</button>
            <button type="button" class="btn btn-sm btn-rose" id="rex-tb-close-btn">✕ Đóng (Esc)</button>
          </div>`;
        $('rex-tb-archive-btn')?.addEventListener('click', () => { view = 'archive'; render(); });
        $('rex-tb-close-btn')?.addEventListener('click', closeOverlay);
      } else if (view === 'exam' && activeSession) {
        const answered = Object.keys(activeSession.answers).length;
        const total = activeSession.qIds.length;
        const timerHtml = activeSession.unlimited
          ? `<span class="rex-timer-pill" id="rex-timer-val">∞ Tự do</span>`
          : `<span class="rex-timer-pill ${activeSession.remainingSec <= 180 ? 'is-danger' : (activeSession.remainingSec <= 600 ? 'is-warn' : '')}" id="rex-timer-val">${fmtTime(activeSession.remainingSec)}</span>`;
        topbar.innerHTML = `
          <div class="rex-top-left">
            <span class="rex-brand-pill">📝 ĐANG THI THẬT</span>
            <strong class="rex-exam-name">${esc(activeSession.paperName)}</strong>
            <span class="badge badge-cyan">${answered}/${total} câu đã chọn</span>
          </div>
          <div class="rex-top-actions">
            ${timerHtml}
            <button type="button" class="btn btn-sm" id="rex-pause-btn">⏸ Tạm dừng</button>
            <button type="button" class="btn btn-sm btn-emerald" id="rex-submit-top-btn">📤 Nộp bài</button>
            <button type="button" class="btn btn-sm btn-rose" id="rex-save-exit-btn" title="Lưu tạm bài thi và thoát (có thể quay lại làm tiếp)">💾 Lưu &amp; Thoát</button>
          </div>`;
        $('rex-pause-btn')?.addEventListener('click', () => {
          activeSession.paused = true;
          persistActiveSession();
          if (pauseShield) pauseShield.style.display = 'flex';
        });
        $('rex-submit-top-btn')?.addEventListener('click', confirmSubmit);
        $('rex-save-exit-btn')?.addEventListener('click', closeOverlay);
      } else if (view === 'result' && lastResult) {
        topbar.innerHTML = `
          <div class="rex-top-left">
            <span class="rex-brand-pill">📊 Kết quả &amp; Chữa đề chi tiết</span>
            <strong class="rex-exam-name">${esc(lastResult.paperName)}</strong>
          </div>
          <div class="rex-top-actions">
            <button type="button" class="btn btn-sm" id="rex-back-launcher-btn">◀ Chọn đề khác</button>
            <button type="button" class="btn btn-sm btn-amber" id="rex-tb-archive-btn">🚩 Kho gắn cờ (${ExamFlags.count()})</button>
            <button type="button" class="btn btn-sm btn-rose" id="rex-tb-close-btn">✕ Đóng</button>
          </div>`;
        $('rex-back-launcher-btn')?.addEventListener('click', () => { view = 'launcher'; render(); });
        $('rex-tb-archive-btn')?.addEventListener('click', () => { view = 'archive'; render(); });
        $('rex-tb-close-btn')?.addEventListener('click', closeOverlay);
      } else if (view === 'archive') {
        topbar.innerHTML = `
          <div class="rex-top-left">
            <span class="rex-brand-pill">🚩 Kho Câu Gắn Cờ &amp; Ghi chú Ôn tập</span>
            <span class="badge badge-amber">${ExamFlags.count()} câu đang lưu</span>
          </div>
          <div class="rex-top-actions">
            <button type="button" class="btn btn-sm btn-primary" id="rex-back-launcher-btn">⏱ Sang Phòng Thi CBT</button>
            <button type="button" class="btn btn-sm btn-rose" id="rex-tb-close-btn">✕ Đóng (Esc)</button>
          </div>`;
        $('rex-back-launcher-btn')?.addEventListener('click', () => { view = 'launcher'; render(); });
        $('rex-tb-close-btn')?.addEventListener('click', closeOverlay);
      }
    }

    function confirmSubmit() {
      if (!activeSession) return;
      const done = Object.keys(activeSession.answers).length;
      const total = activeSession.qIds.length;
      const left = total - done;
      const msg = left > 0
        ? `Bạn vẫn còn ${left}/${total} câu chưa chọn đáp án. Bạn có chắc chắn muốn nộp bài ngay bây giờ?`
        : `Bạn đã hoàn thành đủ ${total}/${total} câu! Xác nhận nộp bài để chấm điểm ngay?`;
      if (global.confirm(msg)) {
        submitExam(false);
      }
    }

    function renderLauncher() {
      const { mockPapers, officialPapers } = getExamCatalog();
      const savedActive = readJson(ACTIVE_KEY, null);
      const history = readJson(HISTORY_KEY, []);
      const flagCount = ExamFlags.count();

      const resumeHTML = (savedActive && Array.isArray(savedActive.qIds) && savedActive.qIds.length) ? `
        <div class="rex-resume-banner">
          <div>
            <strong>⚡ Có một bài thi đang làm dở:</strong> ${esc(savedActive.paperName)}
            <div class="text-sm text-muted">Đã chọn ${Object.keys(savedActive.answers || {}).length}/${savedActive.qIds.length} câu · Còn lại: ${savedActive.unlimited ? 'Không giới hạn' : fmtTime(savedActive.remainingSec)}</div>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button type="button" class="btn btn-primary btn-sm" id="rex-resume-saved-btn">▶ Tiếp tục bài cũ</button>
            <button type="button" class="btn btn-rose btn-sm" id="rex-discard-saved-btn">🗑 Hủy bài cũ</button>
          </div>
        </div>` : '';

      const renderCard = (p) => `
        <div class="rex-paper-card ${p.group === 'gemini' ? 'is-gemini' : ''}">
          <div class="flex items-center justify-between gap-2 flex-wrap mb-1">
            <span class="badge ${p.group === 'gemini' ? 'badge-violet' : (p.group === 'random' ? 'badge-cyan' : 'badge-emerald')}">${esc(p.badge)}</span>
            <span class="badge badge-amber">${p.isRandomSample ? p.sampleSize : p.questions.length} câu · ${p.durationMin} phút</span>
          </div>
          <div class="rex-paper-title">${esc(p.name)}</div>
          <p class="text-sm text-muted" style="margin:6px 0 12px;line-height:1.5">${esc(p.description)}</p>
          <button type="button" class="btn btn-primary btn-sm w-full" data-start-paper="${esc(p.id)}">▶ Bắt đầu thi ngay</button>
        </div>`;

      const flaggedCardHTML = flagCount > 0 ? `
        <div class="rex-paper-card" style="border-color:var(--amber)">
          <div class="flex items-center justify-between gap-2 flex-wrap mb-1">
            <span class="badge badge-amber">🚩 Cá nhân hóa</span>
            <span class="badge badge-cyan">${flagCount} câu · ${Math.max(10, Math.round(flagCount * 2))} phút</span>
          </div>
          <div class="rex-paper-title">🚩 Thi lại các câu bạn đã Gắn cờ (${flagCount} câu)</div>
          <p class="text-sm text-muted" style="margin:6px 0 12px;line-height:1.5">Kiểm tra nhanh đúng những câu khó hoặc câu làm sai bạn đã lưu trong Kho ôn tập.</p>
          <button type="button" class="btn btn-amber btn-sm w-full" id="rex-start-flagged-btn">▶ Thi lại ${flagCount} câu gắn cờ</button>
        </div>` : '';

      const historyHTML = history.length ? `
        <div class="rex-section">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
            <h4>📜 Lịch sử các lần thi gần đây (${history.length})</h4>
            <button type="button" class="btn btn-sm btn-rose" id="rex-clear-hist-btn">🗑 Xóa lịch sử</button>
          </div>
          <div class="rex-history-list">
            ${history.slice(0, 8).map((h, i) => `
              <div class="rex-hist-row">
                <div>
                  <strong>${esc(h.paperName)}</strong>
                  <div class="text-sm text-muted">${new Date(h.submittedAt).toLocaleString('vi-VN')} · Thời gian: ${fmtTime(h.elapsedSec)}</div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="badge ${h.score10 >= 8 ? 'badge-emerald' : (h.score10 >= 5 ? 'badge-amber' : 'badge-rose')}" style="font-size:13px;padding:5px 10px">${h.score10}/10 (${h.right}/${h.total})</span>
                  <button type="button" class="btn btn-sm" data-open-hist="${i}">👁 Xem lại</button>
                </div>
              </div>`).join('')}
          </div>
        </div>` : '';

      body.innerHTML = `
        <div class="rex-launcher-wrap">
          ${resumeHTML}

          <div class="rex-options-bar">
            <label class="flex items-center gap-2 text-sm" style="cursor:pointer">
              <input type="checkbox" id="rex-shuffle-opt" ${shuffleOpt ? 'checked' : ''}>
              <span>🔀 Xáo trộn thứ tự câu hỏi</span>
            </label>
            <div class="flex items-center gap-2 text-sm">
              <span>⏱ Chế độ thời gian:</span>
              <select id="rex-time-opt">
                <option value="standard" ${timeModeOpt === 'standard' ? 'selected' : ''}>Chuẩn phòng thi (60–90 phút)</option>
                <option value="fast45" ${timeModeOpt === 'fast45' ? 'selected' : ''}>Tốc độ cao (tối đa 45 phút)</option>
                <option value="unlimited" ${timeModeOpt === 'unlimited' ? 'selected' : ''}>Không giới hạn thời gian</option>
              </select>
            </div>
          </div>

          <div class="rex-section">
            <h4>✨ Đề Thi Thử Cuối kỳ Mới (Do Gemini biên soạn &amp; kiểm chứng bằng Engine — 2×30 = 60 câu)</h4>
            <div class="rex-paper-grid">
              ${mockPapers.map(renderCard).join('')}
            </div>
          </div>

          <div class="rex-section">
            <h4>🏛 Bộ Đề Thi Thật HCMUT &amp; Đề Trộn Ngẫu nhiên</h4>
            <div class="rex-paper-grid">
              ${flaggedCardHTML}
              ${officialPapers.map(renderCard).join('')}
            </div>
          </div>

          ${historyHTML}
        </div>`;

      $('rex-shuffle-opt')?.addEventListener('change', (e) => { shuffleOpt = !!e.target.checked; });
      $('rex-time-opt')?.addEventListener('change', (e) => { timeModeOpt = e.target.value; });
      $('rex-resume-saved-btn')?.addEventListener('click', resumeSavedSession);
      $('rex-discard-saved-btn')?.addEventListener('click', () => {
        activeSession = null;
        persistActiveSession();
        render();
      });

      const allPapers = [...mockPapers, ...officialPapers];
      body.querySelectorAll('[data-start-paper]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = allPapers.find(x => x.id === btn.dataset.startPaper);
          if (p) startPaper(p);
        });
      });

      $('rex-start-flagged-btn')?.addEventListener('click', () => {
        const qMap = getAllQuestionsMap();
        const flaggedQs = Object.keys(ExamFlags.getAll()).map(id => qMap[id]).filter(Boolean);
        if (!flaggedQs.length) return;
        startPaper({
          id: 'flagged_custom',
          group: 'custom',
          name: `🚩 Đề Ôn lại Câu gắn cờ (${flaggedQs.length} câu)`,
          durationMin: Math.max(10, Math.round(flaggedQs.length * 2)),
          questions: flaggedQs
        });
      });

      body.querySelectorAll('[data-open-hist]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.openHist);
          if (history[idx]) {
            lastResult = history[idx];
            reviewFilter = 'all';
            view = 'result';
            render();
          }
        });
      });

      $('rex-clear-hist-btn')?.addEventListener('click', () => {
        if (global.confirm('Xóa toàn bộ lịch sử các lần thi thử trước đây?')) {
          writeJson(HISTORY_KEY, []);
          render();
        }
      });
    }

    function renderActiveExam() {
      const qMap = getAllQuestionsMap();
      const idx = Math.max(0, Math.min(activeSession.qIds.length - 1, activeSession.currentIdx));
      activeSession.currentIdx = idx;
      const qid = activeSession.qIds[idx];
      const q = qMap[qid];
      if (!q) return;

      const chosen = activeSession.answers[qid];
      const isFlagged = !!activeSession.flags[qid];
      const total = activeSession.qIds.length;
      const answeredCount = Object.keys(activeSession.answers).length;
      const flaggedCount = Object.keys(activeSession.flags).filter(k => activeSession.flags[k]).length;

      body.innerHTML = `
        <div class="rex-exam-layout">
          <div class="rex-q-stage">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div class="flex items-center gap-2">
                <span class="badge badge-cyan" style="font-size:13px;padding:5px 12px">Câu ${idx + 1} / ${total}</span>
                <span class="text-sm text-muted">Chế độ phòng thi nghiêm túc (ẩn nguồn, chủ đề &amp; gợi ý)</span>
              </div>
              <button type="button" class="btn btn-sm ${isFlagged ? 'btn-amber' : ''}" id="rex-flag-cur-btn">
                ${isFlagged ? '🚩 Đã gắn cờ xem lại' : '🏳 Gắn cờ xem lại (F)'}
              </button>
            </div>

            <div class="rex-q-prompt">${fmtMd(q.prompt)}${q.code && !String(q.prompt || '').includes('```') ? `<pre><code>${esc(q.code)}</code></pre>` : ''}</div>

            <div class="rex-choices">
              ${(q.choices || []).map((ch, ci) => `
                <button type="button" class="choice-btn rex-choice-btn ${chosen === ci ? 'rex-selected' : ''}" data-rex-choice="${ci}">
                  <span class="choice-letter">${LETTERS[ci]}</span>
                  <span>${fmtMd(ch)}</span>
                </button>`).join('')}
            </div>

            <div class="rex-q-nav">
              <button type="button" class="btn" id="rex-prev-q" ${idx === 0 ? 'disabled' : ''}>◀ Câu trước</button>
              <button type="button" class="btn btn-sm" id="rex-clear-ans" ${chosen === undefined ? 'disabled' : ''}>✕ Bỏ chọn câu này</button>
              ${idx < total - 1
                ? `<button type="button" class="btn btn-primary" id="rex-next-q">Câu tiếp theo ▶</button>`
                : `<button type="button" class="btn btn-emerald" id="rex-finish-q">📤 Hoàn thành &amp; Nộp bài</button>`}
            </div>
          </div>

          <aside class="rex-nav-panel">
            <div class="fw-700 mb-2">🗺 Bản đồ câu hỏi</div>
            <div class="flex flex-wrap gap-2 text-sm mb-3">
              <span class="badge badge-emerald">Đã làm: ${answeredCount}</span>
              <span class="badge badge-cyan">Chưa làm: ${total - answeredCount}</span>
              <span class="badge badge-amber">Gắn cờ: ${flaggedCount}</span>
            </div>
            <div class="rex-q-grid">
              ${activeSession.qIds.map((id, i) => {
                const isCur = i === idx;
                const isDone = activeSession.answers[id] !== undefined;
                const isFl = !!activeSession.flags[id];
                return `<button type="button" class="rex-grid-cell ${isCur ? 'is-cur' : ''} ${isDone ? 'is-done' : ''} ${isFl ? 'is-flag' : ''}" data-rex-jump="${i}">${i + 1}</button>`;
              }).join('')}
            </div>
            <div class="mt-3 pt-3" style="border-top:1px solid var(--border)">
              <button type="button" class="btn btn-emerald w-full" id="rex-submit-side-btn">📤 Nộp bài &amp; Chấm điểm</button>
              <div class="text-sm text-muted mt-2">Phím tắt: <code>←/→</code> chuyển câu · <code>1–4</code> chọn đáp án · <code>F</code> gắn cờ</div>
            </div>
          </aside>
        </div>`;

      body.querySelectorAll('[data-rex-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSession.answers[qid] = Number(btn.dataset.rexChoice);
          persistActiveSession();
          renderTopbar();
          renderActiveExam();
        });
      });

      $('rex-flag-cur-btn')?.addEventListener('click', () => {
        if (activeSession.flags[qid]) delete activeSession.flags[qid];
        else activeSession.flags[qid] = true;
        persistActiveSession();
        renderActiveExam();
      });

      $('rex-clear-ans')?.addEventListener('click', () => {
        delete activeSession.answers[qid];
        persistActiveSession();
        renderTopbar();
        renderActiveExam();
      });

      $('rex-prev-q')?.addEventListener('click', () => {
        if (activeSession.currentIdx > 0) { activeSession.currentIdx--; renderActiveExam(); }
      });
      $('rex-next-q')?.addEventListener('click', () => {
        if (activeSession.currentIdx < total - 1) { activeSession.currentIdx++; renderActiveExam(); }
      });
      $('rex-finish-q')?.addEventListener('click', confirmSubmit);
      $('rex-submit-side-btn')?.addEventListener('click', confirmSubmit);

      body.querySelectorAll('[data-rex-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSession.currentIdx = Number(btn.dataset.rexJump);
          renderActiveExam();
        });
      });
    }

    function renderResult() {
      if (!lastResult) return;
      const qMap = getAllQuestionsMap();
      const qs = (lastResult.qIds || []).map(id => qMap[id]).filter(Boolean);
      const gradeLabel = lastResult.score10 >= 9 ? 'Xuất sắc 🏆'
        : lastResult.score10 >= 8 ? 'Giỏi 🌟'
        : lastResult.score10 >= 6.5 ? 'Khá 👍'
        : lastResult.score10 >= 5 ? 'Đạt chuẩn ✓'
        : 'Cần ôn tập thêm 📚';

      const topicRows = Object.entries(lastResult.byTopic || {}).map(([t, st]) => {
        const pct = st.total ? Math.round((st.right / st.total) * 100) : 0;
        const barColor = pct >= 80 ? 'var(--emerald)' : (pct >= 50 ? 'var(--amber)' : 'var(--rose)');
        return `
          <div class="rex-topic-row">
            <div class="flex justify-between text-sm mb-1">
              <span>${esc(TOPIC_LABELS[t] || t)}</span>
              <strong>${st.right}/${st.total} (${pct}%)</strong>
            </div>
            <div class="rex-topic-track"><div class="rex-topic-fill" style="width:${pct}%;background:${barColor}"></div></div>
          </div>`;
      }).join('');

      const filteredQs = qs.filter(q => {
        const chosen = lastResult.answers[q.id];
        const isRight = chosen === q.correct;
        const isFl = !!(lastResult.flags && lastResult.flags[q.id]) || ExamFlags.has(q.id);
        if (reviewFilter === 'wrong') return !isRight;
        if (reviewFilter === 'right') return isRight;
        if (reviewFilter === 'flagged') return isFl;
        return true;
      });

      const wrongQuestions = qs.filter(q => lastResult.answers[q.id] !== q.correct);

      body.innerHTML = `
        <div class="rex-result-wrap">
          <div class="rex-score-hero">
            <div class="rex-score-big">${lastResult.score10}<span class="rex-score-denom">/10</span></div>
            <div style="flex:1;min-width:220px">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="badge badge-emerald" style="font-size:13px">${gradeLabel}</span>
                ${lastResult.autoSubmitted ? '<span class="badge badge-rose">⏱ Tự động nộp khi hết giờ</span>' : ''}
              </div>
              <div class="flex flex-wrap gap-2">
                <span class="badge badge-emerald">✓ Đúng: ${lastResult.right}</span>
                <span class="badge badge-rose">✕ Sai: ${lastResult.wrong}</span>
                <span class="badge badge-amber">○ Bỏ trống: ${lastResult.skipped}</span>
                <span class="badge badge-cyan">⏱ Thời gian: ${fmtTime(lastResult.elapsedSec)}</span>
              </div>
              <div class="flex flex-wrap gap-2 mt-3">
                ${wrongQuestions.length ? `<button type="button" class="btn btn-amber btn-sm" id="rex-flag-all-wrong-btn">🚩 Lưu ${wrongQuestions.length} câu sai vào Kho ôn tập</button>` : ''}
                <button type="button" class="btn btn-primary btn-sm" id="rex-retake-btn">↺ Thi lại đề này</button>
              </div>
            </div>
          </div>

          <div class="rex-section">
            <h4>📊 Phân tích Độ chính xác theo từng Chuyên đề Kiến trúc Máy tính</h4>
            <div class="rex-topic-grid">${topicRows}</div>
          </div>

          <div class="rex-section">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h4>🔍 Xem lại Lời giải Chi tiết (${filteredQs.length}/${qs.length} câu)</h4>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-sm ${reviewFilter === 'all' ? 'btn-primary' : ''}" data-rev-filter="all">Tất cả (${qs.length})</button>
                <button type="button" class="btn btn-sm ${reviewFilter === 'wrong' ? 'btn-rose' : ''}" data-rev-filter="wrong">Câu sai/bỏ (${wrongQuestions.length})</button>
                <button type="button" class="btn btn-sm ${reviewFilter === 'right' ? 'btn-emerald' : ''}" data-rev-filter="right">Câu đúng (${lastResult.right})</button>
                <button type="button" class="btn btn-sm ${reviewFilter === 'flagged' ? 'btn-amber' : ''}" data-rev-filter="flagged">Đã gắn cờ</button>
              </div>
            </div>

            <div class="rex-review-list">
              ${filteredQs.map((q) => {
                const origIdx = qs.indexOf(q);
                const chosen = lastResult.answers[q.id];
                const isRight = chosen === q.correct;
                const isSavedFlag = ExamFlags.has(q.id);
                return `
                  <div class="rex-review-card ${isRight ? 'is-right' : 'is-wrong'}">
                    <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="badge ${isRight ? 'badge-emerald' : 'badge-rose'}">Câu ${origIdx + 1}: ${isRight ? '✓ Đúng' : (chosen === undefined ? '○ Bỏ trống' : '✕ Sai')}</span>
                        <span class="badge badge-violet">${esc(TOPIC_LABELS[q.topic] || q.topic)}</span>
                        <span class="text-sm text-muted">${esc(q.source)}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <button type="button" class="btn btn-sm ${isSavedFlag ? 'btn-amber' : ''}" data-rev-flag="${esc(q.id)}">${isSavedFlag ? '🚩 Đã lưu cờ' : '🏳 Lưu vào Kho'}</button>
                        <button type="button" class="btn btn-sm btn-emerald" data-rev-sim="${esc(q.id)}">🔬 Xem mô phỏng</button>
                      </div>
                    </div>
                    <div class="fw-700 mb-2">${esc(q.title)}</div>
                    <div class="mb-2">${fmtMd(q.prompt)}${q.code && !String(q.prompt || '').includes('```') ? `<pre><code>${esc(q.code)}</code></pre>` : ''}</div>
                    <div class="rex-rev-choices">
                      ${(q.choices || []).map((ch, ci) => {
                        const cls = ci === q.correct ? 'is-correct' : (ci === chosen ? 'is-wrong-pick' : '');
                        return `<div class="rex-rev-choice ${cls}"><strong>${LETTERS[ci]}.</strong> ${fmtMd(ch)}</div>`;
                      }).join('')}
                    </div>
                    <div class="explanation-box mt-2">
                      <strong>Đáp án đúng: ${LETTERS[q.correct]}</strong>
                      <div class="mt-1">${fmtMd(q.explanation)}</div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        </div>`;

      $('rex-flag-all-wrong-btn')?.addEventListener('click', (e) => {
        const added = ExamFlags.addMany(wrongQuestions, 'exam_wrong');
        e.currentTarget.textContent = added > 0 ? `✓ Đã lưu thêm ${added} câu vào Kho!` : '✓ Các câu sai đã có sẵn trong Kho';
        renderTopbar();
      });

      $('rex-retake-btn')?.addEventListener('click', () => {
        const { mockPapers, officialPapers } = getExamCatalog();
        const found = [...mockPapers, ...officialPapers].find(p => p.id === lastResult.paperId);
        if (found) startPaper(found);
        else { view = 'launcher'; render(); }
      });

      body.querySelectorAll('[data-rev-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          reviewFilter = btn.dataset.revFilter;
          renderResult();
        });
      });

      body.querySelectorAll('[data-rev-flag]').forEach(btn => {
        btn.addEventListener('click', () => {
          const q = qMap[btn.dataset.revFlag];
          if (q) { ExamFlags.toggle(q, 'review'); renderTopbar(); renderResult(); }
        });
      });

      body.querySelectorAll('[data-rev-sim]').forEach(btn => {
        btn.addEventListener('click', () => jumpToTab2Question(btn.dataset.revSim));
      });
    }

    function renderArchive() {
      const qMap = getAllQuestionsMap();
      const map = ExamFlags.getAll();
      const entries = Object.values(map).filter(item => {
        if (!qMap[item.id]) return false;
        if (archiveFilter === 'official') return !item.isGeminiMock;
        if (archiveFilter === 'gemini') return !!item.isGeminiMock;
        return true;
      }).sort((a, b) => String(b.flaggedAt || '').localeCompare(String(a.flaggedAt || '')));

      body.innerHTML = `
        <div class="rex-launcher-wrap">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm ${archiveFilter === 'all' ? 'btn-primary' : ''}" data-arc-filter="all">Tất cả (${ExamFlags.count()})</button>
              <button type="button" class="btn btn-sm ${archiveFilter === 'official' ? 'btn-emerald' : ''}" data-arc-filter="official">Đề thật HCMUT</button>
              <button type="button" class="btn btn-sm ${archiveFilter === 'gemini' ? 'btn-violet' : ''}" data-arc-filter="gemini">✨ Đề Gemini</button>
            </div>
            <div class="flex flex-wrap gap-2">
              ${entries.length ? `<button type="button" class="btn btn-sm btn-amber" id="rex-arc-quiz-btn">▶ Thi thử ${entries.length} câu đang lọc</button>` : ''}
              ${ExamFlags.count() ? `<button type="button" class="btn btn-sm btn-rose" id="rex-arc-clear-btn">🗑 Xóa toàn bộ cờ</button>` : ''}
            </div>
          </div>

          ${entries.length === 0 ? `
            <div class="card" style="text-align:center;padding:36px 20px">
              <div style="font-size:34px;margin-bottom:8px">🚩</div>
              <h4>Chưa có câu hỏi nào trong Kho gắn cờ</h4>
              <p class="text-sm text-muted mt-2">Bạn có thể bấm nút <strong>🏳 Gắn cờ</strong> ở bất kỳ câu hỏi nào trong Tab 2 hoặc sau khi nộp bài trong Phòng Thi thật CBT để lưu lại đây kèm ghi chú cá nhân!</p>
            </div>
          ` : `
            <div class="rex-review-list">
              ${entries.map(item => {
                const q = qMap[item.id];
                return `
                  <div class="rex-review-card">
                    <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="badge badge-violet">${esc(TOPIC_LABELS[q.topic] || q.topic)}</span>
                        <span class="badge ${item.isGeminiMock ? 'badge-amber' : 'badge-cyan'}">${esc(q.source)}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <button type="button" class="btn btn-sm btn-emerald" data-arc-open="${esc(q.id)}">🔬 Mở Tab 2 &amp; Mô phỏng</button>
                        <button type="button" class="btn btn-sm btn-rose" data-arc-rm="${esc(q.id)}">✕ Bỏ cờ</button>
                      </div>
                    </div>
                    <div class="fw-700 mb-2">${esc(q.title)}</div>
                    <div class="mb-2">${fmtMd(q.prompt)}${q.code && !String(q.prompt || '').includes('```') ? `<pre><code>${esc(q.code)}</code></pre>` : ''}</div>
                    <details class="slide-ex-answer mb-2">
                      <summary>👁 Xem đáp án (${LETTERS[q.correct]}) &amp; giải thích</summary>
                      <div class="mt-2">${fmtMd(q.explanation)}</div>
                    </details>
                    <label class="text-sm text-muted">📝 Ghi chú ôn tập cá nhân (tự động lưu):</label>
                    <textarea class="rex-note-input mt-1" rows="2" data-arc-note="${esc(q.id)}" placeholder="Ghi lại lỗi sai hay mẹo nhớ của riêng bạn cho câu này...">${esc(item.note || '')}</textarea>
                  </div>`;
              }).join('')}
            </div>`}
        </div>`;

      body.querySelectorAll('[data-arc-filter]').forEach(btn => {
        btn.addEventListener('click', () => { archiveFilter = btn.dataset.arcFilter; renderArchive(); });
      });
      body.querySelectorAll('[data-arc-open]').forEach(btn => {
        btn.addEventListener('click', () => jumpToTab2Question(btn.dataset.arcOpen));
      });
      body.querySelectorAll('[data-arc-rm]').forEach(btn => {
        btn.addEventListener('click', () => {
          ExamFlags.remove(btn.dataset.arcRm);
          renderTopbar();
          renderArchive();
        });
      });
      body.querySelectorAll('[data-arc-note]').forEach(ta => {
        ta.addEventListener('input', () => ExamFlags.setNote(ta.dataset.arcNote, ta.value));
      });
      $('rex-arc-quiz-btn')?.addEventListener('click', () => {
        const qs = entries.map(e => qMap[e.id]).filter(Boolean);
        if (!qs.length) return;
        startPaper({
          id: 'flagged_filtered',
          group: 'custom',
          name: `🚩 Ôn lại ${qs.length} câu gắn cờ`,
          durationMin: Math.max(10, Math.round(qs.length * 2)),
          questions: qs
        });
      });
      $('rex-arc-clear-btn')?.addEventListener('click', () => {
        if (global.confirm('Xóa toàn bộ các câu hỏi đã gắn cờ và ghi chú?')) {
          ExamFlags.clear();
          renderTopbar();
          renderArchive();
        }
      });
    }

    function render() {
      renderTopbar();
      if (view === 'launcher') renderLauncher();
      else if (view === 'exam') renderActiveExam();
      else if (view === 'result') renderResult();
      else if (view === 'archive') renderArchive();
    }

    $('rex-resume-btn')?.addEventListener('click', () => {
      if (activeSession) {
        activeSession.paused = false;
        persistActiveSession();
      }
      if (pauseShield) pauseShield.style.display = 'none';
    });

    // Keyboard shortcuts inside CBT Exam
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        if (view !== 'exam') closeOverlay();
        return;
      }
      if (view === 'exam' && activeSession && !activeSession.paused) {
        const qid = activeSession.qIds[activeSession.currentIdx];
        if (e.key === 'ArrowRight' && activeSession.currentIdx < activeSession.qIds.length - 1) {
          e.preventDefault(); activeSession.currentIdx++; renderActiveExam();
        } else if (e.key === 'ArrowLeft' && activeSession.currentIdx > 0) {
          e.preventDefault(); activeSession.currentIdx--; renderActiveExam();
        } else if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          activeSession.answers[qid] = Number(e.key) - 1;
          persistActiveSession();
          renderTopbar();
          renderActiveExam();
        } else if (e.key.toLowerCase() === 'f') {
          e.preventDefault();
          if (activeSession.flags[qid]) delete activeSession.flags[qid];
          else activeSession.flags[qid] = true;
          persistActiveSession();
          renderActiveExam();
        }
      }
    });

    injectLaunchButtons(() => openOverlay('launcher'), () => openOverlay('archive'));

    const persistOnLeave = () => {
      if (view === 'exam' && activeSession) {
        persistActiveSession();
      }
    };
    window.addEventListener('pagehide', persistOnLeave);
    window.addEventListener('beforeunload', persistOnLeave);

    function getState() {
      return {
        open: isOpen,
        view
      };
    }

    function restoreState(st) {
      if (!st || typeof st !== 'object' || !st.open) return;
      if (st.view === 'exam') {
        const saved = readJson(ACTIVE_KEY, null);
        if (saved && Array.isArray(saved.qIds) && saved.qIds.length) {
          isOpen = true;
          overlay.classList.add('open');
          document.body.classList.add('rex-open');
          resumeSavedSession();
          return;
        }
      }
      openOverlay(st.view === 'archive' ? 'archive' : 'launcher');
    }

    function getContextInfo() {
      if (!isOpen) return null;
      if (view === 'exam') {
        return {
          badge: `⏱ Thi thử CBT (Chế độ nghiêm ngặt)`,
          summary: `Người dùng đang ở trong phòng THI THỬ CBT CÓ TÍNH GIỜ (nghiêm ngặt chống lộ đáp án). Tuyệt đối KHÔNG giải đề hoặc lộ đáp án trực tiếp cho câu hỏi thi hiện tại.`
        };
      }
      if (view === 'result' && lastResult) {
        const qMap = getAllQuestionsMap();
        const wrongList = (lastResult.qIds || [])
          .map(id => qMap[id])
          .filter(q => q && lastResult.answers[q.id] !== q.correct)
          .slice(0, 8)
          .map((q, i) => `${i + 1}. [${q.source}] ${q.title} (Chọn: ${LETTERS[lastResult.answers[q.id]] ?? 'bỏ trống'}, Đúng: ${LETTERS[q.correct]})`);
        return {
          badge: `🏆 Kết quả thi thử: ${lastResult.score10}/10 (${lastResult.right}/${lastResult.total})`,
          summary: `Người dùng đang xem KẾT QUẢ BÀI THI THỬ (${lastResult.paperName}): ${lastResult.score10}/10 (${lastResult.right}/${lastResult.total}).\nCác câu làm sai tiêu biểu:\n${wrongList.join('\n') || 'Không có câu sai!'}`
        };
      }
      if (view === 'archive') {
        const flagged = ExamFlags.list().slice(0, 8).map((f, i) => `${i + 1}. [${f.source || ''}] ${f.title || f.id}${f.note ? ' — Ghi chú: ' + f.note : ''}`);
        return {
          badge: `🚩 Kho câu gắn cờ (${ExamFlags.count()} câu)`,
          summary: `Người dùng đang xem KHO CÂU GẮN CỜ ÔN LẠI:\n${flagged.join('\n') || 'Chưa có câu nào.'}`
        };
      }
      return {
        badge: `⏱ Phòng Thi thử CBT (Chọn đề)`,
        summary: `Người dùng đang ở màn hình chọn đề thi thử CBT.`
      };
    }

    Object.assign(global.RealExamUI, {
      openLauncher: () => openOverlay('launcher'),
      openArchive: () => openOverlay('archive'),
      close: closeOverlay,
      getState,
      restoreState,
      getContextInfo
    });
  }

  global.RealExamUI = { init, getState: () => null, restoreState: () => {}, getContextInfo: () => null };
})(window);
