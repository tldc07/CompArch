/* ==========================================================================
   Main Application Controller — MIPS-32 CPU Architecture Visual Studio
   Powers: Theory Tabs (5 Interactive Labs), Exam Bank + Live Visualizer,
   and Gemini AI Tutor + Live Synchronized Visualizer.
   ========================================================================== */

(function () {
  'use strict';

  const M = window.MIPSCore;
  const DP = window.DatapathRenderer;
  const PP = window.PipelineRenderer;
  const EB = window.ExamBank;
  const GT = window.GeminiTutor;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ------------------------------------------------------------------------
     Shared App Bridge for Live Screen Context -> Floating Gemini AI Drawer
     ------------------------------------------------------------------------ */
  const EXAM_ANSWERS_KEY = 'hcmut_cpu_sim_exam_answers_v1';
  function loadSavedExamAnswers() {
    try {
      const raw = JSON.parse(localStorage.getItem(EXAM_ANSWERS_KEY) || '{}');
      return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    } catch { return {}; }
  }
  function saveExamAnswers(obj) {
    try { localStorage.setItem(EXAM_ANSWERS_KEY, JSON.stringify(obj || {})); } catch {}
  }

  const appBridge = {
    activeMainTab: 'theory',
    activeSubTab: 'perf',
    lectureActive: false,
    _restoringView: true,
    _saveViewTimer: null,
    providers: {},
    onContextChanged: [],
    onKeyChanged: [],
    examAnswers: loadSavedExamAnswers(),
    onExamAnswersChanged: [],
    switchMainTab: null,
    switchSubTab: null,
    openExamQuestion: null,
    openExamTopic: null,
    closeAiDrawer: null,
    closeTheoryDrawer: null,
    closeMipsRefDrawer: null,
    openDecoderWithAsm: null,
    openTheoryHandbook: null,
    openMipsRef: null,
    openLecture: null,
    closeLecture: null,
    openAiDrawerWithPrompt: null,
    createSideVisualizer: null,
    getTheoryDrawerState: null,
    getMipsRefDrawerState: null,
    getExamViewState: null,
    restoreExamViewState: null,
    getAiDrawerState: null,
    restoreAiDrawerState: null,
    restoreTheoryDrawerState: null,
    restoreMipsRefDrawerState: null,
    tab3SideViz: null,
    getViewStateKey() {
      const seg = (location.pathname || '').split('/').filter(Boolean).pop() || 'index.html';
      const page = seg.toLowerCase().endsWith('.html') ? seg.toLowerCase() : 'index.html';
      return 'hcmut_cpu_sim_view_v1:' + page;
    },
    collectViewState() {
      const td = this.getTheoryDrawerState ? this.getTheoryDrawerState() : null;
      const mr = this.getMipsRefDrawerState ? this.getMipsRefDrawerState() : null;
      const ai = this.getAiDrawerState ? this.getAiDrawerState() : null;
      const lec = (window.LectureStudio && window.LectureStudio.getState) ? window.LectureStudio.getState() : null;
      const pt = (window.ProgressTreeUI && window.ProgressTreeUI.getState) ? window.ProgressTreeUI.getState() : null;
      const rex = (window.RealExamUI && window.RealExamUI.getState) ? window.RealExamUI.getState() : null;
      return {
        mainTab: this.activeMainTab,
        subTab: this.activeSubTab,
        exam: this.getExamViewState ? this.getExamViewState() : null,
        theoryDrawer: td ? { open: !!td.isOpen, tab: td.activeTab || 'theory' } : null,
        mipsRef: mr ? { open: !!mr.isOpen, tab: mr.activeTab || 'instructions', cat: mr.activeCat || 'all', query: mr.query || '' } : null,
        aiDrawer: ai ? { open: !!ai.open } : { open: false },
        lecture: lec,
        progressTree: pt,
        realExam: rex,
        scroll: {
          windowY: Math.round(window.scrollY || window.pageYOffset || 0),
          examList: Math.round($('exam-list')?.scrollTop || 0),
          theoryBody: Math.round($('theory-drawer-body')?.scrollTop || 0),
          mipsBody: Math.round($('mr-body')?.scrollTop || 0)
        }
      };
    },
    saveViewStateNow() {
      if (this._restoringView) return;
      try {
        localStorage.setItem(this.getViewStateKey(), JSON.stringify(this.collectViewState()));
      } catch {}
    },
    scheduleSaveViewState() {
      if (this._restoringView) return;
      clearTimeout(this._saveViewTimer);
      this._saveViewTimer = setTimeout(() => this.saveViewStateNow(), 120);
    },
    restoreViewState() {
      let saved = null;
      try {
        const raw = localStorage.getItem(this.getViewStateKey());
        if (raw) saved = JSON.parse(raw);
      } catch {}

      try {
        if (!saved || typeof saved !== 'object') return;
        if ('scrollRestoration' in history) {
          try { history.scrollRestoration = 'manual'; } catch {}
        }

        // 1. Main tab & Theory sub-tab
        if (saved.mainTab && document.getElementById('tab-' + saved.mainTab) && this.switchMainTab) {
          this.switchMainTab(saved.mainTab);
        }
        if (saved.subTab && document.getElementById('sub-' + saved.subTab) && this.switchSubTab) {
          this.switchSubTab(saved.subTab);
        }

        // 2. Tab 2 Exam Bank filters & selected question
        if (saved.exam && this.restoreExamViewState) {
          this.restoreExamViewState(saved.exam);
        }

        // 3. Fullscreen Lecture Studio (replaces default auto-open on lecture-studio.html)
        if (saved.lecture && window.LectureStudio && window.LectureStudio.restoreState) {
          window.LectureStudio.restoreState(saved.lecture);
        }

        const lecOpen = !!(saved.lecture && saved.lecture.open);

        // 4. Theory Handbook Drawer (Tab 1 left / Tab 3 right)
        if (!lecOpen && saved.theoryDrawer && saved.theoryDrawer.open &&
            (this.activeMainTab === 'theory' || this.activeMainTab === 'gemini') &&
            this.restoreTheoryDrawerState) {
          this.restoreTheoryDrawerState(saved.theoryDrawer);
        }

        // 5. MIPS Reference Drawer
        if (saved.mipsRef && saved.mipsRef.open && this.restoreMipsRefDrawerState) {
          this.restoreMipsRefDrawerState(saved.mipsRef);
        }

        // 6. Floating Gemini AI Drawer
        if (saved.aiDrawer && saved.aiDrawer.open &&
            (lecOpen || this.activeMainTab !== 'gemini') &&
            this.restoreAiDrawerState) {
          this.restoreAiDrawerState(saved.aiDrawer);
        }

        // 7. Progress Tree Drawer
        if (saved.progressTree && saved.progressTree.open &&
            window.ProgressTreeUI && window.ProgressTreeUI.restoreState) {
          window.ProgressTreeUI.restoreState(saved.progressTree);
        }

        // 8. Real Exam CBT Overlay
        if (saved.realExam && saved.realExam.open &&
            window.RealExamUI && window.RealExamUI.restoreState) {
          window.RealExamUI.restoreState(saved.realExam);
        }

        // 9. Restore scroll positions (instant, retried after dynamic renders settle)
        const s = saved.scroll || {};
        const applyScrolls = () => {
          if (s.examList > 0 && $('exam-list')) $('exam-list').scrollTop = s.examList;
          if (s.theoryBody > 0 && $('theory-drawer-body')) $('theory-drawer-body').scrollTop = s.theoryBody;
          if (s.mipsBody > 0 && $('mr-body')) $('mr-body').scrollTop = s.mipsBody;
          if (s.windowY > 0) window.scrollTo(0, s.windowY);
        };
        requestAnimationFrame(applyScrolls);
        setTimeout(applyScrolls, 140);
      } finally {
        this._restoringView = false;
      }
    },
    navigateStudyLink(link) {
      if (!link || typeof link !== 'object') return;
      if (this.closeMipsRefDrawer) this.closeMipsRefDrawer();
      if (link.type === 'mips-ref') {
        if (this.openMipsRef) this.openMipsRef(link.query || '');
        return;
      }
      if (this.lectureActive && this.closeLecture) this.closeLecture();
      if (link.type === 'exam') {
        if (this.closeAiDrawer && window.innerWidth < 1280) this.closeAiDrawer();
        if (this.openExamTopic) this.openExamTopic(link.examTopic || 'all');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (link.type === 'handbook') {
        if (this.closeAiDrawer && window.innerWidth < 1500) this.closeAiDrawer();
        if (this.switchMainTab) this.switchMainTab('theory');
        if (link.subTab && this.switchSubTab) this.switchSubTab(link.subTab);
        if (this.openTheoryHandbook) this.openTheoryHandbook(link.drawerTab || 'theory');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (link.type === 'theory') {
        if (this.closeAiDrawer && window.innerWidth < 1280) this.closeAiDrawer();
        if (this.closeTheoryDrawer) this.closeTheoryDrawer();
        if (this.switchMainTab) this.switchMainTab('theory');
        if (link.subTab && this.switchSubTab) this.switchSubTab(link.subTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    buildStudyLinksElement(links) {
      if (!Array.isArray(links) || links.length === 0) return null;
      const card = document.createElement('div');
      card.className = 'study-links-card';
      card.innerHTML = `
        <div class="study-links-title">🧭 Gợi ý ôn tập thêm để nắm vững phần này:</div>
        <div class="study-links-list">
          ${links.map((lk, idx) => `
            <button type="button" class="study-link-btn" data-sl-idx="${idx}">
              <span class="study-link-main">
                <span class="study-link-label">${esc(lk.label)}</span>
                ${lk.reason ? `<span class="study-link-reason">${esc(lk.reason)}</span>` : ''}
              </span>
              <span class="study-link-arrow">→</span>
            </button>
          `).join('')}
        </div>
      `;
      card.querySelectorAll('[data-sl-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = links[Number(btn.dataset.slIdx)];
          if (item) this.navigateStudyLink(item);
        });
      });
      return card;
    },
    getOpenDrawersContext() {
      const badges = [];
      const blocks = [];
      if (this.getTheoryDrawerState) {
        const td = this.getTheoryDrawerState();
        if (td && td.isOpen) {
          badges.push(`📖 Sổ tay: ${td.shortLabel} (${td.tabLabel})`);
          blocks.push(`[SỔ TAY LÝ THUYẾT ĐANG MỞ (${td.side === 'right' ? 'bên phải' : 'bên trái'})]\nPhần: ${td.sectionTitle}\nTab đang mở: ${td.tabLabel}\nNội dung hiện tại:\n${td.excerpt}`);
        }
      }
      if (this.getMipsRefDrawerState) {
        const mr = this.getMipsRefDrawerState();
        if (mr && mr.isOpen) {
          badges.push(`📋 Bảng MIPS (${mr.tabLabel}${mr.query ? ': ' + mr.query : ''})`);
          blocks.push(`[BẢNG LỆNH MIPS ĐANG MỞ]\nTab: ${mr.tabLabel}, Nhóm: ${mr.catLabel}${mr.query ? `, Từ khóa tìm: "${mr.query}"` : ''}${mr.topMatches ? `\nCác lệnh đang hiển thị: ${mr.topMatches}` : ''}`);
        }
      }
      return {
        badges,
        summary: blocks.length ? '\n\n' + blocks.join('\n\n') : ''
      };
    },
    getActiveContext() {
      // Real Exam CBT overlay takes priority while open
      if (window.RealExamUI && window.RealExamUI.getContextInfo) {
        const rexCtx = window.RealExamUI.getContextInfo();
        if (rexCtx) return rexCtx;
      }
      const key = this.lectureActive
        ? 'lecture'
        : (this.activeMainTab === 'theory' ? this.activeSubTab : this.activeMainTab);
      const fn = this.providers[key];
      const base = fn
        ? fn()
        : { badge: 'MIPS-32 CPU Studio', summary: 'Người dùng đang xem ứng dụng mô phỏng CPU MIPS-32.' };
      const drawers = this.getOpenDrawersContext();
      const combined = {
        badge: drawers.badges.length ? `${drawers.badges.join(' + ')} · ${base.badge}` : base.badge,
        summary: base.summary + drawers.summary
      };
      // Remember latest study/exercise screen so clicking "⤢ Tab 3" preserves question context
      if (key !== 'gemini' && base && base.summary) {
        this.lastNonGeminiContext = {
          badge: base.badge,
          summary: base.summary,
          key
        };
      }
      return combined;
    },
    notifyContext() {
      this.onContextChanged.forEach(fn => fn(this.getActiveContext()));
      this.scheduleSaveViewState();
    },
    notifyKeyChanged() {
      this.onKeyChanged.forEach(fn => fn());
    },
    _autoFetchedKeys: new Set(),
    showSwitchToast(message) {
      let toast = document.getElementById('gemini-switch-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'gemini-switch-toast';
        toast.className = 'gemini-switch-toast';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
      }
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(this._switchToastTimer);
      this._switchToastTimer = setTimeout(() => {
        toast.classList.remove('show');
      }, 6500);
    },
    populateModelSelect(selectEl, savedModel) {
      if (!selectEl) return;
      const catalog = GT.getModelCatalog
        ? GT.getModelCatalog()
        : (GT.getModelList ? GT.getModelList() : ['gemini-3.5-flash-lite']).map(id => ({ id, displayName: id }));
      const list = catalog.slice();
      const target = savedModel || GT.getSavedModel();
      if (target && !list.some(m => m.id === target)) {
        list.unshift({ id: target, displayName: target });
      }
      selectEl.innerHTML = list.map(m => {
        const isRec = m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite');
        const label = m.id + (isRec ? ' (Khuyên dùng)' : '');
        const tip = m.displayName && m.displayName !== m.id ? `${m.displayName} (${m.id})` : m.id;
        return `<option value="${esc(m.id)}" title="${esc(tip)}">${esc(label)}</option>`;
      }).join('');
      if (target) selectEl.value = target;
      selectEl.title = `${list.length} model khả dụng — chọn bất kỳ model nào (nếu quá tải sẽ tự động chuyển)`;
    },
    async autoRefreshModelsIfNeeded(apiKey, force = false) {
      const key = String(apiKey || '').trim();
      if (!key || !GT.listAvailableModels) return;
      if (!force && this._autoFetchedKeys.has(key)) return;
      this._autoFetchedKeys.add(key);
      try {
        const models = await GT.listAvailableModels(key);
        if (models.length > 0 && GT.saveModelList) {
          GT.saveModelList(models);
          this.notifyKeyChanged();
        }
      } catch {
        // Silent background refresh — user can still click 🔄 DS Model for explicit feedback
      }
    },
    handleModelAutoSwitch(reply) {
      if (!reply || !reply.switchedFrom || !reply.usedModel || reply.usedModel === reply.switchedFrom) {
        return '';
      }
      GT.saveModel(reply.usedModel);
      this.notifyKeyChanged();
      const reason = reply.switchReason || 'quá tải / high demand';
      const plainMsg = `⚡ Model "${reply.switchedFrom}" đang gặp sự cố (${reason}) → đã tự động chuyển sang "${reply.usedModel}"!`;
      this.showSwitchToast(plainMsg);
      const tab3Status = $('gemini-status-msg');
      if (tab3Status) {
        tab3Status.textContent = plainMsg;
        tab3Status.style.color = 'var(--amber)';
      }
      const drawerStatus = $('drawer-key-status');
      if (drawerStatus) {
        drawerStatus.innerHTML = `<span style="color:var(--amber)">⚡ Đã chuyển sang <code>${esc(reply.usedModel)}</code> (${esc(reply.switchedFrom)} ${esc(reason)})</span>`;
      }
      const skippedCount = Array.isArray(reply.skippedModels) ? reply.skippedModels.length : 1;
      const skippedNote = skippedCount > 1
        ? ` *(đã bỏ qua ${skippedCount} model quá tải/không khả dụng)*`
        : '';
      return `> ⚡ **Thông báo tự động chuyển model:** \`${reply.switchedFrom}\` gặp tình trạng ${reason} → hệ thống đã **tự động chuyển sang & lưu \`${reply.usedModel}\`** làm model đang dùng${skippedNote}.\n\n`;
    },
    notifyExamAnswers() {
      saveExamAnswers(this.examAnswers);
      this.onExamAnswersChanged.forEach(fn => fn());
    },
    renderWalkthroughBox(containerEl, { title, subtitle, steps }) {
      if (!containerEl) return;
      const wasExpanded = !!containerEl.querySelector('.sim-walkthrough-box.expanded');
      const prevScroll = containerEl.querySelector('.sim-walkthrough-scroll')?.scrollTop || 0;
      const items = (steps || []).map(st => {
        const cls = st.tone === 'active' ? ' wt-step-active' : (st.tone === 'warn' ? ' wt-step-warn' : (st.tone === 'ok' ? ' wt-step-ok' : ''));
        return `
          <div class="wt-step${cls}">
            <div class="wt-step-head">
              <span>${esc(st.title)}</span>
              ${st.badge ? `<span class="badge ${st.badgeCls || 'badge-cyan'}">${esc(st.badge)}</span>` : ''}
            </div>
            <div class="wt-step-body">${GT.formatMarkdown(st.body)}</div>
          </div>`;
      }).join('');

      containerEl.innerHTML = `
        <div class="sim-walkthrough-box${wasExpanded ? ' expanded' : ''}">
          <div class="sim-walkthrough-header">
            <div class="sim-walkthrough-title">📖 ${esc(title)}</div>
            <div class="flex flex-wrap items-center gap-2">
              ${subtitle ? `<span class="badge badge-emerald">${esc(subtitle)}</span>` : ''}
              <button type="button" class="btn btn-sm" data-wt-toggle>${wasExpanded ? '⤡ Thu gọn' : '⤢ Mở rộng'}</button>
            </div>
          </div>
          <div class="sim-walkthrough-scroll">${items}</div>
        </div>`;

      const box = containerEl.querySelector('.sim-walkthrough-box');
      const scrollEl = containerEl.querySelector('.sim-walkthrough-scroll');
      if (scrollEl) scrollEl.scrollTop = prevScroll;
      containerEl.querySelector('[data-wt-toggle]')?.addEventListener('click', (e) => {
        const exp = box.classList.toggle('expanded');
        e.currentTarget.textContent = exp ? '⤡ Thu gọn' : '⤢ Mở rộng';
      });
    }
  };
  window.AppBridge = appBridge;

  /* ------------------------------------------------------------------------
     Shared Presets for Theory Labs
     ------------------------------------------------------------------------ */
  const SC_PRESETS = {
    slide22: {
      name: 'Slide 22 (Ch4) — R-type, addi, lw, sw, beq',
      regPreset: '2x',
      code: `add $t0, $t1, $t2
addi $s0, $s1, 100
lw $s0, 100($s2)
sw $s0, 100($s2)
beq $s1, $s0, 2`
    },
    test115: {
      name: 'Practice Test 115 (Câu 17–22, Reg = 3×i)',
      regPreset: '3x',
      code: `add $t0, $s1, $s2
lw $t2, 4($s0)
sw $t1, 8($s0)
addi $t1, $t1, 1
beq $t0, $t1, -1`
    },
    exam201_loop: {
      name: 'Đề cuối kỳ 201 (Mã 2002) — Vòng lặp cộng số lẻ',
      regPreset: 'zero',
      code: `addi $t1, $zero, 9
addi $t2, $zero, 1
addi $t0, $zero, 1
loop: beq $t2, $t1, exit
add $t0, $t0, $t2
addi $t2, $t2, 2
j loop
exit: add $s0, $t0, $zero`
    },
    branch_taken: {
      name: 'Đề 151 (Câu 3) — BEQ thỏa điều kiện (Zero=1, PCSrc=1)',
      regPreset: 'zero',
      regOverrides: { '$1': 0x00FE, '$2': 0x00FE },
      code: `beq $1, $2, target
addi $t0, $zero, 99
target: addi $t1, $zero, 7`
    },
    handbook_d1_d2: {
      name: '📖 Sổ tay Dạng 1 & 2 — lw, sw, add, slti, j (Reg = 2×i)',
      regPreset: '2x',
      code: `lw $t0, 0($t1)
sw $s0, 100($s2)
add $s0, $s1, $s2
slti $t0, $s1, 10
j 0x00100000`
    },
    handbook_d3_fault: {
      name: '📖 Sổ tay Dạng 3 — Phân tích lỗi kẹt dây RegDst=0 (add, lw, sw, beq)',
      regPreset: '2x',
      code: `add $s0, $s1, $s2
lw $t0, 0($s1)
sw $t0, 4($s1)
beq $s1, $s2, 1`
    }
  };

  const PIPE_PRESETS = {
    exam201_clc: {
      name: 'Đề 201 CLC (Câu 25–29) — Load-Use + Forwarding',
      code: `lw $t0, 100($s0)
add $t0, $t0, $t1
sw $t1, 100($t0)
add $t0, $t1, $t0
lw $t1, 100($t0)
add $t0, $t0, $t1`
    },
    test115: {
      name: 'Practice Test 115 (Câu 39–45) — 8 lệnh tổng hợp',
      code: `add $t0, $s1, $s2
sub $t1, $t0, $s3
and $t2, $s0, $t1
lw $t3, 0($t1)
or $t4, $t3, $s1
xor $t5, $t4, $t2
sw $t2, 4($s0)
addi $t6, $t5, 10`
    },
    exam151: {
      name: 'Đề 151 (Câu 12–16) — 5 lệnh RAW & Load-Use',
      code: `lw $t4, 0($t1)
add $t2, $t1, $t4
addi $t2, $t2, 4
add $t3, $t2, $t4
sw $t3, 0($t2)`
    },
    ch4_slide60: {
      name: 'Slide 60 (Ch4) — Chuỗi phụ thuộc $s2 (EX & MEM Fwd)',
      code: `sub $s2, $s1, $s3
and $s7, $s2, $s5
or $s8, $s6, $s2
add $s0, $s2, $s2
sw $s5, 100($s2)`
    },
    ch4_slide64: {
      name: 'Slide 64 (Ch4) — Double Data Hazard (Ưu tiên EX/MEM)',
      code: `add $s0, $s0, $s1
add $s0, $s0, $s2
add $s0, $s0, $s3`
    },
    ch4_slide35: {
      name: 'Slide 35 & 45 (Ch4) — 5 lệnh độc lập (Full Pipeline CC5)',
      code: `lw $s0, 20($s1)
sub $t2, $s2, $s3
add $t3, $s3, $s4
lw $t4, 24($s1)
add $t5, $s5, $s6`
    },
    exam201_orig: {
      name: 'Đề 201 (Mã 2002) — Trước khi sắp xếp lại mã (12 ck)',
      code: `addi $t1, $t1, 4
lw $t2, 0($t1)
addi $t2, $t2, 2
sw $t2, 100($t1)
sll $t2, $t2, 1
addi $t3, $t3, -1
bne $t3, $zero, -6`
    },
    exam201_reordered: {
      name: 'Đề 201 (Mã 2002) — Sau Code Rescheduling (11 ck, 0 stall!)',
      code: `addi $t1, $t1, 4
lw $t2, 0($t1)
addi $t3, $t3, -1
addi $t2, $t2, 2
sw $t2, 100($t1)
sll $t2, $t2, 1
bne $t3, $zero, -6`
    },
    handbook_d1: {
      name: '📖 Sổ tay Dạng 1 — RAW, WAR, WAW & Load-Use (3 lệnh)',
      code: `lw $t1, 0($t0)
add $t2, $t1, $t3
sub $t1, $t2, $t4`
    },
    handbook_d2: {
      name: '📖 Sổ tay Dạng 2 (Slide 55) — No-Fwd 12 CC vs Fwd 9 CC',
      code: `lw $t1, 0($t0)
lw $t2, 4($t0)
add $t3, $t1, $t2
sw $t3, 12($t0)`
    },
    handbook_d3: {
      name: '📖 Sổ tay Dạng 3 — Double Data Hazard tại CC5 (ForwardA=10)',
      code: `add $s0, $t0, $t1
sub $s0, $s0, $t2
and $t3, $s0, $t4`
    },
    handbook_d4_before: {
      name: '📖 Sổ tay Dạng 4 — Trước sắp xếp mã (1 Load-Use Stall, 9 CC)',
      code: `lw $t1, 0($t0)
lw $t2, 4($t0)
add $t3, $t1, $t2
addi $t6, $t0, 8`
    },
    handbook_d4_after: {
      name: '📖 Sổ tay Dạng 4 — Sau sắp xếp mã (0 Stall, 8 CC!)',
      code: `lw $t1, 0($t0)
lw $t2, 4($t0)
addi $t6, $t0, 8
add $t3, $t1, $t2`
    },
    slide53_orig: {
      name: 'Slide 53 (Ch4) — 7 lệnh gốc trước Code Rescheduling',
      code: `lw $t1, 0($t0)
lw $t2, 4($t0)
add $t3, $t1, $t2
sw $t5, 12($t0)
lw $t4, 8($t0)
add $t5, $t1, $t4
addi $t6, $t0, 4`
    },
    slide53_opt: {
      name: 'Slide 53 (Ch4) — 7 lệnh sau Code Rescheduling (0 Stall!)',
      code: `lw $t1, 0($t0)
lw $t2, 4($t0)
lw $t4, 8($t0)
addi $t6, $t0, 4
add $t3, $t1, $t2
sw $t5, 12($t0)
add $t5, $t1, $t4`
    }
  };

  /* ========================================================================
     REUSABLE UNIVERSAL VISUALIZER WIDGET (Used in Tab 2 Exam & Tab 3 Gemini!)
     ======================================================================== */
  function createSideVisualizer(prefix) {
    const state = {
      mode: 'pipeline', // 'single-cycle' | 'pipeline' | 'decoder' | 'timing' | 'branch'
      code: PIPE_PRESETS.exam201_clc.code,
      regPreset: '2x',
      regOverrides: null,
      scStepIdx: 0,
      scStage: 'ALL',
      scShowCrit: false,
      forwarding: true,
      sameCycleRegWB: true,
      pipeCC: 5,
      hex: '0x124BFFFC',
      pc: 0x00400000,
      delays: { ...M.DELAY_PRESETS.hcmut_ch4 },
      branchOutcomes: 'T,T,T,T,N,T,T,T,T,N',
      branchBits: 2,
      branchInit: 3,
      title: 'Cửa sổ Mô phỏng Trực quan'
    };

    const root = $(prefix + '-viz-root');
    if (!root) return null;

    function render() {
      const titleEl = $(prefix + '-viz-title');
      if (titleEl) titleEl.textContent = state.title;

      // Mode pills
      root.querySelectorAll('.viz-mode-btn').forEach(btn => {
        btn.classList.toggle('btn-primary', btn.dataset.mode === state.mode);
      });

      const body = $(prefix + '-viz-body');
      if (!body) return;

      if (state.mode === 'single-cycle') {
        const sim = M.simulateSingleCycle(state.code, {
          regPreset: state.regPreset,
          regOverrides: state.regOverrides
        });
        const total = sim.steps.length;
        state.scStepIdx = Math.max(0, Math.min(Math.max(0, total - 1), state.scStepIdx));
        const cur = sim.steps[state.scStepIdx];

        body.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div class="stage-bar">
              ${['ALL','IF','ID','EX','MEM','WB'].map(st => `
                <button class="stage-pill ${state.scStage===st?'active-'+st:''}" data-sc-stage="${st}">${st==='ALL'?'Toàn bộ':st}</button>
              `).join('')}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button class="btn btn-sm ${state.scShowCrit?'btn-rose':''}" data-sc-crit>⚡ Critical Path</button>
              <button class="btn btn-sm" data-sc-prev ${state.scStepIdx<=0?'disabled':''}>◀</button>
              <span class="badge badge-cyan">Lệnh ${total?state.scStepIdx+1:0}/${total}</span>
              <button class="btn btn-sm" data-sc-next ${state.scStepIdx>=total-1?'disabled':''}>▶</button>
            </div>
          </div>
          ${cur ? `
            <div class="callout" style="margin-bottom:8px;padding:7px 10px">
              <strong>Đang chạy:</strong> <code class="mono">${esc(cur.inst.text)}</code>
              &nbsp;|&nbsp; <span class="mono" style="color:var(--cyan)">${cur.inst.hex}</span>
              &nbsp;|&nbsp; PC=${M.toHex32(cur.pc)} → NextPC=${M.toHex32(cur.nextPC)}
              &nbsp;|&nbsp; ALU=${cur.aluResult}, Zero=${cur.zeroFlag}, PCSrc=${cur.pcSrc}
            </div>` : ''}
          <div class="svg-stage-wrap" id="${prefix}-sc-svg"></div>
          <div class="callout mt-2" id="${prefix}-sc-block-tip" style="display:none;padding:8px 11px"></div>
          ${cur ? renderControlSignalsStrip(cur.inst.ctrl, cur.zeroFlag, cur.pcSrc) : ''}
          <details class="mt-2">
            <summary class="text-muted" style="cursor:pointer;font-weight:600">✎ Sửa nhanh lệnh MIPS mô phỏng</summary>
            <div class="mt-2 flex gap-2">
              <textarea class="code-editor" style="min-height:68px" id="${prefix}-sc-edit">${esc(state.code)}</textarea>
              <button class="btn btn-primary" data-sc-apply>Chạy</button>
            </div>
          </details>
        `;

        DP.renderSingleCycleSVG($(prefix + '-sc-svg'), cur, {
          stage: state.scStage,
          showCritPath: state.scShowCrit,
          onBlockClick: (blockId) => {
            const tip = $(prefix + '-sc-block-tip');
            const doc = DP.BLOCK_DOCS && DP.BLOCK_DOCS[blockId];
            if (!tip || !doc) return;
            const isAct = cur?.activeBlocks && cur.activeBlocks[blockId];
            tip.style.display = 'block';
            tip.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 mb-1"><strong>🔍 ${esc(doc.title)}</strong><span class="badge ${isAct ? 'badge-emerald' : 'badge-rose'}">${isAct ? 'ĐANG THAM GIA' : 'KHÔNG DÙNG'} · ${doc.stage}</span></div><div class="text-muted">${esc(doc.desc)}</div>`;
          }
        });

        body.querySelectorAll('[data-sc-stage]').forEach(b => b.addEventListener('click', () => {
          state.scStage = b.dataset.scStage; render();
        }));
        body.querySelector('[data-sc-crit]')?.addEventListener('click', () => {
          state.scShowCrit = !state.scShowCrit; render();
        });
        body.querySelector('[data-sc-prev]')?.addEventListener('click', () => { state.scStepIdx--; render(); });
        body.querySelector('[data-sc-next]')?.addEventListener('click', () => { state.scStepIdx++; render(); });
        body.querySelector('[data-sc-apply]')?.addEventListener('click', () => {
          state.code = $(prefix + '-sc-edit').value;
          state.scStepIdx = 0;
          render();
        });

      } else if (state.mode === 'pipeline') {
        const res = M.simulatePipeline(state.code, {
          forwarding: state.forwarding,
          sameCycleRegWB: state.sameCycleRegWB
        });
        state.pipeCC = Math.max(1, Math.min(Math.max(1, res.totalCycles), state.pipeCC));
        const cyc = res.cycles[state.pipeCC - 1];

        body.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button class="btn btn-sm ${state.forwarding?'btn-emerald':'btn-rose'}" data-pp-fwd>
                ${state.forwarding ? '✓ Forwarding: BẬT' : '✕ Forwarding: TẮT (Chỉ Stall)'}
              </button>
              <span class="badge badge-cyan">Tổng: ${res.totalCycles} CC</span>
              <span class="badge badge-rose">Stalls: ${res.stalls}</span>
              <span class="badge badge-amber">RAW Hazards: ${res.rawHazards.length}</span>
              <span class="badge badge-violet">Speedup vs Multi: ${res.speedupVsMulti}×</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button class="btn btn-sm" data-pp-prev ${state.pipeCC<=1?'disabled':''}>◀ CC</button>
              <span class="badge badge-emerald">CC ${state.pipeCC}/${res.totalCycles}</span>
              <button class="btn btn-sm" data-pp-next ${state.pipeCC>=res.totalCycles?'disabled':''}>CC ▶</button>
            </div>
          </div>

          <div class="pipeline-gantt-wrap mb-2" id="${prefix}-pp-gantt"></div>

          ${cyc ? `
            <div class="callout ${cyc.stall?'callout-rose':(cyc.ForwardA!=='00'||cyc.ForwardB!=='00'?'callout-emerald':'')}" style="padding:8px 11px;margin-bottom:8px">
              <strong>Chu kỳ CC${cyc.cc}:</strong>
              ForwardA = <code class="mono">${cyc.ForwardA}</code>, ForwardB = <code class="mono">${cyc.ForwardB}</code>
              &nbsp;|&nbsp; MEM/WB: <code>RegWrite=${cyc.activeControl.atWB.RegWrite}, MemtoReg=${cyc.activeControl.atWB.MemtoReg}</code>
              &nbsp;|&nbsp; EX/MEM: <code>MemR=${cyc.activeControl.atMEM.MemRead}, MemW=${cyc.activeControl.atMEM.MemWrite}, Br=${cyc.activeControl.atMEM.Branch}</code>
              ${cyc.stall ? `<div style="margin-top:4px;color:var(--rose)"><strong>⚠ ${esc(cyc.stallReason)}</strong></div>` : ''}
            </div>
          ` : ''}

          <div class="svg-stage-wrap" id="${prefix}-pp-svg"></div>

          <details class="mt-2">
            <summary class="text-muted" style="cursor:pointer;font-weight:600">✎ Sửa nhanh đoạn mã Pipeline</summary>
            <div class="mt-2 flex gap-2">
              <textarea class="code-editor" style="min-height:90px" id="${prefix}-pp-edit">${esc(state.code)}</textarea>
              <button class="btn btn-primary" data-pp-apply>Mô phỏng</button>
            </div>
          </details>
        `;

        PP.renderPipelineGantt($(prefix + '-pp-gantt'), res, state.pipeCC, (cc) => {
          state.pipeCC = cc; render();
        });
        PP.renderPipelineDatapathSVG($(prefix + '-pp-svg'), res, state.pipeCC);

        body.querySelector('[data-pp-fwd]')?.addEventListener('click', () => {
          state.forwarding = !state.forwarding; render();
        });
        body.querySelector('[data-pp-prev]')?.addEventListener('click', () => { state.pipeCC--; render(); });
        body.querySelector('[data-pp-next]')?.addEventListener('click', () => { state.pipeCC++; render(); });
        body.querySelector('[data-pp-apply]')?.addEventListener('click', () => {
          state.code = $(prefix + '-pp-edit').value;
          state.pipeCC = 1;
          render();
        });

      } else if (state.mode === 'decoder') {
        const dec = M.decodeMachineCode(state.hex, state.pc);
        body.innerHTML = `
          <div class="flex flex-wrap gap-2 mb-3 items-center">
            <input type="text" id="${prefix}-dec-hex" value="${esc(state.hex)}" style="width:160px;font-family:var(--font-mono)" placeholder="0x124BFFFC">
            <input type="text" id="${prefix}-dec-pc" value="${M.toHex32(state.pc)}" style="width:130px;font-family:var(--font-mono)" placeholder="PC">
            <button class="btn btn-primary btn-sm" data-dec-run>Giải mã 32-bit</button>
          </div>
          ${renderDecoderResultHTML(dec)}
        `;
        body.querySelector('[data-dec-run]')?.addEventListener('click', () => {
          state.hex = $(prefix + '-dec-hex').value.trim();
          state.pc = parseInt($(prefix + '-dec-pc').value.trim(), 16) || 0x00400000;
          render();
        });

      } else if (state.mode === 'timing') {
        const t = M.calculateTimings(state.delays);
        body.innerHTML = renderTimingSummaryHTML(state.delays, t);

      } else if (state.mode === 'branch') {
        const bp2 = M.simulateBranchPredictor(state.branchOutcomes, 2, state.branchInit);
        const bp1 = M.simulateBranchPredictor(state.branchOutcomes, 1, state.branchInit >= 2 ? 1 : 0);
        const total = bp2.history.length;
        state.bpStep = Math.max(0, Math.min(Math.max(0, total - 1), state.bpStep ?? 0));
        body.innerHTML = renderBranchMiniHTML(bp2, bp1, state.branchOutcomes, {
          stepIdx: state.bpStep,
          showFSM: true,
          isPlaying: !!state.bpPlayTimer
        });
        wireBranchMiniControls(body, total, state, render);

      } else if (window.ExtendedLabsUI) {
        window.ExtendedLabsUI.renderSideMode(prefix, state, body, render);
      }
      appBridge.notifyContext();
    }

    // Bind mode switch buttons in header
    root.querySelectorAll('.viz-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.bpPlayTimer) { clearInterval(state.bpPlayTimer); state.bpPlayTimer = null; }
        window.ExtendedLabsUI?.stopAllTimers?.(prefix + '-');
        state.mode = btn.dataset.mode;
        render();
      });
    });

    function loadConfig(cfg) {
      if (!cfg) return;
      // Stop any running autoplay timers before switching question/step
      if (state.bpPlayTimer) { clearInterval(state.bpPlayTimer); state.bpPlayTimer = null; }
      window.ExtendedLabsUI?.stopAllTimers?.(prefix + '-');

      // Normalize legacy / alias keys cleanly
      const normMode = cfg.mode === 'chip-select' ? 'cs-decoder' : cfg.mode;
      if (normMode) state.mode = normMode;
      if (cfg.title) state.title = cfg.title;
      if (cfg.code) state.code = cfg.code;
      if (cfg.regPreset) state.regPreset = cfg.regPreset;
      state.regOverrides = cfg.regOverrides || null;
      if (cfg.stage) state.scStage = cfg.stage;
      state.scShowCrit = !!cfg.showCritPath;
      state.scStepIdx = cfg.stepIndex ?? 0;
      if (cfg.forwarding !== undefined) state.forwarding = !!cfg.forwarding;
      if (cfg.sameCycleRegWB !== undefined) state.sameCycleRegWB = !!cfg.sameCycleRegWB;
      if (cfg.targetCycle) state.pipeCC = cfg.targetCycle;

      // Reset mode-specific parameters so previous questions never leak stale values
      ['wordHex', 'baseAddr', 'wordEndian', 'preset', 'op', 'offset', 'endian',
       'pages', 'frames', 'algo', 'vmTab', 'vmScen', 'precision', 'decimal', 'value', 'a', 'b',
       'fpA', 'fpB', 'fpOp', 'csAddr', 'csPreset', 'bankAddr', 'busBits', 'hwMode', 'addrBits',
       'cacheSizeBytes', 'blockSizeBytes', 'accessUnitBytes', 'addrIsByteSpace',
       'mapping', 'writePolicy', 'sampleAddr', 'traceAddrs', 'replacement'].forEach(k => {
        delete state[k];
      });
      state.cacheStep = 0;
      state.vmStep = 0;
      state.vmTransStep = 0;
      state.hwStep = 0;
      state.fpStep = 0;
      state.bpStep = 0;
      state.stackStep = 0;

      if (cfg.hex !== undefined) state.hex = cfg.hex;
      else if (cfg.decimal !== undefined || cfg.value !== undefined) state.hex = null;
      if (cfg.pc !== undefined) state.pc = cfg.pc;
      if (cfg.delayPreset && M.DELAY_PRESETS[cfg.delayPreset]) {
        state.delays = { ...M.DELAY_PRESETS[cfg.delayPreset] };
      }
      if (cfg.delays) state.delays = { ...state.delays, ...cfg.delays };
      if (cfg.outcomes !== undefined) state.branchOutcomes = cfg.outcomes;
      if (cfg.bits) state.branchBits = cfg.bits;
      if (cfg.initState !== undefined) state.branchInit = cfg.initState;

      // Extended module properties (Cache, VM, Endian, Stack, IEEE 754, FP Arith, Arith, Amdahl, CS, Banks, MultHW)
      ['addrBits', 'cacheSizeBytes', 'blockSizeBytes', 'accessUnitBytes', 'addrIsByteSpace',
       'mapping', 'writePolicy', 'sampleAddr', 'traceAddrs', 'replacement', 'preset',
       'pages', 'frames', 'algo', 'vmTab', 'vmScen', 'op', 'offset', 'endian', 'wordHex', 'baseAddr', 'wordEndian',
       'stackStep', 'precision', 'decimal', 'value', 'a', 'b', 'fpA', 'fpB', 'fpOp', 'csAddr', 'csPreset',
       'bankAddr', 'busBits', 'hwMode', 'cacheStep', 'vmStep', 'vmTransStep', 'hwStep', 'fpStep', 'bpStep'].forEach(k => {
        if (cfg[k] !== undefined) state[k] = cfg[k];
      });
      // Defensive alias mapping for legacy exam configs
      if (cfg.modeEndian && state.endian === undefined) state.endian = cfg.modeEndian;
      if (cfg.value !== undefined && state.decimal === undefined) state.decimal = Number(cfg.value);
      if (normMode === 'cs-decoder') {
        if (cfg.addr !== undefined && state.csAddr === undefined) state.csAddr = cfg.addr;
        if (cfg.preset !== undefined && state.csPreset === undefined) state.csPreset = cfg.preset;
      }
      if (normMode === 'banks') {
        if (cfg.addr !== undefined && state.bankAddr === undefined) state.bankAddr = cfg.addr;
        if (cfg.busWidth !== undefined && state.busBits === undefined) state.busBits = cfg.busWidth;
      }
      if (cfg.step !== undefined) state.stackStep = cfg.step;
      render();
    }

    function getContextInfo() {
      if (state.mode === 'pipeline') {
        const res = M.simulatePipeline(state.code, { forwarding: state.forwarding, sameCycleRegWB: state.sameCycleRegWB });
        const cyc = res.cycles[Math.max(0, Math.min(res.cycles.length - 1, state.pipeCC - 1))];
        return {
          badge: `Pipeline CC${cyc?.cc || 1}/${res.totalCycles} • FwdA=${cyc?.ForwardA || '00'}, FwdB=${cyc?.ForwardB || '00'}`,
          summary: `Chế độ: 5-Stage Pipeline (Forwarding=${state.forwarding ? 'BẬT' : 'TẮT'})\nMã MIPS:\n${state.code}\nTổng chu kỳ: ${res.totalCycles}, Stalls: ${res.stalls}, RAW Hazards: ${res.rawHazards.length}\nChu kỳ đang xem: CC${cyc?.cc}\n- IF: ${cyc?.stages.IF?.text || 'idle'}\n- ID: ${cyc?.stages.ID?.text || 'idle'}${cyc?.stall ? ' (STALL: ' + cyc.stallReason + ')' : ''}\n- EX: ${cyc?.stages.EX?.text || 'Bubble'}\n- MEM: ${cyc?.stages.MEM?.text || 'Bubble'}\n- WB: ${cyc?.stages.WB?.text || 'Bubble'}\n- ForwardA=${cyc?.ForwardA}, ForwardB=${cyc?.ForwardB}, PCWrite=${cyc?.PCWrite}, IF/ID.Write=${cyc?.IFIDWrite}`
        };
      } else if (state.mode === 'single-cycle') {
        const sim = M.simulateSingleCycle(state.code, { regPreset: state.regPreset, regOverrides: state.regOverrides });
        const cur = sim.steps[Math.max(0, Math.min(sim.steps.length - 1, state.scStepIdx))];
        if (!cur) return { badge: 'Single-Cycle', summary: `Chế độ: Single-Cycle\nMã:\n${state.code}` };
        return {
          badge: `Single-Cycle • ${cur.inst.text} [${state.scStage}]`,
          summary: `Chế độ: Single-Cycle Datapath (Giai đoạn: ${state.scStage}, CriticalPath=${state.scShowCrit})\nLệnh đang chạy (#${cur.step}/${sim.steps.length}): ${cur.inst.text} (${cur.inst.hex})\nPC=${M.toHex32(cur.pc)} -> NextPC=${M.toHex32(cur.nextPC)}, RD1=${cur.readData1}, RD2=${cur.readData2}, ALU Result=${cur.aluResult}, Zero=${cur.zeroFlag}, PCSrc=${cur.pcSrc}\nTín hiệu điều khiển: ${JSON.stringify(cur.inst.ctrl)}`
        };
      } else if (state.mode === 'decoder') {
        const dec = M.decodeMachineCode(state.hex, state.pc);
        return {
          badge: `Giải mã 32-bit • ${dec.hex} (${dec.format}-type)`,
          summary: `Chế độ: Giải mã lệnh 32-bit\nHex=${dec.hex}, PC=${M.toHex32(dec.pc)} => ${dec.assembly} (${dec.format}-type)\nControl=${JSON.stringify(dec.ctrl)}`
        };
      } else if (state.mode === 'timing') {
        const t = M.calculateTimings(state.delays);
        return {
          badge: `Timing • Single=${t.singleCyclePeriod}ps vs Pipe=${t.pipeCyclePeriod}ps (${t.idealSpeedup}×)`,
          summary: `Chế độ: Critical Path & Timing\nDelays=${JSON.stringify(state.delays)}\nSingleCycle=${t.singleCyclePeriod}ps (${t.singleFreqGHz}GHz), Pipeline=${t.pipeCyclePeriod}ps (${t.pipeFreqGHz}GHz), IdealSpeedup=${t.idealSpeedup}x.`
        };
      } else if (state.mode === 'branch') {
        const bp2 = M.simulateBranchPredictor(state.branchOutcomes, 2, state.branchInit);
        const bp1 = M.simulateBranchPredictor(state.branchOutcomes, 1, state.branchInit >= 2 ? 1 : 0);
        return {
          badge: `Branch Predictor • 2-bit: ${bp2.accuracy}% vs 1-bit: ${bp1.accuracy}%`,
          summary: `Chế độ: Control Hazard & Branch Predictor\nChuỗi nhánh=${state.branchOutcomes}, InitState=${state.branchInit}\n2-bit accuracy=${bp2.accuracy}% (${bp2.hits}/${bp2.total}, finalState=${bp2.finalState}); 1-bit accuracy=${bp1.accuracy}%.`
        };
      } else if (window.ExtendedLabsUI && window.ExtendedLabsUI.getSideModeSummary) {
        const ext = window.ExtendedLabsUI.getSideModeSummary(state);
        if (ext) return ext;
      }
      return { badge: `Mô phỏng: ${state.mode}`, summary: `Chế độ: ${state.mode}` };
    }

    function getContextSummary() {
      return getContextInfo().summary;
    }

    render();
    return { state, render, loadConfig, getContextInfo, getContextSummary };
  }
  appBridge.createSideVisualizer = createSideVisualizer;

  /* ------------------------------------------------------------------------
     Shared HTML Fragment Builders
     ------------------------------------------------------------------------ */
  function renderControlSignalsStrip(ctrl, zeroFlag, pcSrc) {
    // Ordered strictly by CPU execution pipeline flow: ID/EX -> MEM/PC -> WB
    const entries = [
      ['RegDst', ctrl.RegDst, 'EX', 'ID/EX'],
      ['ALUSrc', ctrl.ALUSrc, 'EX', 'EX'],
      ['ALUOp', ctrl.ALUOp, 'EX', 'EX'],
      ['ALUCtrl', ctrl.ALUCtrl, 'EX', 'EX'],
      ['Zero', String(zeroFlag), 'EX', 'EX'],
      ['MemRead', ctrl.MemRead, 'MEM', 'MEM'],
      ['MemWrite', ctrl.MemWrite, 'MEM', 'MEM'],
      ['Branch', ctrl.Branch, 'MEM', 'MEM'],
      ['PCSrc', String(pcSrc), 'MEM', 'MEM'],
      ['Jump', ctrl.Jump, 'MEM', 'PC'],
      ['MemtoReg', ctrl.MemtoReg, 'WB', 'WB'],
      ['RegWrite', ctrl.RegWrite, 'WB', 'WB']
    ];
    return `
      <div class="signal-grid mt-3">
        ${entries.map(([k, v, group, badge]) => {
          const cls = v === '1' ? 'sig-1' : (v.includes('X') ? 'sig-x' : 'sig-0');
          return `<div class="signal-box ${cls}">
            <div class="signal-header">
              <span class="signal-name">${k}</span>
              <span class="signal-stage-tag stage-tag-${group}">${badge}</span>
            </div>
            <span class="signal-val">${v}</span>
          </div>`;
        }).join('')}
      </div>`;
  }

  function renderDecoderResultHTML(dec) {
    let fieldsHTML = '';
    if (dec.format === 'R') {
      fieldsHTML = `
        <div class="bit-field" style="border-color:var(--cyan)"><div class="bit-field-header"><span>opcode</span><span>31:26</span></div><div class="bit-field-bin" style="color:var(--cyan)">${M.toBin(dec.opcode,6)}</div><div class="bit-field-dec">dec: ${dec.opcode}</div></div>
        <div class="bit-field" style="border-color:var(--violet)"><div class="bit-field-header"><span>rs</span><span>25:21</span></div><div class="bit-field-bin" style="color:var(--violet)">${M.toBin(dec.rs,5)}</div><div class="bit-field-dec">${dec.rs} (${M.regName(dec.rs)})</div></div>
        <div class="bit-field" style="border-color:var(--amber)"><div class="bit-field-header"><span>rt</span><span>20:16</span></div><div class="bit-field-bin" style="color:var(--amber)">${M.toBin(dec.rt,5)}</div><div class="bit-field-dec">${dec.rt} (${M.regName(dec.rt)})</div></div>
        <div class="bit-field" style="border-color:var(--emerald)"><div class="bit-field-header"><span>rd</span><span>15:11</span></div><div class="bit-field-bin" style="color:var(--emerald)">${M.toBin(dec.rd,5)}</div><div class="bit-field-dec">${dec.rd} (${M.regName(dec.rd)})</div></div>
        <div class="bit-field"><div class="bit-field-header"><span>shamt</span><span>10:6</span></div><div class="bit-field-bin">${M.toBin(dec.shamt,5)}</div><div class="bit-field-dec">dec: ${dec.shamt}</div></div>
        <div class="bit-field" style="border-color:var(--rose)"><div class="bit-field-header"><span>funct</span><span>5:0</span></div><div class="bit-field-bin" style="color:var(--rose)">${M.toBin(dec.funct,6)}</div><div class="bit-field-dec">0x${dec.funct.toString(16).toUpperCase()} (${dec.op})</div></div>`;
    } else if (dec.format === 'I') {
      fieldsHTML = `
        <div class="bit-field" style="border-color:var(--cyan)"><div class="bit-field-header"><span>opcode</span><span>31:26</span></div><div class="bit-field-bin" style="color:var(--cyan)">${M.toBin(dec.opcode,6)}</div><div class="bit-field-dec">0x${dec.opcode.toString(16).toUpperCase()} (${dec.op})</div></div>
        <div class="bit-field" style="border-color:var(--violet)"><div class="bit-field-header"><span>rs</span><span>25:21</span></div><div class="bit-field-bin" style="color:var(--violet)">${M.toBin(dec.rs,5)}</div><div class="bit-field-dec">${dec.rs} (${M.regName(dec.rs)})</div></div>
        <div class="bit-field" style="border-color:var(--amber)"><div class="bit-field-header"><span>rt</span><span>20:16</span></div><div class="bit-field-bin" style="color:var(--amber)">${M.toBin(dec.rt,5)}</div><div class="bit-field-dec">${dec.rt} (${M.regName(dec.rt)})</div></div>
        <div class="bit-field" style="flex:2.2;border-color:var(--emerald)"><div class="bit-field-header"><span>immediate (16-bit)</span><span>15:0</span></div><div class="bit-field-bin" style="color:var(--emerald)">${M.toBin(dec.imm16,16)}</div><div class="bit-field-dec">Signed: <strong>${dec.immSigned}</strong> | Hex: 0x${dec.imm16.toString(16).toUpperCase().padStart(4,'0')}</div></div>`;
    } else {
      fieldsHTML = `
        <div class="bit-field" style="border-color:var(--cyan)"><div class="bit-field-header"><span>opcode</span><span>31:26</span></div><div class="bit-field-bin" style="color:var(--cyan)">${M.toBin(dec.opcode,6)}</div><div class="bit-field-dec">0x${dec.opcode.toString(16).toUpperCase()} (${dec.op})</div></div>
        <div class="bit-field" style="flex:3.5;border-color:var(--emerald)"><div class="bit-field-header"><span>target address (26-bit)</span><span>25:0</span></div><div class="bit-field-bin" style="color:var(--emerald)">${M.toBin(dec.addr26,26)}</div><div class="bit-field-dec">JumpAddr = {(PC+4)[31:28], addr26, 00} = <strong>${M.toHex32(dec.jumpTarget)}</strong></div></div>`;
    }

    const extraAddr = (dec.op === 'beq' || dec.op === 'bne')
      ? `<div class="callout callout-amber"><strong>Tính địa chỉ rẽ nhánh (PC-Relative):</strong> BranchTarget = (PC + 4) + (SignExtImm &lt;&lt; 2) = ${M.toHex32(dec.pc + 4)} + (${dec.immSigned} × 4) = <strong>${M.toHex32(dec.branchTarget)}</strong></div>`
      : (dec.format === 'J'
        ? `<div class="callout callout-emerald"><strong>Tính địa chỉ nhảy (Pseudo-Direct):</strong> PC = {(PC+4)[31:28], address[25:0], 00} = <strong>${M.toHex32(dec.jumpTarget)}</strong></div>`
        : '');

    return `
      <div class="callout">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div><span class="badge badge-cyan">${dec.format}-TYPE</span> <strong class="mono" style="font-size:15px;margin-left:6px">${esc(dec.assembly)}</strong></div>
          <span class="mono" style="color:var(--amber)">${dec.hex}</span>
        </div>
      </div>
      <div class="bit-row">${fieldsHTML}</div>
      ${extraAddr}
      ${renderControlSignalsStrip(dec.ctrl, 0, 0)}
    `;
  }

  function renderTimingSummaryHTML(delays, t) {
    const stg = [
      { k: 'IF', v: Math.max(0, Number(delays.IMem) || 0), col: '#38bdf8' },
      { k: 'ID', v: Math.max(0, Number(delays.Regs) || 0), col: '#a78bfa' },
      { k: 'EX', v: Math.max(0, Number(delays.ALU) || 0), col: '#f59e0b' },
      { k: 'MEM', v: Math.max(0, Number(delays.DMem) || 0), col: '#f43f5e' },
      { k: 'WB', v: Math.max(0, Number(delays.Regs) || 0), col: '#10b981' }
    ];
    const sumStages = stg.reduce((a, b) => a + b.v, 0) || 1;
    const pipeP = Math.max(1, t.pipeCyclePeriod || 1);
    const totalPipe5 = pipeP * 5;
    const scaleMax = Math.max(sumStages, totalPipe5, t.singleCyclePeriod || 1);
    const W = 560, barX = 96, barW = 446;

    let scX = barX;
    const scRects = stg.map(s => {
      const w = Math.max(2, (s.v / scaleMax) * barW);
      const out = `<rect x="${scX.toFixed(1)}" y="24" width="${w.toFixed(1)}" height="28" rx="4" fill="${s.col}" fill-opacity="0.82" stroke="var(--bg-card)" stroke-width="1.2"/>
        ${w > 34 ? `<text x="${(scX + w / 2).toFixed(1)}" y="42" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700" font-family="var(--font-mono)">${s.k}:${s.v}</text>` : ''}`;
      scX += w;
      return out;
    }).join('');

    const slotW = (pipeP / scaleMax) * barW;
    const ppRects = stg.map((s, idx) => {
      const x0 = barX + idx * slotW;
      const busyW = Math.max(2, (s.v / scaleMax) * barW);
      const isMax = s.v === pipeP;
      const idleW = Math.max(0, slotW - busyW);
      return `
        <rect x="${x0.toFixed(1)}" y="78" width="${slotW.toFixed(1)}" height="28" rx="4" fill="var(--bg-elevated)" stroke="${isMax ? '#f43f5e' : 'var(--border-strong)'}" stroke-width="${isMax ? '1.8' : '1'}" stroke-dasharray="${isMax ? '' : '3 2'}"/>
        <rect x="${x0.toFixed(1)}" y="78" width="${busyW.toFixed(1)}" height="28" rx="4" fill="${s.col}" fill-opacity="0.85"/>
        ${busyW > 30 ? `<text x="${(x0 + busyW / 2).toFixed(1)}" y="96" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="var(--font-mono)">${s.k}:${s.v}</text>` : ''}
        ${idleW > 22 ? `<text x="${(x0 + busyW + idleW / 2).toFixed(1)}" y="95" text-anchor="middle" fill="var(--text-muted)" font-size="9" font-family="var(--font-mono)">+${pipeP - s.v}</text>` : ''}`;
    }).join('');

    return `
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Chu kỳ Single-Cycle</div><div class="metric-value" style="color:var(--rose)">${t.singleCyclePeriod} ps</div><div class="metric-sub">f_max = ${t.singleFreqGHz} GHz</div></div>
        <div class="metric-card"><div class="metric-label">Chu kỳ Pipeline / Multi</div><div class="metric-value" style="color:var(--emerald)">${t.pipeCyclePeriod} ps</div><div class="metric-sub">f_max = ${t.pipeFreqGHz} GHz</div></div>
        <div class="metric-card"><div class="metric-label">Speedup lý tưởng (N→∞)</div><div class="metric-value" style="color:var(--cyan)">${t.idealSpeedup}×</div><div class="metric-sub">T_single / T_pipe</div></div>
      </div>
      <div class="viz-svg-card">
        <div class="fw-700 text-sm mb-1">Biểu đồ so sánh độ trễ 5 tầng: Single-Cycle (nối tiếp) vs Pipeline (đồng bộ theo tầng chậm nhất ${pipeP}ps)</div>
        <svg viewBox="0 0 ${W} 112" role="img" aria-label="So sánh chu kỳ Single-Cycle và Pipeline">
          <text x="6" y="42" fill="var(--text-primary)" font-size="11" font-weight="700">Single-Cycle</text>
          <text x="6" y="54" fill="var(--rose)" font-size="9.5" font-family="var(--font-mono)">T = ${t.singleCyclePeriod}ps</text>
          ${scRects}
          <text x="6" y="95" fill="var(--text-primary)" font-size="11" font-weight="700">5-Stage Pipe</text>
          <text x="6" y="107" fill="var(--emerald)" font-size="9.5" font-family="var(--font-mono)">5×${pipeP} = ${totalPipe5}ps</text>
          ${ppRects}
        </svg>
        <div class="text-sm text-muted mt-1">Viền đỏ = tầng nghẽn cổ chai quyết định <code>T_pipe = max(IF, ID, EX, MEM, WB)</code>; phần nét đứt (<code>+ps</code>) là thời gian rảnh chờ xung clock.</div>
      </div>
      <table class="data-table">
        <thead><tr><th>Loại lệnh</th><th>Độ trễ đường đi</th><th>Critical Path</th></tr></thead>
        <tbody>
          ${Object.entries(t.paths).map(([k, v]) => `
            <tr>
              <td><strong>${k}</strong></td>
              <td class="mono" style="color:${v.delay===t.singleCyclePeriod?'var(--rose)':'var(--cyan)'};font-weight:700">${v.delay} ps ${v.delay===t.singleCyclePeriod?'(MAX)':''}</td>
              <td class="mono text-sm">${v.chain}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  function buildBranchFSMHTML(activeState, prevState = null) {
    const states = [
      { id: 0, code: '00', name: 'Strongly Not Taken', pred: 'Đoán: KHÔNG nhảy (N)' },
      { id: 1, code: '01', name: 'Weakly Not Taken', pred: 'Đoán: KHÔNG nhảy (N)' },
      { id: 2, code: '10', name: 'Weakly Taken', pred: 'Đoán: NHẢY (T)' },
      { id: 3, code: '11', name: 'Strongly Taken', pred: 'Đoán: NHẢY (T)' }
    ];
    return `
      <div class="fsm-grid">
        ${states.map(s => {
          const isAct = activeState === s.id;
          const isPrev = prevState !== null && prevState === s.id && prevState !== activeState;
          return `
          <div class="fsm-state ${isAct ? 'active-state' : (isPrev ? 'prev-state' : '')}">
            <div class="badge ${s.id >= 2 ? 'badge-emerald' : 'badge-rose'}">${s.code}</div>
            <div class="fw-700 mt-2" style="font-size:12.5px">${s.name}</div>
            <div class="text-muted text-sm mt-2">${s.pred}</div>
            ${isAct ? `<div class="text-sm fw-700 mt-1" style="color:var(--cyan)">● Hiện tại</div>` : (isPrev ? `<div class="text-sm mt-1" style="color:var(--amber)">↩ Trước đó</div>` : '')}
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderBranchMiniHTML(bp2, bp1, outcomes, opts = {}) {
    const total = bp2.history.length;
    if (total === 0) {
      return `
        ${opts.showFSM ? buildBranchFSMHTML(bp2.finalState) : ''}
        <div class="text-muted">Nhập chuỗi kết quả nhánh (ví dụ: <code>T,T,T,N,T</code>) để mô phỏng từng bước.</div>`;
    }
    const idx = Math.max(0, Math.min(total - 1, opts.stepIdx ?? 0));
    const h2 = bp2.history[idx];
    const h1 = bp1.history[idx];
    let hits2 = 0, hits1 = 0;
    for (let i = 0; i <= idx; i++) {
      if (bp2.history[i].correct) hits2++;
      if (bp1.history[i].correct) hits1++;
    }
    const acc2 = +((hits2 / (idx + 1)) * 100).toFixed(1);
    const acc1 = +((hits1 / (idx + 1)) * 100).toFixed(1);
    const rescuedHere = h2 && h1 && h2.correct && !h1.correct;

    return `
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-bp-first ${idx <= 0 ? 'disabled' : ''}>⏮</button>
          <button class="btn btn-sm" data-bp-prev ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <span class="badge badge-cyan mono">Nhánh ${idx + 1}/${total}</span>
          <button class="btn btn-sm" data-bp-next ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
          <button class="btn btn-sm" data-bp-last ${idx >= total - 1 ? 'disabled' : ''}>⏭</button>
          <button class="btn btn-sm ${opts.isPlaying ? 'btn-amber' : 'btn-primary'}" data-bp-play>${opts.isPlaying ? '⏸ Dừng' : '▶ Tự chạy'}</button>
        </div>
        <span class="text-sm text-muted">Cả chuỗi: 2-bit <strong>${bp2.accuracy}%</strong> · 1-bit <strong>${bp1.accuracy}%</strong></span>
      </div>
      ${opts.showFSM ? buildBranchFSMHTML(h2.nextState, h2.prevState) : ''}
      <div class="step-trace-callout ${h2.correct ? 'is-hit' : 'is-miss'}">
        <span class="badge ${h2.correct ? 'badge-emerald' : 'badge-rose'}">${h2.correct ? '2-BIT ĐÚNG' : '2-BIT SAI (Flush)'}</span>
        <strong>Nhánh #${h2.step}:</strong> Trạng thái <code>${h2.prevLabel}</code> → đoán <strong>${h2.predicted}</strong>, thực tế <strong>${h2.actual}</strong> → chuyển sang <code>${h2.nextLabel}</code>.
        ${h1 ? `<div class="text-sm mt-1">So với <strong>1-bit</strong>: đoán <code>${h1.predicted}</code> (${h1.correct ? '✓ Đúng' : '✕ Sai'})${rescuedHere ? ' — <strong style="color:var(--emerald)">✨ 2-bit cứu được 1 lần sai kép của 1-bit nhờ bộ đệm trễ!</strong>' : ''}</div>` : ''}
      </div>
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">2-Bit đến #${h2.step}</div><div class="metric-value" style="color:var(--emerald)">${acc2}%</div><div class="metric-sub">Đúng ${hits2}/${idx + 1} (Cả chuỗi: ${bp2.accuracy}%)</div></div>
        <div class="metric-card"><div class="metric-label">1-Bit đến #${h2.step}</div><div class="metric-value" style="color:var(--amber)">${acc1}%</div><div class="metric-sub">Đúng ${hits1}/${idx + 1} (Cả chuỗi: ${bp1.accuracy}%)</div></div>
        <div class="metric-card"><div class="metric-label">Chuỗi nhánh</div><div class="metric-value" style="font-size:13px;color:var(--cyan)">${esc(outcomes)}</div><div class="metric-sub">T=Taken, N=Not-Taken</div></div>
      </div>
      <div class="trace-scroll-wrap" style="max-height:240px;overflow-y:auto">
        <table class="data-table mono trace-clickable-table">
          <thead><tr><th>Lần</th><th>Trạng thái 2-bit</th><th>Đoán</th><th>Thực tế</th><th>Kết quả</th><th>Trạng thái mới</th></tr></thead>
          <tbody>
            ${bp2.history.map((h, i) => {
              const cls = i === idx ? (h.correct ? 'trace-row-active-hit' : 'trace-row-active-miss') : (i > idx ? 'trace-row-future' : '');
              return `
              <tr data-bp-step="${i}" class="${cls}" title="Nhấn để xem FSM tại nhánh #${h.step}">
                <td>#${h.step}</td>
                <td>${h.prevLabel}</td>
                <td><strong>${h.predicted}</strong></td>
                <td><strong>${h.actual}</strong></td>
                <td style="color:${h.correct?'var(--emerald)':'var(--rose)'};font-weight:700">${h.correct?'✓ ĐÚNG':'✕ SAI (Flush)'}</td>
                <td>${h.nextLabel}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function wireBranchMiniControls(container, total, st, rerender) {
    if (!container || !total) return;
    const stopPlay = () => {
      if (st.bpPlayTimer) { clearInterval(st.bpPlayTimer); st.bpPlayTimer = null; }
    };
    container.querySelector('[data-bp-first]')?.addEventListener('click', () => { stopPlay(); st.bpStep = 0; rerender(); });
    container.querySelector('[data-bp-prev]')?.addEventListener('click', () => { stopPlay(); st.bpStep = Math.max(0, (st.bpStep || 0) - 1); rerender(); });
    container.querySelector('[data-bp-next]')?.addEventListener('click', () => { stopPlay(); st.bpStep = Math.min(total - 1, (st.bpStep || 0) + 1); rerender(); });
    container.querySelector('[data-bp-last]')?.addEventListener('click', () => { stopPlay(); st.bpStep = total - 1; rerender(); });
    container.querySelector('[data-bp-play]')?.addEventListener('click', () => {
      if (st.bpPlayTimer) { stopPlay(); rerender(); return; }
      if ((st.bpStep || 0) >= total - 1) st.bpStep = 0;
      st.bpPlayTimer = setInterval(() => {
        st.bpStep = (st.bpStep || 0) + 1;
        if (st.bpStep >= total) {
          st.bpStep = total - 1;
          stopPlay();
        }
        rerender();
      }, 1150);
      rerender();
    });
    container.querySelectorAll('[data-bp-step]').forEach(tr => {
      tr.addEventListener('click', () => {
        stopPlay();
        st.bpStep = Number(tr.dataset.bpStep) || 0;
        rerender();
      });
    });
    const row = container.querySelector('tr.trace-row-active-hit, tr.trace-row-active-miss');
    const wrap = row?.closest('.trace-scroll-wrap');
    if (row && wrap) wrap.scrollTop = Math.max(0, row.offsetTop - wrap.clientHeight / 2 + row.offsetHeight / 2);
  }

  /* ========================================================================
     THEORY LAB 1: SINGLE-CYCLE CPU DATAPATH CONTROLLER
     ======================================================================== */
  function initSingleCycleLab() {
    if (!$('sc-svg-container')) return;

    const state = {
      code: SC_PRESETS.slide22.code,
      regPreset: '2x',
      regOverrides: null,
      stepIdx: 0,
      stage: 'ALL',
      showCritPath: false,
      playTimer: null
    };

    const presetSel = $('sc-preset-select');
    if (presetSel) {
      presetSel.innerHTML = Object.entries(SC_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      presetSel.addEventListener('change', () => {
        const p = SC_PRESETS[presetSel.value];
        if (!p) return;
        state.code = p.code;
        state.regPreset = p.regPreset || '2x';
        state.regOverrides = p.regOverrides || null;
        state.stepIdx = 0;
        state.stage = 'ALL';
        $('sc-code-input').value = p.code;
        $('sc-reg-preset').value = state.regPreset;
        render();
      });
    }

    $('sc-code-input').value = state.code;

    $('sc-run-btn')?.addEventListener('click', () => {
      state.code = $('sc-code-input').value;
      state.regPreset = $('sc-reg-preset').value;
      state.regOverrides = null;
      state.stepIdx = 0;
      render();
    });

    $('sc-reg-preset')?.addEventListener('change', () => {
      state.regPreset = $('sc-reg-preset').value;
      state.regOverrides = null;
      render();
    });

    $('sc-crit-btn')?.addEventListener('click', () => {
      state.showCritPath = !state.showCritPath;
      $('sc-crit-btn').classList.toggle('btn-rose', state.showCritPath);
      render();
    });

    $('sc-prev-btn')?.addEventListener('click', () => { state.stepIdx--; render(); });
    $('sc-next-btn')?.addEventListener('click', () => { state.stepIdx++; render(); });

    const stageOrder = ['IF', 'ID', 'EX', 'MEM', 'WB'];
    $('sc-stage-step-btn')?.addEventListener('click', () => {
      if (state.stage === 'ALL') state.stage = 'IF';
      else {
        const idx = stageOrder.indexOf(state.stage);
        if (idx < stageOrder.length - 1) state.stage = stageOrder[idx + 1];
        else { state.stage = 'IF'; state.stepIdx++; }
      }
      render();
    });

    $('sc-play-btn')?.addEventListener('click', () => {
      if (state.playTimer) {
        clearInterval(state.playTimer);
        state.playTimer = null;
        $('sc-play-btn').textContent = '▶ Tự động chạy 5 bước';
        return;
      }
      $('sc-play-btn').textContent = '⏸ Dừng';
      state.stage = 'IF';
      render();
      state.playTimer = setInterval(() => {
        const idx = stageOrder.indexOf(state.stage);
        if (idx < stageOrder.length - 1) {
          state.stage = stageOrder[idx + 1];
        } else {
          state.stage = 'ALL';
          clearInterval(state.playTimer);
          state.playTimer = null;
          $('sc-play-btn').textContent = '▶ Tự động chạy 5 bước';
        }
        render();
      }, 1150);
    });

    document.querySelectorAll('[data-theory-sc-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.stage = btn.dataset.theoryScStage;
        render();
      });
    });

    function showBlockDetail(id, doc, stepData) {
      const box = $('sc-block-inspector');
      if (!box || !doc) return;
      const isAct = stepData?.activeBlocks[id];
      box.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <strong>${esc(doc.title)}</strong>
          <span class="badge ${isAct?'badge-emerald':'badge-rose'}">${isAct?'ĐANG THAM GIA':'KHÔNG DÙNG Ở LỆNH NÀY'} · ${doc.stage}</span>
        </div>
        <p class="text-muted">${esc(doc.desc)}</p>
      `;
    }

    function render() {
      const sim = M.simulateSingleCycle(state.code, {
        regPreset: state.regPreset,
        regOverrides: state.regOverrides
      });
      const total = sim.steps.length;
      state.stepIdx = Math.max(0, Math.min(Math.max(0, total - 1), state.stepIdx));
      const cur = sim.steps[state.stepIdx];

      $('sc-step-badge').textContent = `Lệnh ${total ? state.stepIdx + 1 : 0} / ${total}`;
      $('sc-prev-btn').disabled = state.stepIdx <= 0;
      $('sc-next-btn').disabled = state.stepIdx >= total - 1;

      document.querySelectorAll('[data-theory-sc-stage]').forEach(btn => {
        const st = btn.dataset.theoryScStage;
        btn.className = 'stage-pill' + (state.stage === st ? ' active-' + st : '');
      });

      DP.renderSingleCycleSVG($('sc-svg-container'), cur, {
        stage: state.stage,
        showCritPath: state.showCritPath,
        onBlockClick: showBlockDetail
      });

      if (cur) {
        $('sc-current-banner').innerHTML = `
          <div><span class="badge badge-cyan">Step ${cur.step}</span> <strong class="mono" style="font-size:14px;margin-left:6px">${esc(cur.inst.text)}</strong>
          <span class="mono text-muted" style="margin-left:10px">Hex: ${cur.inst.hex} | PC: ${M.toHex32(cur.pc)} → ${M.toHex32(cur.nextPC)}</span></div>
          <span class="badge badge-amber">ALU: ${cur.inst.ctrl.ALUFnName} = ${cur.aluResult}</span>
        `;
        $('sc-signals-container').innerHTML = renderControlSignalsStrip(cur.inst.ctrl, cur.zeroFlag, cur.pcSrc);

        // Functional units I/O summary
        $('sc-io-table').innerHTML = `
          <tr><td>Instruction Memory</td><td class="mono">Addr = ${M.toHex32(cur.pc)}</td><td class="mono">Inst = ${cur.inst.hex} (${cur.inst.format}-type)</td></tr>
          <tr><td>Registers File</td><td class="mono">R1=${cur.readReg1}(${M.regName(cur.readReg1)}), R2=${cur.readReg2}(${M.regName(cur.readReg2)}), WR=${cur.writeReg}(${M.regName(cur.writeReg)})</td><td class="mono">RD1=${cur.readData1}, RD2=${cur.readData2}, WD=${cur.inst.ctrl.RegWrite==='1'?cur.writeData:'(không ghi)'}</td></tr>
          <tr><td>Sign-Extend</td><td class="mono">In[15:0] = 0x${cur.inst.imm16.toString(16).toUpperCase().padStart(4,'0')}</td><td class="mono">Out[31:0] = ${cur.signExt}</td></tr>
          <tr><td>ALU</td><td class="mono">In1=${cur.aluIn1}, In2=${cur.aluIn2} (${cur.inst.ctrl.ALUCtrl})</td><td class="mono">Result = <strong>${cur.aluResult}</strong>, Zero = <strong>${cur.zeroFlag}</strong></td></tr>
          <tr><td>Data Memory</td><td class="mono">Addr=${cur.aluResult}, WD=${cur.readData2}</td><td class="mono">${cur.inst.isLoad ? 'ReadData = '+cur.memReadData : (cur.inst.isStore ? 'Đã ghi '+cur.readData2+' vào ['+cur.aluResult+']' : 'Không đọc/ghi (MemR=0, MemW=0)')}</td></tr>
        `;

        // Registers Grid
        const regGrid = $('sc-regs-grid');
        if (regGrid) {
          regGrid.innerHTML = cur.regsAfter.map((val, idx) => {
            const changed = cur.regsBefore[idx] !== val;
            const isRead = cur.inst.allReadRegs.includes(idx) && idx !== 0;
            const cls = changed ? 'reg-changed' : (isRead ? 'reg-read' : '');
            return `<div class="reg-item ${cls}"><span>${M.regName(idx)}</span><strong>${val}</strong></div>`;
          }).join('');
        }

        // Scrollable Step-by-Step Walkthrough (Single-Cycle)
        const c = cur.inst.ctrl;
        const wRegName = M.regName(cur.writeReg);
        const oldVal = cur.regsBefore[cur.writeReg];
        const newVal = cur.regsAfter[cur.writeReg];
        const stageTone = (st) => state.stage === st ? 'active' : '';
        appBridge.renderWalkthroughBox($('sc-walkthrough'), {
          title: `Giải thích từng bước lệnh: ${cur.inst.text}`,
          subtitle: `Lệnh ${cur.step}/${total} • ${cur.inst.format}-type`,
          steps: [
            {
              title: 'Bước 1 — IF (Instruction Fetch: Nạp lệnh & Tính PC + 4)',
              badge: 'IF',
              tone: stageTone('IF'),
              body: `• Đưa địa chỉ \`PC = ${M.toHex32(cur.pc)}\` vào **Instruction Memory** ⇒ đọc từ lệnh máy 32-bit \`${cur.inst.hex}\` (**${cur.inst.format}-type**: \`${cur.inst.text}\`).\n• Song song, bộ cộng **PC Adder** cộng 4 byte: \`PC + 4 = ${M.toHex32(cur.pc + 4)}\`.`
            },
            {
              title: 'Bước 2 — ID (Instruction Decode: Giải mã Control & Đọc Thanh ghi)',
              badge: 'ID',
              tone: stageTone('ID'),
              body: `• **Control Unit** đọc 6 bit \`opcode\` → xuất \`RegDst=${c.RegDst}\`, \`ALUSrc=${c.ALUSrc}\`, \`ALUOp=${c.ALUOp}\`, \`MemRead=${c.MemRead}\`, \`MemWrite=${c.MemWrite}\`, \`Branch=${c.Branch}\`, \`Jump=${c.Jump}\`, \`MemtoReg=${c.MemtoReg}\`, \`RegWrite=${c.RegWrite}\`.\n• **Registers File** đọc đồng thời \`Read Reg 1 = ${cur.readReg1} (${M.regName(cur.readReg1)}) → RD1 = ${cur.readData1}\` và \`Read Reg 2 = ${cur.readReg2} (${M.regName(cur.readReg2)}) → RD2 = ${cur.readData2}\`.\n• **Sign-Extend** mở rộng 16 bit thấp \`0x${cur.inst.imm16.toString(16).toUpperCase().padStart(4, '0')}\` thành giá trị 32-bit có dấu \`${cur.signExt}\`.`
            },
            {
              title: 'Bước 3 — EX (Execute: Chọn toán hạng, Tính ALU & Địa chỉ nhánh)',
              badge: 'EX',
              tone: stageTone('EX'),
              body: `• **MUX ALUSrc = \`${c.ALUSrc}\`**: chọn toán hạng thứ 2 cho ALU là ${c.ALUSrc === '1' ? `\`SignExt = ${cur.signExt}\`` : `\`RD2 (${M.regName(cur.readReg2)}) = ${cur.readData2}\``}.\n• **ALU Control = \`${c.ALUCtrl}\` (${c.ALUFnName})**: thực hiện trên \`In1 = ${cur.aluIn1}\`, \`In2 = ${cur.aluIn2}\` ⇒ **\`ALU Result = ${cur.aluResult}\`**, cờ **\`Zero = ${cur.zeroFlag}\`**${cur.inst.isBranch ? `.\n• Song song, **Shift Left 2 + Branch Adder** tính địa chỉ đích rẽ nhánh: \`(PC+4) + (${cur.signExt} << 2) = ${M.toHex32(cur.branchTarget)}\`` : ''}.`
            },
            {
              title: 'Bước 4 — MEM (Memory Access: Truy xuất Data Memory & Cập nhật PC)',
              badge: 'MEM',
              tone: stageTone('MEM'),
              body: `• **Data Memory:** ${cur.inst.isLoad ? `\`MemRead = 1\` ⇒ đọc từ bộ nhớ tại địa chỉ \`${cur.aluResult}\` thu được **\`Read Data = ${cur.memReadData}\`**.` : (cur.inst.isStore ? `\`MemWrite = 1\` ⇒ ghi giá trị \`RD2 = ${cur.readData2}\` vào ô nhớ \`Mem[${cur.aluResult}]\`.` : `\`MemRead = 0, MemWrite = 0\` ⇒ **không đọc/ghi bộ nhớ** (dù dây địa chỉ \`${cur.aluResult}\` và dữ liệu \`${cur.readData2}\` vẫn nối vật lý vào khối).`)}\n• **Cập nhật PC:** \`PCSrc = Branch & Zero = ${cur.pcSrc}\`, \`Jump = ${c.Jump}\` ⇒ **\`Next PC = ${M.toHex32(cur.nextPC)}\`**${cur.nextPC !== cur.pc + 4 ? ' *(rẽ nhánh / nhảy thành công!)*' : ' *(tuần tự `PC + 4`)*'}.`
            },
            {
              title: 'Bước 5 — WB (Write Back: Ghi kết quả về Thanh ghi đích)',
              badge: 'WB',
              tone: stageTone('WB'),
              body: c.RegWrite === '1'
                ? `• \`RegWrite = 1\` ⇒ **MUX RegDst = \`${c.RegDst}\`** chọn thanh ghi đích **\`${wRegName}\` ($${cur.writeReg})**; **MUX MemtoReg = \`${c.MemtoReg}\`** chọn nguồn dữ liệu từ ${c.MemtoReg === '1' ? `**Data Memory** (\`${cur.memReadData}\`)` : `**ALU Result** (\`${cur.aluResult}\`)`}.\n• Cập nhật thanh ghi: \`${wRegName}\` đổi từ \`${oldVal}\` → **\`${newVal}\`**${cur.writeReg === 0 ? ' *(nhưng `$zero` luôn cố định bằng 0)*' : ''}!`
                : `• \`RegWrite = 0\` ⇒ **không ghi ngược về Registers File** (do đó \`RegDst\` và \`MemtoReg\` đều là Don't Care \`X\`).`
            }
          ]
        });
      }
      appBridge.notifyContext();
    }

    appBridge.providers['single-cycle'] = () => {
      const sim = M.simulateSingleCycle(state.code, { regPreset: state.regPreset, regOverrides: state.regOverrides });
      const cur = sim.steps[Math.max(0, Math.min(sim.steps.length - 1, state.stepIdx))];
      if (!cur) return { badge: 'Single-Cycle Datapath', summary: 'Chế độ Single-Cycle (chưa có lệnh).' };
      return {
        badge: `Single-Cycle • ${cur.inst.text} [${state.stage}]`,
        summary: `Người dùng đang xem Tab 1 (Lý thuyết > Single-Cycle Datapath, giai đoạn: ${state.stage}, CriticalPath=${state.showCritPath}).\nLệnh hiện tại (#${cur.step}/${sim.steps.length}): ${cur.inst.text} (Hex: ${cur.inst.hex}, PC=${M.toHex32(cur.pc)} -> NextPC=${M.toHex32(cur.nextPC)}).\nALU: In1=${cur.aluIn1}, In2=${cur.aluIn2}, Result=${cur.aluResult}, Zero=${cur.zeroFlag}, PCSrc=${cur.pcSrc}.\nTín hiệu điều khiển: ${JSON.stringify(cur.inst.ctrl)}`
      };
    };

    render();
  }

  /* ========================================================================
     THEORY LAB 2: 5-STAGE PIPELINE, HAZARDS & FORWARDING
     ======================================================================== */
  function initPipelineLab() {
    if (!$('pp-gantt-container')) return;

    const state = {
      code: PIPE_PRESETS.exam201_clc.code,
      forwarding: true,
      sameCycleRegWB: true,
      cc: 5,
      playTimer: null
    };

    const sel = $('pp-preset-select');
    if (sel) {
      sel.innerHTML = Object.entries(PIPE_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      sel.addEventListener('change', () => {
        const p = PIPE_PRESETS[sel.value];
        if (!p) return;
        state.code = p.code;
        $('pp-code-input').value = p.code;
        state.cc = 5;
        render();
      });
    }

    $('pp-code-input').value = state.code;

    $('pp-run-btn')?.addEventListener('click', () => {
      state.code = $('pp-code-input').value;
      state.cc = 1;
      render();
    });

    $('pp-fwd-toggle')?.addEventListener('change', (e) => {
      state.forwarding = e.target.checked;
      render();
    });

    $('pp-regwb-toggle')?.addEventListener('change', (e) => {
      state.sameCycleRegWB = e.target.checked;
      render();
    });

    $('pp-prev-cc')?.addEventListener('click', () => { state.cc--; render(); });
    $('pp-next-cc')?.addEventListener('click', () => { state.cc++; render(); });

    $('pp-play-cc')?.addEventListener('click', () => {
      if (state.playTimer) {
        clearInterval(state.playTimer);
        state.playTimer = null;
        $('pp-play-cc').textContent = '▶ Chạy từng CC';
        return;
      }
      $('pp-play-cc').textContent = '⏸ Dừng';
      state.playTimer = setInterval(() => {
        const res = M.simulatePipeline(state.code, { forwarding: state.forwarding, sameCycleRegWB: state.sameCycleRegWB });
        if (state.cc < res.totalCycles) state.cc++;
        else state.cc = 1;
        render();
      }, 1050);
    });

    function render() {
      const res = M.simulatePipeline(state.code, {
        forwarding: state.forwarding,
        sameCycleRegWB: state.sameCycleRegWB
      });
      const resNoFwd = M.simulatePipeline(state.code, { forwarding: false, sameCycleRegWB: state.sameCycleRegWB });
      const resWithFwd = M.simulatePipeline(state.code, { forwarding: true, sameCycleRegWB: state.sameCycleRegWB });

      state.cc = Math.max(1, Math.min(Math.max(1, res.totalCycles), state.cc));
      const cyc = res.cycles[state.cc - 1];

      $('pp-cc-badge').textContent = `Chu kỳ CC${state.cc} / ${res.totalCycles}`;
      $('pp-prev-cc').disabled = state.cc <= 1;
      $('pp-next-cc').disabled = state.cc >= res.totalCycles;

      // Metrics comparison
      const fwdSpeedup = resWithFwd.totalCycles > 0 ? (resNoFwd.totalCycles / resWithFwd.totalCycles).toFixed(2) : '1.00';
      $('pp-metrics').innerHTML = `
        <div class="metric-card"><div class="metric-label">Tổng số chu kỳ</div><div class="metric-value" style="color:var(--cyan)">${res.totalCycles} CC</div><div class="metric-sub">No-Fwd: ${resNoFwd.totalCycles} | Fwd: ${resWithFwd.totalCycles}</div></div>
        <div class="metric-card"><div class="metric-label">Số Stall (Bubbles)</div><div class="metric-value" style="color:var(--rose)">${res.stalls}</div><div class="metric-sub">CPI thực tế = ${res.cpi}</div></div>
        <div class="metric-card"><div class="metric-label">RAW Data Hazards</div><div class="metric-value" style="color:var(--amber)">${res.rawHazards.length}</div><div class="metric-sub">Lần Forward: ${res.forwards.length}</div></div>
        <div class="metric-card"><div class="metric-label">Speedup (Fwd vs No-Fwd)</div><div class="metric-value" style="color:var(--emerald)">${fwdSpeedup}×</div><div class="metric-sub">vs Multi-cycle (${res.multiCycleTotal} CC): ${res.speedupVsMulti}×</div></div>
      `;

      PP.renderPipelineGantt($('pp-gantt-container'), res, state.cc, (cc) => {
        state.cc = cc; render();
      });
      PP.renderPipelineDatapathSVG($('pp-svg-container'), res, state.cc);

      // Cycle-level inspection panel
      if (cyc) {
        const ac = cyc.activeControl;
        $('pp-cycle-detail').innerHTML = `
          <div class="grid-2">
            <div>
              <div class="fw-700 mb-2">Tín hiệu tại các tầng ở CC${cyc.cc}</div>
              <table class="data-table mono text-sm">
                <tr><td><strong>Control Unit (ID)</strong></td><td>${ac.atControlUnit_ID ? `RegDst=${ac.atControlUnit_ID.RegDst}, ALUSrc=${ac.atControlUnit_ID.ALUSrc}, MemR=${ac.atControlUnit_ID.MemRead}, MemW=${ac.atControlUnit_ID.MemWrite}, RegW=${ac.atControlUnit_ID.RegWrite}` : 'Stall / Idle (Zeroed)'}</td></tr>
                <tr><td><strong>ID/EX → EX</strong></td><td>RegDst=${ac.atEX.RegDst}, ALUSrc=${ac.atEX.ALUSrc}, ALUOp=${ac.atEX.ALUOp} (${esc(ac.atEX.inst)})</td></tr>
                <tr><td><strong>EX/MEM → MEM</strong></td><td>Branch=${ac.atMEM.Branch}, MemRead=${ac.atMEM.MemRead}, MemWrite=${ac.atMEM.MemWrite} (${esc(ac.atMEM.inst)})</td></tr>
                <tr><td><strong>MEM/WB → WB</strong></td><td>RegWrite=${ac.atWB.RegWrite}, MemtoReg=${ac.atWB.MemtoReg} (${esc(ac.atWB.inst)})</td></tr>
              </table>
            </div>
            <div>
              <div class="fw-700 mb-2">Forwarding &amp; Hazard Detection ở CC${cyc.cc}</div>
              <div class="signal-grid" style="grid-template-columns:repeat(4,1fr)">
                <div class="signal-box ${cyc.ForwardA!=='00'?'sig-1':'sig-0'}"><span class="signal-name">ForwardA (F1)</span><span class="signal-val">${cyc.ForwardA}</span></div>
                <div class="signal-box ${cyc.ForwardB!=='00'?'sig-1':'sig-0'}"><span class="signal-name">ForwardB (F2)</span><span class="signal-val">${cyc.ForwardB}</span></div>
                <div class="signal-box ${cyc.PCWrite==='1'?'sig-1':'sig-x'}"><span class="signal-name">PCWrite</span><span class="signal-val">${cyc.PCWrite}</span></div>
                <div class="signal-box ${cyc.IFIDWrite==='1'?'sig-1':'sig-x'}"><span class="signal-name">IF/ID.Write</span><span class="signal-val">${cyc.IFIDWrite}</span></div>
              </div>
              <div class="mt-2 text-sm text-muted">
                ${cyc.fwdADetail ? `<div style="color:var(--emerald)">✓ ForwardA=${cyc.ForwardA}: chuyển <strong>${cyc.fwdADetail.reg}</strong> từ <strong>${cyc.fwdADetail.source}</strong> (I${cyc.fwdADetail.fromIdx+1}) → ALU In1 (I${cyc.fwdADetail.toIdx+1})</div>` : ''}
                ${cyc.fwdBDetail ? `<div style="color:var(--emerald)">✓ ForwardB=${cyc.ForwardB}: chuyển <strong>${cyc.fwdBDetail.reg}</strong> từ <strong>${cyc.fwdBDetail.source}</strong> (I${cyc.fwdBDetail.fromIdx+1}) → ALU In2 (I${cyc.fwdBDetail.toIdx+1})</div>` : ''}
                ${cyc.stall ? `<div style="color:var(--rose)"><strong>⚠ ${esc(cyc.stallReason)}</strong></div>` : ''}
                ${!cyc.fwdADetail && !cyc.fwdBDetail && !cyc.stall ? 'Không có Forwarding hay Stall xảy ra ở chu kỳ này.' : ''}
              </div>
            </div>
          </div>
        `;
      }

      // Dependency Table
      const depBody = $('pp-deps-body');
      if (depBody) {
        if (res.deps.length === 0) {
          depBody.innerHTML = `<tr><td colspan="5" class="text-muted" style="text-align:center">Không phát hiện phụ thuộc dữ liệu giữa các lệnh!</td></tr>`;
        } else {
          depBody.innerHTML = res.deps.map(d => `
            <tr>
              <td><span class="badge ${d.type==='RAW'?(d.isHazard?'badge-rose':'badge-amber'):'badge-violet'}">${d.type}</span></td>
              <td class="mono">I${d.from+1} → I${d.to+1}</td>
              <td class="mono"><strong>${d.regName}</strong></td>
              <td>Khoảng cách ${d.dist} lệnh</td>
              <td>${d.type==='RAW' ? (d.isLoadUse ? '<strong style="color:var(--rose)">Load-Use Hazard (Cần 1 Stall dù có Fwd!)</strong>' : (d.isHazard ? '<span style="color:var(--amber)">Data Hazard (Giải quyết hoàn toàn bằng Forwarding)</span>' : 'An toàn (≥ 3 lệnh)')) : 'Name Dependence (Không gây hazard trên MIPS 5 tầng in-order)'}</td>
            </tr>`).join('');
        }
      }

      // Scrollable Step-by-Step Walkthrough (Pipeline)
      if (cyc) {
        const rawList = res.deps.filter(d => d.type === 'RAW' && d.isHazard);
        const loadUseCount = rawList.filter(d => d.isLoadUse).length;
        const eventsLog = res.cycles
          .filter(c => c.stall || c.fwdADetail || c.fwdBDetail)
          .map(c => {
            const parts = [];
            if (c.stall) parts.push(`⚠ **Stall** (${c.stallReason})`);
            if (c.fwdADetail) parts.push(`ForwardA=\`${c.ForwardA}\` (\`${c.fwdADetail.reg}\` từ \`${c.fwdADetail.source}\` I${c.fwdADetail.fromIdx + 1}→I${c.fwdADetail.toIdx + 1})`);
            if (c.fwdBDetail) parts.push(`ForwardB=\`${c.ForwardB}\` (\`${c.fwdBDetail.reg}\` từ \`${c.fwdBDetail.source}\` I${c.fwdBDetail.fromIdx + 1}→I${c.fwdBDetail.toIdx + 1})`);
            return `- **CC${c.cc}:** ${parts.join(' • ')}`;
          }).join('\n');

        appBridge.renderWalkthroughBox($('pp-walkthrough'), {
          title: `Giải thích hệ thống Pipeline tại chu kỳ CC${cyc.cc} / ${res.totalCycles}`,
          subtitle: `Forwarding: ${state.forwarding ? 'BẬT' : 'TẮT'} • ${res.instructions.length} lệnh`,
          steps: [
            {
              title: 'Bước 1 — Tổng quan chuỗi lệnh & Phân tích RAW Hazards',
              badge: `${rawList.length} RAW Hazard`,
              body: `• Chuỗi gồm **${res.instructions.length} lệnh** chạy trên đường ống 5 tầng (\`Forwarding = ${state.forwarding ? 'BẬT' : 'TẮT'}\`, \`Internal RegFile Bypass = ${state.sameCycleRegWB ? 'BẬT' : 'TẮT'}\`).\n• Phát hiện **${rawList.length} Data Hazard thực sự (RAW khoảng cách ≤ 2)**${loadUseCount > 0 ? `, trong đó có **${loadUseCount} Load-Use Hazard** (bắt buộc chèn 1 Stall dù bật Forwarding!)` : ' (không có Load-Use Hazard)'}.`
            },
            {
              title: `Bước 2 — Soi chi tiết từng tầng phần cứng ở đúng chu kỳ CC${cyc.cc}`,
              badge: `CC${cyc.cc}`,
              tone: cyc.stall ? 'warn' : ((cyc.fwdADetail || cyc.fwdBDetail) ? 'ok' : 'active'),
              body: `• **IF:** ${cyc.stages.IF ? `Nạp \`${cyc.stages.IF.text}\`` : 'Rảnh / đã nạp hết lệnh'}${cyc.PCWrite === '0' ? ' (**đóng băng** vì `PCWrite = 0`)' : ''}.\n• **ID:** ${cyc.stages.ID ? `Giải mã \`${cyc.stages.ID.text}\`` : 'Rảnh'}${cyc.stall ? ` ⇒ **⚠ STALL:** ${cyc.stallReason} (\`PCWrite=0, IF/ID.Write=0\`, chèn Bubble sang EX!)` : ''}.\n• **EX:** ${cyc.stages.EX ? `Thực thi \`${cyc.stages.EX.text}\` với \`ForwardA=${cyc.ForwardA}\`, \`ForwardB=${cyc.ForwardB}\`` : 'Bubble (NOP — không tính toán)'}${cyc.fwdADetail ? `\n  ↳ *ForwardA=\`${cyc.ForwardA}\`*: lấy \`${cyc.fwdADetail.reg}\` trực tiếp từ **${cyc.fwdADetail.source}** (I${cyc.fwdADetail.fromIdx + 1}) đưa vào ALU In1!` : ''}${cyc.fwdBDetail ? `\n  ↳ *ForwardB=\`${cyc.ForwardB}\`*: lấy \`${cyc.fwdBDetail.reg}\` trực tiếp từ **${cyc.fwdBDetail.source}** (I${cyc.fwdBDetail.fromIdx + 1}) đưa vào ALU In2!` : ''}.\n• **MEM:** ${cyc.stages.MEM ? `\`${cyc.stages.MEM.text}\` (\`MemR=${cyc.activeControl.atMEM.MemRead}, MemW=${cyc.activeControl.atMEM.MemWrite}, Br=${cyc.activeControl.atMEM.Branch}\`)` : 'Bubble / Rảnh'}.\n• **WB:** ${cyc.stages.WB ? `\`${cyc.stages.WB.text}\` (\`RegWrite=${cyc.activeControl.atWB.RegWrite}, MemtoReg=${cyc.activeControl.atWB.MemtoReg}\`)` : 'Bubble / Rảnh'}.`
            },
            {
              title: 'Bước 3 — Nhật ký toàn bộ các chu kỳ xảy ra Stall & Forwarding',
              badge: `${res.stalls} Stall · ${res.forwards.length} Fwd`,
              body: eventsLog || 'Không có Stall hay Forwarding nào xảy ra trong toàn bộ chuỗi lệnh này — đường ống chạy mượt ở tốc độ tối đa!'
            },
            {
              title: 'Bước 4 — Công thức tổng số chu kỳ & So sánh hiệu năng',
              badge: `${res.totalCycles} CC`,
              tone: 'ok',
              body: `• Áp dụng công thức: $\\text{Total Cycles} = 5 + (N - 1) + \\text{Stalls} = 5 + (${res.instructions.length} - 1) + ${res.stalls} = \\mathbf{${res.totalCycles}\\text{ CC}}$ ($\\text{CPI} = ${res.cpi}$).\n• So sánh: **Không Forwarding = ${resNoFwd.totalCycles} CC** vs **Có Forwarding = ${resWithFwd.totalCycles} CC** ⇒ Forwarding tăng tốc **${fwdSpeedup}×** (và nhanh hơn Multi-Cycle \`${res.multiCycleTotal} CC\` tới **${res.speedupVsMulti}×**).`
            }
          ]
        });
      }
      appBridge.notifyContext();
    }

    appBridge.providers['pipeline'] = () => {
      const res = M.simulatePipeline(state.code, { forwarding: state.forwarding, sameCycleRegWB: state.sameCycleRegWB });
      const cyc = res.cycles[Math.max(0, Math.min(res.cycles.length - 1, state.cc - 1))];
      return {
        badge: `Pipeline CC${cyc?.cc || 1}/${res.totalCycles} • FwdA=${cyc?.ForwardA || '00'}, FwdB=${cyc?.ForwardB || '00'}`,
        summary: `Người dùng đang xem Tab 1 (Lý thuyết > Pipeline 5 tầng, Forwarding=${state.forwarding ? 'BẬT' : 'TẮT'}, SameCycleWB/ID=${state.sameCycleRegWB}).\nMã MIPS:\n${state.code}\nTổng: ${res.totalCycles} CC, Stalls: ${res.stalls}, RAW Hazards: ${res.rawHazards.length}.\nĐang dừng tại CC${cyc?.cc}:\n- IF: ${cyc?.stages.IF?.text || 'idle'}\n- ID: ${cyc?.stages.ID?.text || 'idle'}${cyc?.stall ? ' (STALL: ' + cyc.stallReason + ')' : ''}\n- EX: ${cyc?.stages.EX?.text || 'Bubble'}\n- MEM: ${cyc?.stages.MEM?.text || 'Bubble'}\n- WB: ${cyc?.stages.WB?.text || 'Bubble'}\n- ForwardA=${cyc?.ForwardA}, ForwardB=${cyc?.ForwardB}, PCWrite=${cyc?.PCWrite}, IF/ID.Write=${cyc?.IFIDWrite}`
      };
    };

    render();
  }

  /* ========================================================================
     THEORY LAB 3: 32-BIT INSTRUCTION DECODER & ASSEMBLER
     ======================================================================== */
  function initDecoderLab() {
    if (!$('dec-output')) return;

    let lastDec = null;
    function runHex(hexStr, pcVal) {
      const dec = M.decodeMachineCode(hexStr, pcVal);
      lastDec = dec;
      $('dec-output').innerHTML = renderDecoderResultHTML(dec);
      const bin32 = M.toBin(dec.word, 32);
      const step3Body = dec.format === 'R'
        ? `• \`rs [25:21]\` = \`${M.toBin(dec.rs, 5)}\` = **${dec.rs} (\`${M.regName(dec.rs)}\`)**.\n• \`rt [20:16]\` = \`${M.toBin(dec.rt, 5)}\` = **${dec.rt} (\`${M.regName(dec.rt)}\`)**.\n• \`rd [15:11]\` = \`${M.toBin(dec.rd, 5)}\` = **${dec.rd} (\`${M.regName(dec.rd)}\`)**.\n• \`shamt [10:6]\` = \`${M.toBin(dec.shamt, 5)}\` = **${dec.shamt}**, \`funct [5:0]\` = \`${M.toBin(dec.funct, 6)}\` (\`0x${dec.funct.toString(16).toUpperCase()}\`) ⇒ lệnh **\`${dec.assembly}\`**!`
        : (dec.format === 'I'
          ? `• \`rs [25:21]\` = \`${M.toBin(dec.rs, 5)}\` = **${dec.rs} (\`${M.regName(dec.rs)}\`)**.\n• \`rt [20:16]\` = \`${M.toBin(dec.rt, 5)}\` = **${dec.rt} (\`${M.regName(dec.rt)}\`)**.\n• \`imm [15:0]\` = \`${M.toBin(dec.imm16, 16)}\` = \`0x${dec.imm16.toString(16).toUpperCase().padStart(4, '0')}\` ⇒ giá trị có dấu bù 2 = **${dec.immSigned}** ⇒ lệnh **\`${dec.assembly}\`**!`
          : `• \`address [25:0]\` = \`${M.toBin(dec.addr26, 26)}\` (\`0x${dec.addr26.toString(16).toUpperCase()}\`) ⇒ lệnh **\`${dec.assembly}\`**!`);
      const step4Body = (dec.op === 'beq' || dec.op === 'bne')
        ? `• Lệnh rẽ nhánh tính địa chỉ đích theo PC tương đối: $\\text{Target} = (\\text{PC}+4) + (\\text{imm}_{\\text{signed}} \\times 4) = \\texttt{${M.toHex32(dec.pc + 4)}} + (${dec.immSigned} \\times 4) = \\mathbf{\\texttt{${M.toHex32(dec.branchTarget)}}}$.\n• Tín hiệu điều khiển chính: \`Branch=1\`, \`ALUOp=01\` (SUB so sánh), \`RegWrite=0\`.`
        : (dec.format === 'J'
          ? `• Lệnh nhảy ghép **4 bit cao của \`PC+4\`** (\`${M.toHex32(dec.pc + 4).slice(0, 3)}\`) + \`addr26\` dịch trái 2 bit (\`00₂\`) ⇒ **\`JumpAddr = ${M.toHex32(dec.jumpTarget)}\`**.\n• Tín hiệu điều khiển chính: \`Jump=1\`, \`RegWrite=${dec.ctrl.RegWrite}\`.`
          : `• Lệnh thực hiện tuần tự (\`Next PC = PC + 4 = ${M.toHex32(dec.pc + 4)}\`).\n• Tín hiệu điều khiển chính: \`RegDst=${dec.ctrl.RegDst}\`, \`ALUSrc=${dec.ctrl.ALUSrc}\`, \`ALUOp=${dec.ctrl.ALUOp}\` (\`${dec.ctrl.ALUCtrl} = ${dec.ctrl.ALUFnName}\`), \`MemRead=${dec.ctrl.MemRead}\`, \`MemWrite=${dec.ctrl.MemWrite}\`, \`RegWrite=${dec.ctrl.RegWrite}\`.`);

      appBridge.renderWalkthroughBox($('dec-walkthrough'), {
        title: `Giải thích từng bước giải mã 32-bit: ${dec.hex} → ${dec.assembly}`,
        subtitle: `${dec.format}-TYPE • PC = ${M.toHex32(dec.pc)}`,
        steps: [
          {
            title: 'Bước 1 — Đổi từ máy 32-bit sang Nhị phân',
            badge: '32 bit',
            body: `\`${dec.hex}\` = \`${bin32.match(/.{1,4}/g).join('_')}₂\`.`
          },
          {
            title: 'Bước 2 — Đọc 6 bit cao [31:26] để nhận diện Khuôn dạng (Opcode)',
            badge: `op = 0x${dec.opcode.toString(16).toUpperCase().padStart(2, '0')}`,
            body: `6 bit đầu = \`${M.toBin(dec.opcode, 6)}\` (${dec.opcode}) ⇒ ${dec.format === 'R' ? 'bằng `0` nên chắc chắn là **R-type** (tra tiếp 6 bit cuối `funct` để biết tên lệnh)!' : (dec.format === 'J' ? 'bằng `2 (j)` hoặc `3 (jal)` ⇒ **J-type** (26 bit địa chỉ)!' : `khác \`0, 2, 3\` ⇒ **I-type** (lệnh \`${dec.op}\`, 16 bit immediate)!`)}`
          },
          {
            title: 'Bước 3 — Bóc tách từng trường bit & Ghép lệnh Hợp ngữ',
            badge: dec.assembly,
            tone: 'ok',
            body: step3Body
          },
          {
            title: 'Bước 4 — Tính địa chỉ đích & Suy ra Tín hiệu Điều khiển',
            badge: dec.ctrl.ALUFnName,
            body: step4Body
          }
        ]
      });
      appBridge.notifyContext();
    }

    appBridge.providers['decoder'] = () => ({
      badge: lastDec ? `Giải mã 32-bit • ${lastDec.hex} (${lastDec.format}-type)` : 'Giải mã lệnh 32-bit',
      summary: lastDec
        ? `Người dùng đang xem Tab 1 (Giải mã 32-bit): Hex=${lastDec.hex}, PC=${M.toHex32(lastDec.pc)} => ${lastDec.assembly} (${lastDec.format}-type), Control=${JSON.stringify(lastDec.ctrl)}`
        : 'Đang xem công cụ giải mã lệnh 32-bit.'
    });

    $('dec-hex-btn')?.addEventListener('click', () => {
      const hex = $('dec-hex-input').value.trim();
      const pc = parseInt($('dec-pc-input').value.trim(), 16) || 0x00400000;
      runHex(hex, pc);
    });

    $('dec-asm-btn')?.addEventListener('click', () => {
      const asm = $('dec-asm-input').value.trim();
      const pc = parseInt($('dec-pc-input').value.trim(), 16) || 0x00400000;
      const res = M.assemble(asm, pc);
      if (res.instructions.length > 0) {
        const ins = res.instructions[0];
        $('dec-hex-input').value = ins.hex;
        runHex(ins.hex, pc);
      }
    });

    document.querySelectorAll('[data-dec-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pcHex = btn.dataset.decPc || '0x00400000';
        const pcVal = parseInt(pcHex, 16) || 0x00400000;
        $('dec-hex-input').value = btn.dataset.decSample;
        $('dec-pc-input').value = pcHex;
        runHex(btn.dataset.decSample, pcVal);
      });
    });

    document.querySelectorAll('[data-dec-asm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const asm = btn.dataset.decAsm;
        const pcVal = parseInt($('dec-pc-input').value.trim(), 16) || 0x00400000;
        $('dec-asm-input').value = asm;
        const res = M.assemble(asm, pcVal);
        if (res.instructions.length > 0) {
          $('dec-hex-input').value = res.instructions[0].hex;
          runHex(res.instructions[0].hex, pcVal);
        }
      });
    });

    appBridge.openDecoderWithAsm = (asm) => {
      const pc = 0x00400000;
      const res = M.assemble(asm, pc);
      if (res.instructions.length > 0) {
        const ins = res.instructions[0];
        if ($('dec-asm-input')) $('dec-asm-input').value = asm;
        if ($('dec-hex-input')) $('dec-hex-input').value = ins.hex;
        if ($('dec-pc-input')) $('dec-pc-input').value = '0x00400000';
        runHex(ins.hex, pc);
      }
      if (window.innerWidth < 1180 && appBridge.closeMipsRefDrawer) appBridge.closeMipsRefDrawer();
      if (appBridge.switchMainTab) appBridge.switchMainTab('theory');
      if (appBridge.switchSubTab) appBridge.switchSubTab('decoder');
    };

    runHex('0x124BFFFC', 0x00400000);
  }

  /* ========================================================================
     THEORY LAB 4: CRITICAL PATH & ARCHITECTURE COMPARISON
     ======================================================================== */
  function initTimingLab() {
    if (!$('time-results')) return;

    const fields = ['IMem', 'Regs', 'ALU', 'DMem', 'Mux', 'Add', 'SE', 'SL2'];
    const sel = $('time-preset-select');
    if (sel) {
      sel.innerHTML = Object.entries(M.DELAY_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      sel.addEventListener('change', () => {
        const p = M.DELAY_PRESETS[sel.value];
        if (!p) return;
        fields.forEach(f => { const el = $('delay-' + f); if (el) el.value = p[f]; });
        render();
      });
    }

    fields.forEach(f => $('delay-' + f)?.addEventListener('input', render));
    $('time-icount')?.addEventListener('input', render);

    function render() {
      const d = {};
      fields.forEach(f => d[f] = Number($('delay-' + f)?.value) || 0);
      const N = Math.max(1, Number($('time-icount')?.value) || 100);
      const t = M.calculateTimings(d);

      const totalSingle = N * t.singleCyclePeriod;
      const totalPipe = (5 + N - 1) * t.pipeCyclePeriod;
      const actualSpeedup = totalPipe > 0 ? (totalSingle / totalPipe).toFixed(2) : '0';

      $('time-results').innerHTML = renderTimingSummaryHTML(d, t) + `
        <div class="callout callout-emerald mt-3">
          <strong>Với N = ${N.toLocaleString()} lệnh (không stall):</strong><br>
          • Thời gian Single-Cycle = <code>${N} × ${t.singleCyclePeriod} ps = ${totalSingle.toLocaleString()} ps</code><br>
          • Thời gian Pipeline 5 tầng = <code>(5 + ${N} - 1) × ${t.pipeCyclePeriod} ps = ${totalPipe.toLocaleString()} ps</code><br>
          • <strong>Speedup thực tế = ${actualSpeedup}×</strong> (Tiệm cận lý tưởng ${t.idealSpeedup}× khi N → ∞; Pipeline tăng <em>Throughput</em> nhưng <strong>Latency</strong> của 1 lệnh là <code>5 × ${t.pipeCyclePeriod} = ${5*t.pipeCyclePeriod} ps</code> không hề giảm!)
        </div>
      `;

      // Visual comparison bars (3 instructions: lw, add, sw)
      const bars = $('time-visual-bars');
      if (bars) {
        const maxT = Math.max(1, 3 * t.singleCyclePeriod);
        const wSC = (t.singleCyclePeriod / maxT) * 100;
        const wP = (t.pipeCyclePeriod / maxT) * 100;
        bars.innerHTML = `
          <div class="mb-3">
            <div class="text-sm fw-700 mb-2">Single-Cycle (3 lệnh liên tiếp = ${3*t.singleCyclePeriod} ps — mỗi lệnh chiếm trọn 1 chu kỳ ${t.singleCyclePeriod} ps):</div>
            <div style="display:flex;gap:3px">
              <div style="width:${wSC}%;background:var(--cyan-dim);border:1px solid var(--cyan);padding:6px;border-radius:6px;font-family:var(--font-mono);font-size:11px;text-align:center">I1: lw (${t.singleCyclePeriod}ps)</div>
              <div style="width:${wSC}%;background:var(--violet-dim);border:1px solid var(--violet);padding:6px;border-radius:6px;font-family:var(--font-mono);font-size:11px;text-align:center">I2: add (${t.singleCyclePeriod}ps)</div>
              <div style="width:${wSC}%;background:var(--amber-dim);border:1px solid var(--amber);padding:6px;border-radius:6px;font-family:var(--font-mono);font-size:11px;text-align:center">I3: sw (${t.singleCyclePeriod}ps)</div>
            </div>
          </div>
          <div>
            <div class="text-sm fw-700 mb-2">Pipeline 5 tầng (3 lệnh gối đầu = ${7*t.pipeCyclePeriod} ps — mỗi tầng ${t.pipeCyclePeriod} ps):</div>
            ${['I1: lw','I2: add','I3: sw'].map((lbl, i) => `
              <div style="display:flex;align-items:center;margin-bottom:4px">
                <div style="width:${i*wP}%"></div>
                ${['IF','ID','EX','MEM','WB'].map(st => `<div style="width:${wP}%;min-width:34px;margin-right:2px;padding:4px 2px;text-align:center;border-radius:4px;font-family:var(--font-mono);font-size:10px;font-weight:700" class="cell-${st}">${st}</div>`).join('')}
                <span class="text-sm text-muted" style="margin-left:6px">${lbl}</span>
              </div>
            `).join('')}
          </div>
        `;
      }
      appBridge.renderWalkthroughBox($('time-walkthrough'), {
        title: `Giải thích từng bước Critical Path & Speedup (N = ${N.toLocaleString()} lệnh)`,
        subtitle: `Single ${t.singleCyclePeriod}ps vs Pipe ${t.pipeCyclePeriod}ps`,
        steps: [
          {
            title: 'Bước 1 — Cộng độ trễ nối tiếp từng loại lệnh',
            badge: '5 nhóm lệnh',
            body: Object.entries(t.paths).map(([k, v]) => `• **${k}:** \`${v.chain}\` = **${v.delay} ps**${v.delay === t.singleCyclePeriod ? ' ← *(Đường găng dài nhất!)*' : ''}`).join('\n')
          },
          {
            title: 'Bước 2 — Xác định Chu kỳ & Tần số cực đại Single-Cycle',
            badge: `${t.singleFreqGHz} GHz`,
            body: `Vì mọi lệnh dùng chung 1 chu kỳ xung nhịp cố định, ta bắt buộc chọn lệnh dài nhất:\n$$T_{\\text{single}} = \\max = \\mathbf{${t.singleCyclePeriod}\\text{ ps}} \\Rightarrow f_{\\max} = \\frac{1000}{${t.singleCyclePeriod}} = \\mathbf{${t.singleFreqGHz}\\text{ GHz}}$$`
          },
          {
            title: 'Bước 3 — Xác định Chu kỳ Pipeline (Nút cổ chai 5 tầng)',
            badge: `${t.pipeFreqGHz} GHz`,
            body: `Độ trễ từng tầng: \`IF=${t.stages.IF}ps, ID=${t.stages.ID}ps, EX=${t.stages.EX}ps, MEM=${t.stages.MEM}ps, WB=${t.stages.WB}ps\`.\n$$T_{\\text{pipe}} = \\max(\\text{5 tầng}) = \\mathbf{${t.pipeCyclePeriod}\\text{ ps}} \\Rightarrow f_{\\text{pipe}} = \\mathbf{${t.pipeFreqGHz}\\text{ GHz}}$$\n*(Latency của 1 lệnh đơn lẻ trên Pipeline là \`5 × ${t.pipeCyclePeriod} = ${5 * t.pipeCyclePeriod} ps\`, KHÔNG giảm — Pipeline chỉ tăng **Throughput**!)*`
          },
          {
            title: `Bước 4 — Tính Thời gian chạy N = ${N.toLocaleString()} lệnh & Speedup`,
            badge: `${actualSpeedup}×`,
            tone: 'ok',
            body: `• **Single-Cycle:** $N \\times T_{\\text{single}} = ${N.toLocaleString()} \\times ${t.singleCyclePeriod} = \\mathbf{${totalSingle.toLocaleString()}\\text{ ps}}$.\n• **Pipeline 5 tầng (không stall):** $(5 + N - 1) \\times T_{\\text{pipe}} = ${(N + 4).toLocaleString()} \\times ${t.pipeCyclePeriod} = \\mathbf{${totalPipe.toLocaleString()}\\text{ ps}}$.\n• **Speedup thực tế:** $\\frac{${totalSingle.toLocaleString()}}{${totalPipe.toLocaleString()}} = \\mathbf{${actualSpeedup}\\times}$ (tiệm cận lý tưởng $\\frac{${t.singleCyclePeriod}}{${t.pipeCyclePeriod}} = \\mathbf{${t.idealSpeedup}\\times}$ khi $N \\to \\infty$).`
          }
        ]
      });
      appBridge.notifyContext();
    }

    appBridge.providers['timing'] = () => {
      const d = {};
      fields.forEach(f => d[f] = Number($('delay-' + f)?.value) || 0);
      const t = M.calculateTimings(d);
      return {
        badge: `Timing • Single=${t.singleCyclePeriod}ps vs Pipe=${t.pipeCyclePeriod}ps (${t.idealSpeedup}×)`,
        summary: `Người dùng đang xem Tab 1 (Critical Path & Speedup): Delays=${JSON.stringify(d)}, SingleCycle=${t.singleCyclePeriod}ps (${t.singleFreqGHz}GHz), Pipeline=${t.pipeCyclePeriod}ps (${t.pipeFreqGHz}GHz), Speedup lý tưởng=${t.idealSpeedup}×.`
      };
    };

    render();
  }

  /* ========================================================================
     THEORY LAB 5: CONTROL HAZARDS & BRANCH PREDICTION FSM
     ======================================================================== */
  function initBranchLab() {
    if (!$('bp-fsm-display')) return;

    const state = {
      outcomes: 'T,T,T,T,N,T,T,T,T,N',
      initState: 3,
      bpStep: 0,
      bpPlayTimer: null
    };

    const stopBpPlay = () => {
      if (state.bpPlayTimer) { clearInterval(state.bpPlayTimer); state.bpPlayTimer = null; }
    };

    $('bp-outcomes-input').value = state.outcomes;

    $('bp-run-btn')?.addEventListener('click', () => {
      stopBpPlay();
      state.outcomes = $('bp-outcomes-input').value;
      state.initState = Number($('bp-init-state').value) || 0;
      state.bpStep = 0;
      render();
    });

    $('bp-add-t')?.addEventListener('click', () => {
      stopBpPlay();
      state.outcomes = state.outcomes ? state.outcomes + ',T' : 'T';
      $('bp-outcomes-input').value = state.outcomes;
      state.bpStep = state.outcomes.split(',').filter(Boolean).length - 1;
      render();
    });
    $('bp-add-n')?.addEventListener('click', () => {
      stopBpPlay();
      state.outcomes = state.outcomes ? state.outcomes + ',N' : 'N';
      $('bp-outcomes-input').value = state.outcomes;
      state.bpStep = state.outcomes.split(',').filter(Boolean).length - 1;
      render();
    });
    $('bp-clear')?.addEventListener('click', () => {
      stopBpPlay();
      state.outcomes = '';
      $('bp-outcomes-input').value = '';
      state.bpStep = 0;
      render();
    });
    $('bp-init-state')?.addEventListener('change', () => {
      stopBpPlay();
      state.initState = Number($('bp-init-state').value) || 0;
      state.bpStep = 0;
      render();
    });

    document.querySelectorAll('[data-bp-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopBpPlay();
        state.outcomes = btn.dataset.bpPreset;
        if (btn.dataset.bpInit !== undefined) {
          state.initState = Number(btn.dataset.bpInit);
          if ($('bp-init-state')) $('bp-init-state').value = String(state.initState);
        }
        $('bp-outcomes-input').value = state.outcomes;
        state.bpStep = 0;
        render();
      });
    });

    function render() {
      const bp2 = M.simulateBranchPredictor(state.outcomes, 2, state.initState);
      const bp1 = M.simulateBranchPredictor(state.outcomes, 1, state.initState >= 2 ? 1 : 0);
      const total = bp2.history.length;
      state.bpStep = Math.max(0, Math.min(Math.max(0, total - 1), state.bpStep || 0));
      const curH = bp2.history[state.bpStep];

      $('bp-fsm-display').innerHTML = buildBranchFSMHTML(
        curH ? curH.nextState : state.initState,
        curH ? curH.prevState : null
      );

      $('bp-table-wrap').innerHTML = renderBranchMiniHTML(bp2, bp1, state.outcomes || '(Trống)', {
        stepIdx: state.bpStep,
        showFSM: false,
        isPlaying: !!state.bpPlayTimer
      });
      wireBranchMiniControls($('bp-table-wrap'), total, state, render);

      const initLabels2 = ['00 (Strongly Not Taken)', '01 (Weakly Not Taken)', '10 (Weakly Taken)', '11 (Strongly Taken)'];
      const misses2 = bp2.history.filter(h => !h.correct).map(h => `Bước #${h.step} (đoán \`${h.predicted}\`, thực tế \`${h.actual}\` → sang \`${h.nextLabel.slice(0, 2)}\`)`);
      const misses1 = bp1.history.filter(h => !h.correct).map(h => `Bước #${h.step}`);
      const rescued = bp2.history.filter((h, idx) => h.correct && bp1.history[idx] && !bp1.history[idx].correct).map(h => `Bước #${h.step} (\`${h.prevLabel.slice(0, 2)}\` vẫn đoán đúng \`${h.predicted}\`)`);

      appBridge.renderWalkthroughBox($('bp-walkthrough'), {
        title: `Giải thích từng bước Dự đoán Rẽ nhánh 2-Bit vs 1-Bit (${bp2.total} nhánh)`,
        subtitle: `2-bit: ${bp2.accuracy}% vs 1-bit: ${bp1.accuracy}%`,
        steps: [
          {
            title: 'Bước 1 — Trạng thái khởi tạo & Quy tắc chuyển trạng thái bão hòa',
            badge: initLabels2[state.initState]?.slice(0, 2) || '11',
            body: `• **2-bit Saturating Counter** khởi tạo ở **\`${initLabels2[state.initState]}\`** (\`00/01\` → đoán **N**, \`10/11\` → đoán **T**). Mỗi lần gặp \`T\` tăng 1 (tối đa \`11\`), gặp \`N\` giảm 1 (tối thiểu \`00\`).\n• **1-bit Predictor** khởi tạo ở \`${state.initState >= 2 ? '1 (Taken)' : '0 (Not Taken)'}\` — chỉ cần sai 1 lần là lật hướng ngay lập tức.`
          },
          {
            title: 'Bước 2 — Truy vết các bước đoán SAI (gây Flush Pipeline)',
            badge: `2-bit sai ${bp2.misses} · 1-bit sai ${bp1.misses}`,
            tone: bp2.misses > 0 ? 'warn' : 'ok',
            body: `• **Bộ 2-bit đoán sai (${bp2.misses} lần):** ${misses2.length ? misses2.join('; ') : 'Không sai lần nào!'}.\n• **Bộ 1-bit đoán sai (${bp1.misses} lần):** ${misses1.length ? misses1.join(', ') : 'Không sai lần nào!'}.\n• **Điểm 2-bit vượt trội 1-bit:** ${rescued.length ? `Cứu được **${rescued.length} lần đoán sai** nhờ bộ đệm trễ 2 bước tại: ${rescued.join(', ')}!` : 'Ở chuỗi này hai bộ dự đoán có cùng số lần đoán sai.'}`
          },
          {
            title: 'Bước 3 — Tổng kết Độ chính xác & Chi phí phạt Flush',
            badge: `Đúng ${bp2.hits}/${bp2.total}`,
            tone: 'ok',
            body: `• **Độ chính xác 2-bit:** $\\frac{${bp2.hits}}{${bp2.total}} = \\mathbf{${bp2.accuracy}\\%}$ (trạng thái kết thúc: \`${initLabels2[bp2.finalState]}\`).\n• **Độ chính xác 1-bit:** $\\frac{${bp1.hits}}{${bp1.total}} = \\mathbf{${bp1.accuracy}\\%}$.\n• **Tổng chu kỳ phạt Flush (với 2-bit):** nếu quyết định nhánh sớm ở tầng **ID** (1 CC/sai) → tốn **${bp2.misses} CC**; nếu quyết định ở tầng **MEM** (3 CC/sai) → tốn **${bp2.misses * 3} CC**.`
          }
        ]
      });
      appBridge.notifyContext();
    }

    appBridge.providers['branch'] = () => {
      const bp2 = M.simulateBranchPredictor(state.outcomes, 2, state.initState);
      const bp1 = M.simulateBranchPredictor(state.outcomes, 1, state.initState >= 2 ? 1 : 0);
      return {
        badge: `Branch Predictor • 2-bit: ${bp2.accuracy}% vs 1-bit: ${bp1.accuracy}%`,
        summary: `Người dùng đang xem Tab 1 (Control Hazard & Branch Prediction): Chuỗi nhánh=${state.outcomes}, Trạng thái khởi tạo=${state.initState}, Độ chính xác 2-bit=${bp2.accuracy}% (${bp2.hits}/${bp2.total}), 1-bit=${bp1.accuracy}%.`
      };
    };

    render();
  }

  /* ========================================================================
     TAB 2: EXAM & SLIDE QUESTIONS + SYNCHRONIZED LIVE VISUALIZER
     ======================================================================== */
  function initExamTab() {
    if (!$('exam-list')) return;

    const sideViz = createSideVisualizer('exam');
    const answers = appBridge.examAnswers; // shared id -> chosenIndex
    let currentFilter = 'all';
    let currentSet = 'all';
    let searchQuery = '';
    let selectedId = EB.QUESTIONS[0].id;

    function matchesExamSet(q, setId) {
      if (setId === 'all') return true;
      if (q.examSet === setId) return true;
      // Also include curated questions that belong to the same official HCMUT exam source
      const src = q.source || '';
      if (setId === 'exam_201_clc') return /201\s*CLC/i.test(src);
      if (setId === 'exam_201_2002') return /Đề.*201(?!\s*CLC)/i.test(src);
      if (setId === 'test_115_final') return /115/i.test(src) && !/Midterm/i.test(src);
      if (setId === 'test_115_mid') return /115/i.test(src) && /Midterm/i.test(src);
      if (setId === 'exam_151_142') return /(Đề.*151|Đề.*142)/i.test(src);
      if (setId === 'slides_ch1_6') return /(Slide|Chapter\s+[1-6]|Quizzes|Anh Tuấn|Chương 6|Ôn tập|Review Final)/i.test(src);
      return false;
    }

    // Populate Exam Set selector with exact live question counts
    // Default: hide ALL titles on first visit (no spoilers!) until user clicks "Hiện tất cả tựa"
    const HIDE_TITLES_KEY = 'hcmut_cpu_sim_hide_titles_v1';
    let hideAllTitles = true;
    try { hideAllTitles = localStorage.getItem(HIDE_TITLES_KEY) !== '0'; } catch {}
    const revealedTitleIds = new Set();
    const hiddenTitleIds = new Set();

    function saveHideTitlesPref() {
      try { localStorage.setItem(HIDE_TITLES_KEY, hideAllTitles ? '1' : '0'); } catch {}
    }
    function isTitleHidden(qid) {
      return hideAllTitles ? !revealedTitleIds.has(qid) : hiddenTitleIds.has(qid);
    }

    // Inject global 1-click "Ẩn/Hiện tất cả tựa" button beside #exam-reset-btn
    const resetBtnEl = $('exam-reset-btn');
    let toggleAllTitlesBtn = $('exam-toggle-titles-btn');
    if (resetBtnEl && resetBtnEl.parentElement && !toggleAllTitlesBtn) {
      resetBtnEl.parentElement.classList.add('flex-wrap');
      toggleAllTitlesBtn = document.createElement('button');
      toggleAllTitlesBtn.type = 'button';
      toggleAllTitlesBtn.id = 'exam-toggle-titles-btn';
      toggleAllTitlesBtn.className = 'btn btn-sm';
      resetBtnEl.parentElement.insertBefore(toggleAllTitlesBtn, resetBtnEl);
    }

    function syncToggleAllTitlesBtn() {
      if (!toggleAllTitlesBtn) return;
      const someHidden = hideAllTitles || hiddenTitleIds.size > 0;
      if (hideAllTitles) {
        const peeked = revealedTitleIds.size;
        toggleAllTitlesBtn.textContent = peeked > 0
          ? `👁 Hiện tất cả tựa (đang mở ${peeked})`
          : '👁 Hiện tất cả tựa';
        toggleAllTitlesBtn.title = 'Bấm 1 lần để hiện lại toàn bộ tựa câu hỏi';
        toggleAllTitlesBtn.classList.add('btn-emerald');
        toggleAllTitlesBtn.classList.remove('btn-amber');
      } else if (someHidden) {
        toggleAllTitlesBtn.textContent = `👁 Hiện tất cả tựa (đang ẩn ${hiddenTitleIds.size})`;
        toggleAllTitlesBtn.title = 'Bấm 1 lần để mở lại tất cả tựa câu hỏi đang ẩn';
        toggleAllTitlesBtn.classList.add('btn-emerald');
        toggleAllTitlesBtn.classList.remove('btn-amber');
      } else {
        toggleAllTitlesBtn.textContent = '🙈 Ẩn tất cả tựa';
        toggleAllTitlesBtn.title = 'Ẩn toàn bộ tựa câu hỏi để tránh lộ gợi ý cách giải';
        toggleAllTitlesBtn.classList.remove('btn-emerald');
      }
    }

    toggleAllTitlesBtn?.addEventListener('click', () => {
      if (hideAllTitles || hiddenTitleIds.size > 0) {
        // 1-click reveal ALL titles
        hideAllTitles = false;
        hiddenTitleIds.clear();
        revealedTitleIds.clear();
      } else {
        // 1-click hide ALL titles
        hideAllTitles = true;
        hiddenTitleIds.clear();
        revealedTitleIds.clear();
      }
      saveHideTitlesPref();
      syncToggleAllTitlesBtn();
      renderList();
      renderQuestion();
    });
    syncToggleAllTitlesBtn();

    const setSel = $('exam-set-select');
    if (setSel && Array.isArray(EB.EXAM_SETS)) {
      setSel.innerHTML = EB.EXAM_SETS.map(s => {
        const cnt = EB.QUESTIONS.filter(q => matchesExamSet(q, s.id)).length;
        return `<option value="${s.id}">${esc(s.name)} (${cnt} câu)</option>`;
      }).join('');
      setSel.addEventListener('change', () => {
        currentSet = setSel.value;
        renderList();
        renderQuestion();
      });
    }

    $('exam-search-input')?.addEventListener('input', (e) => {
      searchQuery = (e.target.value || '').trim().toLowerCase();
      renderList();
      renderQuestion();
    });

    $('exam-reset-btn')?.addEventListener('click', () => {
      Object.keys(answers).forEach(k => delete answers[k]);
      appBridge.notifyExamAnswers();
      updateScore();
      renderList();
      renderQuestion();
    });

    function getFiltered() {
      return EB.QUESTIONS.filter(q => {
        if (!matchesExamSet(q, currentSet)) return false;
        if (currentFilter !== 'all' && q.topic !== currentFilter) return false;
        if (searchQuery) {
          const hay = (q.title + ' ' + q.source + ' ' + q.prompt).toLowerCase();
          if (!hay.includes(searchQuery)) return false;
        }
        return true;
      });
    }

    function updateScore() {
      const list = getFiltered();
      const totalAll = EB.QUESTIONS.length;
      const done = Object.keys(answers).length;
      const right = EB.QUESTIONS.filter(q => answers[q.id] === q.correct).length;
      const el = $('exam-score-badge');
      if (el) el.textContent = `Điểm: ${right}/${done} · Đang lọc: ${list.length}/${totalAll} câu`;
    }

    function renderList() {
      const list = getFiltered();
      updateScore();
      if (list.length === 0) {
        $('exam-list').innerHTML = `<div class="text-muted" style="padding:18px;text-align:center">Không tìm thấy câu hỏi phù hợp bộ lọc hiện tại.</div>`;
        return;
      }
      if (!list.find(q => q.id === selectedId)) {
        selectedId = list[0].id;
      }
      $('exam-list').innerHTML = list.map((q, i) => {
        const chosen = answers[q.id];
        const isFlagged = !!(window.ExamFlags && window.ExamFlags.has(q.id));
        let stCls = '';
        if (chosen !== undefined) stCls = chosen === q.correct ? ' answered-correct' : ' answered-wrong';
        return `
          <div class="exam-list-item ${q.id===selectedId?'selected':''}${stCls}" data-qid="${q.id}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="badge badge-cyan">${esc(q.source)}</span>
              <div class="flex items-center gap-1">
                ${isFlagged ? '<span class="badge badge-amber" title="Đã gắn cờ ôn lại">🚩</span>' : ''}
                ${chosen !== undefined ? (chosen === q.correct ? '<span class="badge badge-emerald">✓ Đúng</span>' : '<span class="badge badge-rose">✕ Sai</span>') : ''}
              </div>
            </div>
            <div class="fw-700" style="font-size:13px">${isTitleHidden(q.id)
              ? `${i+1}. <span class="exam-list-hidden-title">Tựa câu hỏi đang ẩn</span>`
              : `${i+1}. ${esc(q.title)}`}</div>
          </div>`;
      }).join('');

      $('exam-list').querySelectorAll('[data-qid]').forEach(el => {
        el.addEventListener('click', () => {
          selectedId = el.dataset.qid;
          renderList();
          renderQuestion();
        });
      });
    }

    function navigateQuestion(delta) {
      const list = getFiltered();
      if (!list.length) return;
      const curIdx = list.findIndex(x => x.id === selectedId);
      const baseIdx = curIdx === -1 ? 0 : curIdx;
      const nextIdx = Math.max(0, Math.min(list.length - 1, baseIdx + delta));
      if (nextIdx === curIdx) return;
      selectedId = list[nextIdx].id;
      renderList();
      renderQuestion();
      const itemEl = $('exam-list')?.querySelector(`[data-qid="${selectedId}"]`);
      if (itemEl) itemEl.scrollIntoView({ block: 'nearest' });
    }

    function renderQuestion() {
      const list = getFiltered();
      const q = EB.QUESTIONS.find(x => x.id === selectedId);
      if (!q) return;
      const curIdx = list.findIndex(x => x.id === q.id);
      const total = list.length;
      const atStart = curIdx <= 0;
      const atEnd = curIdx === -1 || curIdx >= total - 1;
      const chosen = answers[q.id];
      const letters = ['A', 'B', 'C', 'D'];

      const isFlagged = !!(window.ExamFlags && window.ExamFlags.has(q.id));

      $('exam-question-card').innerHTML = `
        <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge badge-violet">${esc(q.source)}</span>
            <span class="exam-q-counter mono" title="Dùng phím ← / → để chuyển nhanh câu hỏi">Câu ${curIdx >= 0 ? curIdx + 1 : 0}/${total}</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" class="btn btn-sm" id="exam-prev-top-btn" ${atStart ? 'disabled' : ''} title="Câu trước (Phím ←)">◀</button>
            <button type="button" class="btn btn-sm btn-primary" id="exam-next-top-btn" ${atEnd ? 'disabled' : ''} title="Câu tiếp (Phím →)">▶</button>
            <button class="btn btn-sm ${isFlagged ? 'btn-amber' : ''}" id="exam-flag-q-btn" title="Lưu câu hỏi này vào Kho câu gắn cờ & ghi chú cá nhân">${isFlagged ? '🚩 Đã gắn cờ' : '🏳 Gắn cờ'}</button>
            <button class="btn btn-sm btn-emerald" id="exam-sync-viz-btn">🔄 Đồng bộ lại mô phỏng bên phải</button>
          </div>
        </div>
        ${isTitleHidden(q.id) ? `
          <div class="exam-title-hidden-bar">
            <span>🙈 <em>Tựa câu hỏi đã ẩn để tránh gợi ý cách giải</em></span>
            <button type="button" class="btn btn-sm" id="exam-toggle-this-title-btn">👁 Hiện tựa câu này</button>
          </div>
        ` : `
          <div class="exam-title-shown-row">
            <h3 style="font-size:15.5px;margin:0;flex:1 1 200px;min-width:0">${esc(q.title)}</h3>
            <button type="button" class="btn btn-sm" id="exam-toggle-this-title-btn" title="Ẩn tựa câu này để không lộ gợi ý">🙈 Ẩn tựa</button>
          </div>
        `}
        <div style="margin-bottom:12px;line-height:1.65">${GT.formatMarkdown(q.prompt)}</div>
        ${q.code && !String(q.prompt || '').includes('```') ? `<pre class="exam-code-block"><code>${esc(q.code)}</code></pre>` : ''}
        <div>
          ${q.choices.map((ch, idx) => {
            let cls = '';
            if (chosen !== undefined) {
              if (idx === q.correct) cls = 'correct';
              else if (idx === chosen) cls = 'wrong';
            }
            return `
              <button class="choice-btn ${cls}" data-choice="${idx}">
                <span class="choice-letter">${letters[idx]}</span>
                <span>${esc(ch)}</span>
              </button>`;
          }).join('')}
        </div>
        ${chosen !== undefined ? `
          <div class="explanation-box">
            <strong>${chosen === q.correct ? '✅ Chính xác!' : '❌ Chưa đúng — Đáp án đúng là ' + letters[q.correct]}</strong>
            <div class="mt-2">${GT.formatMarkdown(q.explanation)}</div>
          </div>
        ` : `<div class="text-muted text-sm mt-2">💡 Mẹo: Hãy xem cửa sổ mô phỏng trực quan ngay bên phải để tự kiểm chứng trước khi chọn đáp án!</div>`}
        <div class="exam-q-nav">
          <button type="button" class="btn btn-sm" id="exam-prev-btn" ${atStart ? 'disabled' : ''}>◀ Câu trước</button>
          <span class="exam-q-nav-info mono">Câu ${curIdx >= 0 ? curIdx + 1 : 0} / ${total} <span class="text-muted">· phím ← / →</span></span>
          <button type="button" class="btn btn-sm btn-primary" id="exam-next-btn" ${atEnd ? 'disabled' : ''}>Câu tiếp theo ▶</button>
        </div>
      `;

      $('exam-question-card').querySelectorAll('[data-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          answers[q.id] = parseInt(btn.dataset.choice, 10);
          appBridge.notifyExamAnswers();
          updateScore();
          renderList();
          renderQuestion();
        });
      });

      $('exam-prev-btn')?.addEventListener('click', () => navigateQuestion(-1));
      $('exam-next-btn')?.addEventListener('click', () => navigateQuestion(1));
      $('exam-prev-top-btn')?.addEventListener('click', () => navigateQuestion(-1));
      $('exam-next-top-btn')?.addEventListener('click', () => navigateQuestion(1));

      $('exam-toggle-this-title-btn')?.addEventListener('click', () => {
        if (hideAllTitles) {
          if (revealedTitleIds.has(q.id)) revealedTitleIds.delete(q.id);
          else revealedTitleIds.add(q.id);
        } else {
          if (hiddenTitleIds.has(q.id)) hiddenTitleIds.delete(q.id);
          else hiddenTitleIds.add(q.id);
        }
        syncToggleAllTitlesBtn();
        renderList();
        renderQuestion();
      });

      $('exam-sync-viz-btn')?.addEventListener('click', () => {
        if (sideViz && q.simConfig) sideViz.loadConfig({ ...q.simConfig, title: 'Mô phỏng: ' + q.source });
      });

      $('exam-flag-q-btn')?.addEventListener('click', () => {
        if (window.ExamFlags) {
          window.ExamFlags.toggle(q, 'quiz');
          renderList();
          renderQuestion();
        }
      });

      // Automatically sync the side visualizer whenever a question is selected!
      if (sideViz && q.simConfig) {
        sideViz.loadConfig({ ...q.simConfig, title: 'Mô phỏng: ' + q.source });
      }
      appBridge.notifyContext();
    }

    document.addEventListener('keydown', (e) => {
      if (appBridge.activeMainTab !== 'exam' || appBridge.lectureActive) return;
      if (document.body.classList.contains('rex-open') || document.body.classList.contains('pt-open')) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateQuestion(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateQuestion(1);
      }
    });

    appBridge.providers['exam'] = () => {
      const q = EB.QUESTIONS.find(x => x.id === selectedId);
      const filtered = getFiltered();
      const pos = q ? (filtered.findIndex(x => x.id === q.id) + 1) : 0;
      const chosen = q ? answers[q.id] : undefined;
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      if (!q) return { badge: 'Đề thi HCMUT', summary: 'Đang xem Tab 2 (Đề thi & Slide), hiện chưa có câu hỏi phù hợp bộ lọc.' };
      const shortTitle = q.title.length > 44 ? q.title.slice(0, 44) + '…' : q.title;
      const choicesText = (q.choices || []).map((ch, idx) => `${letters[idx] || idx}. ${ch}`).join('\n');
      const isRight = chosen !== undefined && chosen === q.correct;
      const userStatus = chosen === undefined
        ? 'Chưa chọn đáp án (chỉ gợi ý tư duy, KHÔNG lộ đáp án đúng nếu người dùng không yêu cầu giải hết).'
        : `Đã chọn đáp án ${letters[chosen]} (${isRight ? 'ĐÚNG' : 'SAI'}).`;
      const refAnswer = `[ĐÁP ÁN & LỜI GIẢI CHUẨN — CHỈ DÙNG ĐỂ CHẤM/ĐỐI CHIẾU, KHÔNG LỘ NẾU NGƯỜI DÙNG MỚI XIN GỢI Ý]\nĐáp án đúng: ${letters[q.correct]} (${(q.choices && q.choices[q.correct]) || ''})\nGiải thích: ${q.explanation || ''}`;
      const filterDesc = `Bộ đề: ${currentSet} | Chủ đề: ${currentFilter}${searchQuery ? ` | Từ khóa: "${searchQuery}"` : ''} | Vị trí: Câu ${pos > 0 ? pos : '?'}/${filtered.length}`;
      const hideInBadge = isTitleHidden(q.id) && chosen === undefined;
      return {
        badge: hideInBadge
          ? `Câu ${pos > 0 ? pos : '?'}/${filtered.length} · ${q.source}`
          : `Câu ${pos > 0 ? pos : '?'}/${filtered.length} · ${q.source} — ${shortTitle}`,
        summary: [
          `[CÂU HỎI ĐỀ THI ĐANG MỞ — Tab 2: Đề thi & Slide]`,
          filterDesc,
          `Mã câu: ${q.id} | Nguồn: ${q.source} | Chủ đề: ${q.topic}`,
          `Tiêu đề: ${q.title}`,
          `Đề bài:\n${q.prompt}`,
          `Các phương án:\n${choicesText}`,
          `Trạng thái người dùng: ${userStatus}`,
          refAnswer,
          sideViz ? `[MÔ PHỎNG TRỰC QUAN ĐANG HIỂN THỊ BÊN PHẢI]\n${sideViz.getContextSummary()}` : ''
        ].filter(Boolean).join('\n\n')
      };
    };

    document.querySelectorAll('[data-exam-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.examFilter;
        document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderList();
        renderQuestion();
      });
    });

    appBridge.onExamAnswersChanged.push(() => {
      updateScore();
      renderList();
      if (appBridge.activeMainTab === 'exam') renderQuestion();
    });

    appBridge.openExamQuestion = (qid) => {
      currentSet = 'all';
      currentFilter = 'all';
      searchQuery = '';
      if (setSel) setSel.value = 'all';
      const searchEl = $('exam-search-input');
      if (searchEl) searchEl.value = '';
      document.querySelectorAll('[data-exam-filter]').forEach(b => {
        b.classList.toggle('active', b.dataset.examFilter === 'all');
      });
      selectedId = qid;
      if (appBridge.closeTheoryDrawer) appBridge.closeTheoryDrawer();
      if (appBridge.switchMainTab) appBridge.switchMainTab('exam');
      renderList();
      renderQuestion();
      const listItem = $('exam-list')?.querySelector(`[data-qid="${qid}"]`);
      if (listItem) listItem.scrollIntoView({ block: 'nearest' });
    };

    appBridge.openExamTopic = (topic) => {
      currentSet = 'all';
      searchQuery = '';
      if (setSel) setSel.value = 'all';
      const searchEl = $('exam-search-input');
      if (searchEl) searchEl.value = '';
      const validFilter = document.querySelector(`[data-exam-filter="${topic}"]`) ? topic : 'all';
      currentFilter = validFilter;
      document.querySelectorAll('[data-exam-filter]').forEach(b => {
        b.classList.toggle('active', b.dataset.examFilter === validFilter);
      });
      if (appBridge.closeTheoryDrawer) appBridge.closeTheoryDrawer();
      if (appBridge.switchMainTab) appBridge.switchMainTab('exam');
      renderList();
      renderQuestion();
    };

    appBridge.getExamViewState = () => ({
      set: currentSet,
      filter: currentFilter,
      search: searchQuery,
      selectedId
    });
    appBridge.restoreExamViewState = (st) => {
      if (!st || typeof st !== 'object') return;
      if (st.set && setSel && Array.from(setSel.options).some(o => o.value === st.set)) {
        currentSet = st.set;
        setSel.value = st.set;
      }
      if (st.filter && document.querySelector(`[data-exam-filter="${st.filter}"]`)) {
        currentFilter = st.filter;
        document.querySelectorAll('[data-exam-filter]').forEach(b => {
          b.classList.toggle('active', b.dataset.examFilter === currentFilter);
        });
      }
      if (typeof st.search === 'string') {
        searchQuery = st.search;
        const searchEl = $('exam-search-input');
        if (searchEl) searchEl.value = st.search;
      }
      if (st.selectedId && EB.QUESTIONS.some(q => q.id === st.selectedId)) {
        selectedId = st.selectedId;
      }
      renderList();
      renderQuestion();
    };

    updateScore();
    renderList();
    renderQuestion();
  }

  /* ========================================================================
     TAB 3: GEMINI AI TUTOR + LIVE SYNCHRONIZED CPU VISUALIZER
     ======================================================================== */
  function initGeminiTab() {
    if (!$('ai-chat-messages')) return;

    const sideViz = createSideVisualizer('ai');
    appBridge.tab3SideViz = sideViz;
    const history = GT.loadChatHistory('tab3');
    let isBusy = false;

    appBridge.providers['gemini'] = () => {
      const info = sideViz ? sideViz.getContextInfo() : { badge: 'Gia sư Gemini AI', summary: 'Đang ở Tab Gia sư Gemini AI.' };
      const prev = appBridge.lastNonGeminiContext;
      const prevBlock = prev && prev.summary
        ? `\n\n[BÀI TẬP / MÀN HÌNH NGƯỜI DÙNG VỪA XEM TRƯỚC KHI MỞ TAB 3]\n(${prev.badge})\n${prev.summary}`
        : '';
      return {
        badge: prev ? `${info.badge} · Đang nhớ: ${prev.badge}` : info.badge,
        summary: `Người dùng đang ở Tab 3 (Gia sư Gemini AI + Mô phỏng song song).\n[CỬA SỔ MÔ PHỎNG BÊN PHẢI]\n${info.summary}${prevBlock}`
      };
    };

    const tab3CtxLabel = $('ai-tab3-ctx-label');
    function updateTab3ContextBar() {
      if (!tab3CtxLabel) return;
      const ctx = appBridge.getActiveContext();
      tab3CtxLabel.textContent = '📍 ' + ctx.badge;
      tab3CtxLabel.title = ctx.badge;
    }
    appBridge.onContextChanged.push(() => {
      if (appBridge.activeMainTab === 'gemini') updateTab3ContextBar();
    });

    // Load saved key & model
    const keyInput = $('gemini-api-key');
    const modelSel = $('gemini-model-select');
    function syncTab3Models() {
      appBridge.populateModelSelect(modelSel, GT.getSavedModel());
    }
    if (keyInput) keyInput.value = GT.getSavedKey();
    syncTab3Models();
    if (GT.getSavedKey()) {
      appBridge.autoRefreshModelsIfNeeded(GT.getSavedKey());
    }

    async function refreshModelList(showFeedback = true) {
      const key = keyInput.value.trim();
      if (!key) {
        if (showFeedback) setStatus('Vui lòng nhập Gemini API Key trước khi tải danh sách model!', 'rose');
        return;
      }
      if (showFeedback) setStatus('⏳ Đang tải toàn bộ danh sách model khả dụng...', 'cyan');
      try {
        const models = await GT.listAvailableModels(key);
        if (models.length > 0 && modelSel) {
          const prev = modelSel.value || GT.getSavedModel();
          GT.saveModelList(models);
          const nextModel = models.some(m => m.id === prev)
            ? prev
            : (models.some(m => m.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite'))
              ? (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite')
              : models[0].id);
          GT.saveModel(nextModel);
          appBridge.notifyKeyChanged();
          if (showFeedback) setStatus(`✓ Đã tải ${models.length} model khả dụng cho API Key của bạn (đang chọn: ${nextModel}).`, 'emerald');
        }
      } catch (err) {
        if (showFeedback) setStatus('✕ Không thể tải DS Model: ' + err.message, 'rose');
      }
    }

    $('gemini-fetch-models-btn')?.addEventListener('click', () => refreshModelList(true));

    $('gemini-save-key-btn')?.addEventListener('click', () => {
      GT.saveKey(keyInput.value);
      GT.saveModel(modelSel.value);
      appBridge.notifyKeyChanged();
      setStatus('Đã lưu API Key vào trình duyệt (localStorage). Đang cập nhật DS Model...', 'emerald');
      appBridge.autoRefreshModelsIfNeeded(keyInput.value.trim(), true);
    });

    $('gemini-clear-key-btn')?.addEventListener('click', () => {
      keyInput.value = '';
      GT.saveKey('');
      appBridge.notifyKeyChanged();
      setStatus('Đã xóa API Key khỏi trình duyệt.', 'amber');
    });

    modelSel?.addEventListener('change', () => {
      GT.saveModel(modelSel.value);
      appBridge.notifyKeyChanged();
    });

    appBridge.onKeyChanged.push(() => {
      if (keyInput) keyInput.value = GT.getSavedKey();
      syncTab3Models();
    });

    $('gemini-test-btn')?.addEventListener('click', async () => {
      const key = keyInput.value.trim();
      if (!key) { setStatus('Vui lòng nhập Gemini API Key trước khi kiểm tra!', 'rose'); return; }
      GT.saveKey(key);
      GT.saveModel(modelSel.value);
      setStatus('Đang kiểm tra kết nối Gemini API...', 'cyan');
      try {
        const res = await GT.callGemini({
          apiKey: key,
          model: modelSel.value,
          history: [],
          userMessage: 'Chào bạn, hãy trả lời ngắn gọn đúng 1 câu: "Kết nối Gemini CPU Tutor thành công!"',
          simContext: '',
          onStatus: (msg) => setStatus(msg.replace(/`/g, ''), 'amber')
        });
        if (res.switchedFrom) {
          appBridge.handleModelAutoSwitch(res);
        } else {
          setStatus(`✓ Kết nối Gemini thành công với model ${res.usedModel}! Sẵn sàng hỏi đáp & kiểm tra.`, 'emerald');
        }
      } catch (err) {
        setStatus('✕ Lỗi kết nối: ' + err.message + ' — Thử bấm "🔄 DS Model" để chọn model khả dụng.', 'rose');
      }
    });

    function setStatus(msg, color) {
      const el = $('gemini-status-msg');
      if (!el) return;
      el.textContent = msg;
      el.style.color = color === 'emerald' ? 'var(--emerald)' : (color === 'rose' ? 'var(--rose)' : (color === 'amber' ? 'var(--amber)' : 'var(--cyan)'));
    }

    function appendMessage(role, text, action = null, autoLoadViz = true, studyLinks = null) {
      const box = $('ai-chat-messages');
      const div = document.createElement('div');
      div.className = 'msg ' + (role === 'user' ? 'msg-user' : 'msg-ai');
      div.innerHTML = role === 'user' ? esc(text).replace(/\n/g, '<br>') : GT.formatMarkdown(text);

      if (action && sideViz) {
        const card = document.createElement('div');
        card.className = 'sim-trigger-card';
        card.innerHTML = `
          <div><strong>⚡ Mô phỏng kèm theo:</strong> ${esc(action.title || action.mode)}</div>
          <button class="btn btn-sm btn-emerald">▶ Mở bên phải</button>
        `;
        card.querySelector('button').addEventListener('click', () => sideViz.loadConfig(action));
        div.appendChild(card);
        if (autoLoadViz) sideViz.loadConfig(action);
      }

      if (role !== 'user' && Array.isArray(studyLinks) && studyLinks.length > 0) {
        const slEl = appBridge.buildStudyLinksElement(studyLinks);
        if (slEl) div.appendChild(slEl);
      }

      box.appendChild(div);
      box.scrollTop = box.scrollHeight;
    }

    const TAB3_WELCOME =
      `Xin chào! Mình là **Gia sư Gemini Kiến trúc Máy tính (MIPS-32)**.\n\n` +
      `• Bạn có thể **đặt bất kỳ câu hỏi nào** về chu kỳ CPU, Single-Cycle Datapath, Pipeline, Hazards, Forwarding, hay nhờ giải thích chính trạng thái đang hiển thị ở cửa sổ mô phỏng bên phải.\n` +
      `• Hoặc bấm một nút gợi ý bên dưới để mình **ra câu hỏi kiểm tra chuẩn đề thi HCMUT**, kèm tự động cập nhật mô phỏng bên phải để bạn tự phân tích!\n` +
      `• 💾 Cuộc trò chuyện được **tự động lưu cục bộ trên máy**, tải lại trang vẫn giữ nguyên.\n\n` +
      `*(Dán **Gemini API Key** ở thanh trên để dùng Gemini thật, hoặc thử ngay các nút gợi ý bằng Chế độ Demo!)*`;

    // Restore saved chat history or show welcome message
    if (history.length > 0) {
      let lastAction = null;
      history.forEach(msg => {
        appendMessage(msg.role === 'user' ? 'user' : 'ai', msg.text, msg.action || null, false, msg.studyLinks || null);
        if (msg.action) lastAction = msg.action;
      });
      if (lastAction && sideViz) sideViz.loadConfig(lastAction);
    } else {
      appendMessage('ai', TAB3_WELCOME);
    }

    async function sendPrompt(promptText) {
      const text = (promptText || $('ai-user-input').value).trim();
      if (!text || isBusy) return;

      $('ai-user-input').value = '';
      appendMessage('user', text);

      const apiKey = keyInput?.value.trim() || GT.getSavedKey();
      const model = modelSel?.value || 'gemini-3.5-flash-lite';
      const simContext = appBridge.getActiveContext().summary;

      isBusy = true;
      $('ai-send-btn').disabled = true;
      const thinking = document.createElement('div');
      thinking.className = 'msg msg-ai';
      thinking.innerHTML = `<span class="text-muted">⏳ Gia sư Gemini đang phân tích &amp; đồng bộ mô phỏng...</span>`;
      $('ai-chat-messages').appendChild(thinking);
      $('ai-chat-messages').scrollTop = $('ai-chat-messages').scrollHeight;

      try {
        let reply;
        if (!apiKey) {
          await new Promise(r => setTimeout(r, 420));
          reply = GT.getDemoResponse(text, simContext);
          reply.rawText = reply.cleanText;
        } else {
          GT.saveKey(apiKey);
          reply = await GT.callGemini({
            apiKey,
            model,
            history: history.slice(-10),
            userMessage: text,
            simContext,
            onStatus: (msg) => {
              thinking.innerHTML = `<span class="text-muted">${GT.formatMarkdown(msg)}</span>`;
            }
          });
          if (reply.switchedFrom) {
            const notice = appBridge.handleModelAutoSwitch(reply);
            reply.cleanText = notice + reply.cleanText;
          }
        }
        thinking.remove();
        history.push({ role: 'user', text });
        history.push({ role: 'model', text: reply.cleanText, rawText: reply.rawText, action: reply.action || null, studyLinks: reply.studyLinks || [] });
        GT.saveChatHistory('tab3', history);
        appendMessage('ai', reply.cleanText, reply.action, true, reply.studyLinks);
      } catch (err) {
        thinking.remove();
        appendMessage('ai', `**⚠ Lỗi gọi Gemini API:** \`${err.message}\`\n\nKiểm tra lại API Key, bấm nút **🔄 DS Model** để chọn model mới (như \`gemini-3.5-flash-lite\`), hoặc kiểm tra kết nối mạng của bạn.`);
      } finally {
        isBusy = false;
        $('ai-send-btn').disabled = false;
      }
    }

    $('ai-send-btn')?.addEventListener('click', () => sendPrompt());
    $('ai-user-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendPrompt();
      }
    });

    $('ai-clear-chat-btn')?.addEventListener('click', () => {
      history.length = 0;
      GT.clearChatHistory('tab3');
      $('ai-chat-messages').innerHTML = '';
      appendMessage('ai', 'Đã làm mới cuộc trò chuyện và xóa lịch sử cũ! Bạn muốn ôn tập phần nào của CPU hôm nay?');
    });

    document.querySelectorAll('[data-ai-chip]').forEach(btn => {
      btn.addEventListener('click', () => sendPrompt(btn.dataset.aiChip));
    });
  }

  /* ========================================================================
     FLOATING GEMINI AI SLIDE-OVER DRAWER (For Tab 1 Theory & Tab 2 Exam)
     ======================================================================== */
  function initFloatingDrawer() {
    const fab = $('ai-drawer-fab');
    const drawer = $('ai-drawer');
    if (!fab || !drawer) return;

    const msgBox = $('drawer-chat-messages');
    const inputEl = $('drawer-user-input');
    const sendBtn = $('drawer-send-btn');
    const ctxLabel = $('drawer-context-label');
    const modelSelect = $('drawer-model-select');
    const modelBadge = $('drawer-model-badge');
    const keyStatus = $('drawer-key-status');
    const keyForm = $('drawer-key-form');
    const keyInput = $('drawer-api-key-input');

    const drawerHistory = GT.loadChatHistory('drawer');
    let isOpen = false;
    let isBusy = false;

    function populateDrawerModels() {
      appBridge.populateModelSelect(modelSelect, GT.getSavedModel());
    }

    function syncKeyStatus() {
      const k = GT.getSavedKey();
      const m = GT.getSavedModel();
      if (modelBadge) modelBadge.textContent = m;
      populateDrawerModels();
      if (keyInput) keyInput.value = k;
      if (keyStatus) {
        if (k) {
          keyStatus.innerHTML = `<span style="color:var(--emerald)">✓ API Key sẵn sàng</span>`;
        } else {
          keyStatus.innerHTML = `<span style="color:var(--amber)">Chưa có API Key (đang dùng chế độ Demo)</span>`;
        }
      }
    }

    modelSelect?.addEventListener('change', () => {
      GT.saveModel(modelSelect.value);
      appBridge.notifyKeyChanged();
      if (keyStatus && GT.getSavedKey()) {
        keyStatus.innerHTML = `<span style="color:var(--emerald)">✓ Đang dùng <code>${esc(modelSelect.value)}</code></span>`;
      }
    });

    $('drawer-fetch-models-btn')?.addEventListener('click', async () => {
      const key = (keyInput?.value || '').trim() || GT.getSavedKey();
      if (!key) {
        if (keyStatus) keyStatus.innerHTML = `<span style="color:var(--rose)">Vui lòng nhập API Key trước!</span>`;
        return;
      }
      if (keyStatus) keyStatus.innerHTML = `<span style="color:var(--cyan)">Đang tải toàn bộ danh sách model...</span>`;
      try {
        const models = await GT.listAvailableModels(key);
        if (models.length && GT.saveModelList) {
          GT.saveModelList(models);
          const cur = modelSelect?.value || GT.getSavedModel();
          const nextModel = models.some(x => x.id === cur)
            ? cur
            : (models.some(x => x.id === (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite'))
              ? (GT.DEFAULT_MODEL || 'gemini-3.5-flash-lite')
              : models[0].id);
          GT.saveModel(nextModel);
          appBridge.notifyKeyChanged();
          if (keyStatus) keyStatus.innerHTML = `<span style="color:var(--emerald)">✓ Đã tải ${models.length} model khả dụng</span>`;
        }
      } catch (err) {
        if (keyStatus) keyStatus.innerHTML = `<span style="color:var(--rose)">✕ Lỗi: ${esc(err.message)}</span>`;
      }
    });

    const chipsWrap = drawer.querySelector('.ai-drawer-chips');
    const fabLabelEl = fab.querySelector('span:last-child');
    const LAB_CHIPS = [
      { label: '🔍 Giải thích bước này', prompt: 'Hãy giải thích ngắn gọn, dễ hiểu trạng thái CPU / sơ đồ mình đang xem trên màn hình hiện tại!' },
      { label: '⚡ Tại sao tín hiệu lại vậy?', prompt: 'Giải thích tại sao các tín hiệu điều khiển / Forwarding trên màn hình hiện tại lại có giá trị như vậy?' },
      { label: '💡 Gợi ý không lộ đáp án', prompt: 'Cho mình 1 gợi ý tư duy ngắn (chưa lộ đáp án) để tự suy luận tiếp từ màn hình hiện tại.' },
      { label: '❓ Hỏi nhanh kiểm tra', prompt: 'Hãy đặt 1 câu hỏi nhanh kiểm tra xem mình đã hiểu đúng màn hình hiện tại chưa!' }
    ];
    const LECTURE_CHIPS = [
      { label: '🔍 Giảng kỹ hơn bước này', prompt: 'Hãy giảng giải lại thật dễ hiểu và chi tiết hơn bước bài giảng mình đang xem, kèm ví dụ đời sống/phần cứng!' },
      { label: '💻 Phân tích đoạn code', prompt: 'Hãy phân tích từng dòng đoạn code / RTL đang chiếu trong bước bài giảng hiện tại và giải thích ý nghĩa từng dòng!' },
      { label: '👀 Liên hệ mô phỏng bên phải', prompt: 'Hãy chỉ rõ từng con số/đường dây trên cửa sổ mô phỏng bên phải khớp với bài giảng bên trái như thế nào!' },
      { label: '❓ Kiểm tra hiểu bài', prompt: 'Hãy đặt 1 câu hỏi nhỏ (kèm 4 lựa chọn A/B/C/D, chưa lộ đáp án) để kiểm tra xem mình đã nắm chắc bước bài giảng này chưa!' }
    ];
    const EXAM_CHIPS = [
      { label: '💡 Gợi ý (chưa lộ đáp án)', prompt: 'Cho mình gợi ý từng bước để tự giải câu hỏi đề thi đang mở trên màn hình (KHÔNG lộ đáp án đúng nhé)!' },
      { label: '🧐 Phân tích A / B / C / D', prompt: 'Hãy phân tích từng phương án A, B, C, D của câu hỏi đang mở và chỉ ra bẫy thường gặp trong đề thi!' },
      { label: '✅ Chấm & giải chi tiết câu này', prompt: 'Hãy chấm đáp án mình đã chọn (hoặc giải chi tiết nếu mình chưa chọn) cho câu hỏi đề thi đang mở trên màn hình!' },
      { label: '👀 Đối chiếu mô phỏng bên phải', prompt: 'Hãy chỉ rõ từng con số trên cửa sổ mô phỏng bên phải chứng minh cho câu hỏi đang mở như thế nào!' }
    ];
    const PRACTICE_CHIPS = [
      { label: '🐞 Tìm lỗi code của mình', prompt: 'Hãy đọc đoạn mã MIPS mình đang viết và kết quả testcase bị FAIL để chỉ rõ lỗi logic/thanh ghi nào đang gây sai!' },
      { label: '💡 Gợi ý thuật toán', prompt: 'Cho mình gợi ý cách giải bài thực hành MIPS đang mở mà chưa viết nguyên bài giải hộ!' },
      { label: '⚡ Tối ưu số lệnh / Stall', prompt: 'Đoạn mã MIPS mình đang viết có thể giảm số lệnh tĩnh hoặc giảm Hazard/Stall trên Pipeline được không?' },
      { label: '🔍 Giải thích testcase', prompt: 'Hãy giải thích input và giá trị mong đợi của các testcase trong bài thực hành MIPS hiện tại!' }
    ];
    let lastChipMode = null;
    function syncDrawerModeUI() {
      const inLecture = !!appBridge.lectureActive;
      const inPractice = inLecture && !!(window.LectureStudio && window.LectureStudio.getState && window.LectureStudio.getState()?.mode === 'practice');
      const inExam = !inLecture && appBridge.activeMainTab === 'exam';
      const chipMode = inPractice ? 'practice' : (inExam ? 'exam' : (inLecture ? 'lecture' : 'lab'));

      if (fabLabelEl) {
        fabLabelEl.textContent = inPractice
          ? '✨ Hỏi Gemini về bài tập MIPS này'
          : (inExam ? '✨ Hỏi Gemini về câu này' : (inLecture ? '✨ Hỏi Gemini về bài giảng này' : '✨ Hỏi Gemini về màn hình này'));
      }
      if (inputEl) {
        inputEl.placeholder = inPractice
          ? 'Hỏi Gemini về lỗi code, testcase hoặc gợi ý bài MIPS đang làm... (Enter để gửi)'
          : (inExam
            ? 'Hỏi Gemini về câu hỏi đề thi đang mở (gợi ý, phân tích A/B/C/D)... (Enter để gửi)'
            : (inLecture
              ? 'Hỏi Gemini về bài giảng, đoạn code hoặc mô phỏng đang chiếu... (Enter để gửi)'
              : 'Hỏi nhanh về sơ đồ bên trái... (Enter để gửi)'));
      }
      if (chipsWrap && lastChipMode !== chipMode) {
        lastChipMode = chipMode;
        const list = chipMode === 'practice' ? PRACTICE_CHIPS : (chipMode === 'exam' ? EXAM_CHIPS : (chipMode === 'lecture' ? LECTURE_CHIPS : LAB_CHIPS));
        chipsWrap.innerHTML = list.map(c => `<button class="prompt-chip" data-drawer-chip="${esc(c.prompt)}">${esc(c.label)}</button>`).join('');
        chipsWrap.querySelectorAll('[data-drawer-chip]').forEach(chip => {
          chip.addEventListener('click', () => sendDrawerPrompt(chip.dataset.drawerChip));
        });
      }
    }

    function setOpen(open, opts = {}) {
      isOpen = open;
      if (isOpen && appBridge.closeMipsRefDrawer) {
        appBridge.closeMipsRefDrawer();
      }
      if (isOpen && window.innerWidth < 1500 && appBridge.closeTheoryDrawer) {
        appBridge.closeTheoryDrawer();
      }
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('drawer-open', isOpen);
      updateFabVisibility();
      if (isOpen) {
        syncDrawerModeUI();
        updateContextBadge(appBridge.getActiveContext());
        if (!opts.skipFocus) setTimeout(() => inputEl?.focus(), 200);
      }
      appBridge.scheduleSaveViewState();
    }
    appBridge.closeAiDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.openAiDrawerWithPrompt = (promptText) => {
      setOpen(true);
      if (promptText) sendDrawerPrompt(promptText);
    };
    appBridge.getAiDrawerState = () => ({ open: isOpen });
    appBridge.restoreAiDrawerState = (st) => {
      if (st && st.open) setOpen(true, { skipFocus: true });
    };

    function updateFabVisibility() {
      const inLecture = !!appBridge.lectureActive;
      const hide = (!inLecture && appBridge.activeMainTab === 'gemini') || isOpen;
      fab.classList.toggle('hidden', hide);
      syncDrawerModeUI();
      if (!inLecture && appBridge.activeMainTab === 'gemini' && isOpen) {
        isOpen = false;
        drawer.classList.remove('open');
        document.body.classList.remove('drawer-open');
      }
    }

    function updateContextBadge(ctx) {
      if (ctxLabel && ctx) {
        ctxLabel.textContent = '📍 ' + ctx.badge;
        ctxLabel.title = ctx.badge;
      }
    }

    appBridge.onContextChanged.push((ctx) => {
      updateContextBadge(ctx);
      updateFabVisibility();
    });
    appBridge.onKeyChanged.push(syncKeyStatus);

    fab.addEventListener('click', () => setOpen(true));
    $('drawer-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });

    $('drawer-goto-tab3-btn')?.addEventListener('click', () => {
      const preserved = appBridge.getActiveContext();
      setOpen(false);
      if (appBridge.lectureActive && appBridge.closeLecture) appBridge.closeLecture();
      if (preserved && preserved.summary) {
        appBridge.lastNonGeminiContext = {
          badge: preserved.badge,
          summary: preserved.summary,
          key: 'preserved'
        };
      }
      if (appBridge.switchMainTab) appBridge.switchMainTab('gemini');
    });

    $('drawer-toggle-key-btn')?.addEventListener('click', () => {
      if (!keyForm) return;
      keyForm.style.display = keyForm.style.display === 'none' ? 'flex' : 'none';
    });

    $('drawer-save-key-btn')?.addEventListener('click', () => {
      GT.saveKey(keyInput.value);
      appBridge.notifyKeyChanged();
      if (keyForm) keyForm.style.display = 'none';
      appBridge.autoRefreshModelsIfNeeded(keyInput.value.trim(), true);
    });

    function appendDrawerMsg(role, text, action = null, studyLinks = null) {
      const div = document.createElement('div');
      div.className = 'msg ' + (role === 'user' ? 'msg-user' : 'msg-ai');
      div.innerHTML = role === 'user' ? esc(text).replace(/\n/g, '<br>') : GT.formatMarkdown(text);

      if (action) {
        const card = document.createElement('div');
        card.className = 'sim-trigger-card';
        card.innerHTML = `
          <div><strong>⚡ Mô phỏng:</strong> ${esc(action.title || action.mode)}</div>
          <button class="btn btn-sm btn-emerald">▶ Mở Tab 3</button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          setOpen(false);
          if (appBridge.switchMainTab) appBridge.switchMainTab('gemini');
          if (appBridge.tab3SideViz) appBridge.tab3SideViz.loadConfig(action);
        });
        div.appendChild(card);
      }

      if (role !== 'user' && Array.isArray(studyLinks) && studyLinks.length > 0) {
        const slEl = appBridge.buildStudyLinksElement(studyLinks);
        if (slEl) div.appendChild(slEl);
      }

      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    const DRAWER_WELCOME =
      `Chào bạn! Mình đang **theo dõi trực tiếp màn hình CPU bạn đang mở**.\n\nBạn cứ thao tác sơ đồ bên trái (bấm từng giai đoạn \`IF..WB\` hoặc chu kỳ \`CC1..CCn\`), rồi hỏi nhanh bất kỳ thắc mắc nào ở đây mà không cần chuyển tab!`;

    if (drawerHistory.length > 0) {
      drawerHistory.forEach(msg => {
        appendDrawerMsg(msg.role === 'user' ? 'user' : 'ai', msg.text, msg.action || null, msg.studyLinks || null);
      });
    } else {
      appendDrawerMsg('ai', DRAWER_WELCOME);
    }

    async function sendDrawerPrompt(promptText) {
      const text = (promptText || inputEl.value).trim();
      if (!text || isBusy) return;

      inputEl.value = '';
      appendDrawerMsg('user', text);

      const apiKey = GT.getSavedKey();
      const model = modelSelect?.value || GT.getSavedModel();
      const ctx = appBridge.getActiveContext();

      isBusy = true;
      sendBtn.disabled = true;
      const thinking = document.createElement('div');
      thinking.className = 'msg msg-ai';
      thinking.innerHTML = `<span class="text-muted">⏳ Gemini đang đọc màn hình hiện tại và trả lời...</span>`;
      msgBox.appendChild(thinking);
      msgBox.scrollTop = msgBox.scrollHeight;

      try {
        let reply;
        if (!apiKey) {
          await new Promise(r => setTimeout(r, 380));
          const summaryPreview = ctx.summary.length > 900 ? (ctx.summary.slice(0, 900) + '\n...') : ctx.summary;
          const demoText = `**[Chế độ Demo — Đang theo dõi: \`${ctx.badge}\`]**\n\nTrạng thái hiện tại mình đọc được từ màn hình:\n\`\`\`\n${summaryPreview}\n\`\`\`\nHãy bấm nút **🔑 Cài Key** ở trên (hoặc dán API Key ở Tab 3) để Gemini giải đáp chi tiết câu hỏi *"${text}"* theo đúng ngữ cảnh này!`;
          reply = {
            cleanText: demoText,
            rawText: '',
            action: null,
            studyLinks: GT.inferStudyLinks(text, demoText, ctx.summary)
          };
        } else {
          reply = await GT.callGemini({
            apiKey,
            model,
            history: drawerHistory.slice(-8),
            userMessage: text,
            simContext: ctx.summary,
            onStatus: (msg) => {
              thinking.innerHTML = `<span class="text-muted">${GT.formatMarkdown(msg)}</span>`;
            }
          });
          if (reply.switchedFrom) {
            const notice = appBridge.handleModelAutoSwitch(reply);
            reply.cleanText = notice + reply.cleanText;
          }
        }
        thinking.remove();
        drawerHistory.push({ role: 'user', text });
        drawerHistory.push({ role: 'model', text: reply.cleanText, rawText: reply.rawText || reply.cleanText, action: reply.action || null, studyLinks: reply.studyLinks || [] });
        GT.saveChatHistory('drawer', drawerHistory);
        appendDrawerMsg('ai', reply.cleanText, reply.action, reply.studyLinks);
      } catch (err) {
        thinking.remove();
        appendDrawerMsg('ai', `**⚠ Lỗi Gemini API:** \`${err.message}\`\n\nBạn có thể đổi sang model khác ở ô chọn ngay trên đầu khung chat hoặc bấm **🔑 Cài Key → 🔄 DS Model** để cập nhật danh sách model khả dụng.`);
      } finally {
        isBusy = false;
        sendBtn.disabled = false;
      }
    }

    sendBtn?.addEventListener('click', () => sendDrawerPrompt());
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendDrawerPrompt();
      }
    });

    $('drawer-clear-btn')?.addEventListener('click', () => {
      drawerHistory.length = 0;
      GT.clearChatHistory('drawer');
      msgBox.innerHTML = '';
      appendDrawerMsg('ai', 'Đã làm mới cuộc trò chuyện nhanh và xóa lịch sử cũ! Hỏi bất cứ điều gì về sơ đồ bên trái nhé.');
    });

    drawer.querySelectorAll('[data-drawer-chip]').forEach(btn => {
      btn.addEventListener('click', () => sendDrawerPrompt(btn.dataset.drawerChip));
    });

    syncKeyStatus();
    updateFabVisibility();
  }

  /* ========================================================================
     LEFT COLLAPSIBLE THEORY, FORMULA & EXERCISES DRAWER (Tab 1 Handbook)
     ======================================================================== */
  function initTheoryDrawer() {
    const TN = window.TheoryNotesData;
    const fab = $('theory-drawer-fab');
    const drawer = $('theory-drawer');
    const bodyEl = $('theory-drawer-body');
    const titleEl = $('td-header-title');
    const selEl = $('td-section-select');
    const exCountEl = $('td-ex-count');
    const barTitleEl = $('theory-bar-title');
    const barStatsEl = $('theory-bar-stats');
    const footerInfoEl = $('td-footer-info');
    if (!TN || !TN.SECTIONS || !drawer || !bodyEl) return;

    const sectionKeys = Object.keys(TN.SECTIONS);
    let isOpen = false;
    let activeTab = 'theory'; // 'theory' | 'formulas' | 'exercises'
    let renderedSection = null;
    let renderedTab = null;
    let renderedMode = null;

    if (selEl) {
      selEl.innerHTML = sectionKeys.map(k =>
        `<option value="${k}">${esc(TN.SECTIONS[k].title)}</option>`
      ).join('');
      selEl.addEventListener('change', () => {
        if (appBridge.switchSubTab && selEl.value !== appBridge.activeSubTab) {
          appBridge.switchSubTab(selEl.value);
        }
      });
    }

    function getCurrentSection() {
      const key = TN.SECTIONS[appBridge.activeSubTab] ? appBridge.activeSubTab : sectionKeys[0];
      return { key, sec: TN.SECTIONS[key] };
    }

    function getMatchingExamQuestions(sec) {
      if (!EB || !Array.isArray(EB.QUESTIONS) || !sec || !Array.isArray(sec.examTopics)) return [];
      return EB.QUESTIONS.filter(q => sec.examTopics.includes(q.topic));
    }

    function setOpen(open, targetTab) {
      if (targetTab) activeTab = targetTab;
      isOpen = open;
      const isRightMode = appBridge.activeMainTab === 'gemini';
      if (isOpen && isRightMode && appBridge.closeMipsRefDrawer) {
        appBridge.closeMipsRefDrawer();
      }
      if (isOpen && !isRightMode && window.innerWidth < 1500 && appBridge.closeAiDrawer) {
        appBridge.closeAiDrawer();
      }
      if (isOpen && !isRightMode && window.innerWidth < 1500 && appBridge.closeMipsRefDrawer) {
        appBridge.closeMipsRefDrawer();
      }
      drawer.classList.toggle('open', isOpen);
      drawer.classList.toggle('side-right', isRightMode);
      document.body.classList.toggle('theory-drawer-open', isOpen && !isRightMode);
      document.body.classList.toggle('theory-drawer-open-right', isOpen && isRightMode);
      updateVisibility();
      updateTabButtons();
      if (isOpen) {
        renderDrawerBody(true);
      }
      appBridge.notifyContext();
    }
    appBridge.closeTheoryDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.openTheoryHandbook = (targetTab) => { setOpen(true, targetTab || 'theory'); };
    appBridge.restoreTheoryDrawerState = (st) => {
      if (!st || !st.open) return;
      const validTab = ['theory', 'formulas', 'exercises'].includes(st.tab) ? st.tab : 'theory';
      setOpen(true, validTab);
    };

    appBridge.getTheoryDrawerState = () => {
      const { key, sec } = getCurrentSection();
      const tabMap = { theory: 'Hệ thống Lý thuyết', formulas: 'Công thức', exercises: 'Dạng bài & Ví dụ' };
      let excerpt = '';
      if (isOpen && sec) {
        if (activeTab === 'theory') {
          excerpt = (sec.theory || '').slice(0, 1600);
        } else if (activeTab === 'formulas') {
          excerpt = (sec.formulas || '').slice(0, 1600);
        } else {
          excerpt = (sec.exerciseTypes || []).map((et, i) =>
            `${i + 1}. [${et.tag || 'Dạng bài'}] ${et.name}\n- Phương pháp: ${et.method || ''}\n- Ví dụ: ${et.example || ''}\n- Lời giải: ${et.solution || ''}`
          ).join('\n\n').slice(0, 3600);
        }
      }
      return {
        isOpen,
        side: appBridge.activeMainTab === 'gemini' ? 'right' : 'left',
        sectionKey: key,
        sectionTitle: sec ? sec.title : '',
        shortLabel: sec ? sec.shortLabel : '',
        activeTab,
        tabLabel: tabMap[activeTab] || activeTab,
        excerpt
      };
    };

    function updateVisibility() {
      const canUseTheoryDrawer = appBridge.activeMainTab === 'theory' || appBridge.activeMainTab === 'gemini';
      const isRightMode = appBridge.activeMainTab === 'gemini';
      drawer.classList.toggle('side-right', isRightMode);
      if (fab) {
        fab.classList.toggle('side-right', isRightMode);
        fab.classList.toggle('hidden', !canUseTheoryDrawer || isOpen);
      }
      const aiOpenBtn = $('ai-open-theory-drawer-btn');
      if (aiOpenBtn) {
        aiOpenBtn.classList.toggle('btn-primary', isOpen && isRightMode);
      }
      if (!canUseTheoryDrawer && isOpen) {
        isOpen = false;
        drawer.classList.remove('open');
      }
      document.body.classList.toggle('theory-drawer-open', isOpen && !isRightMode);
      document.body.classList.toggle('theory-drawer-open-right', isOpen && isRightMode);
    }

    function updateTabButtons() {
      drawer.querySelectorAll('[data-td-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tdTab === activeTab);
      });
    }

    function updateBannerAndHeader() {
      const { key, sec } = getCurrentSection();
      const matchedQs = getMatchingExamQuestions(sec);
      const typesCount = (sec.exerciseTypes || []).length;

      if (barTitleEl) barTitleEl.textContent = sec.shortLabel;
      if (barStatsEl) barStatsEl.textContent = `• ${typesCount} dạng bài tập & ví dụ • ${matchedQs.length} câu thực chiến ở Tab Đề thi`;
      if (titleEl) titleEl.textContent = '📖 ' + sec.shortLabel;
      if (selEl && selEl.value !== key) selEl.value = key;
      if (exCountEl) exCountEl.textContent = String(typesCount);
      if (footerInfoEl) {
        footerInfoEl.textContent = `${typesCount} dạng bài chuẩn thi • ${matchedQs.length} câu thực chiến ở Tab 2`;
      }
    }

    function renderExerciseTypesHTML(sec) {
      const types = sec.exerciseTypes || [];
      if (types.length === 0) {
        return `<div class="text-muted" style="padding:14px;text-align:center">Chưa có tổng hợp dạng bài cho phần này.</div>`;
      }

      const quickPills = `
        <div class="ex-type-pills">
          ${types.map((et, idx) => `
            <button class="ex-type-pill" data-td-scroll-type="td-type-${idx}">Dạng ${idx + 1}</button>
          `).join('')}
        </div>
      `;

      const cardsHTML = types.map((et, idx) => `
        <article class="ex-type-card" id="td-type-${idx}">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <span class="badge badge-amber">${esc(et.tag || 'Dạng bài trọng tâm')}</span>
            <span class="text-muted text-sm">Dạng ${idx + 1} / ${types.length}</span>
          </div>
          <div class="ex-type-title">${GT.formatMarkdown(et.name)}</div>

          <div class="ex-type-box ex-type-method">
            <div class="ex-type-box-label">🧭 Nhận biết &amp; Phương pháp giải</div>
            <div>${GT.formatMarkdown(et.method)}</div>
          </div>

          <div class="ex-type-box ex-type-example">
            <div class="ex-type-box-label">📌 Ví dụ điển hình</div>
            <div>${GT.formatMarkdown(et.example)}</div>
          </div>

          <details class="slide-ex-answer">
            <summary>✅ Xem lời giải chi tiết từng bước</summary>
            <div>${GT.formatMarkdown(et.solution)}</div>
          </details>

          ${et.relatedExamId || appBridge.activeMainTab === 'gemini' ? `
            <div class="ex-type-footer" style="gap:6px;flex-wrap:wrap">
              ${appBridge.activeMainTab === 'gemini' ? `<button class="btn btn-sm btn-primary" data-td-ask-gemini="${esc(et.name)}">✨ Hỏi Gemini dạng này</button>` : ''}
              ${et.relatedExamId ? `<button class="btn btn-sm btn-emerald" data-td-jump-exam="${esc(et.relatedExamId)}" title="Nhảy sang câu đề thi mẫu cùng dạng kèm cửa sổ mô phỏng trực quan ở Tab 2">🔬 Luyện dạng này ở Tab Đề thi →</button>` : ''}
            </div>
          ` : ''}
        </article>
      `).join('');

      return `
        <div class="td-section-heading">
          <span>🎯 Tổng hợp các Dạng bài tập sẽ gặp (${types.length} dạng)</span>
          <button class="btn btn-sm" id="td-toggle-all-slide-ans">👁 Mở/Đóng tất cả lời giải</button>
        </div>
        ${quickPills}
        ${cardsHTML}
      `;
    }

    function wireExerciseEvents() {
      const toggleBtn = $('td-toggle-all-slide-ans');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const allDetails = [...bodyEl.querySelectorAll('.slide-ex-answer')];
          const anyClosed = allDetails.some(d => !d.open);
          allDetails.forEach(d => { d.open = anyClosed; });
        });
      }

      bodyEl.querySelectorAll('[data-td-scroll-type]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = $(btn.dataset.tdScrollType);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      bodyEl.querySelectorAll('[data-td-jump-exam]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (appBridge.openExamQuestion) appBridge.openExamQuestion(btn.dataset.tdJumpExam);
        });
      });

      bodyEl.querySelectorAll('[data-td-ask-gemini]').forEach(btn => {
        btn.addEventListener('click', () => {
          askGeminiAboutTopic(btn.dataset.tdAskGemini);
        });
      });
    }

    function askGeminiAboutTopic(subTopicTitle) {
      const { sec } = getCurrentSection();
      const inputEl = $('ai-user-input');
      if (!inputEl) return;
      const snippet = subTopicTitle
        ? `Mình đang dò phần "${subTopicTitle}" (${sec.shortLabel}) trong Sổ tay Lý thuyết. Chỗ này mình chưa rõ, giải thích kỹ giúp mình về: `
        : `Mình đang xem phần "${sec.title}" trong Sổ tay Lý thuyết. Giải thích giúp mình chỗ mình chưa rõ về: `;
      inputEl.value = snippet;
      inputEl.focus();
      inputEl.setSelectionRange(snippet.length, snippet.length);
      inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (window.innerWidth < 1020) {
        setOpen(false);
      }
    }

    function enhanceHeadingsForGeminiAsk() {
      if (appBridge.activeMainTab !== 'gemini') return;
      const headings = [...bodyEl.querySelectorAll('h3.md-h3')];
      headings.forEach((h3, idx) => {
        if (h3.parentElement?.classList.contains('td-ask-heading-wrap')) return;
        const wrap = document.createElement('div');
        wrap.className = 'td-ask-heading-wrap' + (idx === 0 && !h3.previousElementSibling ? ' first-child' : '');
        h3.parentNode.insertBefore(wrap, h3);
        wrap.appendChild(h3);
        const askBtn = document.createElement('button');
        askBtn.type = 'button';
        askBtn.className = 'btn btn-sm btn-primary td-ask-mini-btn';
        askBtn.textContent = '✨ Hỏi Gemini';
        askBtn.title = 'Chép tên mục này sang khung chat Gemini bên trái để hỏi chỗ chưa rõ';
        askBtn.addEventListener('click', () => askGeminiAboutTopic(h3.textContent.trim()));
        wrap.appendChild(askBtn);
      });
    }

    function renderDrawerBody(force = false, preserveScroll = false) {
      const { key, sec } = getCurrentSection();
      const curMode = appBridge.activeMainTab === 'gemini' ? 'right' : 'left';
      updateBannerAndHeader();
      if (!force && renderedSection === key && renderedTab === activeTab && renderedMode === curMode) return;

      const prevScroll = bodyEl.scrollTop;
      renderedSection = key;
      renderedTab = activeTab;
      renderedMode = curMode;

      if (activeTab === 'theory') {
        bodyEl.innerHTML = GT.formatMarkdown(sec.theory);
        enhanceHeadingsForGeminiAsk();
      } else if (activeTab === 'formulas') {
        bodyEl.innerHTML = GT.formatMarkdown(sec.formulas);
        enhanceHeadingsForGeminiAsk();
      } else {
        bodyEl.innerHTML = renderExerciseTypesHTML(sec);
        wireExerciseEvents();
      }
      bodyEl.scrollTop = preserveScroll ? prevScroll : 0;
    }

    // Open triggers: Banner buttons + Left/Right FAB + Tab 3 Gemini Header button
    document.querySelectorAll('[data-open-theory-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.openTheoryDrawer || 'theory';
        if (isOpen && activeTab === tab) {
          setOpen(false);
        } else {
          setOpen(true, tab);
        }
      });
    });

    $('ai-open-theory-drawer-btn')?.addEventListener('click', () => {
      setOpen(!isOpen);
    });
    $('td-ask-gemini-section-btn')?.addEventListener('click', () => {
      askGeminiAboutTopic('');
    });

    if (fab) fab.addEventListener('click', () => setOpen(true));
    $('td-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });

    drawer.querySelectorAll('[data-td-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tdTab;
        updateTabButtons();
        renderDrawerBody(true);
        appBridge.notifyContext();
      });
    });

    $('td-goto-exam-btn')?.addEventListener('click', () => {
      const { sec } = getCurrentSection();
      const firstTopic = sec.examTopics && sec.examTopics[0] ? sec.examTopics[0] : 'all';
      if (appBridge.openExamTopic) appBridge.openExamTopic(firstTopic);
    });

    appBridge.onContextChanged.push(() => {
      updateVisibility();
      updateBannerAndHeader();
      if (isOpen) renderDrawerBody(false, true);
    });

    updateVisibility();
    updateBannerAndHeader();
  }

  /* ========================================================================
     GLOBAL MIPS-32 REFERENCE SHEET DRAWER (Accessible from ANY Tab!)
     ======================================================================== */
  function initMipsRefDrawer() {
    const MR = window.MIPSReferenceData;
    const openBtn = $('mips-ref-open-btn');
    const drawer = $('mips-ref-drawer');
    const backdrop = $('mips-ref-backdrop');
    const bodyEl = $('mr-body');
    const controlsEl = $('mr-controls');
    const searchEl = $('mr-search-input');
    const clearBtn = $('mr-clear-search-btn');
    const chipsEl = $('mr-category-chips');
    const matchBadge = $('mr-match-count');
    const totalBadge = $('mr-total-badge');
    if (!MR || !drawer || !bodyEl) return;

    let isOpen = false;
    let activeTab = 'instructions'; // 'instructions' | 'regs' | 'opcodes'
    let activeCat = 'all';
    let query = '';

    if (totalBadge) totalBadge.textContent = `${MR.INSTRUCTIONS.length} mục lệnh`;

    function fmtBadgeClass(fmt) {
      if (fmt === 'R') return 'badge-cyan';
      if (fmt === 'I') return 'badge-amber';
      if (fmt === 'J') return 'badge-violet';
      if (fmt === 'FR' || fmt === 'FI') return 'badge-emerald';
      return 'badge-rose';
    }

    function setOpen(open, opts = {}) {
      isOpen = open;
      if (isOpen && appBridge.closeAiDrawer) appBridge.closeAiDrawer();
      if (isOpen && (appBridge.activeMainTab === 'gemini' || window.innerWidth < 1500) && appBridge.closeTheoryDrawer) {
        appBridge.closeTheoryDrawer();
      }
      drawer.classList.toggle('open', isOpen);
      document.body.classList.toggle('mips-ref-open', isOpen);
      if (backdrop) backdrop.classList.remove('open');
      if (openBtn) openBtn.classList.toggle('btn-primary', isOpen);
      if (isOpen) {
        renderBody();
        if (activeTab === 'instructions' && !opts.skipFocus) {
          setTimeout(() => searchEl?.focus(), 180);
        }
      }
      appBridge.notifyContext();
    }
    appBridge.closeMipsRefDrawer = () => { if (isOpen) setOpen(false); };
    appBridge.openMipsRef = (searchQuery = '') => {
      activeTab = 'instructions';
      drawer.querySelectorAll('[data-mr-tab]').forEach(b => b.classList.toggle('active', b.dataset.mrTab === 'instructions'));
      activeCat = 'all';
      query = searchQuery || '';
      if (searchEl) searchEl.value = query;
      renderChips();
      setOpen(true);
    };
    appBridge.restoreMipsRefDrawerState = (st) => {
      if (!st || !st.open) return;
      activeTab = ['instructions', 'regs', 'opcodes'].includes(st.tab) ? st.tab : 'instructions';
      activeCat = MR.CATEGORIES.some(c => c.id === st.cat) ? st.cat : 'all';
      query = typeof st.query === 'string' ? st.query : '';
      if (searchEl) searchEl.value = query;
      drawer.querySelectorAll('[data-mr-tab]').forEach(b => b.classList.toggle('active', b.dataset.mrTab === activeTab));
      renderChips();
      setOpen(true, { skipFocus: true });
    };

    appBridge.getMipsRefDrawerState = () => {
      const tabMap = { instructions: 'Tập lệnh MIPS', regs: '32 Thanh ghi & Syscall', opcodes: 'Tra ngược Hex & Control' };
      const catObj = MR.CATEGORIES.find(c => c.id === activeCat);
      let topMatches = '';
      if (isOpen && activeTab === 'instructions') {
        const q = query.trim().toLowerCase();
        topMatches = MR.INSTRUCTIONS.filter(ins => {
          if (activeCat !== 'all' && ins.category !== activeCat) return false;
          if (q) {
            const hay = [ins.mnemonic, ins.name, ins.format, ins.syntax, ins.opHex, ins.functHex, ins.opDec, ins.rtl, ins.desc, ins.note].join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        }).slice(0, 10).map(x => `${x.mnemonic} (${x.opHex}/${x.functHex})`).join(', ');
      }
      return {
        isOpen,
        activeTab,
        tabLabel: tabMap[activeTab] || activeTab,
        activeCat,
        catLabel: catObj ? catObj.label : 'Tất cả',
        query: query.trim(),
        topMatches
      };
    };

    function renderChips() {
      if (!chipsEl) return;
      chipsEl.innerHTML = MR.CATEGORIES.map(c => {
        const cnt = c.id === 'all'
          ? MR.INSTRUCTIONS.length
          : MR.INSTRUCTIONS.filter(x => x.category === c.id).length;
        return `<button class="mr-chip ${activeCat === c.id ? 'active' : ''}" data-mr-cat="${c.id}">${esc(c.label)} (${cnt})</button>`;
      }).join('');
      chipsEl.querySelectorAll('[data-mr-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.mrCat;
          renderChips();
          renderBody();
        });
      });
    }

    function renderInstructionsTab() {
      const q = query.trim().toLowerCase();
      const filtered = MR.INSTRUCTIONS.filter(ins => {
        if (activeCat !== 'all' && ins.category !== activeCat) return false;
        if (q) {
          const hay = [ins.mnemonic, ins.name, ins.format, ins.syntax, ins.opHex, ins.functHex, ins.opDec, ins.rtl, ins.desc, ins.note].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (matchBadge) matchBadge.textContent = `${filtered.length}/${MR.INSTRUCTIONS.length}`;

      if (filtered.length === 0) {
        bodyEl.innerHTML = `<div class="text-muted" style="padding:28px;text-align:center">Không tìm thấy lệnh MIPS nào khớp với từ khóa <strong>"${esc(query)}"</strong>. Thử xóa bộ lọc nhóm hoặc tìm theo tên ngắn (VD: <code>lw</code>, <code>0x23</code>, <code>sll</code>, <code>beq</code>).</div>`;
        return;
      }

      bodyEl.innerHTML = filtered.map((ins, i) => {
        const codeText = ins.functHex && ins.functHex !== '—' && ins.opHex !== 'Pseudo'
          ? `op ${ins.opHex} · fn ${ins.functHex}`
          : (ins.opHex === 'Pseudo' ? `${ins.functHex}` : `op ${ins.opHex} (${ins.opDec})`);
        return `
          <div class="mr-inst-card">
            <div class="mr-inst-top">
              <div class="mr-inst-left">
                <span class="mr-mnemonic">${esc(ins.mnemonic)}</span>
                <span class="badge ${fmtBadgeClass(ins.format)}">${esc(ins.format)}</span>
                <span class="badge" style="background:var(--bg-elevated);border:1px solid var(--border);color:var(--text-secondary)">${esc(codeText)}</span>
                <span class="mr-name">${esc(ins.name)}</span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                ${ins.sample ? `<button class="btn btn-sm btn-emerald" data-mr-decode="${esc(ins.sample)}" title="Gửi lệnh mẫu sang công cụ Giải mã 32-bit">🔢 Giải mã</button>` : ''}
                <button class="btn btn-sm" data-mr-copy="${esc(ins.syntax)}" title="Sao chép cú pháp">📋 Copy</button>
              </div>
            </div>
            <div class="mr-code-row">
              <span class="mr-syntax-pill">${esc(ins.syntax)}</span>
              <span class="mr-rtl-pill">${esc(ins.rtl)}</span>
            </div>
            <div class="mr-desc">${esc(ins.desc)}</div>
            ${ins.note ? `<div class="mr-note">⚠ ${esc(ins.note)}</div>` : ''}
          </div>`;
      }).join('');

      bodyEl.querySelectorAll('[data-mr-decode]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (appBridge.openDecoderWithAsm) appBridge.openDecoderWithAsm(btn.dataset.mrDecode);
        });
      });

      bodyEl.querySelectorAll('[data-mr-copy]').forEach(btn => {
        btn.addEventListener('click', () => {
          const txt = btn.dataset.mrCopy;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).catch(() => {});
          }
          const orig = btn.textContent;
          btn.textContent = '✓ Đã copy';
          setTimeout(() => { btn.textContent = orig; }, 1100);
        });
      });
    }

    function renderRegsTab() {
      bodyEl.innerHTML = `
        <div class="mr-section-title">1. Ba khuôn dạng lệnh chuẩn MIPS 32-bit</div>
        <div class="text-sm fw-700 mb-2">R-type (<code>opcode = 0x00</code> — add, sub, and, or, slt, sll, srl, jr, mult, div)</div>
        <div class="mr-fmt-grid">
          <div class="mr-fmt-cell" style="flex:6"><strong>op</strong><span>31:26 (6b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>rs</strong><span>25:21 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>rt</strong><span>20:16 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>rd</strong><span>15:11 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>shamt</strong><span>10:6 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:6"><strong>funct</strong><span>5:0 (6b)</span></div>
        </div>
        <div class="text-sm fw-700 mb-2">I-type (addi, andi, ori, lui, lw, sw, lh, lb, beq, bne)</div>
        <div class="mr-fmt-grid">
          <div class="mr-fmt-cell" style="flex:6"><strong>op</strong><span>31:26 (6b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>rs</strong><span>25:21 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:5"><strong>rt</strong><span>20:16 (5b)</span></div>
          <div class="mr-fmt-cell" style="flex:16"><strong>immediate / offset</strong><span>15:0 (16 bit)</span></div>
        </div>
        <div class="text-sm fw-700 mb-2">J-type (<code>j = 0x02</code>, <code>jal = 0x03</code>)</div>
        <div class="mr-fmt-grid">
          <div class="mr-fmt-cell" style="flex:6"><strong>op</strong><span>31:26 (6b)</span></div>
          <div class="mr-fmt-cell" style="flex:26"><strong>target word address</strong><span>25:0 (26 bit → ghép 4b cao PC+4 &amp; 00₂)</span></div>
        </div>

        <div class="mr-section-title">2. Tập 32 Thanh ghi Nguyên ($0 – $31)</div>
        <div class="md-table-wrap">
          <table class="data-table">
            <thead><tr><th>Tên</th><th>Số</th><th>Công dụng chuẩn MIPS</th><th>Bảo toàn?</th></tr></thead>
            <tbody>
              ${MR.REGISTERS.map(r => `
                <tr>
                  <td class="mono fw-700" style="color:var(--cyan)">${esc(r.name)}</td>
                  <td class="mono">${esc(r.num)}</td>
                  <td>${esc(r.role)}</td>
                  <td><span class="badge ${r.saved.startsWith('Có') ? 'badge-emerald' : 'badge-amber'}">${esc(r.saved)}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="mr-section-title">3. Tập Thanh ghi Số thực Coprocessor 1 ($f0 – $f31)</div>
        <div class="callout">
          • <strong><code>$f0, $f2</code>:</strong> Giá trị trả về của hàm số thực.<br>
          • <strong><code>$f4–$f10, $f16–$f18</code>:</strong> Biến tạm số thực (Caller-saved).<br>
          • <strong><code>$f12, $f14</code>:</strong> 2 tham số số thực truyền vào hàm (và truyền cho <code>syscall</code> in float/double).<br>
          • <strong><code>$f20–$f30</code> (chẵn):</strong> Biến cục bộ số thực được bảo toàn qua lời gọi hàm (Callee-saved).<br>
          • <strong>⚠ Quy tắc vàng:</strong> Số thực chính xác kép (<code>.d</code>, 64-bit) <strong>bắt buộc dùng cặp thanh ghi bắt đầu bằng số CHẴN</strong> (VD: <code>$f0/$f1</code>, <code>$f2/$f3</code>).
        </div>

        <div class="mr-section-title">4. Bảng mã Dịch vụ Hệ thống (Syscall — MARS / SPIM)</div>
        <div class="md-table-wrap">
          <table class="data-table">
            <thead><tr><th>Mã ($v0)</th><th>Dịch vụ</th><th>Tham số vào</th><th>Kết quả / Tác dụng</th></tr></thead>
            <tbody>
              ${MR.SYSCALLS.map(sc => `
                <tr>
                  <td class="mono fw-700" style="color:var(--amber)">${esc(sc.code)}</td>
                  <td class="mono">${esc(sc.service)}</td>
                  <td class="mono text-sm">${esc(sc.args)}</td>
                  <td>${esc(sc.result)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderOpcodesTab() {
      const rOps = MR.INSTRUCTIONS
        .filter(x => x.opHex === '0x00' && x.functHex.startsWith('0x'))
        .sort((a, b) => parseInt(a.functHex, 16) - parseInt(b.functHex, 16));

      const nonROps = MR.INSTRUCTIONS
        .filter(x => x.opHex.startsWith('0x') && x.opHex !== '0x00')
        .sort((a, b) => parseInt(a.opHex, 16) - parseInt(b.opHex, 16));

      bodyEl.innerHTML = `
        <div class="mr-section-title">1. Bảng Tín hiệu Điều khiển (ID/EX → MEM/PC → WB) &amp; ALU Control</div>
        <div class="md-table-wrap">
          <table class="data-table mono" style="font-size:11.5px">
            <thead>
              <tr><th>Lệnh</th><th>RegDst</th><th>ALUSrc</th><th>ALUOp</th><th>MemR</th><th>MemW</th><th>Branch</th><th>Jump</th><th>Mem2R</th><th>RegW</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>R-type</strong></td><td>1</td><td>0</td><td>10</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
              <tr><td><strong>addi</strong></td><td>0</td><td>1</td><td>00</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
              <tr><td><strong>lw</strong></td><td>0</td><td>1</td><td>00</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td></tr>
              <tr><td><strong>sw</strong></td><td>X</td><td>1</td><td>00</td><td>0</td><td>1</td><td>0</td><td>0</td><td>X</td><td>0</td></tr>
              <tr><td><strong>beq</strong></td><td>X</td><td>0</td><td>01</td><td>0</td><td>0</td><td>1</td><td>0</td><td>X</td><td>0</td></tr>
              <tr><td><strong>j</strong></td><td>X</td><td>X</td><td>XX</td><td>0</td><td>0</td><td>0</td><td>1</td><td>X</td><td>0</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout callout-emerald">
          <strong>4-bit ALU Control:</strong>
          <code>0000</code> = AND · <code>0001</code> = OR · <code>0010</code> = ADD · <code>0110</code> = SUB · <code>0111</code> = SLT · <code>1100</code> = NOR
        </div>

        <div class="mr-section-title">2. Tra ngược theo Mã Funct (R-type: <code>opcode = 0x00</code>)</div>
        <div class="md-table-wrap">
          <table class="data-table">
            <thead><tr><th>Funct (Hex)</th><th>Dec</th><th>Lệnh</th><th>Cú pháp</th></tr></thead>
            <tbody>
              ${rOps.map(ins => `
                <tr>
                  <td class="mono fw-700" style="color:var(--cyan)">${esc(ins.functHex)}</td>
                  <td class="mono text-muted">${esc(ins.opDec.replace(/^0 \/ /, ''))}</td>
                  <td class="mono fw-700">${esc(ins.mnemonic)}</td>
                  <td class="mono text-sm">${esc(ins.syntax)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="mr-section-title">3. Tra ngược theo Mã Opcode (I-type, J-type &amp; Coprocessor)</div>
        <div class="md-table-wrap">
          <table class="data-table">
            <thead><tr><th>Opcode (Hex)</th><th>Dec</th><th>Format</th><th>Lệnh</th><th>Cú pháp</th></tr></thead>
            <tbody>
              ${nonROps.map(ins => `
                <tr>
                  <td class="mono fw-700" style="color:var(--amber)">${esc(ins.opHex)}</td>
                  <td class="mono text-muted">${esc(ins.opDec)}</td>
                  <td><span class="badge ${fmtBadgeClass(ins.format)}">${esc(ins.format)}</span></td>
                  <td class="mono fw-700">${esc(ins.mnemonic)}</td>
                  <td class="mono text-sm">${esc(ins.syntax)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function renderBody() {
      if (controlsEl) controlsEl.style.display = activeTab === 'instructions' ? 'block' : 'none';
      if (activeTab === 'instructions') renderInstructionsTab();
      else if (activeTab === 'regs') renderRegsTab();
      else renderOpcodesTab();
    }

    openBtn?.addEventListener('click', () => setOpen(!isOpen));
    $('mr-close-btn')?.addEventListener('click', () => setOpen(false));
    backdrop?.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });

    drawer.querySelectorAll('[data-mr-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.mrTab;
        drawer.querySelectorAll('[data-mr-tab]').forEach(b => b.classList.toggle('active', b.dataset.mrTab === activeTab));
        renderBody();
        bodyEl.scrollTop = 0;
        appBridge.notifyContext();
      });
    });

    searchEl?.addEventListener('input', (e) => {
      query = e.target.value || '';
      renderBody();
      appBridge.notifyContext();
    });

    clearBtn?.addEventListener('click', () => {
      query = '';
      if (searchEl) searchEl.value = '';
      activeCat = 'all';
      renderChips();
      renderBody();
      searchEl?.focus();
      appBridge.notifyContext();
    });

    renderChips();
  }

  /* ========================================================================
     GLOBAL TAB NAVIGATION & THEME TOGGLE
     ======================================================================== */
  function initNavigation() {
    // Main Tabs
    const tabBtns = document.querySelectorAll('[data-main-tab]');
    const tabPanels = document.querySelectorAll('.tab-panel');
    function switchMainTab(tabId) {
      appBridge.activeMainTab = tabId;
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.mainTab === tabId));
      tabPanels.forEach(p => p.classList.toggle('active', p.id === 'tab-' + tabId));
      appBridge.notifyContext();
    }
    appBridge.switchMainTab = switchMainTab;
    tabBtns.forEach(b => b.addEventListener('click', () => switchMainTab(b.dataset.mainTab)));

    // Sub Tabs inside Theory
    const subBtns = document.querySelectorAll('[data-sub-tab]');
    const subPanels = document.querySelectorAll('.sub-panel');
    function switchSubTab(subId) {
      appBridge.activeSubTab = subId;
      subBtns.forEach(b => b.classList.toggle('active', b.dataset.subTab === subId));
      subPanels.forEach(p => p.classList.toggle('active', p.id === 'sub-' + subId));
      appBridge.notifyContext();
    }
    appBridge.switchSubTab = switchSubTab;
    subBtns.forEach(b => b.addEventListener('click', () => switchSubTab(b.dataset.subTab)));

    // Honor default tab / subtab from body dataset or URL hash
    const defaultMain = document.body.dataset.defaultTab;
    const defaultSub = document.body.dataset.defaultSubtab;
    if (defaultMain) switchMainTab(defaultMain);
    if (defaultSub) switchSubTab(defaultSub);
  }

  /* ========================================================================
     APPEARANCE & THEME STUDIO (Visual Styles, Color Palettes & Fonts)
     ======================================================================== */
  function initThemeStudio() {
    const STORAGE_KEY = 'ca_studio_appearance_v1';
    const btn = $('theme-studio-btn');
    const panel = $('theme-studio-panel');
    if (!btn || !panel) return;

    const STYLES = [
      { id: 'modern', icon: '⚡', name: 'Hiện đại' },
      { id: 'cartoon', icon: '🎨', name: 'Hoạt hình' },
      { id: 'minimal', icon: '◻', name: 'Minimal' },
      { id: 'sketch', icon: '✏️', name: 'Tranh vẽ' },
      { id: 'technical', icon: '📐', name: 'Technical' },
      { id: 'glass', icon: '🫧', name: 'Kính mờ' },
      { id: 'retro98', icon: '💾', name: 'Win98' },
      { id: 'newspaper', icon: '📰', name: 'Báo in cổ' },
      { id: 'kawaii', icon: '🎀', name: 'Kawaii' },
      { id: 'crt', icon: '📺', name: 'Arcade CRT' }
    ];

    const PALETTES = [
      { id: 'midnight', name: 'Midnight Tech', light: false, swatches: ['#0a0f1d', '#38bdf8', '#6366f1'] },
      { id: 'blueprint', name: 'CAD Blueprint', light: false, swatches: ['#07142b', '#5eead4', '#3466ad'] },
      { id: 'dracula', name: 'Cyber Violet', light: false, swatches: ['#12101c', '#e879f9', '#50fa7b'] },
      { id: 'matrix', name: 'Terminal Hacker', light: false, swatches: ['#050d0a', '#22c55e', '#facc15'] },
      { id: 'sunset', name: 'Hoàng hôn Synth', light: false, swatches: ['#1b1026', '#ff758f', '#ffd166'] },
      { id: 'ocean', name: 'Thủy cung Sâu', light: false, swatches: ['#041923', '#2ef2d6', '#ff7aa2'] },
      { id: 'chocolate', name: 'Cà phê Đêm Ấm', light: false, swatches: ['#19120e', '#e8b87d', '#9ec98f'] },
      { id: 'cyberpunk', name: 'Tokyo Neon 2099', light: false, swatches: ['#0b0614', '#fcee09', '#ff2a85'] },
      { id: 'daylight', name: 'Daylight Clean', light: true, swatches: ['#f1f5f9', '#0284c7', '#0f172a'] },
      { id: 'parchment', name: 'Giấy Vintage', light: true, swatches: ['#f4ecdc', '#a8500c', '#2b2118'] },
      { id: 'pastel', name: 'Pastel Hoạt hình', light: true, swatches: ['#fff7ed', '#f97316', '#7c3aed'] },
      { id: 'nord-light', name: 'Nordic Minimal', light: true, swatches: ['#eef1f5', '#2563eb', '#1e293b'] },
      { id: 'matcha', name: 'Matcha Latte', light: true, swatches: ['#edf3e4', '#3d7a38', '#b84a62'] },
      { id: 'sakura', name: 'Sakura Mochi', light: true, swatches: ['#fff0f4', '#d63d72', '#805ad5'] },
      { id: 'ghibli', name: 'Thảo nguyên Ghibli', light: true, swatches: ['#eef5e6', '#1c77a3', '#2f7d41'] },
      { id: 'lavender', name: 'Oải hương Mơ', light: true, swatches: ['#f3efff', '#6d28d9', '#be185d'] }
    ];

    const FONTS = [
      { id: 'sans', title: 'Inter / Sans', sub: 'Hiện đại, sắc nét', preview: "'Inter', -apple-system, sans-serif" },
      { id: 'comic', title: 'Baloo 2 / Comic', sub: 'Tròn trịa, hoạt hình', preview: "'Baloo 2', 'Chalkboard SE', cursive" },
      { id: 'handwritten', title: 'Patrick Hand', sub: 'Nét viết tay sổ vở', preview: "'Patrick Hand', 'Bradley Hand', cursive" },
      { id: 'rounded', title: 'Quicksand', sub: 'Mềm mại, dễ thương', preview: "'Quicksand', 'Nunito', sans-serif" },
      { id: 'serif', title: 'Merriweather', sub: 'Sách giáo khoa cổ điển', preview: "'Merriweather', Georgia, serif" },
      { id: 'editorial', title: 'Playfair Display', sub: 'Tạp chí / Báo in cổ', preview: "'Playfair Display', Georgia, serif" },
      { id: 'mono', title: 'JetBrains Mono', sub: 'Kỹ thuật / Lập trình', preview: "'JetBrains Mono', monospace" },
      { id: 'geometric', title: 'Be Vietnam Pro', sub: 'Tối giản, thanh thoát', preview: "'Be Vietnam Pro', sans-serif" }
    ];

    const PRESETS = [
      { label: '⚡ Studio', style: 'modern', palette: 'midnight', font: 'sans' },
      { label: '🌸 Sakura Kawaii', style: 'kawaii', palette: 'sakura', font: 'rounded' },
      { label: '🍵 Matcha Sổ tay', style: 'sketch', palette: 'matcha', font: 'handwritten' },
      { label: '🫧 Hoàng hôn Kính', style: 'glass', palette: 'sunset', font: 'geometric' },
      { label: '🌊 Thủy cung Kính', style: 'glass', palette: 'ocean', font: 'rounded' },
      { label: '💾 Win98 Hoài cổ', style: 'retro98', palette: 'daylight', font: 'mono' },
      { label: '📰 Báo In Cổ điển', style: 'newspaper', palette: 'parchment', font: 'editorial' },
      { label: '📺 Arcade CRT', style: 'crt', palette: 'cyberpunk', font: 'mono' },
      { label: '☕ Cà phê Đêm', style: 'minimal', palette: 'chocolate', font: 'serif' },
      { label: '🌿 Rừng Ghibli', style: 'kawaii', palette: 'ghibli', font: 'comic' },
      { label: '🪻 Oải hương Mơ', style: 'glass', palette: 'lavender', font: 'rounded' },
      { label: '📐 Blueprint', style: 'technical', palette: 'blueprint', font: 'mono' }
    ];

    const DEFAULT_CFG = { style: 'modern', palette: 'midnight', font: 'sans', fontsize: 'md' };
    let cfg = { ...DEFAULT_CFG };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (STYLES.some(x => x.id === saved.style)) cfg.style = saved.style;
        if (PALETTES.some(x => x.id === saved.palette)) cfg.palette = saved.palette;
        if (FONTS.some(x => x.id === saved.font)) cfg.font = saved.font;
        if (['sm', 'md', 'lg'].includes(saved.fontsize)) cfg.fontsize = saved.fontsize;
      }
    } catch {}

    function saveCfg() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch {}
    }

    function applyCfg() {
      const pal = PALETTES.find(p => p.id === cfg.palette) || PALETTES[0];
      const sty = STYLES.find(s => s.id === cfg.style) || STYLES[0];

      document.body.dataset.style = cfg.style;
      document.body.dataset.palette = cfg.palette;
      document.body.dataset.font = cfg.font;
      document.body.dataset.fontsize = cfg.fontsize;
      document.body.classList.toggle('light-theme', !!pal.light);
      if (window.CAVisualTips && typeof window.CAVisualTips.fitSvgTexts === 'function') {
        requestAnimationFrame(() => window.CAVisualTips.fitSvgTexts(document));
      }

      btn.textContent = `${sty.icon} Giao diện`;
      if ($('ts-style-cur')) $('ts-style-cur').textContent = sty.name;
      if ($('ts-palette-cur')) $('ts-palette-cur').textContent = pal.name;

      panel.querySelectorAll('[data-ts-style]').forEach(el => el.classList.toggle('active', el.dataset.tsStyle === cfg.style));
      panel.querySelectorAll('[data-ts-palette]').forEach(el => el.classList.toggle('active', el.dataset.tsPalette === cfg.palette));
      panel.querySelectorAll('[data-ts-font]').forEach(el => el.classList.toggle('active', el.dataset.tsFont === cfg.font));
      panel.querySelectorAll('[data-ts-size]').forEach(el => el.classList.toggle('active', el.dataset.tsSize === cfg.fontsize));
      saveCfg();
    }

    // Build Presets, Styles, Palettes, Fonts UI
    const presetsRow = $('ts-presets-row');
    if (presetsRow) {
      presetsRow.innerHTML = PRESETS.map((p, i) =>
        `<button class="ts-preset-btn" data-ts-preset="${i}">${esc(p.label)}</button>`
      ).join('');
      presetsRow.querySelectorAll('[data-ts-preset]').forEach(el => {
        el.addEventListener('click', () => {
          const p = PRESETS[Number(el.dataset.tsPreset)];
          if (!p) return;
          cfg.style = p.style;
          cfg.palette = p.palette;
          cfg.font = p.font;
          applyCfg();
        });
      });
    }

    const stylesGrid = $('ts-styles-grid');
    if (stylesGrid) {
      stylesGrid.innerHTML = STYLES.map(s => `
        <button class="ts-style-card" data-ts-style="${s.id}">
          <span class="ts-style-icon">${s.icon}</span>
          <span class="ts-style-name">${esc(s.name)}</span>
        </button>`).join('');
      stylesGrid.querySelectorAll('[data-ts-style]').forEach(el => {
        el.addEventListener('click', () => { cfg.style = el.dataset.tsStyle; applyCfg(); });
      });
    }

    const palettesGrid = $('ts-palettes-grid');
    if (palettesGrid) {
      palettesGrid.innerHTML = PALETTES.map(p => `
        <button class="ts-pal-btn" data-ts-palette="${p.id}">
          <span class="ts-swatches">${p.swatches.map(c => `<span class="ts-dot" style="background:${c}"></span>`).join('')}</span>
          <span>${esc(p.name)}</span>
        </button>`).join('');
      palettesGrid.querySelectorAll('[data-ts-palette]').forEach(el => {
        el.addEventListener('click', () => { cfg.palette = el.dataset.tsPalette; applyCfg(); });
      });
    }

    const fontsGrid = $('ts-fonts-grid');
    if (fontsGrid) {
      fontsGrid.innerHTML = FONTS.map(f => `
        <button class="ts-font-btn" data-ts-font="${f.id}">
          <span class="ts-font-title" style="font-family:${f.preview}">${esc(f.title)}</span>
          <span class="ts-font-sub">${esc(f.sub)}</span>
        </button>`).join('');
      fontsGrid.querySelectorAll('[data-ts-font]').forEach(el => {
        el.addEventListener('click', () => { cfg.font = el.dataset.tsFont; applyCfg(); });
      });
    }

    panel.querySelectorAll('[data-ts-size]').forEach(el => {
      el.addEventListener('click', () => { cfg.fontsize = el.dataset.tsSize; applyCfg(); });
    });

    $('ts-reset-btn')?.addEventListener('click', () => {
      cfg = { ...DEFAULT_CFG };
      applyCfg();
    });

    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.classList.toggle('btn-primary', open);
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!panel.classList.contains('open'));
    });
    $('ts-close-btn')?.addEventListener('click', () => setOpen(false));
    document.addEventListener('click', (e) => {
      if (panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false);
    });

    applyCfg();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initThemeStudio();
    initSingleCycleLab();
    initPipelineLab();
    initDecoderLab();
    initTimingLab();
    initBranchLab();
    if (window.ExtendedLabsUI) window.ExtendedLabsUI.initAll();
    initExamTab();
    initGeminiTab();
    initTheoryDrawer();
    initMipsRefDrawer();
    initFloatingDrawer();
    if (window.LectureStudio) window.LectureStudio.init();
    if (window.ProgressTreeUI) window.ProgressTreeUI.init();
    if (window.RealExamUI) window.RealExamUI.init();
    if (window.CuteDecorations) window.CuteDecorations.init();
    if (window.ExamFlags && typeof window.ExamFlags.onChanged === 'function') {
      window.ExamFlags.onChanged(() => appBridge.notifyExamAnswers());
    }

    // Restore exact previous tab, lab, drawer, exam question, lecture step & scroll position on reload
    appBridge.restoreViewState();
    appBridge.notifyContext();

    // Save scroll positions passively and flush immediately on reload/leave
    const WATCHED_SCROLL_IDS = new Set(['exam-list', 'theory-drawer-body', 'mr-body', 'lec-lesson-scroll', 'lec-alt-stage']);
    document.addEventListener('scroll', (e) => {
      const t = e.target;
      if (t === document || t === window || t === document.documentElement || (t && WATCHED_SCROLL_IDS.has(t.id))) {
        appBridge.scheduleSaveViewState();
      }
    }, { passive: true, capture: true });
    window.addEventListener('pagehide', () => appBridge.saveViewStateNow());
    window.addEventListener('beforeunload', () => appBridge.saveViewStateNow());
  });
})();
