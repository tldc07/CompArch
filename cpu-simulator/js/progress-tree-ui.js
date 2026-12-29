/* ==========================================================================
   Computer Architecture Visual Studio — Learning Progress Skill-Tree Drawer
   (Cây Tiến Độ Học Tập SVG · CO2007 / CO2008 · Ch1 → Ch6)
   Tracks 5 persistent localStorage progress streams across all 9 modules:
     1. Lecture steps visited   : hcmut_cpu_sim_lecture_progress_v1 (45 steps)
     2. MIPS Practice passed    : hcmut_cpu_sim_mips_solved_v1      (18 exercises)
     3. Exam & Mock answers     : hcmut_cpu_sim_exam_answers_v1     (153 questions)
     4. Visual SVG tips viewed  : hcmut_cpu_sim_tips_done_v1        (18 tips)
     5. Advanced Challenges     : hcmut_cpu_sim_challenges_done_v1  (27 optional)
   Maintains TWO distinct metrics:
     - Basic (Cơ bản)    : 40% Giảng · 30% Thực hành MIPS · 20% Đề thi · 10% Mẹo SVG
     - Advanced (Nâng cao): 80% Cơ bản + 20% Thử thách Thiết kế Nâng cao (tùy chọn)
   Zero-build, 100% file:// safe IIFE exposing window.ProgressTreeUI.
   ========================================================================== */
