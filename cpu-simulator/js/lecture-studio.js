/* ==========================================================================
   Fullscreen Interactive Lecture Studio Controller
   Teaches all 9 Computer Architecture modules from first principles to mastery
   with synchronized live simulations, annotated code, checkpoints, progress
   persistence, and bottom-right collapsible Gemini AI Tutor Drawer.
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

    let isOpen = false;
    let currentModuleId = LD.MODULES[0].id;
    let currentStepIdx = 0;
    let progress = loadProgress(); // { [moduleId]: [0, 1, ...] }
    let sideViz = null;

    // Populate module dropdown
    if (moduleSelect) {
      moduleSelect.innerHTML = LD.MODULES.map(m =>
        `<option value="${m.id}">${esc(m.shortTitle)} (${m.steps.length} bước)</option>`
      ).join('');
      moduleSelect.addEventListener('change', () => {
        currentModuleId = moduleSelect.value;
        currentStepIdx = 0;
        renderStep(true);
      });
    }

    function markStepVisited(modId, stepIdx) {
      if (!Array.isArray(progress[modId])) progress[modId] = [];
      if (!progress[modId].includes(stepIdx)) {
        progress[modId].push(stepIdx);
        saveProgress(progress);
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

    function renderStep(scrollTop = true) {
      const { mod, step, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      markStepVisited(mod.id, idx);

      if (moduleSelect) moduleSelect.value = mod.id;

      // Update overall progress badge
      const stats = getTotalStats();
      if (progressBadge) {
        progressBadge.textContent = `Tiến độ: ${stats.done}/${stats.total} bước`;
      }

      // Render progress rail
      if (railFill) {
        railFill.style.width = `${Math.round(((idx + 1) / mod.steps.length) * 100)}%`;
      }
      if (railEl) {
        const visited = Array.isArray(progress[mod.id]) ? progress[mod.id] : [];
        railEl.innerHTML = mod.steps.map((s, i) => {
          const ph = LD.PHASES[s.phase] || LD.PHASES.foundation;
          const isCur = i === idx;
          const isDone = visited.includes(i) && !isCur;
          return `
            <button type="button" class="lec-rail-pill ${isCur ? 'active' : ''} ${isDone ? 'done' : ''}" data-lec-step="${i}" title="${esc(s.title)}">
              <span class="lec-rail-num">${isDone ? '✓' : (i + 1)}</span>
              <span class="lec-rail-text">${esc(ph.label.replace(/^[^\s]+\s+\d+\.\s*/, ''))}</span>
            </button>`;
        }).join('');
        railEl.querySelectorAll('[data-lec-step]').forEach(btn => {
          btn.addEventListener('click', () => {
            currentStepIdx = Number(btn.dataset.lecStep);
            renderStep(true);
          });
        });
      }

      // Render left narrative + annotated code + checkpoint
      if (lessonPane) {
        const ph = LD.PHASES[step.phase] || LD.PHASES.foundation;
        const objectivesHTML = idx === 0 && Array.isArray(mod.objectives) ? `
          <details class="lec-objectives" open>
            <summary>🎯 Mục tiêu của ${esc(mod.shortTitle)} (${esc(mod.duration)})</summary>
            <ul>
              ${mod.objectives.map(o => `<li>${GT.formatMarkdown(o)}</li>`).join('')}
            </ul>
          </details>
        ` : '';

        const codeHTML = step.codeBlock ? `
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
          </div>
        ` : '';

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
          </div>
        ` : '';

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
            Bridge.openAiDrawerWithPrompt(`Hãy giải thích chi tiết từng dòng đoạn code "${step.codeBlock.title}" trong bước giảng "${step.title}" và chỉ rõ nó liên hệ thế nào với mô phỏng bên phải!`);
          }
        });

        $('lec-ask-step-btn')?.addEventListener('click', () => {
          if (Bridge.openAiDrawerWithPrompt) {
            Bridge.openAiDrawerWithPrompt(`Mình đang học "${mod.shortTitle} — Bước ${idx + 1}: ${step.title}". Hãy giải thích lại thật dễ hiểu bằng ví dụ trực quan và nhấn mạnh những điểm dễ nhầm lẫn!`);
          }
        });
      }

      // Render spotlight + load live interactive simulation on the right pane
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

      // Update footer navigation buttons
      const prevMod = modIdx > 0 ? LD.MODULES[modIdx - 1] : null;
      const nextMod = modIdx < LD.MODULES.length - 1 ? LD.MODULES[modIdx + 1] : null;

      if (prevBtn) {
        if (idx > 0) {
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
        if (idx < mod.steps.length - 1) {
          nextBtn.disabled = false;
          nextBtn.textContent = 'Bước tiếp theo ▶';
        } else if (nextMod) {
          nextBtn.disabled = false;
          nextBtn.textContent = `Sang Bài ${nextMod.order}: ${nextMod.chapter} ▶`;
        } else {
          nextBtn.disabled = true;
          nextBtn.textContent = '✓ Hoàn thành 9/9 bài';
        }
      }

      if (stepStatusEl) {
        stepStatusEl.textContent = `Bài ${mod.order}/${LD.MODULES.length} · Bước ${idx + 1}/${mod.steps.length}`;
      }

      Bridge.notifyContext();
    }

    function open(targetIdOrSubTab, stepIdx = 0) {
      if (targetIdOrSubTab) {
        const found = LD.MODULES.find(m => m.id === targetIdOrSubTab || m.subTab === targetIdOrSubTab);
        if (found) currentModuleId = found.id;
      }
      currentStepIdx = Math.max(0, Number(stepIdx) || 0);
      isOpen = true;
      Bridge.lectureActive = true;
      if (Bridge.closeTheoryDrawer) Bridge.closeTheoryDrawer();
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lecture-open');
      renderStep(true);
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

    // Register Live Context Provider for the Bottom-Right Gemini AI Drawer!
    Bridge.providers['lecture'] = () => {
      const { mod, step, idx } = getCurrentModuleAndStep();
      const vizInfo = sideViz ? sideViz.getContextInfo() : null;
      const codeSnippet = step.codeBlock ? `\n[ĐOẠN CODE TRONG BÀI GIẢNG — ${step.codeBlock.title}]\n${step.codeBlock.code}` : '';
      return {
        badge: `🎓 Bài ${mod.order} (${mod.chapter}) · Bước ${idx + 1}/${mod.steps.length}: ${step.title}`,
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

    Bridge.openLecture = open;
    Bridge.closeLecture = close;

    // Navigation & Utility Buttons
    prevBtn?.addEventListener('click', () => {
      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      if (idx > 0) {
        currentStepIdx = idx - 1;
        renderStep(true);
      } else if (modIdx > 0) {
        const pm = LD.MODULES[modIdx - 1];
        currentModuleId = pm.id;
        currentStepIdx = pm.steps.length - 1;
        renderStep(true);
      }
    });

    nextBtn?.addEventListener('click', () => {
      const { mod, idx } = getCurrentModuleAndStep();
      const modIdx = LD.MODULES.findIndex(m => m.id === mod.id);
      if (idx < mod.steps.length - 1) {
        currentStepIdx = idx + 1;
        renderStep(true);
      } else if (modIdx < LD.MODULES.length - 1) {
        const nm = LD.MODULES[modIdx + 1];
        currentModuleId = nm.id;
        currentStepIdx = 0;
        renderStep(true);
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
      if (viz && step.simConfig) {
        viz.loadConfig({ ...step.simConfig });
      }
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

    closeBtn?.addEventListener('click', close);

    // Keyboard navigation (← / → to step, Esc to close overlay only if drawers are closed)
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
        // Close top drawers first before exiting fullscreen lecture
        const aiOpen = document.body.classList.contains('drawer-open');
        const mrOpen = document.body.classList.contains('mips-ref-open');
        if (!aiOpen && !mrOpen) {
          close();
        }
      }
    });

    // Wire header & lab launch triggers
    $('lecture-open-header-btn')?.addEventListener('click', () => {
      const targetSub = Bridge.activeMainTab === 'theory' ? Bridge.activeSubTab : 'perf';
      open(targetSub, 0);
    });
    $('td-open-lecture-bar-btn')?.addEventListener('click', () => {
      open(Bridge.activeSubTab || 'perf', 0);
    });
  }

  global.LectureStudio = {
    init: initLectureStudio
  };
})(window);
