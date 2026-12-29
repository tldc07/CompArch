/* ==========================================================================
   Fullscreen Interactive Lecture Studio Controller (Từ Gốc Tới Ngọn)
   Supports 4 seamlessly integrated learning modes per module (9 Modules):
     1. 'lesson'     — 5 Guided Steps + Synchronized Live CPU/Cache Simulators
     2. 'tips'       — 18 Interactive SVG Visual Cheat Diagrams & Exam Traps
     3. 'practice'   — 18 MIPS-32 Assembly Exercises (90 Testcases Run & Check)
     4. 'challenges' — 27 Optional Advanced Architecture & Hardware Challenges
   + Progress Tree SVG shortcut & live bottom-right Gemini AI Drawer context!
   Zero-build, 100% file:// safe IIFE exposing window.LectureStudio.
   ========================================================================== */

(function (global) {
  'use strict';

  const PROGRESS_KEY = 'hcmut_cpu_sim_lecture_progress_v1';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return (raw && typeof raw === 'object') ? raw : {};
    } catch {
      return {};
    }
  }

  function saveProgress(prog) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(prog)); } catch {}
  }

  function initLectureStudio() {
    const LD = global.LectureData;
    const GT = global.GeminiTutor;
    const Bridge = global.AppBridge;
    const overlay = $('lecture-overlay');
    if (!LD || !GT || !Bridge || !overlay) return;

    const moduleSelect = $('lec-module-select');
    const progressBadge = $('lec-progress-badge');
    const railEl = $('lec-step-rail');
    const railFill = $('lec-rail-fill');
    const stageEl = overlay.querySelector('.lec-stage');
    const lessonPane = $('lec-lesson-content');
    const spotlightEl = $('lec-sim-spotlight');
    const prevBtn = $('lec-prev-btn');
    const nextBtn = $('lec-next-btn');
    const stepStatusEl = $('lec-step-status');
    const gotoLabBtn = $('lec-goto-lab-btn');
    const resetSimBtn = $('lec-reset-sim-btn');
    const askSimBtn = $('lec-ask-sim-btn');
    const mipsBtn = $('lec-mips-btn');
    const closeBtn = $('lec-close-btn');
    const ptBtn = $('lec-pt-btn');

    // Create dedicated workspace container for Tips / MIPS Practice / Challenges right beside .lec-stage
    let altStage = $('lec-alt-stage');
    if (!altStage && stageEl && stageEl.parentElement) {
      altStage = document.createElement('div');
      altStage.id = 'lec-alt-stage';
      altStage.className = 'lec-alt-stage';
      altStage.style.display = 'none';
      stageEl.parentElement.insertBefore(altStage, stageEl.nextSibling);
    }

    let isOpen = false;
    let currentModuleId = LD.MODULES[0].id;
    let currentMode = 'lesson'; // 'lesson' | 'tips' | 'practice' | 'challenges'
    let currentStepIdx = 0;
    let currentPracticeIdx = 0;
    let currentTipModes = {}; // tipId -> modeId
    let lastPracticeRun = null; // { problemId, code, result }
    let progress = loadProgress();
    let sideViz = null;

    if (moduleSelect) {
      moduleSelect.innerHTML = LD.MODULES.map(m =>
        `<option value="${m.id}">${esc(m.shortTitle)} (${m.steps.length} bước)</option>`
      ).join('');
      moduleSelect.addEventListener('change', () => {
        currentModuleId = moduleSelect.value;
        currentStepIdx = 0;
        currentPracticeIdx = 0;
        lastPracticeRun = null;
        renderCurrentView(true);
      });
    }

    function markStepVisited(modId, stepIdx) {
      if (!Array.isArray(progress[modId])) progress[modId] = [];
      if (!progress[modId].includes(stepIdx)) {
        progress[modId].push(stepIdx);
        saveProgress(progress);
        if (global.ProgressTreeUI && typeof global.ProgressTreeUI.refresh === 'function') {
          global.ProgressTreeUI.refresh();
        }
      }
    }

    function getTotalStats() {
      let total = 0, done = 0;
      LD.MODULES.forEach(m => {
        total += m.steps.length;
        const arr = Array.isArray(progress[m.id]) ? progress[m.id] : [];
        done += arr.filter(i => i >= 0 && i < m.steps.length).length;
      });
      return { done, total };
    }

    function ensureSideViz() {
      if (!sideViz && Bridge.createSideVisualizer) {
        sideViz = Bridge.createSideVisualizer('lec');
      }
      return sideViz;
    }

    function getCurrentModuleAndStep() {
      const mod = LD.getModuleById(currentModuleId);
      const idx = Math.max(0, Math.min(mod.steps.length - 1, currentStepIdx));
      currentStepIdx = idx;
      return { mod, step: mod.steps[idx], idx };
    }

    /* -------------------- TOP RAIL (5 STEPS + 3 EXTRA MODE TABS) -------------------- */
    function renderRail(mod, idx) {
      if (moduleSelect) moduleSelect.value = mod.id;
      const stats = getTotalStats();
      if (progressBadge) {
        progressBadge.textContent = `Tiến độ: ${stats.done}/${stats.total} bước`;
      }
      if (railFill) {
        const pct = currentMode === 'lesson' ? Math.round(((idx + 1) / mod.steps.length) * 100) : 100;
        railFill.style.width = `${pct}%`;
      }
      if (!railEl) return;

      const visited = Array.isArray(progress[mod.id]) ? progress[mod.id] : [];
      const VT = global.CAVisualTips;
      const MP = global.MIPSPracticeExercises;
      const CH = global.CAChallengesData;

      const modTips = VT ? VT.getByModule(mod.id) : [];
      const viewedTips = VT ? VT.getViewedSet() : new Set();
      const tipsDoneCnt = modTips.filter(t => viewedTips.has(t.id)).length;

      const modProbs = MP ? MP.getByModule(mod.id) : [];
      const solvedProbs = MP ? MP.getSolvedSet() : new Set();
      const probsDoneCnt = modProbs.filter(p => solvedProbs.has(p.id)).length;

      const modChs = CH ? CH.getByModule(mod.id) : [];
      const solvedChs = CH ? CH.getSolvedSet() : new Set();
      const chsDoneCnt = modChs.filter(c => solvedChs.has(c.id)).length;

      const stepPills = mod.steps.map((s, i) => {
        const ph = LD.PHASES[s.phase] || LD.PHASES.foundation;
        const isCur = currentMode === 'lesson' && i === idx;
        const isDone = visited.includes(i) && !isCur;
        return `
          <button type="button" class="lec-rail-pill ${isCur ? 'active' : ''} ${isDone ? 'done' : ''}" data-lec-step="${i}" title="${esc(s.title)}">
            <span class="lec-rail-num">${isDone ? '✓' : (i + 1)}</span>
            <span class="lec-rail-text">${esc(ph.label.replace(/^[^\s]+\s+\d+\.\s*/, ''))}</span>
          </button>`;
      }).join('');

      const extraPills = `
        <span class="lec-rail-sep" aria-hidden="true"></span>
        ${modTips.length ? `
          <button type="button" class="lec-rail-pill lec-mode-pill ${currentMode === 'tips' ? 'active' : ''} ${tipsDoneCnt === modTips.length ? 'done' : ''}" data-lec-mode="tips" title="Mẹo đọc nhanh & Sơ đồ SVG trực quan">
            <span>💡 Mẹo SVG (${tipsDoneCnt}/${modTips.length})</span>
          </button>` : ''}
        ${modProbs.length ? `
          <button type="button" class="lec-rail-pill lec-mode-pill ${currentMode === 'practice' ? 'active' : ''} ${probsDoneCnt === modProbs.length ? 'done' : ''}" data-lec-mode="practice" title="Thực hành viết & tối ưu MIPS-32 có Run & Check tự động">
            <span>💻 Thực hành MIPS (${probsDoneCnt}/${modProbs.length})</span>
          </button>` : ''}
        ${modChs.length ? `
          <button type="button" class="lec-rail-pill lec-mode-pill ${currentMode === 'challenges' ? 'active' : ''} ${chsDoneCnt === modChs.length ? 'done' : ''}" data-lec-mode="challenges" title="Thử thách thiết kế & tự luận nâng cao (Tùy chọn)">
            <span>🚀 Nâng cao (${chsDoneCnt}/${modChs.length})</span>
          </button>` : ''}
      `;

      railEl.innerHTML = stepPills + extraPills;
      railEl.querySelectorAll('[data-lec-step]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentMode = 'lesson';
          currentStepIdx = Number(btn.dataset.lecStep);
          renderCurrentView(true);
        });
      });
      railEl.querySelectorAll('[data-lec-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentMode = btn.dataset.lecMode;
          renderCurrentView(true);
        });
      });
    }

    /* -------------------- MODE 1: GUIDED LESSON + LIVE SIM -------------------- */
    function renderLessonView(scrollTop) {
      if (stageEl) stageEl.style.display = '';
      if (altStage) altStage.style.display = 'none';

      const { mod, step, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      markStepVisited(mod.id, idx);
      renderRail(mod, idx);

      if (lessonPane) {
        const ph = LD.PHASES[step.phase] || LD.PHASES.foundation;
        const objectivesHTML = idx === 0 && Array.isArray(mod.objectives) ? `
          <details class="lec-objectives" open>
            <summary>🎯 Mục tiêu của ${esc(mod.shortTitle)} (${esc(mod.duration)})</summary>
            <ul>
              ${mod.objectives.map(o => `<li>${GT.formatMarkdown(o)}</li>`).join('')}
            </ul>
          </details>` : '';

        const isProseNote = !!(step.codeBlock && (!step.codeBlock.lang || step.codeBlock.lang === 'text'));
        const codeHTML = step.codeBlock ? (isProseNote ? `
          <div class="lec-note-card">
            <div class="lec-note-head">
              <div class="flex flex-wrap items-center gap-2" style="min-width:0">
                <span class="badge badge-cyan">${esc(step.codeBlock.badge || '📝 Minh họa & Giải mẫu')}</span>
                <strong class="lec-note-title">${esc(step.codeBlock.title)}</strong>
              </div>
              <button type="button" class="btn btn-sm btn-primary" id="lec-ask-code-btn">✨ Hỏi Gemini về phần này</button>
            </div>
            <div class="lec-note-body">${GT.formatMarkdown(step.codeBlock.code)}</div>
          </div>` : `
          <div class="lec-code-card">
            <div class="lec-code-head">
              <div class="flex flex-wrap items-center gap-2" style="min-width:0">
                <span class="badge badge-emerald">${esc((step.codeBlock.lang || 'code').toUpperCase())}</span>
                <strong class="lec-code-title">${esc(step.codeBlock.title)}</strong>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" class="btn btn-sm" id="lec-copy-code-btn">📋 Copy</button>
                <button type="button" class="btn btn-sm btn-primary" id="lec-ask-code-btn">✨ Hỏi Gemini về code này</button>
              </div>
            </div>
            <pre class="lec-code-pre"><code>${esc(step.codeBlock.code)}</code></pre>
          </div>`) : '';

        const checkpointHTML = step.checkpoint ? `
          <div class="lec-checkpoint">
            <div class="lec-checkpoint-head">
              <strong>🧠 Tự kiểm tra nhanh trước khi qua bước tiếp theo</strong>
              <button type="button" class="btn btn-sm" id="lec-ask-step-btn">✨ Hỏi sâu hơn với Gemini</button>
            </div>
            <div class="lec-checkpoint-q">${GT.formatMarkdown(step.checkpoint.question)}</div>
            <details class="slide-ex-answer">
              <summary>👁 Xem đáp án &amp; giải thích chi tiết</summary>
              <div class="mt-2">${GT.formatMarkdown(step.checkpoint.answer)}</div>
            </details>
          </div>` : '';

        const nextStepCTA = idx === mod.steps.length - 1 ? `
          <div class="lec-practice-cta mt-3">
            <div>
              <strong>🎯 Hoàn tất lý thuyết ${esc(mod.shortTitle)}!</strong>
              <div class="text-sm text-muted">Củng cố ngay bằng Mẹo đọc nhanh SVG hoặc Thực hành viết MIPS-32 chấm tự động:</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-amber" id="lec-cta-tips">💡 Xem Mẹo SVG</button>
              <button type="button" class="btn btn-sm btn-emerald" id="lec-cta-mips">💻 Thực hành MIPS</button>
            </div>
          </div>` : '';

        lessonPane.innerHTML = `
          <div class="lec-meta-row">
            <span class="badge badge-violet">${esc(mod.chapter)}</span>
            <span class="badge ${ph.badgeCls}">${esc(ph.label)}</span>
            <span class="badge badge-cyan">Bước ${idx + 1} / ${mod.steps.length}</span>
          </div>
          <h2 class="lec-step-title">${esc(step.title)}</h2>
          <p class="lec-mod-subtitle">${esc(mod.subtitle)}</p>
          ${objectivesHTML}
          <div class="lec-connection">
            <div class="lec-connection-label">🔗 Kết nối mạch tư duy</div>
            <div>${GT.formatMarkdown(step.connection)}</div>
          </div>
          <div class="lec-narrative">${GT.formatMarkdown(step.narrative)}</div>
          ${codeHTML}
          ${checkpointHTML}
          ${nextStepCTA}
        `;

        if (scrollTop) {
          const leftWrap = $('lec-lesson-scroll');
          if (leftWrap) leftWrap.scrollTop = 0;
        }

        $('lec-copy-code-btn')?.addEventListener('click', (e) => {
          if (step.codeBlock?.code && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(step.codeBlock.code).catch(() => {});
          }
          const btn = e.currentTarget;
          const orig = btn.textContent;
          btn.textContent = '✓ Đã copy';
          setTimeout(() => { btn.textContent = orig; }, 1100);
        });
        $('lec-ask-code-btn')?.addEventListener('click', () => {
          if (Bridge.openAiDrawerWithPrompt) {
            const promptText = isProseNote
              ? `Hãy giải thích rõ hơn từng bước trong mục "${step.codeBlock.title}" của bước giảng "${step.title}" và chỉ rõ nó liên hệ thế nào với mô phỏng bên phải!`
              : `Hãy giải thích chi tiết từng dòng đoạn code "${step.codeBlock.title}" trong bước giảng "${step.title}" và chỉ rõ nó liên hệ thế nào với mô phỏng bên phải!`;
            Bridge.openAiDrawerWithPrompt(promptText);
          }
        });
        $('lec-ask-step-btn')?.addEventListener('click', () => {
          if (Bridge.openAiDrawerWithPrompt) {
            Bridge.openAiDrawerWithPrompt(`Mình đang học "${mod.shortTitle} — Bước ${idx + 1}: ${step.title}". Hãy giải thích lại thật dễ hiểu bằng ví dụ trực quan và nhấn mạnh những điểm dễ nhầm lẫn!`);
          }
        });
        $('lec-cta-tips')?.addEventListener('click', () => { currentMode = 'tips'; renderCurrentView(true); });
        $('lec-cta-mips')?.addEventListener('click', () => { currentMode = 'practice'; renderCurrentView(true); });
      }

      if (spotlightEl) {
        spotlightEl.innerHTML = `
          <div class="lec-spotlight-label">👀 Quan sát &amp; Thao tác trực tiếp trên mô phỏng này:</div>
          <div>${GT.formatMarkdown(step.simSpotlight || '')}</div>
        `;
      }

      const viz = ensureSideViz();
      if (viz && step.simConfig) {
        viz.loadConfig({ ...step.simConfig });
      }

      updateFooterNav(mod, modIdx, idx);
      Bridge.notifyContext();
    }

    /* -------------------- MODE 2: INTERACTIVE SVG VISUAL TIPS -------------------- */
    function renderTipsView() {
      if (stageEl) stageEl.style.display = 'none';
      if (!altStage) return;
      altStage.style.display = 'block';

      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      const VT = global.CAVisualTips;
      const tips = VT ? VT.getByModule(mod.id) : [];

      tips.forEach(t => VT && VT.markViewed(t.id));
      renderRail(mod, idx);

      altStage.innerHTML = `
        <div class="lec-alt-inner">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <h2 class="lec-step-title" style="margin-bottom:4px">💡 Mẹo Đọc nhanh &amp; Sơ đồ SVG Trực quan — ${esc(mod.shortTitle)}</h2>
              <p class="text-sm text-muted">Sơ đồ tóm tắt tốc độ phòng thi giúp tránh các bẫy mất điểm phổ biến của môn CO2007/CO2008.</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-sm" id="lec-back-lesson-btn">◀ Quay lại Bài giảng</button>
              <button type="button" class="btn btn-sm btn-emerald" id="lec-goto-mips-btn">💻 Sang Thực hành MIPS →</button>
            </div>
          </div>

          <div class="vt-grid">
            ${tips.map(t => {
              const activeMode = currentTipModes[t.id] || (t.modes && t.modes[0] ? t.modes[0].id : null);
              return `
                <article class="vt-card" data-tip-id="${esc(t.id)}">
                  <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <span class="badge badge-amber">${esc(t.badge)}</span>
                    <button type="button" class="btn btn-sm btn-primary" data-tip-ask="${esc(t.id)}">✨ Hỏi Gemini mẹo này</button>
                  </div>
                  <h3 class="vt-title">${esc(t.title)}</h3>
                  <p class="text-sm text-muted mb-2">${esc(t.tagline)}</p>
                  ${t.modes ? `
                    <div class="vt-mode-bar mb-2">
                      ${t.modes.map(m => `<button type="button" class="btn btn-sm ${activeMode === m.id ? 'btn-primary' : ''}" data-tip-switch="${esc(t.id)}" data-tip-mode="${esc(m.id)}">${esc(m.label)}</button>`).join('')}
                    </div>` : ''}
                  <div class="vt-svg-stage">${t.renderSvg(activeMode)}</div>
                  <ul class="vt-rules mt-3">
                    ${(t.rules || []).map(r => `<li>${GT.formatMarkdown(r)}</li>`).join('')}
                  </ul>
                  ${t.trap ? `<div class="callout callout-rose mt-2 text-sm"><strong>⚠ Bẫy hay mất điểm:</strong> ${GT.formatMarkdown(t.trap)}</div>` : ''}
                </article>`;
            }).join('')}
          </div>
        </div>`;

      altStage.scrollTop = 0;
      if (VT && typeof VT.fitSvgTexts === 'function') {
        requestAnimationFrame(() => VT.fitSvgTexts(altStage));
      }
      $('lec-back-lesson-btn')?.addEventListener('click', () => { currentMode = 'lesson'; renderCurrentView(true); });
      $('lec-goto-mips-btn')?.addEventListener('click', () => { currentMode = 'practice'; renderCurrentView(true); });

      altStage.querySelectorAll('[data-tip-switch]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentTipModes[btn.dataset.tipSwitch] = btn.dataset.tipMode;
          renderTipsView();
        });
      });
      altStage.querySelectorAll('[data-tip-ask]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tip = tips.find(x => x.id === btn.dataset.tipAsk);
          if (tip && Bridge.openAiDrawerWithPrompt) {
            Bridge.openAiDrawerWithPrompt(`Hãy lấy thêm 1 ví dụ ngắn áp dụng mẹo "${tip.title}" và chỉ rõ cách tránh bẫy "${tip.trap}"!`);
          }
        });
      });

      updateFooterNav(mod, modIdx, idx);
      Bridge.notifyContext();
    }

    /* -------------------- MODE 3: MIPS-32 PRACTICE & RUN-CHECK IDE -------------------- */
    function renderPracticeView() {
      if (stageEl) stageEl.style.display = 'none';
      if (!altStage) return;
      altStage.style.display = 'block';

      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      const MP = global.MIPSPracticeExercises;
      const Runner = global.MIPSPracticeRunner;
      const probs = MP ? MP.getByModule(mod.id) : [];
      const solvedSet = MP ? MP.getSolvedSet() : new Set();

      if (!probs.length) {
        currentMode = 'lesson';
        renderLessonView(true);
        return;
      }

      currentPracticeIdx = Math.max(0, Math.min(probs.length - 1, currentPracticeIdx));
      const prob = probs[currentPracticeIdx];
      const savedDraft = MP.loadDraft(prob.id);
      const currentCode = savedDraft !== null ? savedDraft : prob.starter;
      const isSolved = solvedSet.has(prob.id);

      renderRail(mod, idx);

      altStage.innerHTML = `
        <div class="lec-alt-inner">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div class="flex flex-wrap items-center gap-2">
              ${probs.map((p, i) => `
                <button type="button" class="btn btn-sm ${i === currentPracticeIdx ? 'btn-primary' : ''}" data-prac-pick="${i}">
                  ${solvedSet.has(p.id) ? '✓ ' : ''}Bài ${i + 1}: ${esc(p.badge || p.title.slice(0, 22))}
                </button>`).join('')}
            </div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-sm" id="lec-back-lesson-btn">◀ Bài giảng</button>
              <button type="button" class="btn btn-sm btn-amber" id="lec-go-tips-btn">💡 Mẹo SVG</button>
            </div>
          </div>

          <div class="mp-split">
            <div class="mp-problem-card">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="badge badge-violet">${esc(prob.source)}</span>
                <span class="badge badge-cyan">${esc(prob.difficulty)}</span>
                ${prob.pipelineCheck ? `<span class="badge badge-rose">⚡ Kiểm tra Pipeline (≤ ${prob.pipelineCheck.maxStalls} Stall)</span>` : ''}
                ${isSolved ? `<span class="badge badge-emerald">✓ ĐÃ PASS 5/5</span>` : ''}
              </div>
              <h3 class="vt-title">${esc(prob.title)}</h3>
              <div class="lec-narrative mt-2">${GT.formatMarkdown(prob.prompt)}</div>

              <details class="slide-ex-answer mt-3">
                <summary>💡 Xem gợi ý hướng giải</summary>
                <div class="mt-2">${GT.formatMarkdown(prob.hint)}</div>
              </details>

              <div class="mt-3">
                <div class="text-sm fw-700 mb-2">🧪 Danh sách 5 Testcases tự động (chạy trên MIPSCore):</div>
                <div class="mp-tc-preview">
                  ${prob.testCases.map((tc, i) => `<div class="mp-tc-chip"><strong>#${i + 1}</strong> ${esc(tc.label)}</div>`).join('')}
                </div>
              </div>
            </div>

            <div class="mp-editor-card">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                <strong style="font-size:13.5px;color:var(--cyan)">⌨ Trình soạn thảo MIPS-32 Assembly</strong>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn btn-sm" id="mp-reset-btn" title="Khôi phục mã mẫu ban đầu">↺ Mã mẫu</button>
                  <button type="button" class="btn btn-sm btn-amber" id="mp-sol-btn" title="Nạp lời giải chuẩn vào trình soạn thảo">👁 Lời giải chuẩn</button>
                  <button type="button" class="btn btn-sm btn-primary" id="mp-ask-ai-btn">✨ Hỏi Gemini sửa lỗi</button>
                </div>
              </div>

              <textarea id="mp-code-textarea" rows="10">${esc(currentCode)}</textarea>

              <div class="flex items-center justify-between flex-wrap gap-2 mt-2">
                <button type="button" class="btn btn-emerald" id="mp-run-btn" style="font-weight:800">▶ Run &amp; Check (5 Testcases)</button>
                <span class="text-sm text-muted">Nhấn <code>Ctrl/⌘ + Enter</code> để chạy chấm tự động ngay</span>
              </div>

              <div id="mp-results-box" class="mt-3"></div>
            </div>
          </div>
        </div>`;

      altStage.scrollTop = 0;

      const ta = $('mp-code-textarea');
      let ideHandle = null;

      function executeRunCheck() {
        if (!ta || !Runner) return;
        const code = ta.value;
        MP.saveDraft(prob.id, code);
        const res = Runner.runExercise(prob, code);
        lastPracticeRun = { problemId: prob.id, title: prob.title, code, result: res };

        const box = $('mp-results-box');
        if (!box) return;

        if (res.ok) {
          MP.markSolved(prob.id);
          renderRail(mod, idx);
        }

        if (res.error) {
          box.innerHTML = `<div class="callout callout-rose"><strong>✕ Lỗi biên dịch / quy tắc:</strong> ${GT.formatMarkdown(res.error)}</div>`;
        } else {
          const pipeBanner = res.pipeSummary
            ? `<span class="badge ${res.pipeSummary.stalls <= (prob.pipelineCheck?.maxStalls ?? 99) ? 'badge-emerald' : 'badge-rose'}">Pipeline: ${res.pipeSummary.totalCycles} CC · ${res.pipeSummary.stalls} Stall</span>`
            : '';
          box.innerHTML = `
            <div class="mp-res-header ${res.ok ? 'is-pass' : 'is-fail'}">
              <strong>${res.ok ? '🎉 CHÚC MỪNG! PASS TẤT CẢ' : '⚠ CHƯA ĐẠT'} (${res.passed}/${res.total} Testcases)</strong>
              <div class="flex gap-2 flex-wrap">
                <span class="badge badge-cyan">${res.instCount} lệnh tĩnh</span>
                ${pipeBanner}
              </div>
            </div>
            <div class="mp-case-list mt-2">
              ${res.cases.map((c, ci) => `
                <div class="mp-case-row ${c.pass ? 'is-pass' : 'is-fail'}">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <strong>${c.pass ? '✓' : '✕'} #${ci + 1} · ${esc(c.label)}</strong>
                    <span class="badge ${c.pass ? 'badge-emerald' : 'badge-rose'}">${c.pass ? 'PASS' : 'FAIL'} · ${c.cycles} bước</span>
                  </div>
                  <div class="mp-case-meta mono">
                    <div><span class="text-muted">Input:</span> ${esc(c.inputDisplay)}</div>
                    <div><span class="text-muted">Mong đợi:</span> <span style="color:var(--emerald)">${esc(c.expectedDisplay)}</span></div>
                    <div><span class="text-muted">Thực tế:</span> <span style="color:${c.pass ? 'var(--cyan)' : 'var(--rose)'}">${esc(c.actualDisplay)}</span></div>
                    ${c.note ? `<div style="color:var(--rose);margin-top:3px">↳ ${esc(c.note)}</div>` : ''}
                  </div>
                </div>`).join('')}
            </div>`;
        }
        Bridge.notifyContext();
      }

      if (ta) {
        ta.addEventListener('input', () => MP.saveDraft(prob.id, ta.value));
        if (global.MIPSCodeIDE) {
          ideHandle = global.MIPSCodeIDE.enhance(ta, { onRun: executeRunCheck });
        }
      }

      $('mp-run-btn')?.addEventListener('click', executeRunCheck);
      $('mp-reset-btn')?.addEventListener('click', () => {
        if (!ta) return;
        ta.value = prob.starter;
        MP.saveDraft(prob.id, prob.starter);
        if (ideHandle) ideHandle.sync();
      });
      $('mp-sol-btn')?.addEventListener('click', () => {
        if (!ta) return;
        ta.value = prob.solution;
        MP.saveDraft(prob.id, prob.solution);
        if (ideHandle) ideHandle.sync();
        executeRunCheck();
      });
      $('mp-ask-ai-btn')?.addEventListener('click', () => {
        if (Bridge.openAiDrawerWithPrompt) {
          Bridge.openAiDrawerWithPrompt(`Mình đang làm bài thực hành MIPS "${prob.title}". Hãy xem đoạn mã hiện tại và kết quả test trong ngữ cảnh để gợi ý cách sửa/tối ưu mà chưa vội chép hết đáp án!`);
        }
      });

      altStage.querySelectorAll('[data-prac-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          currentPracticeIdx = Number(btn.dataset.pracPick);
          lastPracticeRun = null;
          renderPracticeView();
        });
      });
      $('lec-back-lesson-btn')?.addEventListener('click', () => { currentMode = 'lesson'; renderCurrentView(true); });
      $('lec-go-tips-btn')?.addEventListener('click', () => { currentMode = 'tips'; renderCurrentView(true); });

      updateFooterNav(mod, modIdx, idx);
      Bridge.notifyContext();
    }

    /* -------------------- MODE 4: OPTIONAL ADVANCED CHALLENGES -------------------- */
    function renderChallengesView() {
      if (stageEl) stageEl.style.display = 'none';
      if (!altStage) return;
      altStage.style.display = 'block';

      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      const CH = global.CAChallengesData;
      const list = CH ? CH.getByModule(mod.id) : [];
      const solved = CH ? CH.getSolvedSet() : new Set();

      renderRail(mod, idx);

      altStage.innerHTML = `
        <div class="lec-alt-inner">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <h2 class="lec-step-title" style="margin-bottom:4px">🚀 Thử thách Thiết kế &amp; Tự luận Nâng cao — ${esc(mod.shortTitle)}</h2>
              <p class="text-sm text-muted">Nhánh nâng cao tùy chọn (tách riêng với tiến độ Cơ bản): bài tập mở rộng Patterson &amp; Hennessy, thiết kế Datapath và thực hành mạch số Verilog / HDLBits.</p>
            </div>
            <button type="button" class="btn btn-sm" id="lec-back-lesson-btn">◀ Quay lại Bài giảng</button>
          </div>

          <div class="ch-list">
            ${list.map(c => {
              const isDone = solved.has(c.id);
              return `
                <article class="ch-card ${isDone ? 'is-done' : ''}">
                  <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <label class="ch-check-label">
                        <input type="checkbox" data-ch-toggle="${esc(c.id)}" ${isDone ? 'checked' : ''}>
                        <span>${isDone ? '✓ Đã chinh phục' : 'Đánh dấu hoàn thành'}</span>
                      </label>
                      <span class="badge badge-violet">#${c.num} · ${esc(c.tag)}</span>
                      <span class="badge ${c.difficulty === 'Nâng cao' ? 'badge-rose' : (c.difficulty === 'Trung bình' ? 'badge-amber' : 'badge-emerald')}">${esc(c.difficulty)}</span>
                      <span class="text-sm text-muted">${esc(c.source)}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      ${c.hdlUrl ? `<a href="${esc(c.hdlUrl)}" target="_blank" rel="noopener" class="btn btn-sm">🔗 HDLBits</a>` : ''}
                      <button type="button" class="btn btn-sm btn-primary" data-ch-ask="${esc(c.id)}">✨ Hỏi Gemini</button>
                    </div>
                  </div>
                  <h3 class="vt-title">${esc(c.title)}</h3>
                  <div class="mt-2">${GT.formatMarkdown(c.prompt)}</div>
                  <details class="slide-ex-answer mt-2">
                    <summary>💡 Xem gợi ý tư duy</summary>
                    <div class="mt-2">${GT.formatMarkdown(c.hint)}</div>
                  </details>
                  <details class="slide-ex-answer mt-2">
                    <summary>👁 Xem lời giải &amp; phân tích chuẩn</summary>
                    <div class="mt-2">${GT.formatMarkdown(c.solution)}</div>
                  </details>
                </article>`;
            }).join('')}
          </div>
        </div>`;

      altStage.scrollTop = 0;
      $('lec-back-lesson-btn')?.addEventListener('click', () => { currentMode = 'lesson'; renderCurrentView(true); });
      altStage.querySelectorAll('[data-ch-toggle]').forEach(cb => {
        cb.addEventListener('change', () => {
          if (CH) CH.toggleSolved(cb.dataset.chToggle);
          renderChallengesView();
        });
      });
      altStage.querySelectorAll('[data-ch-ask]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = list.find(x => x.id === btn.dataset.chAsk);
          if (item && Bridge.openAiDrawerWithPrompt) {
            Bridge.openAiDrawerWithPrompt(`Hãy thảo luận sâu và giải thích trực giác hơn về thử thách kiến trúc "${item.title}": ${item.prompt}`);
          }
        });
      });

      updateFooterNav(mod, modIdx, idx);
      Bridge.notifyContext();
    }

    function updateFooterNav(mod, modIdx, idx) {
      const prevMod = modIdx > 0 ? LD.MODULES[modIdx - 1] : null;
      const nextMod = modIdx < LD.MODULES.length - 1 ? LD.MODULES[modIdx + 1] : null;

      if (prevBtn) {
        if (currentMode !== 'lesson') {
          prevBtn.disabled = false;
          prevBtn.textContent = '◀ Quay lại Bước giảng';
        } else if (idx > 0) {
          prevBtn.disabled = false;
          prevBtn.textContent = '◀ Bước trước';
        } else if (prevMod) {
          prevBtn.disabled = false;
          prevBtn.textContent = `◀ Sang Bài ${prevMod.order}`;
        } else {
          prevBtn.disabled = true;
          prevBtn.textContent = '◀ Bước trước';
        }
      }

      if (nextBtn) {
        if (currentMode === 'lesson' && idx < mod.steps.length - 1) {
          nextBtn.disabled = false;
          nextBtn.textContent = 'Bước tiếp theo ▶';
        } else if (currentMode === 'lesson') {
          nextBtn.disabled = false;
          nextBtn.textContent = '💡 Mẹo SVG & Thực hành ▶';
        } else if (currentMode === 'tips') {
          nextBtn.disabled = false;
          nextBtn.textContent = '💻 Thực hành MIPS ▶';
        } else if (nextMod) {
          nextBtn.disabled = false;
          nextBtn.textContent = `Sang Bài ${nextMod.order}: ${nextMod.chapter} ▶`;
        } else {
          nextBtn.disabled = true;
          nextBtn.textContent = '✓ Hoàn thành 9/9 bài';
        }
      }

      if (stepStatusEl) {
        const modeLabel = currentMode === 'tips' ? 'Mẹo SVG'
          : (currentMode === 'practice' ? 'Thực hành MIPS'
          : (currentMode === 'challenges' ? 'Thử thách Nâng cao' : `Bước ${idx + 1}/${mod.steps.length}`));
        stepStatusEl.textContent = `Bài ${mod.order}/${LD.MODULES.length} · ${modeLabel}`;
      }
    }

    function renderCurrentView(scrollTop = true) {
      if (currentMode === 'tips') renderTipsView();
      else if (currentMode === 'practice') renderPracticeView();
      else if (currentMode === 'challenges') renderChallengesView();
      else renderLessonView(scrollTop);
      if (Bridge.scheduleSaveViewState) Bridge.scheduleSaveViewState();
    }

    function open(targetIdOrSubTab, stepIdx = 0, mode = 'lesson', practiceIdx = 0) {
      if (targetIdOrSubTab) {
        const found = LD.MODULES.find(m => m.id === targetIdOrSubTab || m.subTab === targetIdOrSubTab);
        if (found) currentModuleId = found.id;
      }
      currentMode = ['lesson', 'tips', 'practice', 'challenges'].includes(mode) ? mode : 'lesson';
      currentStepIdx = Math.max(0, Number(stepIdx) || 0);
      currentPracticeIdx = Math.max(0, Number(practiceIdx) || 0);
      isOpen = true;
      Bridge.lectureActive = true;
      if (Bridge.closeTheoryDrawer) Bridge.closeTheoryDrawer();
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lecture-open');
      renderCurrentView(true);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      Bridge.lectureActive = false;
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lecture-open');
      Bridge.notifyContext();
    }

    function getState() {
      return {
        open: isOpen,
        moduleId: currentModuleId,
        mode: currentMode,
        stepIdx: currentStepIdx,
        practiceIdx: currentPracticeIdx,
        lessonScroll: Math.round($('lec-lesson-scroll')?.scrollTop || 0),
        altScroll: Math.round($('lec-alt-stage')?.scrollTop || 0)
      };
    }

    function restoreState(st) {
      if (!st || typeof st !== 'object') return;
      if (!st.open) {
        if (isOpen) close();
        return;
      }
      open(st.moduleId, st.stepIdx || 0, st.mode || 'lesson', st.practiceIdx || 0);
      const applyScrolls = () => {
        if (st.lessonScroll > 0 && $('lec-lesson-scroll')) {
          $('lec-lesson-scroll').scrollTop = st.lessonScroll;
        }
        if (st.altScroll > 0 && $('lec-alt-stage')) {
          $('lec-alt-stage').scrollTop = st.altScroll;
        }
      };
      requestAnimationFrame(applyScrolls);
      setTimeout(applyScrolls, 100);
    }

    // Live Context Provider for Bottom-Right Gemini AI Drawer across ALL 4 modes!
    Bridge.providers['lecture'] = () => {
      const { mod, step, idx } = getCurrentModuleAndStep();
      if (currentMode === 'practice') {
        const MP = global.MIPSPracticeExercises;
        const probs = MP ? MP.getByModule(mod.id) : [];
        const prob = probs[currentPracticeIdx];
        const ta = $('mp-code-textarea');
        const userCode = ta ? ta.value : (prob && MP ? MP.getDraft(prob.id) : '');
        let runInfo = '\n[KẾT QUẢ RUN & CHECK]: Chưa bấm Run & Check.';
        if (lastPracticeRun && prob && lastPracticeRun.problemId === prob.id) {
          const r = lastPracticeRun.result || {};
          const caseLines = (r.cases || []).map((c, ci) =>
            `  #${ci + 1} ${c.label}: ${c.pass ? 'PASS' : 'FAIL'} (${c.cycles} bước) | Input: ${c.inputDisplay} | Mong đợi: ${c.expectedDisplay} | Thực tế: ${c.actualDisplay}${c.note ? ' | Lỗi: ' + c.note : ''}`
          ).join('\n');
          runInfo = `\n[KẾT QUẢ RUN & CHECK GẦN NHẤT]: ${r.passed}/${r.total} PASS (${r.instCount || 0} lệnh tĩnh)${r.error ? ' · Lỗi biên dịch/runtime: ' + r.error : ''}${caseLines ? '\nChi tiết từng testcase:\n' + caseLines : ''}`;
        }
        return {
          badge: `💻 Thực hành MIPS · Bài ${mod.order} (${currentPracticeIdx + 1}/${probs.length}): ${prob ? prob.title : mod.shortTitle}`,
          summary: [
            `[BÀI TẬP THỰC HÀNH MIPS-32 ĐANG LÀM — Lecture Studio]`,
            `Chuyên đề: ${mod.title} (${mod.chapter}) | Bài số: ${currentPracticeIdx + 1}/${probs.length} (${prob ? prob.id : ''})`,
            `Đề bài: ${prob ? prob.title + '\n' + prob.prompt : ''}`,
            prob && prob.hint ? `Gợi ý gốc của đề: ${prob.hint}` : '',
            `Mã MIPS sinh viên đang viết:\n\`\`\`mips\n${userCode}\n\`\`\``,
            runInfo
          ].filter(Boolean).join('\n')
        };
      }
      if (currentMode === 'tips') {
        const VT = global.CAVisualTips;
        const tips = VT ? VT.getByModule(mod.id) : [];
        return {
          badge: `💡 Mẹo SVG · Bài ${mod.order} (${mod.chapter})`,
          summary: `Người dùng đang xem MẸO ĐỌC NHANH & SƠ ĐỒ SVG TRỰC QUAN của ${mod.title}:\n${tips.map((t, i) => `${i + 1}. ${t.title}: ${t.tagline}${t.trap ? ' | Bẫy đề thi: ' + t.trap : ''}`).join('\n')}`
        };
      }
      if (currentMode === 'challenges') {
        const CH = global.CAChallengesData;
        const list = CH ? CH.getByModule(mod.id) : [];
        const solved = CH ? CH.getSolvedSet() : new Set();
        return {
          badge: `🚀 Thử thách Nâng cao · Bài ${mod.order} (${mod.chapter})`,
          summary: `Người dùng đang xem ${list.length} THỬ THÁCH THIẾT KẾ NÂNG CAO của ${mod.title}:\n` +
            list.map((c, i) => `${i + 1}. [${c.difficulty} · ${c.source}] ${c.title} (${solved.has(c.id) ? 'Đã xong' : 'Chưa xong'})\n   Đề bài: ${c.prompt}\n   Gợi ý: ${c.hint || ''}`).join('\n\n').slice(0, 3200)
        };
      }
      const vizInfo = sideViz ? sideViz.getContextInfo() : null;
      const codeSnippet = step.codeBlock
        ? `\n[${(!step.codeBlock.lang || step.codeBlock.lang === 'text') ? 'MỤC MINH HỌA / GIẢI MẪU' : 'ĐOẠN CODE TRONG BÀI GIẢNG'} — ${step.codeBlock.title}]\n${step.codeBlock.code}`
        : '';
      return {
        badge: `🎓 Bài ${mod.order}/${LD.MODULES.length} (${mod.chapter}) · Bước ${idx + 1}/${mod.steps.length}: ${step.title}`,
        summary: [
          `Người dùng đang ở CHẾ ĐỘ GIẢNG DẠY TOÀN MÀN HÌNH (Interactive Fullscreen Lecture Studio):`,
          `Chuyên đề: ${mod.title} (${mod.chapter})`,
          `Bước hiện tại: Bước ${idx + 1}/${mod.steps.length} — ${step.title}`,
          `Kết nối vấn đề: ${step.connection}`,
          `Nội dung bài giảng đang chiếu:\n${(step.narrative || '').slice(0, 1400)}`,
          codeSnippet,
          vizInfo ? `\n[MÔ PHỎNG TRỰC QUAN ĐANG HIỂN THỊ BÊN PHẢI]\n${vizInfo.summary}` : ''
        ].join('\n')
      };
    };

    Bridge.openLecture = (id, stepIdx = 0) => open(id, stepIdx, 'lesson');
    Bridge.openLectureMode = (id, mode = 'lesson', stepIdx = 0) => open(id, stepIdx, mode);
    Bridge.closeLecture = close;

    prevBtn?.addEventListener('click', () => {
      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      if (currentMode !== 'lesson') {
        currentMode = 'lesson';
        renderCurrentView(true);
      } else if (idx > 0) {
        currentStepIdx = idx - 1;
        renderCurrentView(true);
      } else if (modIdx > 0) {
        const pm = LD.MODULES[modIdx - 1];
        currentModuleId = pm.id;
        currentStepIdx = pm.steps.length - 1;
        renderCurrentView(true);
      }
    });

    nextBtn?.addEventListener('click', () => {
      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      if (currentMode === 'lesson' && idx < mod.steps.length - 1) {
        currentStepIdx = idx + 1;
        renderCurrentView(true);
      } else if (currentMode === 'lesson') {
        currentMode = 'tips';
        renderCurrentView(true);
      } else if (currentMode === 'tips') {
        currentMode = 'practice';
        renderCurrentView(true);
      } else if (modIdx < LD.MODULES.length - 1) {
        const nm = LD.MODULES[modIdx + 1];
        currentModuleId = nm.id;
        currentMode = 'lesson';
        currentStepIdx = 0;
        renderCurrentView(true);
      }
    });

    gotoLabBtn?.addEventListener('click', () => {
      const { mod } = getCurrentModuleAndStep();
      close();
      if (Bridge.switchMainTab) Bridge.switchMainTab('theory');
      if (Bridge.switchSubTab && mod.subTab) Bridge.switchSubTab(mod.subTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    resetSimBtn?.addEventListener('click', () => {
      const { step } = getCurrentModuleAndStep();
      const viz = ensureSideViz();
      if (viz && step.simConfig) viz.loadConfig({ ...step.simConfig });
    });

    askSimBtn?.addEventListener('click', () => {
      const { mod, step, idx } = getCurrentModuleAndStep();
      if (Bridge.openAiDrawerWithPrompt) {
        Bridge.openAiDrawerWithPrompt(`Hãy giải thích chi tiết những gì đang xảy ra trên cửa sổ mô phỏng bên phải ở "${mod.shortTitle} — Bước ${idx + 1}: ${step.title}" và chỉ rõ từng giá trị quan trọng!`);
      }
    });

    mipsBtn?.addEventListener('click', () => {
      if (Bridge.openMipsRef) Bridge.openMipsRef('');
    });

    $('lec-theme-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('theme-studio-btn')?.click();
    });

    ptBtn?.addEventListener('click', () => {
      if (global.ProgressTreeUI && typeof global.ProgressTreeUI.open === 'function') {
        global.ProgressTreeUI.open(currentModuleId);
      }
    });

    closeBtn?.addEventListener('click', close);

    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextBtn?.click();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevBtn?.click();
      } else if (e.key === 'Escape') {
        const aiOpen = document.body.classList.contains('drawer-open');
        const mrOpen = document.body.classList.contains('mips-ref-open');
        const ptOpen = document.body.classList.contains('pt-open');
        if (!aiOpen && !mrOpen && !ptOpen) close();
      }
    });

    $('td-open-lecture-bar-btn')?.addEventListener('click', () => {
      open(Bridge.activeSubTab || 'perf', 0, 'lesson');
    });

    // Direct launcher support (e.g., lecture-studio.html)
    if (document.body && document.body.dataset.autoOpenLecture === '1') {
      open(document.body.dataset.defaultSubtab || 'perf', 0, 'lesson');
    }

    global.LectureStudio.getState = getState;
    global.LectureStudio.restoreState = restoreState;
  }

  global.LectureStudio = {
    init: initLectureStudio,
    getState: () => null,
    restoreState: () => {}
  };
})(window);