(function (global) {
  'use strict';

  const KEYS = {
    lessons: 'hcmut_cpu_sim_lecture_progress_v1',
    mips: 'hcmut_cpu_sim_mips_solved_v1',
    exam: 'hcmut_cpu_sim_exam_answers_v1',
    tips: 'hcmut_cpu_sim_tips_done_v1',
    challenges: 'hcmut_cpu_sim_challenges_done_v1'
  };

  /* Exact Ch1 → Ch6 Computer Architecture Skill-Tree DAG Layout */
  const TREE_LAYOUT = [
    { id: 'perf',         short: '1. Hiệu suất',  x: 245, y: 84  },
    { id: 'isa',          short: '2. MIPS ISA',   x: 245, y: 148 },
    { id: 'decoder',      short: '3. Mã máy',     x: 122, y: 214 },
    { id: 'ieee754',      short: '4. Số học',     x: 368, y: 214 },
    { id: 'single-cycle', short: '5. Single-Cyc', x: 245, y: 276 },
    { id: 'timing',       short: '6. Pipeline',   x: 245, y: 338 },
    { id: 'pipeline',     short: '7. Forwarding', x: 122, y: 402 },
    { id: 'branch',       short: '8. Branch',     x: 368, y: 402 },
    { id: 'cache',        short: '9. Cache/VM',   x: 245, y: 464 }
  ];

  const TREE_EDGES = [
    ['root', 'perf'],
    ['perf', 'isa'],
    ['isa', 'decoder'],
    ['isa', 'ieee754'],
    ['decoder', 'single-cycle'],
    ['ieee754', 'single-cycle'],
    ['single-cycle', 'timing'],
    ['timing', 'pipeline'],
    ['timing', 'branch'],
    ['pipeline', 'cache'],
    ['branch', 'cache']
  ];

  // Map ExamBank question.topic -> LectureData module.id
  const TOPIC_TO_MOD = {
    perf: 'perf',
    isa: 'isa',
    decoder: 'decoder',
    ieee754: 'ieee754',
    'single-cycle': 'single-cycle',
    timing: 'timing',
    pipeline: 'pipeline',
    forwarding: 'pipeline',
    branch: 'branch',
    cache: 'cache'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function readSet(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function readObj(key) {
    try {
      const obj = JSON.parse(localStorage.getItem(key) || '{}');
      return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
    } catch (_) { return {}; }
  }

  function computeSnapshot() {
    const LD = global.LectureData;
    const MP = global.MIPSPracticeExercises;
    const VT = global.CAVisualTips;
    const CH = global.CAChallengesData;
    const EB = global.ExamBank;

    const modules = (LD && Array.isArray(LD.MODULES)) ? LD.MODULES : [];
    const lecMap = readObj(KEYS.lessons); // { [modId]: [stepIdx...] }
    const mipsSolved = MP ? MP.getSolvedSet() : readSet(KEYS.mips);
    const tipsViewed = VT ? VT.getViewedSet() : readSet(KEYS.tips);
    const chSolved = CH ? CH.getSolvedSet() : readSet(KEYS.challenges);
    const examAns = (global.AppBridge && global.AppBridge.examAnswers && Object.keys(global.AppBridge.examAnswers).length)
      ? global.AppBridge.examAnswers
      : readObj(KEYS.exam);

    const allExamQs = (EB && Array.isArray(EB.QUESTIONS)) ? EB.QUESTIONS : [];

    let totLec = 0, doneLec = 0;
    let totMips = 0, doneMips = 0;
    let totExam = 0, doneExam = 0;
    let totTips = 0, doneTips = 0;
    let totCh = 0, doneCh = 0;

    const perModule = {};

    modules.forEach(m => {
      const lecTotal = m.steps.length;
      const lecArr = Array.isArray(lecMap[m.id]) ? lecMap[m.id] : [];
      const lecDone = lecArr.filter(i => i >= 0 && i < lecTotal).length;

      const modMips = MP ? MP.getByModule(m.id) : [];
      const mipsTotal = modMips.length;
      const mipsDone = modMips.filter(p => mipsSolved.has(p.id)).length;

      const modTips = VT ? VT.getByModule(m.id) : [];
      const tipsTotal = modTips.length;
      const tipsDone = modTips.filter(t => tipsViewed.has(t.id)).length;

      const modCh = CH ? CH.getByModule(m.id) : [];
      const chTotal = modCh.length;
      const chDone = modCh.filter(c => chSolved.has(c.id)).length;

      const modQs = allExamQs.filter(q => (TOPIC_TO_MOD[q.topic] || q.topic) === m.id);
      const examTotal = modQs.length;
      const examDone = modQs.filter(q => examAns[q.id] !== undefined).length;

      totLec += lecTotal; doneLec += lecDone;
      totMips += mipsTotal; doneMips += mipsDone;
      totTips += tipsTotal; doneTips += tipsDone;
      totCh += chTotal; doneCh += chDone;
      totExam += examTotal; doneExam += examDone;

      const rL = lecTotal ? lecDone / lecTotal : 1;
      const rM = mipsTotal ? mipsDone / mipsTotal : 1;
      const rE = examTotal ? examDone / examTotal : 1;
      const rT = tipsTotal ? tipsDone / tipsTotal : 1;
      const rC = chTotal ? chDone / chTotal : 1;

      const basicPct = Math.round((rL * 0.40 + rM * 0.30 + rE * 0.20 + rT * 0.10) * 100);
      const advPct = Math.round((basicPct * 0.80) + (rC * 20));

      perModule[m.id] = {
        mod: m,
        lecDone, lecTotal,
        mipsDone, mipsTotal,
        examDone, examTotal,
        tipsDone, tipsTotal,
        chDone, chTotal,
        basicPct, advPct
      };
    });

    const pL = totLec ? doneLec / totLec : 0;
    const pM = totMips ? doneMips / totMips : 0;
    const pE = totExam ? doneExam / totExam : 0;
    const pT = totTips ? doneTips / totTips : 0;
    const pC = totCh ? doneCh / totCh : 0;

    const overallBasic = Math.round((pL * 0.40 + pM * 0.30 + pE * 0.20 + pT * 0.10) * 100);
    const overallAdv = Math.round(overallBasic * 0.80 + pC * 20);

    return {
      overallBasic, overallAdv,
      doneLec, totLec,
      doneMips, totMips,
      doneExam, totExam,
      doneTips, totTips,
      doneCh, totCh,
      perModule
    };
  }

  function renderTreeSVG(snap, selectedModId) {
    const posMap = { root: { x: 245, y: 26 } };
    TREE_LAYOUT.forEach(n => { posMap[n.id] = n; });

    const edgesSvg = TREE_EDGES.map(([u, v]) => {
      const p1 = posMap[u], p2 = posMap[v];
      if (!p1 || !p2) return '';
      const vPct = (snap.perModule[v] && snap.perModule[v].basicPct) || 0;
      const stroke = vPct >= 80 ? 'var(--emerald)' : (vPct > 0 ? 'var(--cyan)' : 'var(--border)');
      return `<line x1="${p1.x}" y1="${p1.y + 18}" x2="${p2.x}" y2="${p2.y - 22}" stroke="${stroke}" stroke-width="${vPct > 0 ? 2.4 : 1.5}" stroke-dasharray="${vPct > 0 ? '' : '4 3'}" opacity="0.85"/>`;
    }).join('');

    const R = 21;
    const C = +(2 * Math.PI * R).toFixed(2);

    const nodesSvg = TREE_LAYOUT.map(n => {
      const st = snap.perModule[n.id] || { basicPct: 0, advPct: 0 };
      const pct = st.basicPct;
      const dashOff = +(C * (1 - pct / 100)).toFixed(2);
      const isSel = n.id === selectedModId;
      const ringCol = pct >= 90 ? 'var(--emerald)' : (pct >= 40 ? 'var(--cyan)' : (pct > 0 ? 'var(--amber)' : 'var(--border)'));
      return `
        <g class="pt-node ${isSel ? 'is-selected' : ''}" data-pt-node="${n.id}" style="cursor:pointer">
          <circle cx="${n.x}" cy="${n.y}" r="${R + 4}" fill="${isSel ? 'var(--cyan-dim)' : 'transparent'}" stroke="${isSel ? 'var(--cyan)' : 'none'}" stroke-width="1.5"/>
          <circle cx="${n.x}" cy="${n.y}" r="${R}" fill="var(--bg-elevated)" stroke="var(--border)" stroke-width="3.2"/>
          <circle cx="${n.x}" cy="${n.y}" r="${R}" fill="none" stroke="${ringCol}" stroke-width="3.4"
            stroke-dasharray="${C}" stroke-dashoffset="${dashOff}" stroke-linecap="round"
            transform="rotate(-90 ${n.x} ${n.y})"/>
          <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="var(--text-primary)" font-size="10.5" font-weight="800" font-family="var(--font-mono)">${pct}%</text>
          <rect x="${n.x - 48}" y="${n.y + 23}" width="96" height="17" rx="5" fill="var(--bg-card)" stroke="${isSel ? 'var(--cyan)' : 'var(--border)'}" stroke-width="1"/>
          <text x="${n.x}" y="${n.y + 34.5}" text-anchor="middle" fill="${isSel ? 'var(--cyan)' : 'var(--text-primary)'}" font-size="9.2" font-weight="700" font-family="var(--font-sans)">${esc(n.short)}</text>
        </g>`;
    }).join('');

    return `
      <svg viewBox="0 0 490 510" width="100%" style="max-width:490px;display:block;margin:0 auto" role="img" aria-label="Cây Kỹ năng Tiến độ Kiến trúc Máy tính">
        ${edgesSvg}
        <g>
          <rect x="175" y="8" width="140" height="32" rx="16" fill="var(--bg-elevated)" stroke="var(--violet)" stroke-width="2"/>
          <text x="245" y="28" text-anchor="middle" fill="var(--violet)" font-size="10.5" font-weight="800" font-family="var(--font-mono)">🏛 CO2007 / CO2008</text>
        </g>
        ${nodesSvg}
      </svg>`;
  }

  function init() {
    const drawer = $('progress-tree-drawer');
    const body = $('pt-body');
    const closeBtn = $('pt-close-btn');
    const headerBtn = $('pt-header-btn');
    if (!drawer || !body) return;

    let isOpen = false;
    let selectedModId = 'perf';

    function updateBadges(snap) {
      if (headerBtn) headerBtn.textContent = `🌳 Tiến độ (${snap.overallBasic}%)`;
      const lecPtBtn = $('lec-pt-btn');
      if (lecPtBtn) lecPtBtn.textContent = `🌳 ${snap.overallBasic}%`;
    }

    function render() {
      const snap = computeSnapshot();
      updateBadges(snap);
      if (!isOpen) return;

      const cur = snap.perModule[selectedModId] || Object.values(snap.perModule)[0];
      const mod = cur ? cur.mod : null;

      body.innerHTML = `
        <div class="pt-summary-card">
          <div class="pt-bar-block">
            <div class="flex justify-between text-sm mb-1">
              <strong>🎯 Tiến độ Cơ bản (Trọng tâm thi CO2007/08)</strong>
              <strong style="color:var(--emerald)">${snap.overallBasic}%</strong>
            </div>
            <div class="pt-bar-track"><div class="pt-bar-fill is-basic" style="width:${snap.overallBasic}%"></div></div>
            <div class="text-sm text-muted mt-1">40% Bài giảng · 30% Thực hành MIPS · 20% Đề thi · 10% Mẹo SVG</div>
          </div>

          <div class="pt-bar-block mt-2">
            <div class="flex justify-between text-sm mb-1">
              <strong>🚀 Tiến độ Nâng cao (Kèm 27 Thử thách Thiết kế)</strong>
              <strong style="color:var(--violet)">${snap.overallAdv}%</strong>
            </div>
            <div class="pt-bar-track"><div class="pt-bar-fill is-adv" style="width:${snap.overallAdv}%"></div></div>
          </div>

          <div class="pt-kpi-grid mt-3">
            <div class="pt-kpi"><span class="pt-kpi-val" style="color:var(--cyan)">${snap.doneLec}/${snap.totLec}</span><span class="pt-kpi-lbl">🎓 Bài giảng</span></div>
            <div class="pt-kpi"><span class="pt-kpi-val" style="color:var(--emerald)">${snap.doneMips}/${snap.totMips}</span><span class="pt-kpi-lbl">💻 MIPS Pass</span></div>
            <div class="pt-kpi"><span class="pt-kpi-val" style="color:var(--amber)">${snap.doneExam}/${snap.totExam}</span><span class="pt-kpi-lbl">📝 Câu đề thi</span></div>
            <div class="pt-kpi"><span class="pt-kpi-val" style="color:var(--rose)">${snap.doneTips}/${snap.totTips}</span><span class="pt-kpi-lbl">💡 Mẹo SVG</span></div>
            <div class="pt-kpi"><span class="pt-kpi-val" style="color:var(--violet)">${snap.doneCh}/${snap.totCh}</span><span class="pt-kpi-lbl">🚀 Nâng cao</span></div>
          </div>
        </div>

        <div class="pt-svg-wrap mt-3">
          <div class="text-sm text-muted mb-1" style="text-align:center">👆 Bấm vào từng nút chuyên đề trên cây để xem chi tiết &amp; nhảy nhanh tới phần cần học:</div>
          ${renderTreeSVG(snap, selectedModId)}
        </div>

        ${mod ? `
          <div class="pt-detail-card mt-3">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
              <strong>${esc(mod.shortTitle)}</strong>
              <span class="badge badge-emerald">${cur.basicPct}% Cơ bản</span>
            </div>
            <div class="flex flex-wrap gap-2 text-sm mb-3">
              <span class="badge badge-cyan">🎓 Giảng: ${cur.lecDone}/${cur.lecTotal}</span>
              <span class="badge badge-emerald">💻 MIPS: ${cur.mipsDone}/${cur.mipsTotal}</span>
              <span class="badge badge-amber">📝 Đề: ${cur.examDone}/${cur.examTotal}</span>
              <span class="badge badge-rose">💡 Mẹo: ${cur.tipsDone}/${cur.tipsTotal}</span>
              <span class="badge badge-violet">🚀 Nâng cao: ${cur.chDone}/${cur.chTotal}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-primary" id="pt-go-lec">🎓 Học bài giảng</button>
              <button type="button" class="btn btn-sm btn-emerald" id="pt-go-mips">💻 Thực hành MIPS</button>
              <button type="button" class="btn btn-sm btn-amber" id="pt-go-tips">💡 Mẹo SVG</button>
              <button type="button" class="btn btn-sm" id="pt-go-ch">🚀 Nâng cao</button>
              <button type="button" class="btn btn-sm" id="pt-go-exam">📝 Làm đề chương này</button>
            </div>
          </div>` : ''}
      `;

      body.querySelectorAll('[data-pt-node]').forEach(g => {
        g.addEventListener('click', () => {
          selectedModId = g.dataset.ptNode;
          render();
        });
      });

      const Bridge = global.AppBridge;
      $('pt-go-lec')?.addEventListener('click', () => {
        close();
        if (Bridge && Bridge.openLectureMode) Bridge.openLectureMode(selectedModId, 'lesson', 0);
        else if (Bridge && Bridge.openLecture) Bridge.openLecture(selectedModId, 0);
      });
      $('pt-go-mips')?.addEventListener('click', () => {
        close();
        if (Bridge && Bridge.openLectureMode) Bridge.openLectureMode(selectedModId, 'practice', 0);
      });
      $('pt-go-tips')?.addEventListener('click', () => {
        close();
        if (Bridge && Bridge.openLectureMode) Bridge.openLectureMode(selectedModId, 'tips', 0);
      });
      $('pt-go-ch')?.addEventListener('click', () => {
        close();
        if (Bridge && Bridge.openLectureMode) Bridge.openLectureMode(selectedModId, 'challenges', 0);
      });
      $('pt-go-exam')?.addEventListener('click', () => {
        close();
        if (Bridge && Bridge.closeLecture) Bridge.closeLecture();
        if (Bridge && Bridge.switchMainTab) Bridge.switchMainTab('exam');
        const filterBtn = document.querySelector(`[data-exam-filter="${selectedModId}"]`);
        if (filterBtn) filterBtn.click();
      });
    }

    function open(modId) {
      if (modId) selectedModId = modId;
      isOpen = true;
      drawer.classList.add('open');
      document.body.classList.add('pt-open');
      render();
      if (global.AppBridge && global.AppBridge.scheduleSaveViewState) {
        global.AppBridge.scheduleSaveViewState();
      }
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      drawer.classList.remove('open');
      document.body.classList.remove('pt-open');
      if (global.AppBridge && global.AppBridge.scheduleSaveViewState) {
        global.AppBridge.scheduleSaveViewState();
      }
    }

    function getState() {
      return { open: isOpen, modId: selectedModId };
    }

    function restoreState(st) {
      if (!st || typeof st !== 'object') return;
      if (st.open) open(st.modId || selectedModId);
    }

    function refresh() {
      const snap = computeSnapshot();
      updateBadges(snap);
      if (isOpen) render();
    }

    headerBtn?.addEventListener('click', () => {
      if (isOpen) close();
      else open((global.AppBridge && global.AppBridge.activeSubTab) || selectedModId);
    });
    closeBtn?.addEventListener('click', close);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) close();
    });

    // Listen to shared exam answer updates
    if (global.AppBridge && Array.isArray(global.AppBridge.onExamAnswersChanged)) {
      global.AppBridge.onExamAnswersChanged.push(refresh);
    }

    refresh();

    global.ProgressTreeUI = { init, open, close, refresh, computeSnapshot, getState, restoreState };
  }

  global.ProgressTreeUI = { init, refresh: () => {}, getState: () => null, restoreState: () => {} };
})(window);
