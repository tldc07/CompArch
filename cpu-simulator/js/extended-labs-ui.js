/* ==========================================================================
   Extended Labs UI Controller (Chapters 1, 2, 3, and 5)
   Powers Theory Sub-Tabs (#sub-cache, #sub-isa, #sub-ieee754, #sub-perf)
   AND Side-Visualizer Modes in Tab 2 (Exam) & Tab 3 (Gemini AI)!
   ========================================================================== */

(function (global) {
  'use strict';

  const C = window.CacheMemoryEngine;
  const I = window.ISAMemoryEngine;
  const A = window.ArithmeticPerfEngine;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  const traceTimers = new Map();
  function stopTraceTimer(key) {
    if (key && traceTimers.has(key)) {
      clearInterval(traceTimers.get(key));
      traceTimers.delete(key);
    }
  }
  function stopAllTimers(prefixFilter) {
    Array.from(traceTimers.keys()).forEach(k => {
      if (!prefixFilter || k.startsWith(prefixFilter)) stopTraceTimer(k);
    });
  }
  function toggleTraceTimer(key, total, getIdx, onStep, ms = 1150) {
    if (traceTimers.has(key)) {
      stopTraceTimer(key);
      onStep(getIdx());
      return;
    }
    if (total <= 1) return;
    let cur = getIdx();
    if (cur >= total - 1) {
      cur = 0;
    }
    const id = setInterval(() => {
      cur++;
      if (cur >= total) {
        stopTraceTimer(key);
        onStep(total - 1);
        return;
      }
      onStep(cur);
    }, ms);
    traceTimers.set(key, id);
    onStep(cur);
  }
  function scrollActiveRow(container) {
    if (!container) return;
    const row = container.querySelector('tr.trace-row-active, tr.trace-row-active-hit, tr.trace-row-active-miss');
    const wrap = row?.closest('.trace-scroll-wrap');
    if (row && wrap) {
      const top = row.offsetTop - wrap.clientHeight / 2 + row.offsetHeight / 2;
      wrap.scrollTop = Math.max(0, top);
    }
  }

  function buildEndianPreset(state) {
    if (state.wordHex) {
      const w = (parseInt(String(state.wordHex).replace(/^0x/i, ''), 16) || 0) >>> 0;
      const wEndian = state.wordEndian || state.endian || 'little';
      const bytes = wEndian === 'big'
        ? [(w >>> 24) & 0xFF, (w >>> 16) & 0xFF, (w >>> 8) & 0xFF, w & 0xFF]
        : [w & 0xFF, (w >>> 8) & 0xFF, (w >>> 16) & 0xFF, (w >>> 24) & 0xFF];
      const baseAddr = state.baseAddr !== undefined
        ? (typeof state.baseAddr === 'string'
            ? (/^0x/i.test(state.baseAddr.trim()) ? parseInt(state.baseAddr, 16) : parseInt(state.baseAddr, 10)) >>> 0
            : state.baseAddr >>> 0)
        : 0x10010000;
      return {
        name: `Word ${I.hex32(w)} (${wEndian === 'big' ? 'Big' : 'Little'}-Endian) @ ${I.hex32(baseAddr)}`,
        endian: state.endian || wEndian,
        baseAddr,
        regS0: baseAddr,
        bytes,
        defaultOp: 'lw',
        defaultOffset: 0
      };
    }
    return I.MEMORY_PRESETS[state.preset] || I.MEMORY_PRESETS.exam201_clc;
  }

  /* ------------------------------------------------------------------------
     Shared Visual Renderers (Used in BOTH Theory Labs & Side Visualizers!)
     ------------------------------------------------------------------------ */
  function renderCacheGeometryHTML(geom, split) {
    const tagPct = Math.max(18, (geom.tagBits / geom.addrBits) * 100);
    const idxPct = geom.indexBits > 0 ? Math.max(15, (geom.indexBits / geom.addrBits) * 100) : 0;
    const offPct = Math.max(12, (geom.offsetBits / geom.addrBits) * 100);

    return `
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Số Block (Lines)</div><div class="metric-value" style="color:var(--cyan)">${geom.numBlocks.toLocaleString()}</div><div class="metric-sub">${geom.numSets.toLocaleString()} sets × ${geom.ways}-way</div></div>
        <div class="metric-card"><div class="metric-label">Tag – Index – Offset</div><div class="metric-value" style="color:var(--amber)">${geom.tagBits} – ${geom.indexBits} – ${geom.offsetBits}</div><div class="metric-sub">Tổng ${geom.addrBits} bit địa chỉ</div></div>
        <div class="metric-card"><div class="metric-label">Tổng số bit phần cứng</div><div class="metric-value" style="color:var(--emerald)">${geom.totalBits.toLocaleString()}</div><div class="metric-sub">≈ ${geom.totalKbits} Kbit (${geom.bitsPerBlock} b/line)</div></div>
      </div>
      <div class="bit-row">
        <div class="bit-field" style="flex:${tagPct};border-color:var(--rose)">
          <div class="bit-field-header"><span>TAG (${geom.tagBits} bit)</span><span>[${geom.addrBits-1}:${geom.indexBits+geom.offsetBits}]</span></div>
          <div class="bit-field-bin" style="color:var(--rose)">${split ? split.tagBin : '—'}</div>
          <div class="bit-field-dec">Giá trị: <strong>${split ? split.tag : '—'}</strong></div>
        </div>
        ${geom.indexBits > 0 ? `
        <div class="bit-field" style="flex:${idxPct};border-color:var(--cyan)">
          <div class="bit-field-header"><span>INDEX (${geom.indexBits} bit)</span><span>[${geom.indexBits+geom.offsetBits-1}:${geom.offsetBits}]</span></div>
          <div class="bit-field-bin" style="color:var(--cyan)">${split ? split.indexBin : '—'}</div>
          <div class="bit-field-dec">Set #: <strong>${split ? split.index : '—'}</strong></div>
        </div>` : `
        <div class="bit-field" style="flex:10;border-color:var(--text-muted);opacity:0.65">
          <div class="bit-field-header"><span>INDEX</span><span>0 bit</span></div>
          <div class="bit-field-bin">—</div>
          <div class="bit-field-dec">Fully Assoc (1 Set)</div>
        </div>`}
        <div class="bit-field" style="flex:${offPct};border-color:var(--emerald)">
          <div class="bit-field-header"><span>OFFSET (${geom.offsetBits} bit)</span><span>[${geom.offsetBits-1}:0]</span></div>
          <div class="bit-field-bin" style="color:var(--emerald)">${split ? split.offsetBin : '—'}</div>
          <div class="bit-field-dec">Byte #: <strong>${split ? split.offset : '—'}</strong></div>
        </div>
      </div>
      <div class="text-sm text-muted">
        Công thức bit phần cứng: <code>${geom.numBlocks.toLocaleString()} blocks × (${geom.dataBitsPerBlock} bit Data + ${geom.tagBits} bit Tag + ${geom.validBits} Valid${geom.dirtyBits ? ' + 1 Dirty' : ''}) = ${geom.totalBits.toLocaleString()} bits = ${geom.totalKbits} Kbit</code>.
      </div>
    `;
  }

  function renderCacheTraceHTML(trace, stepIdx = 0, opts = {}) {
    if (!trace || trace.steps.length === 0) return '<div class="text-muted">Nhập danh sách địa chỉ để mô phỏng Hit/Miss.</div>';
    const total = trace.steps.length;
    const idx = Math.max(0, Math.min(total - 1, stepIdx ?? 0));
    const cur = trace.steps[idx];
    const isPlaying = !!(opts.timerKey && traceTimers.has(opts.timerKey));
    const cumHitRate = cur.step > 0 ? +((cur.hitsSoFar / cur.step) * 100).toFixed(1) : 0;
    const cumMissRate = cur.step > 0 ? +((cur.missesSoFar / cur.step) * 100).toFixed(1) : 0;

    let reasonHtml = '';
    if (cur.outcome === 'HIT') {
      reasonHtml = `Địa chỉ <code>${cur.addr} (${cur.hex})</code> → <strong>Block B${cur.blockAddr}</strong> (Tag <strong style="color:var(--rose)">${cur.tag}</strong>, Set <strong style="color:var(--cyan)">${cur.index}</strong>, Offset <strong style="color:var(--emerald)">${cur.offset}</strong>). Tag <code>${cur.tag}</code> đã có sẵn trong <strong>Set ${cur.index}, Way ${cur.chosenWay}</strong> ⇒ <strong style="color:var(--emerald)">HIT!</strong> ${trace.replacement === 'LRU' ? `Cập nhật mốc dùng gần nhất = Bước #${cur.step}.` : '(Giữ nguyên thứ tự FIFO).'}`;
    } else if (cur.evicted) {
      reasonHtml = `Địa chỉ <code>${cur.addr} (${cur.hex})</code> → <strong>Block B${cur.blockAddr}</strong> (Tag <strong style="color:var(--rose)">${cur.tag}</strong>, Set <strong style="color:var(--cyan)">${cur.index}</strong>). Không thấy Tag khớp và <strong>Set ${cur.index} đã đầy</strong> ⇒ theo <strong>${trace.replacement}</strong>, đuổi <strong>Block B${cur.evicted.blockAddr}</strong> (Tag <code>${cur.evicted.tag}</code>) ở <strong>Way ${cur.chosenWay}</strong> và nạp <strong>B${cur.blockAddr}</strong>.`;
    } else {
      reasonHtml = `Địa chỉ <code>${cur.addr} (${cur.hex})</code> → <strong>Block B${cur.blockAddr}</strong> (Tag <strong style="color:var(--rose)">${cur.tag}</strong>, Set <strong style="color:var(--cyan)">${cur.index}</strong>). Chưa thấy Tag <code>${cur.tag}</code> trong Set ${cur.index} ⇒ <strong style="color:var(--rose)">Cold Miss</strong>, nạp Block <strong>B${cur.blockAddr}</strong> vào ô trống <strong>Way ${cur.chosenWay}</strong>.`;
    }

    const allSnap = cur.activeSetsSnapshot || [];
    const dispSets = allSnap.length <= 12
      ? allSnap
      : (() => {
          const active = allSnap.find(s => s.setIdx === cur.index);
          const others = allSnap.filter(s => s.setIdx !== cur.index).slice(-11);
          return (active ? [...others, active] : others).sort((a, b) => a.setIdx - b.setIdx);
        })();

    return `
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-ctrace-first ${idx <= 0 ? 'disabled' : ''} title="Về bước đầu">⏮</button>
          <button class="btn btn-sm" data-ctrace-prev ${idx <= 0 ? 'disabled' : ''} title="Bước trước">◀</button>
          <span class="badge badge-cyan mono">Bước ${idx + 1}/${total}</span>
          <button class="btn btn-sm" data-ctrace-next ${idx >= total - 1 ? 'disabled' : ''} title="Bước tiếp theo">▶</button>
          <button class="btn btn-sm" data-ctrace-last ${idx >= total - 1 ? 'disabled' : ''} title="Tới bước cuối">⏭</button>
          <button class="btn btn-sm ${isPlaying ? 'btn-amber' : 'btn-primary'}" data-ctrace-play>${isPlaying ? '⏸ Dừng' : '▶ Tự chạy'}</button>
        </div>
        <span class="text-sm text-muted">Cả chuỗi: <strong style="color:var(--emerald)">${trace.hits}</strong>/${trace.total} Hit (${trace.hitRate}%) · Nhấn dòng bất kỳ để nhảy bước</span>
      </div>
      <div class="step-trace-callout ${cur.outcome === 'HIT' ? 'is-hit' : 'is-miss'}">
        <div class="flex flex-wrap items-center gap-2 mb-1">
          <span class="badge ${cur.outcome === 'HIT' ? 'badge-emerald' : 'badge-rose'}">${cur.outcome}</span>
          <strong>Truy xuất #${cur.step}: ${cur.addr} (${cur.hex})</strong>
          <span class="badge badge-violet">${trace.replacement}</span>
        </div>
        <div>${reasonHtml}</div>
      </div>
      <div class="metrics-row mt-2">
        <div class="metric-card"><div class="metric-label">Hits tính đến #${cur.step}</div><div class="metric-value" style="color:var(--emerald)">${cur.hitsSoFar} / ${cur.step}</div><div class="metric-sub">Tích lũy = ${cumHitRate}%</div></div>
        <div class="metric-card"><div class="metric-label">Misses tính đến #${cur.step}</div><div class="metric-value" style="color:var(--rose)">${cur.missesSoFar} / ${cur.step}</div><div class="metric-sub">Tích lũy = ${cumMissRate}%</div></div>
        <div class="metric-card"><div class="metric-label">Ánh xạ / Thay thế</div><div class="metric-value" style="color:var(--violet)">${trace.replacement}</div><div class="metric-sub">${trace.geom.mapping} (${trace.geom.blockSizeBytes}B/block)</div></div>
      </div>
      <div class="trace-scroll-wrap mb-2" style="max-height:200px;overflow-y:auto">
        <table class="data-table mono text-sm trace-clickable-table">
          <thead><tr><th>#</th><th>Địa chỉ</th><th>Block</th><th>Tag</th><th>Set</th><th>Off</th><th>Kết quả</th><th>Way / Ghi chú</th></tr></thead>
          <tbody>
            ${trace.steps.map((s, i) => {
              const cls = i === idx ? (s.outcome === 'HIT' ? 'trace-row-active-hit' : 'trace-row-active-miss') : (i > idx ? 'trace-row-future' : '');
              return `
              <tr data-ctrace-step="${i}" class="${cls}" title="Nhấn để xem trạng thái Cache tại bước #${s.step}">
                <td>${s.step}</td>
                <td>${s.addr} <span class="text-muted">(${s.hex})</span></td>
                <td>B${s.blockAddr}</td>
                <td style="color:var(--rose)">${s.tag}</td>
                <td style="color:var(--cyan)">${s.index}</td>
                <td style="color:var(--emerald)">${s.offset}</td>
                <td><span class="badge ${s.outcome==='HIT'?'badge-emerald':'badge-rose'}">${s.outcome}</span></td>
                <td>Way ${s.chosenWay}${s.evicted ? ` (thay B${s.evicted.blockAddr})` : ''}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      ${dispSets.length > 0 ? `
        <div class="fw-700 text-sm mt-3 mb-2">Trạng thái trực quan Cache (Set × Way) <span style="color:var(--cyan)">ngay SAU bước #${cur.step}</span>${allSnap.length > 12 ? ` <span class="text-muted">(hiển thị ${dispSets.length}/${allSnap.length} set, luôn gồm Set ${cur.index})</span>` : ''}:</div>
        <div class="cache-snapshot-grid">
          ${dispSets.map(set => {
            const isActiveSet = set.setIdx === cur.index;
            return `
            <div class="cache-set-row ${isActiveSet ? 'is-active-set' : ''}">
              <div class="cache-set-label">Set ${set.setIdx}</div>
              <div class="cache-ways-wrap">
                ${set.lines.map(l => {
                  const isTouched = isActiveSet && l.way === cur.chosenWay;
                  const cellCls = [
                    'cache-way-cell',
                    !l.valid ? 'is-empty' : '',
                    isTouched ? (cur.outcome === 'HIT' ? 'cache-way-hit' : 'cache-way-miss') : ''
                  ].filter(Boolean).join(' ');
                  const meta = l.valid
                    ? (trace.replacement === 'FIFO' ? `Nạp #${l.insertedAt + 1}` : `Dùng #${l.lastUsedAt + 1}`)
                    : 'Ô trống';
                  const tagBadge = isTouched
                    ? (cur.outcome === 'HIT' ? ' · ★ HIT' : (cur.evicted ? ` · ← Đuổi B${cur.evicted.blockAddr}` : ' · ← MỚI'))
                    : '';
                  return `
                  <div class="${cellCls}">
                    <div><strong>W${l.way}</strong> <span style="color:${l.valid ? 'var(--emerald)' : 'var(--text-muted)'}">V=${l.valid}</span>${tagBadge}</div>
                    ${l.valid
                      ? `<div>Tag=<span style="color:var(--rose)">${l.tag}</span> · <strong>B${l.blockAddr}</strong></div>
                         <div class="cache-way-meta">[${l.blockStart}..${l.blockEnd}] · ${meta}</div>`
                      : `<div class="cache-way-meta">(chưa nạp dữ liệu)</div>`}
                  </div>`;
                }).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>` : ''}
    `;
  }

  function wireCacheTraceControls(container, trace, timerKey, getIdx, onStep) {
    if (!container || !trace || !trace.steps.length) return;
    const total = trace.steps.length;
    container.querySelector('[data-ctrace-first]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(0); });
    container.querySelector('[data-ctrace-prev]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.max(0, getIdx() - 1)); });
    container.querySelector('[data-ctrace-next]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.min(total - 1, getIdx() + 1)); });
    container.querySelector('[data-ctrace-last]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(total - 1); });
    container.querySelector('[data-ctrace-play]')?.addEventListener('click', () => {
      toggleTraceTimer(timerKey, total, getIdx, onStep, 1250);
    });
    container.querySelectorAll('[data-ctrace-step]').forEach(tr => {
      tr.addEventListener('click', () => {
        stopTraceTimer(timerKey);
        onStep(Number(tr.dataset.ctraceStep) || 0);
      });
    });
    scrollActiveRow(container);
  }

  function renderCachePerfHTML(params, res) {
    const l1MissPct = res.combinedMissPerInst;
    const l1HitPct = Math.max(0, +(100 - l1MissPct).toFixed(2));
    const l2RateLabel = params.l2IsLocalRate ? `Local ${params.l2GlobalMissPct}%` : `Global ${params.l2GlobalMissPct}%`;
    const svgFlow = `
      <div class="viz-svg-card">
        <div class="fw-700 text-sm mb-1">Sơ đồ phân cấp truy xuất bộ nhớ (CPU → L1 ${params.useL2 ? '→ L2 ' : ''}→ RAM)</div>
        <svg viewBox="0 0 560 116" role="img" aria-label="Sơ đồ phân cấp Cache L1 L2 RAM">
          <!-- CPU -->
          <rect x="6" y="34" width="74" height="46" rx="8" fill="var(--cyan-dim)" stroke="var(--cyan)" stroke-width="1.8"/>
          <text x="43" y="54" text-anchor="middle" fill="var(--cyan)" font-size="11.5" font-weight="800">CPU</text>
          <text x="43" y="69" text-anchor="middle" fill="var(--text-secondary)" font-size="9" font-family="var(--font-mono)">Base ${params.baseCPI}</text>
          <line x1="80" y1="57" x2="112" y2="57" stroke="var(--cyan)" stroke-width="2"/>
          <polygon points="112,53 120,57 112,61" fill="var(--cyan)"/>
          <!-- L1 -->
          <rect x="122" y="24" width="114" height="66" rx="9" fill="var(--emerald-dim)" stroke="var(--emerald)" stroke-width="1.8"/>
          <text x="179" y="44" text-anchor="middle" fill="var(--emerald)" font-size="11.5" font-weight="800">L1 Cache</text>
          <text x="179" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Hit ≈ ${l1HitPct}% (1 CC)</text>
          <text x="179" y="75" text-anchor="middle" fill="var(--rose)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">Miss/Inst: ${l1MissPct}%</text>
          ${params.useL2 ? `
            <line x1="236" y1="57" x2="274" y2="57" stroke="var(--rose)" stroke-width="2" stroke-dasharray="4 2"/>
            <polygon points="274,53 282,57 274,61" fill="var(--rose)"/>
            <text x="259" y="48" text-anchor="middle" fill="var(--rose)" font-size="9" font-weight="700">L1 Miss</text>
            <!-- L2 -->
            <rect x="284" y="24" width="122" height="66" rx="9" fill="var(--amber-dim)" stroke="var(--amber)" stroke-width="1.8"/>
            <text x="345" y="44" text-anchor="middle" fill="var(--amber)" font-size="11.5" font-weight="800">L2 Cache</text>
            <text x="345" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Hit: +${res.l2HitCycles} CC</text>
            <text x="345" y="75" text-anchor="middle" fill="var(--rose)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">${l2RateLabel}</text>
            <line x1="406" y1="57" x2="442" y2="57" stroke="var(--rose)" stroke-width="2" stroke-dasharray="4 2"/>
            <polygon points="442,53 450,57 442,61" fill="var(--rose)"/>
            <text x="427" y="48" text-anchor="middle" fill="var(--rose)" font-size="9" font-weight="700">L2 Miss</text>
            <!-- RAM -->
            <rect x="452" y="24" width="102" height="66" rx="9" fill="var(--rose-dim)" stroke="var(--rose)" stroke-width="1.8"/>
            <text x="503" y="44" text-anchor="middle" fill="var(--rose)" font-size="11.5" font-weight="800">Main RAM</text>
            <text x="503" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Penalty: ${res.missPenaltyCycles} CC</text>
            <text x="503" y="75" text-anchor="middle" fill="var(--emerald)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">CPI=${res.cpiWithL2}</text>
          ` : `
            <line x1="236" y1="57" x2="366" y2="57" stroke="var(--rose)" stroke-width="2" stroke-dasharray="4 2"/>
            <polygon points="366,53 374,57 366,61" fill="var(--rose)"/>
            <text x="304" y="48" text-anchor="middle" fill="var(--rose)" font-size="9.5" font-weight="700">L1 Miss → xuống thẳng RAM</text>
            <rect x="376" y="24" width="144" height="66" rx="9" fill="var(--rose-dim)" stroke="var(--rose)" stroke-width="1.8"/>
            <text x="448" y="44" text-anchor="middle" fill="var(--rose)" font-size="11.5" font-weight="800">Main RAM</text>
            <text x="448" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="9.5" font-family="var(--font-mono)">Penalty: ${res.missPenaltyCycles} CC (${params.mainMemNs}ns)</text>
            <text x="448" y="75" text-anchor="middle" fill="var(--cyan)" font-size="9.5" font-weight="700" font-family="var(--font-mono)">CPI (L1) = ${res.cpiL1Only}</text>
          `}
        </svg>
      </div>`;

    return `
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Miss Penalty RAM</div><div class="metric-value" style="color:var(--amber)">${res.missPenaltyCycles} CC</div><div class="metric-sub">${params.mainMemNs} ns × ${params.freqGHz} GHz</div></div>
        <div class="metric-card"><div class="metric-label">CPI Không Cache</div><div class="metric-value" style="color:var(--rose)">${res.cpiNoCache}</div><div class="metric-sub">Base ${params.baseCPI} + (1+${params.lsRatioPct}%)×${res.missPenaltyCycles}</div></div>
        <div class="metric-card"><div class="metric-label">CPI Có L1 Cache</div><div class="metric-value" style="color:var(--cyan)">${res.cpiL1Only}</div><div class="metric-sub">Speedup vs No-Cache: ${res.speedupL1vsNone}×</div></div>
        ${params.useL2 ? `<div class="metric-card"><div class="metric-label">CPI Có L1 + L2</div><div class="metric-value" style="color:var(--emerald)">${res.cpiWithL2}</div><div class="metric-sub">Speedup vs L1: ${res.speedupL2vsL1}×</div></div>` : ''}
      </div>
      ${svgFlow}
      <div class="callout">
        <strong>Công thức áp dụng (Chuẩn HCMUT Ch5):</strong><br>
        • <code>Combined Misses/Inst = I_miss (${params.iMissPct}%) + %L/S (${params.lsRatioPct}%) × D_miss (${params.dMissPct}%) = ${res.combinedMissPerInst}%</code><br>
        • <code>CPI (L1) = ${params.baseCPI} + ${res.combinedMissPerInst}% × ${res.missPenaltyCycles} = <strong>${res.cpiL1Only}</strong></code><br>
        ${params.useL2 ? `• <code>CPI (L1 + L2) = <strong>${res.cpiWithL2}</strong></code> (L2 Hit = ${res.l2HitCycles} chu kỳ; ${params.l2IsLocalRate ? 'Local Miss Rate L2' : 'Global Miss Rate L2'} = ${params.l2GlobalMissPct}%)` : ''}
      </div>
    `;
  }

  function renderVMHTML(vm, stepIdx = 0, opts = {}) {
    if (!vm || !vm.steps.length) return '<div class="text-muted">Nhập chuỗi trang để mô phỏng thay trang.</div>';
    const total = vm.steps.length;
    const idx = Math.max(0, Math.min(total - 1, stepIdx ?? 0));
    const cur = vm.steps[idx];
    const isPlaying = !!(opts.timerKey && traceTimers.has(opts.timerKey));
    let hitsSoFar = 0, faultsSoFar = 0;
    for (let i = 0; i <= idx; i++) {
      if (vm.steps[i].status === 'HIT') hitsSoFar++; else faultsSoFar++;
    }
    const cumHitRate = +((hitsSoFar / (idx + 1)) * 100).toFixed(1);
    const cumFaultRate = +((faultsSoFar / (idx + 1)) * 100).toFixed(1);
    const isHit = cur.status === 'HIT';
    const frameSlots = Array.from({ length: vm.numFrames }, (_, fIdx) => cur.frames[fIdx] !== undefined ? cur.frames[fIdx] : null);

    return `
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-vm-first ${idx <= 0 ? 'disabled' : ''}>⏮</button>
          <button class="btn btn-sm" data-vm-prev ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <span class="badge badge-cyan mono">Bước ${idx + 1}/${total}</span>
          <button class="btn btn-sm" data-vm-next ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
          <button class="btn btn-sm" data-vm-last ${idx >= total - 1 ? 'disabled' : ''}>⏭</button>
          <button class="btn btn-sm ${isPlaying ? 'btn-amber' : 'btn-primary'}" data-vm-play>${isPlaying ? '⏸ Dừng' : '▶ Tự chạy'}</button>
        </div>
        <span class="text-sm text-muted">Cả chuỗi: <strong style="color:var(--rose)">${vm.faults}</strong> Faults / ${vm.total} · ${vm.algo}</span>
      </div>
      <div class="step-trace-callout ${isHit ? 'is-hit' : 'is-miss'}">
        <span class="badge ${isHit ? 'badge-emerald' : 'badge-rose'}">${cur.status}</span>
        <strong>Bước #${cur.step}: Truy cập Page ${cur.page}</strong> —
        ${isHit
          ? `Trang ảo <strong>Page ${cur.page}</strong> đã nằm sẵn trong RAM ⇒ không cần đọc ổ đĩa!${vm.algo === 'LRU' ? ' Cập nhật mốc dùng gần nhất.' : ''}`
          : (cur.evicted !== null
              ? `Không có trong RAM và các Frame đã đầy ⇒ theo <strong>${vm.algo}</strong>, đẩy <strong>Page ${cur.evicted}</strong> ra${cur.reasonDetail ? ` (${esc(cur.reasonDetail)})` : ''} và nạp <strong>Page ${cur.page}</strong>.`
              : `Không có trong RAM nhưng còn Frame trống ⇒ nạp thẳng <strong>Page ${cur.page}</strong> vào khung trống.`)}
      </div>
      <div class="fw-700 text-sm">Khung trang vật lý (Physical RAM Frames) sau bước #${cur.step}:</div>
      <div class="vm-frames-row">
        ${frameSlots.map((p, fIdx) => {
          const isCur = p === cur.page;
          const fCls = [
            'vm-frame-box',
            p === null ? 'is-empty' : '',
            isCur ? (isHit ? 'vm-frame-hit' : 'vm-frame-fault') : ''
          ].filter(Boolean).join(' ');
          return `
            <div class="${fCls}">
              <div class="vm-frame-title">Frame ${fIdx}</div>
              <div class="vm-frame-val">${p !== null ? 'P' + p : '—'}</div>
              <div class="text-sm" style="font-size:10px;color:${isCur ? (isHit ? 'var(--emerald)' : 'var(--rose)') : 'var(--text-muted)'}">${isCur ? (isHit ? '★ HIT' : '← NẠP') : (p === null ? 'Trống' : 'Đang lưu')}</div>
            </div>`;
        }).join('')}
      </div>
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Thuật toán</div><div class="metric-value" style="color:var(--violet)">${vm.algo}</div><div class="metric-sub">${vm.numFrames} Physical Frames</div></div>
        <div class="metric-card"><div class="metric-label">Hits đến #${cur.step}</div><div class="metric-value" style="color:var(--emerald)">${hitsSoFar}/${idx + 1}</div><div class="metric-sub">Tích lũy = ${cumHitRate}%</div></div>
        <div class="metric-card"><div class="metric-label">Faults đến #${cur.step}</div><div class="metric-value" style="color:var(--rose)">${faultsSoFar}/${idx + 1}</div><div class="metric-sub">Tích lũy = ${cumFaultRate}%</div></div>
      </div>
      <div class="trace-scroll-wrap" style="max-height:200px;overflow-y:auto">
        <table class="data-table mono text-sm trace-clickable-table">
          <thead><tr><th>Bước</th><th>Trang ảo (VPN)</th><th>Trạng thái</th><th>Các Frame trong RAM</th><th>Trang bị đẩy ra</th></tr></thead>
          <tbody>
            ${vm.steps.map((s, i) => {
              const cls = i === idx ? (s.status === 'HIT' ? 'trace-row-active-hit' : 'trace-row-active-miss') : (i > idx ? 'trace-row-future' : '');
              return `
              <tr data-vm-step="${i}" class="${cls}" title="Nhấn để xem RAM tại bước #${s.step}">
                <td>#${s.step}</td>
                <td><strong>Page ${s.page}</strong></td>
                <td><span class="badge ${s.status==='HIT'?'badge-emerald':'badge-rose'}">${s.status}</span></td>
                <td>[ ${s.frames.map(f => `<strong>${f}</strong>`).join(' | ')} ]</td>
                <td>${s.evicted !== null ? 'Evict Page ' + s.evicted : '—'}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function wireVMControls(container, vm, timerKey, getIdx, onStep) {
    if (!container || !vm || !vm.steps.length) return;
    const total = vm.steps.length;
    container.querySelector('[data-vm-first]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(0); });
    container.querySelector('[data-vm-prev]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.max(0, getIdx() - 1)); });
    container.querySelector('[data-vm-next]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.min(total - 1, getIdx() + 1)); });
    container.querySelector('[data-vm-last]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(total - 1); });
    container.querySelector('[data-vm-play]')?.addEventListener('click', () => {
      toggleTraceTimer(timerKey, total, getIdx, onStep, 1150);
    });
    container.querySelectorAll('[data-vm-step]').forEach(tr => {
      tr.addEventListener('click', () => {
        stopTraceTimer(timerKey);
        onStep(Number(tr.dataset.vmStep) || 0);
      });
    });
    scrollActiveRow(container);
  }

  function renderVMTranslateHTML(tr, stepIdx = 0) {
    const total = tr.steps.length;
    const idx = Math.max(0, Math.min(total - 1, stepIdx ?? 0));
    const cur = tr.steps[idx];
    const nodeLabels = { VA: '1. Tách VA', TLB: '2. Tra TLB', PT: '3. Page Table', PA: '4. Ghép PA', CACHE: '5. Tra Cache' };
    return `
      <div class="flex flex-wrap gap-2 mb-2">
        <button class="btn btn-sm ${tr.scenarioKey==='tlb_hit'?'btn-primary':''}" data-vmt-scen="tlb_hit">⚡ TLB Hit</button>
        <button class="btn btn-sm ${tr.scenarioKey==='tlb_miss_pt_hit'?'btn-primary':''}" data-vmt-scen="tlb_miss_pt_hit">🔍 TLB Miss + PT Hit</button>
        <button class="btn btn-sm ${tr.scenarioKey==='page_fault'?'btn-primary':''}" data-vmt-scen="page_fault">💽 Page Fault</button>
      </div>
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-vmt-prev ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <span class="badge badge-cyan mono">Bước ${idx + 1}/${total}</span>
          <button class="btn btn-sm" data-vmt-next ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
        </div>
        <span class="text-sm mono">VA <strong>${tr.vaHex}</strong> → PA <strong style="color:var(--emerald)">${tr.paHex}</strong></span>
      </div>
      <div class="vm-flow-strip">
        ${tr.steps.map((s, i) => {
          const cls = [
            'vm-flow-node',
            i === idx ? 'is-active' : '',
            i <= idx && s.status === 'HIT' ? 'is-hit' : '',
            i <= idx && (s.status === 'FAULT' || s.status === 'MISS') ? 'is-fault' : '',
            s.status === 'SKIP' ? 'is-skip' : ''
          ].filter(Boolean).join(' ');
          return `<div class="${cls}" data-vmt-jump="${i}">
            <div class="fw-700">${nodeLabels[s.node] || s.node}</div>
            <div class="mono mt-1" style="font-size:10px;color:var(--text-secondary)">${s.status}</div>
          </div>`;
        }).join('')}
      </div>
      <div class="step-trace-callout ${cur.status==='HIT'||cur.status==='OK'?'is-hit':(cur.status==='FAULT'||cur.status==='MISS'?'is-miss':'')}">
        <strong>Bước ${cur.step}/5 — ${esc(cur.title)}</strong>
        <div class="mt-1">${esc(cur.detail)}</div>
      </div>
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">VPN (${tr.vpnBits}b)</div><div class="metric-value" style="font-size:14px;color:var(--violet)">${tr.hexVpn}</div><div class="metric-sub">Dịch qua TLB/PT</div></div>
        <div class="metric-card"><div class="metric-label">PPN (Khung RAM)</div><div class="metric-value" style="font-size:14px;color:var(--emerald)">${tr.hexPpn}</div><div class="metric-sub">${tr.pageFault ? 'OS vừa cấp khung' : 'Có sẵn trong RAM'}</div></div>
        <div class="metric-card"><div class="metric-label">Page Offset (${tr.offBits}b)</div><div class="metric-value" style="font-size:14px;color:var(--cyan)">${tr.hexOff}</div><div class="metric-sub">Giữ nguyên 100%</div></div>
      </div>
    `;
  }

  function renderPageTableCalcHTML(ptState) {
    const pt = C.calculatePageTableSize(ptState);
    return `
      <div class="grid-2-compact mb-2">
        <div><label class="text-sm text-muted">Địa chỉ ảo (VA bits)</label><input type="number" min="16" max="48" value="${pt.vaBits}" data-pt-in="vaBits" class="w-full"></div>
        <div><label class="text-sm text-muted">Kích thước Page (B)</label>
          <select data-pt-in="pageSizeBytes" class="w-full">
            <option value="1024" ${pt.pageSizeBytes===1024?'selected':''}>1 KiB (10b)</option>
            <option value="4096" ${pt.pageSizeBytes===4096?'selected':''}>4 KiB (12b)</option>
            <option value="8192" ${pt.pageSizeBytes===8192?'selected':''}>8 KiB (13b)</option>
            <option value="16384" ${pt.pageSizeBytes===16384?'selected':''}>16 KiB (14b)</option>
          </select>
        </div>
        <div><label class="text-sm text-muted">Kích thước 1 PTE (B)</label><input type="number" min="1" max="16" value="${pt.pteBytes}" data-pt-in="pteBytes" class="w-full"></div>
        <div><label class="text-sm text-muted">Bit chỉ số L1 (2 cấp)</label><input type="number" min="1" max="${Math.max(1, pt.vpnBits - 1)}" value="${pt.l1Bits}" data-pt-in="l1Bits" class="w-full"></div>
      </div>
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Số mục trang (2^${pt.vpnBits})</div><div class="metric-value" style="font-size:15px;color:var(--cyan)">${pt.numPages.toLocaleString()}</div><div class="metric-sub">VPN=${pt.vpnBits}b · Off=${pt.offBits}b</div></div>
        <div class="metric-card"><div class="metric-label">Bảng 1 cấp (Single-Level)</div><div class="metric-value" style="font-size:15px;color:var(--rose)">${pt.singleHuman}</div><div class="metric-sub">Cấp cứng cho mỗi tiến trình</div></div>
        <div class="metric-card"><div class="metric-label">Bảng 2 cấp (1 L1 + 4 L2)</div><div class="metric-value" style="font-size:15px;color:var(--emerald)">${pt.twoLevelTypicalHuman}</div><div class="metric-sub">Tiết kiệm ~${pt.savingRatio}× RAM!</div></div>
      </div>
      <div class="callout">
        <strong>Công thức chuẩn thi:</strong> Bảng 1 cấp = <code>2<sup>VA − log₂(PageSize)</sup> × PTE = 2<sup>${pt.vpnBits}</sup> × ${pt.pteBytes} B</code> = <strong>${pt.singleHuman}</strong>. Tách 2 cấp (<code>L1=${pt.l1Bits}b</code> → ${pt.l1DirHuman}, mỗi bảng <code>L2=${pt.l2Bits}b</code> → ${pt.oneL2Human}) chỉ cấp phát bảng L2 cho vùng nhớ thực sự dùng!
      </div>
    `;
  }

  function renderFPAddSubHTML(res, stepIdx = 0, opts = {}) {
    const total = res.steps.length;
    const idx = Math.max(0, Math.min(total - 1, stepIdx ?? 0));
    const cur = res.steps[idx];
    const isPlaying = !!(opts.timerKey && traceTimers.has(opts.timerKey));
    return `
      <div class="callout callout-emerald mb-2">
        <strong>Phép tính IEEE 754 (32-bit):</strong>
        <code class="mono">${res.a} ${res.opSym} ${res.b} = <strong>${res.infoRes.valueStr}</strong></code>
        (<code class="mono" style="color:var(--cyan)">${res.infoRes.hex}</code>)
      </div>
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-fpa-first ${idx <= 0 ? 'disabled' : ''}>⏮</button>
          <button class="btn btn-sm" data-fpa-prev ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <span class="badge badge-cyan mono">Bước ${idx + 1}/${total}</span>
          <button class="btn btn-sm" data-fpa-next ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
          <button class="btn btn-sm" data-fpa-last ${idx >= total - 1 ? 'disabled' : ''}>⏭</button>
          <button class="btn btn-sm ${isPlaying ? 'btn-amber' : 'btn-primary'}" data-fpa-play>${isPlaying ? '⏸ Dừng' : '▶ Tự chạy'}</button>
        </div>
        <span class="text-sm text-muted">Nhấn bước bất kỳ để xem chi tiết</span>
      </div>
      <div class="step-trace-callout is-hit">
        <strong>Bước ${cur.step}/5 — ${esc(cur.title)}</strong>
        <div class="mono text-sm mt-1">${esc(cur.summary)}</div>
        <div class="text-sm text-muted mt-1">${esc(cur.detail)}</div>
      </div>
      <div class="fp-step-list">
        ${res.steps.map((s, i) => `
          <div class="fp-step-card ${i === idx ? 'is-active' : (i > idx ? 'is-future' : '')}" data-fpa-step="${i}">
            <div><strong>Bước ${s.step}: ${esc(s.title)}</strong></div>
            <div class="mono text-sm text-muted mt-1">${esc(s.summary)}</div>
          </div>`).join('')}
      </div>
    `;
  }

  function wireFPAddSubControls(container, total, timerKey, getIdx, onStep) {
    if (!container || !total) return;
    container.querySelector('[data-fpa-first]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(0); });
    container.querySelector('[data-fpa-prev]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.max(0, getIdx() - 1)); });
    container.querySelector('[data-fpa-next]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.min(total - 1, getIdx() + 1)); });
    container.querySelector('[data-fpa-last]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(total - 1); });
    container.querySelector('[data-fpa-play]')?.addEventListener('click', () => {
      toggleTraceTimer(timerKey, total, getIdx, onStep, 1400);
    });
    container.querySelectorAll('[data-fpa-step]').forEach(el => {
      el.addEventListener('click', () => {
        stopTraceTimer(timerKey);
        onStep(Number(el.dataset.fpaStep) || 0);
      });
    });
  }

  function renderByteMemoryGridHTML(baseAddr, bytes, accessedIndices = []) {
    const accSet = new Set(accessedIndices);
    const fmtAddr = (a) => baseAddr >= 0x1000 ? I.hex32(a) : String(a);
    return `
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0">
        ${bytes.map((b, idx) => {
          const isAcc = accSet.has(idx);
          return `
            <div style="padding:10px;border-radius:8px;text-align:center;font-family:var(--font-mono);background:${isAcc?'var(--cyan-dim)':'var(--bg-input)'};border:2px solid ${isAcc?'var(--cyan)':'var(--border)'}">
              <div style="font-size:10.5px;color:var(--text-secondary)">Addr ${fmtAddr(baseAddr + idx)}</div>
              <div style="font-size:16px;font-weight:800;color:${isAcc?'var(--cyan)':'var(--text-primary)'};margin-top:3px">${I.hexByte(b)}</div>
              <div style="font-size:10px;color:var(--text-muted)">${(b & 0xFF).toString(2).padStart(8,'0')}</div>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderIEEE754HTML(info) {
    return `
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">Giá trị Thập phân</div><div class="metric-value" style="color:var(--emerald);font-size:16px">${esc(info.valueStr)}</div><div class="metric-sub">${esc(info.category)}</div></div>
        <div class="metric-card"><div class="metric-label">Mã Hex (${info.precision}-bit)</div><div class="metric-value" style="color:var(--cyan);font-size:14px">${info.hex}</div><div class="metric-sub">Đổi dấu (XOR MSB): ${info.flippedHex}</div></div>
        <div class="metric-card"><div class="metric-label">Số mũ (Unbiased E)</div><div class="metric-value" style="color:var(--amber)">${info.expRaw} − ${info.bias} = ${info.expUnbiased}</div><div class="metric-sub">Bias = ${info.bias}</div></div>
      </div>
      <div class="bit-row">
        <div class="bit-field" style="flex:1;min-width:66px;border-color:var(--rose)">
          <div class="bit-field-header"><span>Sign</span><span>1 bit</span></div>
          <div class="bit-field-bin" style="color:var(--rose)">${info.signBit}</div>
          <div class="bit-field-dec">${info.signBit==='1'?'Âm (−)':'Dương (+)'}</div>
        </div>
        <div class="bit-field" style="flex:3;border-color:var(--amber)">
          <div class="bit-field-header"><span>Exponent</span><span>${info.expStr.length} bit</span></div>
          <div class="bit-field-bin" style="color:var(--amber)">${info.expStr}</div>
          <div class="bit-field-dec">dec = ${info.expRaw} (E = ${info.expUnbiased})</div>
        </div>
        <div class="bit-field" style="flex:6;border-color:var(--cyan)">
          <div class="bit-field-header"><span>Fraction / Mantissa</span><span>${info.fracStr.length} bit</span></div>
          <div class="bit-field-bin" style="color:var(--cyan);font-size:11.5px">${info.fracStr}</div>
          <div class="bit-field-dec">Bit ẩn 1.M (chuẩn hóa)</div>
        </div>
      </div>
      <div class="callout mt-2"><strong>Biểu thức chuẩn hóa:</strong> <span class="mono">${esc(info.formula)}</span></div>
    `;
  }

  function renderCPUPerfHTML(res) {
    const timeLabel = res.execTimeSec >= 0.001
      ? `${res.execTimeSec.toFixed(4)} s`
      : (res.execTimeNs >= 100000 ? `${(res.execTimeNs / 1000).toFixed(2)} µs` : `${res.execTimeNs} ns`);

    return `
      <div class="metrics-row">
        <div class="metric-card"><div class="metric-label">CPI trung bình</div><div class="metric-value" style="color:var(--cyan)">${res.avgCPI}</div><div class="metric-sub">Tổng % lệnh: ${res.totalPct}%</div></div>
        <div class="metric-card"><div class="metric-label">Thời gian thực thi</div><div class="metric-value" style="color:var(--emerald)">${timeLabel}</div><div class="metric-sub">${res.totalCycles.toLocaleString()} chu kỳ @ ${res.freqGHz}GHz</div></div>
        <div class="metric-card"><div class="metric-label">CPI mục tiêu (${res.targetSpeedup}×)</div><div class="metric-value" style="color:var(--amber)">${res.targetNewAvgCPI}</div><div class="metric-sub">= ${res.avgCPI} / ${res.targetSpeedup}</div></div>
      </div>
      <table class="data-table text-sm">
        <thead><tr><th>Nhóm lệnh</th><th>Tỉ lệ %</th><th>CPI</th><th>Đóng góp thời gian</th><th>Speedup nếu giảm ½ CPI</th><th>CPI mới để đạt ${res.targetSpeedup}×</th></tr></thead>
        <tbody>
          ${res.analysis.map(r => `
            <tr>
              <td><strong>${esc(r.name)}</strong></td>
              <td class="mono">${+r.pct.toFixed(2)}%</td>
              <td class="mono">${r.cpi}</td>
              <td>
                <div class="flex items-center gap-2">
                  <div style="flex:1;height:8px;background:var(--bg-input);border-radius:99px;overflow:hidden"><div style="width:${r.timeSharePct}%;height:100%;background:var(--cyan)"></div></div>
                  <span class="mono">${r.timeSharePct}%</span>
                </div>
              </td>
              <td class="mono" style="color:var(--emerald)">${r.speedupIfHalved}×</td>
              <td class="mono" style="color:${r.feasible?'var(--emerald)':'var(--rose)'};font-weight:700">${r.feasible ? r.reqNewCPI : 'Bất khả thi (< 0!)'}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  /* ========================================================================
     THEORY LAB 6: CACHE & VIRTUAL MEMORY (CHAPTER 5)
     ======================================================================== */
  function initCacheLab() {
    if (!$('cache-geom-output')) return;

    const CACHE_PRESETS = {
      exam201_2002: { name: 'Đề 201 Mã 2002 (Q3–4): 128KB, 32B, 4-way, Addr 19012021', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, mapping: '4-way', writePolicy: 'write-through', sampleAddr: '19012021', traceAddrs: '19012021, 19012024, 19012030, 19012064' },
      exam201_clc: { name: 'Đề 201 CLC (Q31–37): 64KB, 16B (4-word), Direct-Mapped', addrBits: 32, cacheSizeBytes: 65536, blockSizeBytes: 16, mapping: 'direct', writePolicy: 'write-through', sampleAddr: '0x00001234', traceAddrs: '0, 4, 8, 16, 20, 65536' },
      exam151_q32: { name: 'Đề 151 (Q28–32): 1MB, 64B, Direct-Mapped (Chuỗi 10 địa chỉ)', addrBits: 32, cacheSizeBytes: 1048576, blockSizeBytes: 64, mapping: 'direct', writePolicy: 'write-through', sampleAddr: '100', traceAddrs: '100, 104, 112, 160, 164, 196, 207, 208, 220, 222' },
      exam151_q17: { name: 'Đề 151 (Q17–19): 16KB, 32B, SRAM 32Mx8 (25-bit addr)', addrBits: 25, cacheSizeBytes: 16384, blockSizeBytes: 32, accessUnitBytes: 1, addrIsByteSpace: false, mapping: 'direct', writePolicy: 'write-through', sampleAddr: '0x001020', traceAddrs: '0, 32, 64, 16384, 0' },
      exam142_q22: { name: 'Đề 142 (Q22): 4KB, 4B/line, Truy xuất 2 Byte, 4-way (25-bit)', addrBits: 25, cacheSizeBytes: 4096, blockSizeBytes: 4, accessUnitBytes: 2, addrIsByteSpace: false, mapping: '4-way', writePolicy: 'write-through', sampleAddr: '0x100', traceAddrs: '0, 1, 2, 3, 4' },
      anhtuan_q2b: { name: 'Đề Anh Tuấn (Q2b): Word-Addressed, 8 blocks × 2 words (64B)', addrBits: 32, cacheSizeBytes: 64, blockSizeBytes: 8, accessUnitBytes: 4, addrIsByteSpace: true, mapping: 'direct', writePolicy: 'write-through', sampleAddr: '172', traceAddrs: '5, 172, 43, 4, 253, 88, 173, 14, 183, 44, 186, 252' },
      ch6_63: { name: 'Chương 6 (Bài 6.3): RAM 64KiB (16-bit), 32 lines × 8B', addrBits: 16, cacheSizeBytes: 256, blockSizeBytes: 8, accessUnitBytes: 1, addrIsByteSpace: false, mapping: 'direct', writePolicy: 'write-through', sampleAddr: '0x6D98', traceAddrs: '0x111B, 0xC334, 0xD0DD, 0xAAAA' },
      test115_q33: { name: 'Test 115 (Q28–33): 16KB, 32B, 4-way, Addr 0x00401A5C', addrBits: 32, cacheSizeBytes: 16384, blockSizeBytes: 32, accessUnitBytes: 1, addrIsByteSpace: false, mapping: '4-way', writePolicy: 'write-through', sampleAddr: '0x00401A5C', traceAddrs: '0x00401A5C, 0x00401A40, 0x00401A60' },
      review_q11: { name: 'Review Final (Q8–11): 8KB, 16B, 2-way (5 địa chỉ Hex)', addrBits: 32, cacheSizeBytes: 8192, blockSizeBytes: 16, accessUnitBytes: 1, addrIsByteSpace: false, mapping: '2-way', writePolicy: 'write-through', sampleAddr: '0x00000014', traceAddrs: '0x00000000, 0x00000014, 0x00000008, 0x00000010, 0x00000020' },
      handbook_d1: { name: '📖 Sổ tay Dạng 1 (Bài 6.2): 128KiB, 32B, 4-way, 0x003D02AF (Set 21)', addrBits: 32, cacheSizeBytes: 131072, blockSizeBytes: 32, accessUnitBytes: 1, addrIsByteSpace: false, mapping: '4-way', writePolicy: 'write-through', sampleAddr: '0x003D02AF', traceAddrs: '0x003D02AF, 0x003D02A0, 0x003D02C0' },
      handbook_d3: { name: '📖 Sổ tay Dạng 3: 2-way 2 Sets LRU (Blocks 0,4,0,2,4,8 → 16.7%)', addrBits: 32, cacheSizeBytes: 64, blockSizeBytes: 16, accessUnitBytes: 1, addrIsByteSpace: false, mapping: '2-way', writePolicy: 'write-through', sampleAddr: '64', traceAddrs: '0, 64, 0, 32, 64, 128' }
    };

    const pSel = $('cache-preset-select');
    if (pSel) {
      pSel.innerHTML = Object.entries(CACHE_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      pSel.addEventListener('change', () => {
        const p = CACHE_PRESETS[pSel.value];
        if (!p) return;
        $('cache-addrbits').value = p.addrBits;
        $('cache-size').value = p.cacheSizeBytes;
        $('cache-block').value = p.blockSizeBytes;
        if ($('cache-unit')) $('cache-unit').value = p.accessUnitBytes || 1;
        if ($('cache-wordspace')) $('cache-wordspace').checked = !!p.addrIsByteSpace;
        $('cache-mapping').value = p.mapping;
        $('cache-write').value = p.writePolicy;
        $('cache-sample-addr').value = p.sampleAddr;
        $('cache-trace-input').value = p.traceAddrs;
        renderCache();
      });
    }

    const cpSel = $('cperf-preset-select');
    if (cpSel) {
      cpSel.innerHTML = Object.entries(C.CACHE_PERF_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      cpSel.addEventListener('change', () => {
        const p = C.CACHE_PERF_PRESETS[cpSel.value];
        if (!p) return;
        $('cperf-freq').value = p.freqGHz;
        $('cperf-basecpi').value = p.baseCPI;
        $('cperf-ls').value = p.lsRatioPct;
        $('cperf-imiss').value = p.iMissPct;
        $('cperf-dmiss').value = p.dMissPct;
        $('cperf-ram').value = p.mainMemNs;
        $('cperf-usel2').checked = p.useL2;
        $('cperf-l2hit').value = p.l2HitNs;
        $('cperf-l2miss').value = p.l2GlobalMissPct;
        $('cperf-l2local').checked = p.l2IsLocalRate;
        renderCachePerf();
      });
    }

    function readGeomCfg() {
      return {
        addrBits: Number($('cache-addrbits').value) || 32,
        cacheSizeBytes: Number($('cache-size').value) || 131072,
        blockSizeBytes: Number($('cache-block').value) || 32,
        accessUnitBytes: Number($('cache-unit')?.value) || 1,
        addrIsByteSpace: !!$('cache-wordspace')?.checked,
        mapping: $('cache-mapping').value,
        writePolicy: $('cache-write').value
      };
    }

    let lastCacheState = {
      cacheStep: 0, vmStep: 0, vmTab: 'replace', vmScen: 'tlb_miss_pt_hit', vmTransStep: 0,
      ptState: { vaBits: 32, pageSizeBytes: 4096, pteBytes: 4, l1Bits: 10 }
    };

    // Dynamically enrich selects so all 9 HTML pages get OPT + Exam 1922/202 Chip Select presets!
    const vmAlgoSel = $('vm-algo-select');
    if (vmAlgoSel && !vmAlgoSel.querySelector('option[value="OPT"]')) {
      const opt = document.createElement('option');
      opt.value = 'OPT'; opt.textContent = 'OPT (Tối ưu / Belady)';
      vmAlgoSel.appendChild(opt);
    }
    const csPresetSel = $('cs-preset-select');
    if (csPresetSel && !csPresetSel.querySelector('option[value="exam1922_74139"]')) {
      [
        ['exam1922_74139', 'Đề 182 (1922 Q14–16): 74139 (A15, A14) + 7408 → CS3'],
        ['exam202_74139', 'Đề HK202 (Q10/20/26): 74139 (A17, A15 · Aliasing A16!)']
      ].forEach(([val, txt]) => {
        const o = document.createElement('option');
        o.value = val; o.textContent = txt;
        csPresetSel.appendChild(o);
      });
    }
    function updateCacheWalkthrough() {
      if (!window.AppBridge?.renderWalkthroughBox || !$('cache-walkthrough')) return;
      const { geom, split, trace, cperfParams, cperfRes, vm } = lastCacheState;
      if (!geom || !split || !trace) return;
      const traceSummary = trace.steps.slice(0, 12).map(st =>
        `- **Bước ${st.step}** (\`${st.addr}\` / \`${st.hex}\`): Block \`${st.blockAddr}\` → Set \`${st.index}\`, Tag \`${st.tag}\` ⇒ **${st.outcome}**${st.evicted ? ` *(đuổi Block \`${st.evicted.blockAddr}\`, Tag \`${st.evicted.tag}\` theo ${trace.replacement})*` : ''}`
      ).join('\n') + (trace.steps.length > 12 ? `\n- *(...còn ${trace.steps.length - 12} bước nữa trong bảng phía trên)*` : '');

      const steps = [
        {
          title: 'Bước 1 — Tính Hình học Cache & Tổng số Bit phần cứng',
          badge: `T=${geom.tagBits} · I=${geom.indexBits} · O=${geom.offsetBits}`,
          body: `• Số Block: $B = \\frac{${geom.cacheSizeBytes}}{${geom.blockSizeBytes}} = \\mathbf{${geom.numBlocks}}$ blocks; Ánh xạ **${geom.mapping}** ($K=${geom.ways}$) ⇒ Số Set: $S = \\frac{${geom.numBlocks}}{${geom.ways}} = \\mathbf{${geom.numSets}}$ sets.\n• Phân chia ${geom.addrBits} bit địa chỉ (đơn vị truy xuất ${geom.accessUnitBytes}B): **Offset** = \`${geom.offsetBits} bit\`, **Index** = \`${geom.indexBits} bit\`, **Tag** = \`${geom.tagBits} bit\`.\n• **Tổng số bit phần cứng (${geom.writePolicy}):** $${geom.numBlocks} \\times (${geom.dataBitsPerBlock}\\text{ data} + ${geom.tagBits}\\text{ tag} + ${geom.validBits}\\text{ V}${geom.dirtyBits ? ' + 1\\text{ D}' : ''}) = \\mathbf{${geom.totalBits.toLocaleString()}\\text{ bits}}$ (\`${geom.totalKbits} Kbit\`).`
        },
        {
          title: `Bước 2 — Tách địa chỉ mẫu ${split.hex} (${split.addr})`,
          badge: `Set ${split.index}`,
          body: `• Chuỗi nhị phân: \`${split.bin}\`.\n• Cắt từ trái sang phải → **Tag** = \`${split.tagBin || '—'}\` (**${split.tag}**), **Index (Set)** = \`${split.indexBin || '0'}\` (**Set ${split.index}**), **Offset** = \`${split.offsetBin || '0'}\` (**${split.offset}**).`
        },
        {
          title: `Bước 3 — Mô phỏng từng bước Hit / Miss (${trace.replacement})`,
          badge: `Hit ${trace.hits}/${trace.total} (${trace.hitRate}%)`,
          tone: 'ok',
          body: traceSummary || 'Chưa có địa chỉ nào trong chuỗi truy xuất.'
        }
      ];

      if (cperfParams && cperfRes) {
        steps.push({
          title: 'Bước 4 — Tính CPI có Stall Bộ nhớ (L1 / L1+L2) & Virtual Memory',
          badge: cperfParams.useL2 ? `L1+L2 CPI = ${cperfRes.cpiWithL2}` : `L1 CPI = ${cperfRes.cpiL1Only}`,
          body: `• **Miss Penalty:** $${cperfParams.mainMemNs}\\text{ ns} \\times ${cperfParams.freqGHz}\\text{ GHz} = \\mathbf{${cperfRes.missPenaltyCycles}\\text{ CC}}$; **Combined Miss/Inst** = \`${+(cperfRes.combinedMissPerInst * 100).toFixed(3)}%\`.\n• **CPI chỉ có L1** = **\`${cperfRes.cpiL1Only}\`** (AMAT L1 = \`${cperfRes.amatL1} CC\`); ${cperfParams.useL2 ? `thêm **L2 Cache (${cperfParams.l2IsLocalRate ? 'Local' : 'Global'} ${cperfParams.l2GlobalMissPct}%)** ⇒ **CPI mới = \`${cperfRes.cpiWithL2}\`** (tăng tốc **${cperfRes.speedupL2vsL1}×**).` : 'chưa bật L2 Cache.'}${vm ? `\n• **Virtual Memory (${vm.algo}, ${vm.numFrames} frames):** **${vm.faults} Page Faults** (${vm.faultRate}%) và **${vm.hits} Hits** (${vm.hitRate}%) trên ${vm.total} lần truy trang.` : ''}`
        });
      }

      window.AppBridge.renderWalkthroughBox($('cache-walkthrough'), {
        title: 'Giải thích từng bước Hệ thống Cache, Hit/Miss & Hiệu suất Bộ nhớ',
        subtitle: `${geom.mapping} • ${geom.cacheSizeBytes >= 1024 ? (geom.cacheSizeBytes / 1024) + 'KB' : geom.cacheSizeBytes + 'B'}`,
        steps
      });
    }

    function renderCacheTraceView() {
      const trace = lastCacheState.trace;
      if (!trace || !$('cache-trace-output')) return;
      const total = Math.max(1, trace.steps.length);
      lastCacheState.cacheStep = Math.max(0, Math.min(total - 1, lastCacheState.cacheStep || 0));
      $('cache-trace-output').innerHTML = renderCacheTraceHTML(trace, lastCacheState.cacheStep, { timerKey: 'lab-cache-trace' });
      wireCacheTraceControls($('cache-trace-output'), trace, 'lab-cache-trace', () => lastCacheState.cacheStep, (next) => {
        lastCacheState.cacheStep = next;
        renderCacheTraceView();
      });
    }

    function renderCache() {
      stopTraceTimer('lab-cache-trace');
      const cfg = readGeomCfg();
      const geom = C.computeCacheGeometry(cfg);
      const split = C.splitAddress($('cache-sample-addr').value, geom);
      const trace = C.simulateCacheTrace(cfg, $('cache-trace-input').value, $('cache-repl').value);
      $('cache-geom-output').innerHTML = renderCacheGeometryHTML(geom, split);
      lastCacheState.geom = geom;
      lastCacheState.split = split;
      lastCacheState.trace = trace;
      lastCacheState.cacheStep = 0;
      renderCacheTraceView();
      updateCacheWalkthrough();
      window.AppBridge?.notifyContext();
    }

    function renderCachePerf() {
      const params = {
        freqGHz: Number($('cperf-freq').value) || 4,
        baseCPI: Number($('cperf-basecpi').value) || 1,
        lsRatioPct: Number($('cperf-ls').value) || 0,
        iMissPct: Number($('cperf-imiss').value) || 0,
        dMissPct: Number($('cperf-dmiss').value) || 0,
        mainMemNs: Number($('cperf-ram').value) || 100,
        useL2: $('cperf-usel2').checked,
        l2HitNs: Number($('cperf-l2hit').value) || 0,
        l2GlobalMissPct: Number($('cperf-l2miss').value) || 0,
        l2IsLocalRate: $('cperf-l2local').checked
      };
      const res = C.calculateCachePerf(params);
      $('cperf-output').innerHTML = renderCachePerfHTML(params, res);
      lastCacheState.cperfParams = params;
      lastCacheState.cperfRes = res;
      updateCacheWalkthrough();
    }

    function renderVMView() {
      const out = $('vm-output');
      const vm = lastCacheState.vm;
      if (!vm || !out) return;
      const tab = lastCacheState.vmTab || 'replace';
      const tabBar = `
        <div class="sub-pill-tabs">
          <button type="button" class="sub-pill-tab ${tab==='replace'?'active':''}" data-lab-vmtab="replace">📋 Thay trang (LRU/FIFO/OPT)</button>
          <button type="button" class="sub-pill-tab ${tab==='translate'?'active':''}" data-lab-vmtab="translate">🧭 Luồng VA → TLB → PT → Cache</button>
          <button type="button" class="sub-pill-tab ${tab==='ptsize'?'active':''}" data-lab-vmtab="ptsize">📐 Kích thước Page Table</button>
          ${tab==='replace' ? `<button type="button" class="sub-pill-tab" data-lab-belady title="Nạp chuỗi Belady 1,2,3,4,1,2,5,1,2,3,4,5 (FIFO 3 vs 4 frames)">⚡ Thử Bẫy Belady</button>` : ''}
        </div>`;

      if (tab === 'translate') {
        const tr = C.simulateVMTranslation(lastCacheState.vmScen);
        lastCacheState.vmTransStep = Math.max(0, Math.min(tr.steps.length - 1, lastCacheState.vmTransStep || 0));
        out.innerHTML = tabBar + renderVMTranslateHTML(tr, lastCacheState.vmTransStep);
        out.querySelectorAll('[data-vmt-scen]').forEach(b => b.addEventListener('click', () => {
          lastCacheState.vmScen = b.dataset.vmtScen; lastCacheState.vmTransStep = 0; renderVMView();
        }));
        out.querySelector('[data-vmt-prev]')?.addEventListener('click', () => { lastCacheState.vmTransStep--; renderVMView(); });
        out.querySelector('[data-vmt-next]')?.addEventListener('click', () => { lastCacheState.vmTransStep++; renderVMView(); });
        out.querySelectorAll('[data-vmt-jump]').forEach(n => n.addEventListener('click', () => {
          lastCacheState.vmTransStep = Number(n.dataset.vmtJump) || 0; renderVMView();
        }));
      } else if (tab === 'ptsize') {
        out.innerHTML = tabBar + renderPageTableCalcHTML(lastCacheState.ptState);
        out.querySelectorAll('[data-pt-in]').forEach(el => {
          const ev = el.tagName === 'SELECT' ? 'change' : 'input';
          el.addEventListener(ev, () => {
            lastCacheState.ptState[el.dataset.ptIn] = Number(el.value) || lastCacheState.ptState[el.dataset.ptIn];
            renderVMView();
          });
        });
      } else {
        const total = Math.max(1, vm.steps.length);
        lastCacheState.vmStep = Math.max(0, Math.min(total - 1, lastCacheState.vmStep || 0));
        const beladyNote = String($('vm-pages-input')?.value || '').replace(/\s+/g, '') === '1,2,3,4,1,2,5,1,2,3,4,5'
          ? `<div class="callout callout-amber mb-2"><strong>⚡ Nghịch lý Belady (FIFO):</strong> Cùng chuỗi này, FIFO với <strong>3 frames = 9 faults</strong> nhưng tăng lên <strong>4 frames = 10 faults</strong> (nhiều RAM hơn lại tệ hơn)! Thử đổi sang <strong>LRU</strong> hoặc <strong>OPT</strong> để thấy chúng không bao giờ dính Belady (tính chất Stack Algorithm).</div>`
          : '';
        out.innerHTML = tabBar + beladyNote + renderVMHTML(vm, lastCacheState.vmStep, { timerKey: 'lab-vm-trace' });
        wireVMControls(out, vm, 'lab-vm-trace', () => lastCacheState.vmStep, (next) => {
          lastCacheState.vmStep = next;
          renderVMView();
        });
      }

      out.querySelectorAll('[data-lab-vmtab]').forEach(b => b.addEventListener('click', () => {
        stopTraceTimer('lab-vm-trace');
        lastCacheState.vmTab = b.dataset.labVmtab;
        renderVMView();
      }));
      out.querySelector('[data-lab-belady]')?.addEventListener('click', () => {
        if ($('vm-pages-input')) $('vm-pages-input').value = '1,2,3,4,1,2,5,1,2,3,4,5';
        if ($('vm-algo-select')) $('vm-algo-select').value = 'FIFO';
        if ($('vm-frames-input')) $('vm-frames-input').value = $('vm-frames-input').value === '3' ? '4' : '3';
        renderVM();
      });
    }

    function renderVM() {
      stopTraceTimer('lab-vm-trace');
      const vm = C.simulatePageReplacement($('vm-pages-input').value, Number($('vm-frames-input').value) || 3, $('vm-algo-select').value);
      lastCacheState.vm = vm;
      lastCacheState.vmStep = 0;
      renderVMView();
      updateCacheWalkthrough();
    }

    function renderBanksAndCS() {
      if ($('banks-output')) {
        const mb = C.analyzeMemoryBanks(
          $('bank-addr-input')?.value || '0x0FE12C3D',
          Number($('bank-bus-select')?.value) || 32,
          $('bank-2d-base')?.value || '0x10018000',
          5, Number($('bank-2d-cols')?.value) || 7,
          Number($('bank-2d-i')?.value) || 3,
          Number($('bank-2d-j')?.value) || 5
        );
        $('banks-output').innerHTML = renderBanksHTML(mb);
      }
      if ($('cs-output')) {
        const cs = C.decodeChipSelect($('cs-addr-input')?.value || '15128', $('cs-preset-select')?.value || 'standard_16b');
        $('cs-output').innerHTML = renderCSDecoderHTML(cs);
      }
    }

    ['cache-addrbits', 'cache-size', 'cache-block', 'cache-unit', 'cache-wordspace', 'cache-mapping', 'cache-write', 'cache-sample-addr', 'cache-trace-input', 'cache-repl']
      .forEach(id => $(id)?.addEventListener('input', renderCache));
    ['cache-unit', 'cache-wordspace', 'cache-mapping', 'cache-write', 'cache-repl'].forEach(id => $(id)?.addEventListener('change', renderCache));
    $('cache-run-btn')?.addEventListener('click', renderCache);

    ['cperf-freq', 'cperf-basecpi', 'cperf-ls', 'cperf-imiss', 'cperf-dmiss', 'cperf-ram', 'cperf-usel2', 'cperf-l2hit', 'cperf-l2miss', 'cperf-l2local']
      .forEach(id => $(id)?.addEventListener('input', renderCachePerf));
    $('cperf-usel2')?.addEventListener('change', renderCachePerf);
    $('cperf-l2local')?.addEventListener('change', renderCachePerf);

    ['vm-pages-input', 'vm-frames-input', 'vm-algo-select'].forEach(id => $(id)?.addEventListener('input', renderVM));
    $('vm-algo-select')?.addEventListener('change', renderVM);

    ['bank-addr-input', 'bank-bus-select', 'bank-2d-base', 'bank-2d-cols', 'bank-2d-i', 'bank-2d-j', 'cs-addr-input', 'cs-preset-select']
      .forEach(id => $(id)?.addEventListener('input', renderBanksAndCS));
    ['bank-bus-select', 'cs-preset-select'].forEach(id => $(id)?.addEventListener('change', renderBanksAndCS));

    if (window.AppBridge) {
      window.AppBridge.providers['cache'] = () => {
        const cfg = readGeomCfg();
        const geom = C.computeCacheGeometry(cfg);
        const split = C.splitAddress($('cache-sample-addr').value, geom);
        return {
          badge: `Cache ${geom.mapping} • T=${geom.tagBits} I=${geom.indexBits} O=${geom.offsetBits}`,
          summary: `Người dùng đang xem Chương 5 (Cache & Bộ nhớ): ${geom.cacheSizeBytes}B, block ${geom.blockSizeBytes}B, ${geom.mapping}, ${geom.addrBits}-bit addr. Tag=${geom.tagBits}, Index=${geom.indexBits}, Offset=${geom.offsetBits}, TotalBits=${geom.totalBits} (${geom.totalKbits} Kbit). Địa chỉ thử: ${split.addr} (${split.hex}) => Tag=${split.tag}, Index=${split.index}, Offset=${split.offset}.`
        };
      };
    }

    renderCache();
    renderCachePerf();
    renderVM();
    renderBanksAndCS();
  }

  /* ========================================================================
     THEORY LAB 7: ISA BYTE MEMORY (ENDIAN), STACK & BRANCH/JUMP REACH (CH2)
     ======================================================================== */
  function initISALab() {
    if (!$('isa-mem-grid')) return;

    const state = {
      ...I.MEMORY_PRESETS.exam201_clc,
      bytes: [...I.MEMORY_PRESETS.exam201_clc.bytes],
      op: 'lb',
      offset: 6,
      writeVal: 0x00CA2021,
      stackStep: 0
    };

    const mSel = $('isa-mem-preset');
    if (mSel) {
      mSel.innerHTML = Object.entries(I.MEMORY_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      mSel.addEventListener('change', () => {
        const p = I.MEMORY_PRESETS[mSel.value];
        if (!p) return;
        state.endian = p.endian;
        state.baseAddr = p.baseAddr;
        state.regS0 = p.regS0;
        state.bytes = [...p.bytes];
        state.op = p.defaultOp;
        state.offset = p.defaultOffset;
        $('isa-endian').value = state.endian;
        $('isa-op').value = state.op;
        $('isa-offset').value = state.offset;
        renderMem();
      });
    }

    let lastISA = {};
    function updateISAWalkthrough() {
      if (!window.AppBridge?.renderWalkthroughBox || !$('isa-walkthrough')) return;
      const { memRes, stackCur, stackIdx, stackLen, reach } = lastISA;
      if (!memRes) return;
      const steps = [
        {
          title: `Bước 1 — Đọc/Ghi Bộ nhớ Byte: ${state.op} $t0, ${state.offset}($s0)`,
          badge: memRes.ok ? memRes.resultHex : 'Alignment Error',
          tone: memRes.ok ? 'ok' : 'warn',
          body: memRes.ok
            ? `• Địa chỉ hiệu dụng: \`EA = $s0 + offset\` = \`${state.regS0} + ${state.offset}\` = **\`${memRes.effAddr}\`** (kích thước ${memRes.size} byte — hợp lệ căn biên!).\n• Chế độ **${state.endian === 'big' ? 'Big-Endian (MSB ở địa chỉ thấp nhất)' : 'Little-Endian (LSB ở địa chỉ thấp nhất)'}** ⇒ ${memRes.explanation}\n• Kết quả thanh ghi / bộ nhớ: **\`${memRes.resultHex}\`**.`
            : `• Địa chỉ hiệu dụng: \`EA = $s0 + offset\` = \`${state.regS0} + ${state.offset}\` = **\`${memRes.effAddr}\`**.\n• **⛔ Lỗi:** ${memRes.error}`
        }
      ];
      if (stackCur) {
        steps.push({
          title: `Bước 2 — Truy vết Stack ($sp) & Thủ tục jal / jr $ra (Bước ${stackIdx + 1}/${stackLen})`,
          badge: `PC = ${stackCur.pc}`,
          body: `• Lệnh đang thực thi: \`${stackCur.inst}\`.\n• Trạng thái sau lệnh: \`Next PC = ${stackCur.nextPC}\`, \`$ra = ${stackCur.ra}\`, \`$sp = ${stackCur.sp}\`.\n• Diễn giải: ${stackCur.note}`
        });
      }
      if (reach) {
        steps.push({
          title: 'Bước 3 — Tầm với Nhảy / Rẽ nhánh từ PC hiện tại',
          badge: reach.pcHex,
          body: `• Từ \`PC = ${reach.pcHex}\` (\`PC + 4 = ${reach.pcPlus4Hex}\`, 4 bit cao \`${reach.top4Bits}\`):\n• **Branch (\`beq/bne\`):** nhảy tương đối ${reach.branchRangeInst} (\`${reach.minBranchHex} .. ${reach.maxBranchHex}\`).\n• **Jump (\`j/jal\`):** nhảy trong vùng 256 MB \`${reach.jumpSegStartHex} .. ${reach.jumpSegEndHex}\`${reach.jTargetHex ? `; với mã \`${$('isa-jword-reach')?.value}\` ⇒ **\`PC mới = ${reach.jTargetHex}\`**` : ''}.`
        });
      }
      window.AppBridge.renderWalkthroughBox($('isa-walkthrough'), {
        title: 'Giải thích từng bước Bộ nhớ Byte, Endianness, Stack & Địa chỉ Nhảy',
        subtitle: `${state.endian === 'big' ? 'Big-Endian' : 'Little-Endian'} • ${state.op}`,
        steps
      });
    }

    function renderMem() {
      const res = I.executeMemOp({
        op: state.op,
        baseAddr: state.baseAddr,
        bytes: state.bytes,
        regS0: state.regS0,
        offset: state.offset,
        endian: state.endian,
        writeVal: state.writeVal
      });

      $('isa-mem-grid').innerHTML = renderByteMemoryGridHTML(state.baseAddr, res.ok && !res.isLoad ? res.newBytes : state.bytes, res.accessedIndices);
      $('isa-mem-result').innerHTML = res.ok
        ? `<div class="callout callout-emerald"><strong>${state.op} $t0, ${state.offset}($s0)</strong> (${state.endian === 'big' ? 'Big-Endian' : 'Little-Endian'}) ⇒ <code class="mono" style="font-size:15px">${res.resultHex}</code><div class="mt-2">${window.GeminiTutor.formatMarkdown(res.explanation)}</div></div>`
        : `<div class="callout callout-rose"><strong>⛔ LỖI THỰC THI:</strong> ${window.GeminiTutor.formatMarkdown(res.error)}</div>`;
      lastISA.memRes = res;
      updateISAWalkthrough();
      window.AppBridge?.notifyContext();
    }

    function renderStack() {
      const steps = I.STACK_SCENARIOS.exam201_jal.steps;
      state.stackStep = Math.max(0, Math.min(steps.length - 1, state.stackStep));
      const cur = steps[state.stackStep];
      $('isa-stack-badge').textContent = `Bước ${state.stackStep + 1} / ${steps.length}`;
      $('isa-stack-prev').disabled = state.stackStep <= 0;
      $('isa-stack-next').disabled = state.stackStep >= steps.length - 1;

      $('isa-stack-view').innerHTML = `
        <div class="metrics-row">
          <div class="metric-card"><div class="metric-label">PC hiện tại</div><div class="metric-value" style="color:var(--cyan);font-size:15px">${cur.pc}</div><div class="metric-sub">Next PC: ${cur.nextPC}</div></div>
          <div class="metric-card"><div class="metric-label">Thanh ghi $ra</div><div class="metric-value" style="color:var(--amber);font-size:15px">${cur.ra}</div><div class="metric-sub">Return Address</div></div>
          <div class="metric-card"><div class="metric-label">Stack Pointer $sp</div><div class="metric-value" style="color:var(--emerald);font-size:15px">${cur.sp}</div><div class="metric-sub">$a0 = ${cur.a0}</div></div>
        </div>
        <div class="callout">
          <div class="mono fw-700" style="font-size:14px;color:var(--cyan)">${esc(cur.inst)}</div>
          <div class="mt-2">${window.GeminiTutor.formatMarkdown(cur.note)}</div>
        </div>
        <div class="mt-2">
          <div class="fw-700 text-sm mb-2">Khung Stack hiện tại (mọc từ địa chỉ cao xuống thấp):</div>
          ${cur.stack.length === 0
            ? '<div class="text-muted text-sm" style="padding:10px;border:1px dashed var(--border);border-radius:8px;text-align:center">Stack đang rỗng ($sp = 0x7FFFEFFC)</div>'
            : cur.stack.map(slot => `<div class="flex justify-between items-center mono" style="padding:8px 12px;border:2px solid var(--emerald);background:var(--emerald-dim);border-radius:8px"><span>${slot.addr} ← $sp</span><strong>${slot.label}: ${slot.val}</strong></div>`).join('')}
        </div>
      `;
      lastISA.stackCur = cur;
      lastISA.stackIdx = state.stackStep;
      lastISA.stackLen = steps.length;
      updateISAWalkthrough();
    }

    function renderReach() {
      const r = I.analyzeBranchJump($('isa-pc-reach').value, $('isa-jword-reach').value);
      $('isa-reach-output').innerHTML = `
        <table class="data-table text-sm">
          <tr><td><strong>PC hiện tại / PC+4</strong></td><td class="mono">${r.pcHex} → <strong>${r.pcPlus4Hex}</strong> (4 bit cao: <code>${r.top4Bits}</code>)</td></tr>
          <tr><td><strong>Lệnh Branch (beq / bne)</strong></td><td>${r.branchRangeInst}<br><span class="mono text-muted">Từ ${r.minBranchHex} đến ${r.maxBranchHex} (${r.branchRangeBytes})</span></td></tr>
          <tr><td><strong>Lệnh Jump (j / jal)</strong></td><td>Nhảy trong cùng vùng 256MB xác định bởi 4 bit cao <code>${r.top4Bits}</code>:<br><span class="mono text-muted">${r.jumpSegStartHex} .. ${r.jumpSegEndHex}</span>${r.jTargetHex ? `<br>Mã máy <code>${esc($('isa-jword-reach').value)}</code> ⇒ <strong>PC mới = ${r.jTargetHex}</strong>` : ''}</td></tr>
        </table>
      `;
      lastISA.reach = r;
      updateISAWalkthrough();
    }

    $('isa-endian')?.addEventListener('change', (e) => { state.endian = e.target.value; renderMem(); });
    $('isa-op')?.addEventListener('change', (e) => { state.op = e.target.value; renderMem(); });
    $('isa-offset')?.addEventListener('input', (e) => { state.offset = Number(e.target.value) || 0; renderMem(); });
    $('isa-writeval')?.addEventListener('input', (e) => {
      state.writeVal = parseInt(String(e.target.value).replace(/^0x/i, ''), 16) || 0;
      renderMem();
    });
    $('isa-apply-store')?.addEventListener('click', () => {
      const res = I.executeMemOp({ ...state });
      if (res.ok && !res.isLoad) state.bytes = res.newBytes;
      renderMem();
    });

    $('isa-stack-prev')?.addEventListener('click', () => { state.stackStep--; renderStack(); });
    $('isa-stack-next')?.addEventListener('click', () => { state.stackStep++; renderStack(); });
    $('isa-pc-reach')?.addEventListener('input', renderReach);
    $('isa-jword-reach')?.addEventListener('input', renderReach);

    if (window.AppBridge) {
      window.AppBridge.providers['isa'] = () => ({
        badge: `ISA & Bộ nhớ • ${state.op} ${state.offset}($s0) [${state.endian}]`,
        summary: `Người dùng đang xem Chương 2 (Bộ nhớ Byte, Endianness & Stack): chuẩn ${state.endian}-Endian, thực thi ${state.op} $t0, ${state.offset}($s0) với $s0=${state.regS0}.`
      });
    }

    renderMem();
    renderStack();
    renderReach();
  }

  /* ========================================================================
     THEORY LAB 8: IEEE 754 FLOATING-POINT & INTEGER ARITHMETIC (CH3)
     ======================================================================== */
  function initIEEE754Lab() {
    if (!$('fp-output')) return;

    let lastInfo = null;
    let lastArith = null;
    let lastHw = null;

    function updateFPWalkthrough() {
      if (!window.AppBridge?.renderWalkthroughBox || !$('fp-walkthrough') || !lastInfo) return;
      const steps = [
        {
          title: `Bước 1 — Giải mã Chuẩn IEEE 754 (${lastInfo.precision}-bit): ${lastInfo.hex}`,
          badge: lastInfo.valueStr,
          tone: 'ok',
          body: `• Tách bit: **Sign** = \`${lastInfo.signBit}\` (${lastInfo.signBit === '1' ? 'Âm −' : 'Dương +'}), **Exponent** = \`${lastInfo.expStr}\` (thập phân \`${lastInfo.expRaw}\`, trừ Bias \`${lastInfo.bias}\` ⇒ số mũ thực $e = ${lastInfo.expUnbiased}$), **Fraction** = \`${lastInfo.fracStr.slice(0, 23)}${lastInfo.fracStr.length > 23 ? '...' : ''}\`.\n• Phân loại: **${lastInfo.category}**.\n• Công thức: \`${lastInfo.formula}\` ⇒ **\`${lastInfo.valueStr}\`** (đổi dấu bằng XOR bit dấu: \`${lastInfo.flippedHex}\`).`
        }
      ];
      if (lastArith) {
        steps.push({
          title: `Bước 2 — Số nguyên Bù 2 (${lastArith.bits}-bit): ${lastArith.aS} ${lastArith.op === 'add' ? '+' : '−'} ${lastArith.bS}`,
          badge: lastArith.overflow ? 'OVERFLOW!' : 'Không tràn',
          tone: lastArith.overflow ? 'warn' : '',
          body: `• Biểu diễn nhị phân: \`${lastArith.aBin} ${lastArith.op === 'add' ? '+' : '−'} ${lastArith.bBin} = ${lastArith.resBin}\` (lưu trong ${lastArith.bits}-bit: **${lastArith.wrappedResult}**, đúng toán học: **${lastArith.trueResult}**).\n• Kết luận: ${lastArith.reason}\n• Với \`div ${lastArith.aS}, ${lastArith.bS}\`: Thương vào **\`LO = ${lastArith.div.lo}\`** (\`mflo\`), Số dư vào **\`HI = ${lastArith.div.hi}\`** (\`mfhi\`); \`mult\` cho tích 64-bit = \`${lastArith.mult.prod64}\`.`
        });
      }
      if (lastHw) {
        const hwBody = lastHw.mode === 'div'
          ? `• Thực hiện **Chia phục hồi 4-bit** cho \`${lastHw.res.dividend} ÷ ${lastHw.res.divisor}\` qua ${lastHw.res.steps.length - 1} bước:\n` +
            lastHw.res.steps.slice(1).map(s => `- **Vòng ${s.iter}:** ${s.action} → \`Q=${s.quotientBin}\`, \`Rem=${s.remBin} (${s.remVal})\``).join('\n') +
            `\n• **Kết quả cuối:** Thương **\`Q = ${lastHw.res.quotient}\`**, Số dư **\`R = ${lastHw.res.remainder}\`**.`
          : (lastHw.mode === 'booth'
              ? `• Thực hiện **Nhân có dấu Booth 4-bit** cho \`(${lastHw.res.a}) × (${lastHw.res.b})\` qua ${lastHw.res.steps.length - 1} bước:\n` +
                lastHw.res.steps.slice(1).map(s => `- **Vòng ${s.iter} (${s.pair}):** ${s.action} → \`A=${s.aBin}, Q=${s.qBin}, Q₋₁=${s.qm1}\``).join('\n') +
                `\n• **Kết quả cuối:** **\`${lastHw.res.result}\`** (\`${lastHw.res.resultBin}₂\`).`
              : `• Thực hiện **Nhân Shift-Add 4-bit** cho \`${lastHw.res.a} × ${lastHw.res.b}\` qua ${lastHw.res.steps.length - 1} bước:\n` +
                lastHw.res.steps.slice(1).map(s => `- **Vòng ${s.iter}:** ${s.action} → \`Product=${s.productBin} (${s.productDec})\``).join('\n') +
                `\n• **Kết quả cuối:** **\`${lastHw.res.result}\`** (\`${lastHw.res.resultBin}₂\`).`);
        const hwTitle = lastHw.mode === 'div'
          ? 'Chia phục hồi (Restoring Division)'
          : (lastHw.mode === 'booth' ? 'Nhân có dấu Booth (4-bit Bù 2)' : 'Nhân dịch bit (Shift-Add)');
        steps.push({
          title: `Bước 3 — Từng vòng lặp Phần cứng ${hwTitle}`,
          badge: lastHw.mode === 'div' ? `Q=${lastHw.res.quotient}, R=${lastHw.res.remainder}` : `=${lastHw.res.result}`,
          body: hwBody
        });
      }
      window.AppBridge.renderWalkthroughBox($('fp-walkthrough'), {
        title: 'Giải thích từng bước IEEE 754, Tràn số Bù 2 & Thuật toán Nhân/Chia',
        subtitle: `IEEE 754 ${lastInfo.precision}-bit • ${lastInfo.hex}`,
        steps
      });
    }

    function renderFromDec() {
      const prec = Number($('fp-precision').value) || 32;
      lastInfo = A.decimalToIEEE754($('fp-dec-input').value, prec);
      $('fp-hex-input').value = lastInfo.hex;
      $('fp-output').innerHTML = renderIEEE754HTML(lastInfo);
      updateFPWalkthrough();
      window.AppBridge?.notifyContext();
    }

    function renderFromHex() {
      const prec = Number($('fp-precision').value) || 32;
      lastInfo = A.hexToIEEE754($('fp-hex-input').value, prec);
      $('fp-dec-input').value = lastInfo.valueStr;
      $('fp-output').innerHTML = renderIEEE754HTML(lastInfo);
      updateFPWalkthrough();
      window.AppBridge?.notifyContext();
    }

    function renderArith() {
      const r = A.analyzeIntegerArith(Number($('ar-a').value) || 0, Number($('ar-b').value) || 0, $('ar-op').value, Number($('ar-bits').value) || 8);
      lastArith = r;
      $('ar-output').innerHTML = `
        <div class="callout ${r.overflow ? 'callout-rose' : 'callout-emerald'}">
          <strong>${r.aS} ${r.op === 'add' ? '+' : '−'} ${r.bS}</strong> (${r.bits}-bit bù 2):
          <code>${r.aBin} ${r.op === 'add' ? '+' : '−'} ${r.bBin} = ${r.resBin}</code> (lưu được: <strong>${r.wrappedResult}</strong>; đúng toán học: <strong>${r.trueResult}</strong>)<br>
          <strong>${esc(r.reason)}</strong> (Lệnh <code>add/sub</code> ném Exception, còn <code>addu/subu</code> bỏ qua tràn số!)
        </div>
        <div class="metrics-row mt-2">
          <div class="metric-card"><div class="metric-label">div $t0, $t1 → LO (Thương)</div><div class="metric-value" style="color:var(--cyan)">${r.div.lo}</div><div class="metric-sub">Lấy bằng <code>mflo</code></div></div>
          <div class="metric-card"><div class="metric-label">div $t0, $t1 → HI (Số dư)</div><div class="metric-value" style="color:var(--amber)">${r.div.hi}</div><div class="metric-sub">Lấy bằng <code>mfhi</code></div></div>
          <div class="metric-card"><div class="metric-label">mult $t0, $t1 (64-bit)</div><div class="metric-value" style="color:var(--emerald)">${r.mult.prod64}</div><div class="metric-sub">HI=${r.mult.hi}, LO=${r.mult.lo}</div></div>
        </div>
      `;
      updateFPWalkthrough();
    }

    $('fp-dec-btn')?.addEventListener('click', renderFromDec);
    $('fp-hex-btn')?.addEventListener('click', renderFromHex);
    $('fp-precision')?.addEventListener('change', renderFromDec);
    document.querySelectorAll('[data-fp-sample], [data-fp-hex]').forEach(btn => {
      btn.addEventListener('click', () => {
        const prec = Number(btn.dataset.fpPrec) || 32;
        $('fp-precision').value = prec;
        if (btn.dataset.fpHex) {
          $('fp-hex-input').value = btn.dataset.fpHex;
          renderFromHex();
        } else {
          $('fp-dec-input').value = btn.dataset.fpSample;
          renderFromDec();
        }
      });
    });

    // Dynamically enrich Lab 4 hardware controls with Booth's Algorithm & IEEE 754 Add/Sub!
    const hwModeSel = $('hw-m-mode');
    if (hwModeSel && !hwModeSel.querySelector('option[value="booth"]')) {
      const bo = document.createElement('option');
      bo.value = 'booth'; bo.textContent = "Nhân có dấu 4-bit (Booth's Algorithm, −8..+7)";
      hwModeSel.appendChild(bo);
      if ($('hw-m-a')) { $('hw-m-a').min = '-8'; $('hw-m-a').max = '15'; }
      if ($('hw-m-b')) { $('hw-m-b').min = '-8'; $('hw-m-b').max = '15'; }
      const sampleWrap = hwModeSel.parentElement;
      if (sampleWrap && !sampleWrap.querySelector('[data-hw-sample="-5,3,booth"]')) {
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'btn btn-sm';
        bBtn.dataset.hwSample = '-5,3,booth';
        bBtn.textContent = '📖 Booth có dấu: (−5) × (+3)';
        sampleWrap.appendChild(bBtn);
      }
    }

    // Mount interactive IEEE 754 Add/Sub 5-step simulator card in Lab 4 (auto-works on all 9 HTML pages!)
    let fpAddState = { a: 1.5, b: 0.75, op: 'add', step: 0 };
    const hwCard = $('hw-mult-output')?.closest('.card');
    if (hwCard && !$('fp-addsub-card')) {
      const card = document.createElement('div');
      card.className = 'card mt-3';
      card.id = 'fp-addsub-card';
      card.innerHTML = `
        <div class="card-header"><div class="card-title">🧮 Phép Cộng / Trừ Số thực IEEE 754 từng bước (Căn mũ → Cộng Mantissa → Chuẩn hóa → Làm tròn)</div></div>
        <div class="flex flex-wrap gap-2 mb-3 items-center">
          <label class="text-sm text-muted">Số A:</label><input type="number" step="any" id="fpa-a" value="1.5" style="width:92px" class="mono">
          <select id="fpa-op"><option value="add">Cộng (+)</option><option value="sub">Trừ (−)</option></select>
          <label class="text-sm text-muted">Số B:</label><input type="number" step="any" id="fpa-b" value="0.75" style="width:92px" class="mono">
          <button type="button" class="btn btn-sm" data-fpa-sample="1.5,0.75,add">1.5 + 0.75</button>
          <button type="button" class="btn btn-sm" data-fpa-sample="12.625,3.25,sub">12.625 − 3.25</button>
          <button type="button" class="btn btn-sm" data-fpa-sample="-18.625,6.25,add">−18.625 + 6.25</button>
        </div>
        <div id="fpa-output"></div>
      `;
      hwCard.parentElement.insertBefore(card, hwCard);
    }

    function renderFPAddSubLab() {
      const out = $('fpa-output');
      if (!out) return;
      const res = A.simulateIEEE754AddSub(fpAddState.a, fpAddState.b, fpAddState.op);
      fpAddState.step = Math.max(0, Math.min(res.steps.length - 1, fpAddState.step || 0));
      out.innerHTML = renderFPAddSubHTML(res, fpAddState.step, { timerKey: 'lab-fpa-trace' });
      wireFPAddSubControls(out, res.steps.length, 'lab-fpa-trace', () => fpAddState.step, (next) => {
        fpAddState.step = next;
        renderFPAddSubLab();
      });
    }
    ['fpa-a', 'fpa-b', 'fpa-op'].forEach(id => $(id)?.addEventListener(id === 'fpa-op' ? 'change' : 'input', () => {
      stopTraceTimer('lab-fpa-trace');
      fpAddState.a = Number($('fpa-a')?.value) || 0;
      fpAddState.b = Number($('fpa-b')?.value) || 0;
      fpAddState.op = $('fpa-op')?.value || 'add';
      fpAddState.step = 0;
      renderFPAddSubLab();
    }));
    document.querySelectorAll('[data-fpa-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        stopTraceTimer('lab-fpa-trace');
        const [a, b, op] = btn.dataset.fpaSample.split(',');
        fpAddState = { a: Number(a), b: Number(b), op, step: 0 };
        if ($('fpa-a')) $('fpa-a').value = a;
        if ($('fpa-b')) $('fpa-b').value = b;
        if ($('fpa-op')) $('fpa-op').value = op;
        renderFPAddSubLab();
      });
    });

    function renderMultDivHWView() {
      if (!lastHw || !$('hw-mult-output')) return;
      const total = Math.max(1, lastHw.res.steps.length);
      lastHw.step = Math.max(0, Math.min(total - 1, lastHw.step || 0));
      $('hw-mult-output').innerHTML = renderMultDivHWHTML(lastHw.a, lastHw.b, lastHw.mode, lastHw.step, { timerKey: 'lab-hw-trace' });
      wireHWControls($('hw-mult-output'), lastHw.res.steps.length, 'lab-hw-trace', () => lastHw.step, (next) => {
        lastHw.step = next;
        renderMultDivHWView();
      });
    }

    function renderMultDivHW() {
      if (!$('hw-mult-output')) return;
      stopTraceTimer('lab-hw-trace');
      const a = Number($('hw-m-a')?.value) ?? 2;
      const b = Number($('hw-m-b')?.value) ?? 3;
      const mode = $('hw-m-mode')?.value || 'mul';
      lastHw = {
        a, b, mode, step: 0,
        res: mode === 'div'
          ? A.simulateRestoringDivision(a, b, 4)
          : (mode === 'booth' ? A.simulateBoothMultiply(a, b, 4) : A.simulateShiftAddMultiply(a, b, 4))
      };
      renderMultDivHWView();
      updateFPWalkthrough();
    }

    ['ar-a', 'ar-b', 'ar-op', 'ar-bits'].forEach(id => $(id)?.addEventListener('input', renderArith));
    $('ar-op')?.addEventListener('change', renderArith);
    $('ar-bits')?.addEventListener('change', renderArith);
    ['hw-m-a', 'hw-m-b', 'hw-m-mode'].forEach(id => $(id)?.addEventListener('input', renderMultDivHW));
    $('hw-m-mode')?.addEventListener('change', renderMultDivHW);

    document.querySelectorAll('[data-ar-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [a, b, op, bits] = btn.dataset.arSample.split(',');
        if ($('ar-a')) $('ar-a').value = a;
        if ($('ar-b')) $('ar-b').value = b;
        if ($('ar-op')) $('ar-op').value = op;
        if ($('ar-bits')) $('ar-bits').value = bits;
        renderArith();
      });
    });

    document.querySelectorAll('[data-hw-sample]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [a, b, mode] = btn.dataset.hwSample.split(',');
        if ($('hw-m-a')) $('hw-m-a').value = a;
        if ($('hw-m-b')) $('hw-m-b').value = b;
        if ($('hw-m-mode')) $('hw-m-mode').value = mode;
        renderMultDivHW();
      });
    });

    if (window.AppBridge) {
      window.AppBridge.providers['ieee754'] = () => ({
        badge: lastInfo ? `IEEE 754 (${lastInfo.precision}b) • ${lastInfo.hex} = ${lastInfo.valueStr}` : 'IEEE 754 & Số học',
        summary: lastInfo
          ? `Người dùng đang xem Chương 3 (IEEE 754 ${lastInfo.precision}-bit): Hex=${lastInfo.hex}, Value=${lastInfo.valueStr}, Category=${lastInfo.category}, Formula=${lastInfo.formula}.`
          : 'Đang xem Chương 3 (IEEE 754).'
      });
    }

    renderFromHex();
    renderArith();
    renderFPAddSubLab();
    renderMultDivHW();
  }

  /* ========================================================================
     THEORY LAB 9: CPU PERFORMANCE & AMDAHL'S LAW (CHAPTER 1)
     ======================================================================== */
  function initPerfLab() {
    if (!$('perf-output')) return;

    let currentClasses = A.PERF_PRESETS.exam201_2002.classes.map(c => ({ ...c }));

    const pSel = $('perf-preset-select');
    if (pSel) {
      pSel.innerHTML = Object.entries(A.PERF_PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
      pSel.addEventListener('change', () => {
        const p = A.PERF_PRESETS[pSel.value];
        if (!p) return;
        $('perf-freq').value = p.freqGHz;
        $('perf-ic').value = p.totalIC;
        $('perf-target').value = p.targetSpeedup;
        currentClasses = p.classes.map(c => ({ ...c }));
        renderInputs();
        renderPerf();
      });
    }

    function renderInputs() {
      $('perf-classes-inputs').innerHTML = currentClasses.map((c, idx) => `
        <div class="mb-2" style="display:grid;grid-template-columns:minmax(0,1fr) 68px 62px;gap:6px;align-items:center">
          <input type="text" value="${esc(c.name)}" data-pc-name="${idx}" style="width:100%;min-width:0">
          <input type="number" step="0.1" value="${+c.pct.toFixed(2)}" data-pc-pct="${idx}" style="width:100%;min-width:0" title="Tỉ lệ %">
          <input type="number" step="0.1" value="${c.cpi}" data-pc-cpi="${idx}" style="width:100%;min-width:0" title="CPI">
        </div>
      `).join('');

      $('perf-classes-inputs').querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', () => {
          if (inp.dataset.pcName !== undefined) currentClasses[inp.dataset.pcName].name = inp.value;
          if (inp.dataset.pcPct !== undefined) currentClasses[inp.dataset.pcPct].pct = Number(inp.value) || 0;
          if (inp.dataset.pcCpi !== undefined) currentClasses[inp.dataset.pcCpi].cpi = Number(inp.value) || 0;
          renderPerf();
        });
      });
    }

    function renderPerf() {
      const res = A.calculateCPUPerf({
        freqGHz: Number($('perf-freq').value) || 2,
        totalIC: Number($('perf-ic').value) || 1000,
        targetSpeedup: Number($('perf-target').value) || 2.5,
        classes: currentClasses
      });
      $('perf-output').innerHTML = renderCPUPerfHTML(res);

      const am = A.calculateAmdahl($('amdahl-f').value, $('amdahl-s').value);
      $('amdahl-output').innerHTML = `
        <div class="callout callout-emerald">
          <strong>Định luật Amdahl:</strong> Cải tiến <strong>${$('amdahl-f').value}%</strong> thời gian chạy lên <strong>${$('amdahl-s').value}×</strong> ⇒
          <strong>Speedup tổng thể = ${am.speedup}×</strong> (giảm ${am.savedPct}% thời gian; giới hạn trần nếu S → ∞ là <strong>${am.maxSpeedup}×</strong>).
        </div>
      `;

      if (window.AppBridge?.renderWalkthroughBox && $('perf-walkthrough')) {
        const cpiTerms = res.analysis.map(r => `${+r.pct.toFixed(2)}\\% \\times ${r.cpi}`).join(' + ');
        const invLines = res.analysis.map(r =>
          `- **${r.name}** (chiếm ${r.timeSharePct}% thời gian, trần cải tiến tối đa \`${r.maxTheoreticalSpeedup}×\`): để đạt **${res.targetSpeedup}×** ⇒ ${r.feasible ? `cần giảm CPI từ \`${r.cpi}\` xuống **\`${r.reqNewCPI}\`** *(Khả thi!)*` : '**BẤT KHẢ THI** *(tổng đóng góp của các nhóm lệnh khác đã vượt mức `CPI mục tiêu`!)*'}`
        ).join('\n');

        window.AppBridge.renderWalkthroughBox($('perf-walkthrough'), {
          title: 'Giải thích từng bước tính Weighted CPI, CPU Time & Amdahl',
          subtitle: `AvgCPI = ${res.avgCPI} @ ${res.freqGHz} GHz`,
          steps: [
            {
              title: 'Bước 1 — Tính CPI trung bình có trọng số (Weighted CPI)',
              badge: `CPI = ${res.avgCPI}`,
              body: `$$\\text{CPI}_{\\text{avg}} = \\sum (f_i \\times \\text{CPI}_i) = ${cpiTerms} = \\mathbf{${res.avgCPI}}$$`
            },
            {
              title: 'Bước 2 — Tính Tổng số chu kỳ & Thời gian thực thi CPU',
              badge: `${res.totalCycles.toLocaleString()} CC`,
              body: `• **Tổng chu kỳ:** $\\text{Cycles} = \\text{IC} \\times \\text{CPI}_{\\text{avg}} = ${res.totalIC.toLocaleString()} \\times ${res.avgCPI} = \\mathbf{${res.totalCycles.toLocaleString()}\\text{ CC}}$.\n• **Thời gian CPU:** $T_{\\text{CPU}} = \\frac{\\text{Cycles}}{f} = \\frac{${res.totalCycles.toLocaleString()}}{${res.freqGHz}\\text{ GHz}} = \\mathbf{${res.execTimeSec >= 0.001 ? res.execTimeSec.toFixed(4) + ' s' : res.execTimeNs + ' ns'}}$.`
            },
            {
              title: `Bước 3 — Bài toán ngược Amdahl (Mục tiêu tăng tốc ${res.targetSpeedup}×)`,
              badge: `CPI mục tiêu = ${res.targetNewAvgCPI}`,
              tone: res.analysis.some(r => r.feasible) ? 'ok' : 'warn',
              body: `• Để toàn chương trình nhanh gấp **${res.targetSpeedup}×**, CPI trung bình mới tối đa là: $\\text{CPI}_{\\text{mục tiêu}} = \\frac{${res.avgCPI}}{${res.targetSpeedup}} = \\mathbf{${res.targetNewAvgCPI}}$.\n${invLines}`
            },
            {
              title: `Bước 4 — Áp dụng Định luật Amdahl thuận (F = ${$('amdahl-f').value}%, S = ${$('amdahl-s').value}×)`,
              badge: `${am.speedup}×`,
              body: `$$\\text{Speedup} = \\frac{1}{(1 - ${am.F}) + \\frac{${am.F}}{${am.S}}} = \\mathbf{${am.speedup}\\times} \\qquad \\text{Speedup}_{\\max} = \\frac{1}{1 - ${am.F}} = \\mathbf{${am.maxSpeedup}\\times}$$\nTiết kiệm được **${am.savedPct}%** tổng thời gian thực thi.`
            }
          ]
        });
      }
      window.AppBridge?.notifyContext();
    }

    ['perf-freq', 'perf-ic', 'perf-target', 'amdahl-f', 'amdahl-s'].forEach(id => $(id)?.addEventListener('input', renderPerf));

    if (window.AppBridge) {
      window.AppBridge.providers['perf'] = () => {
        const res = A.calculateCPUPerf({
          freqGHz: Number($('perf-freq').value) || 2,
          totalIC: Number($('perf-ic').value) || 1000,
          targetSpeedup: Number($('perf-target').value) || 2.5,
          classes: currentClasses
        });
        return {
          badge: `Hiệu suất • CPI=${res.avgCPI} @ ${res.freqGHz}GHz`,
          summary: `Người dùng đang xem Chương 1 (CPU Performance & Amdahl): IC=${res.totalIC}, f=${res.freqGHz}GHz, AvgCPI=${res.avgCPI}, ExecTime=${res.execTimeNs}ns, TargetSpeedup=${res.targetSpeedup}x.`
        };
      };
    }

    renderInputs();
    renderPerf();
  }

  /* ========================================================================
     SIDE VISUALIZER EXTENSION FOR TAB 2 (EXAM) & TAB 3 (GEMINI AI)
     ======================================================================== */
  function renderSideMode(prefix, state, body, onRerender) {
    if (state.mode === 'cache') {
      const cfg = {
        addrBits: state.addrBits || 32,
        cacheSizeBytes: state.cacheSizeBytes || 131072,
        blockSizeBytes: state.blockSizeBytes || 32,
        accessUnitBytes: state.accessUnitBytes || 1,
        addrIsByteSpace: !!state.addrIsByteSpace,
        mapping: state.mapping || '4-way',
        writePolicy: state.writePolicy || 'write-through'
      };
      const geom = C.computeCacheGeometry(cfg);
      const split = C.splitAddress(state.sampleAddr || '19012021', geom);
      const trace = C.simulateCacheTrace(cfg, state.traceAddrs || '100, 104, 112, 160, 164', state.replacement || 'LRU');
      const timerKey = `${prefix}-cache-trace`;
      state.cacheStep = Math.max(0, Math.min(Math.max(0, trace.steps.length - 1), state.cacheStep ?? 0));

      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          <select id="${prefix}-cm-map" class="btn-sm">
            <option value="direct" ${cfg.mapping==='direct'?'selected':''}>Direct-Mapped</option>
            <option value="2-way" ${cfg.mapping==='2-way'?'selected':''}>2-way</option>
            <option value="4-way" ${cfg.mapping==='4-way'?'selected':''}>4-way</option>
            <option value="fully" ${cfg.mapping==='fully'?'selected':''}>Fully Assoc</option>
          </select>
          <select id="${prefix}-cm-repl" class="btn-sm">
            <option value="LRU" ${(state.replacement||'LRU')==='LRU'?'selected':''}>LRU</option>
            <option value="FIFO" ${state.replacement==='FIFO'?'selected':''}>FIFO</option>
          </select>
          <input type="text" id="${prefix}-cm-addr" value="${esc(state.sampleAddr || '19012021')}" style="width:120px;font-family:var(--font-mono)" placeholder="Địa chỉ tách">
          <button class="btn btn-primary btn-sm" id="${prefix}-cm-go">Tách bit &amp; Trace</button>
        </div>
        ${renderCacheGeometryHTML(geom, split)}
        <div id="${prefix}-cm-trace-wrap">${renderCacheTraceHTML(trace, state.cacheStep, { timerKey })}</div>
      `;
      $(prefix + '-cm-map')?.addEventListener('change', (e) => { stopTraceTimer(timerKey); state.mapping = e.target.value; state.cacheStep = 0; onRerender(); });
      $(prefix + '-cm-repl')?.addEventListener('change', (e) => { stopTraceTimer(timerKey); state.replacement = e.target.value; state.cacheStep = 0; onRerender(); });
      $(prefix + '-cm-go')?.addEventListener('click', () => { stopTraceTimer(timerKey); state.sampleAddr = $(prefix + '-cm-addr').value; state.cacheStep = 0; onRerender(); });
      wireCacheTraceControls($(prefix + '-cm-trace-wrap'), trace, timerKey, () => state.cacheStep, (next) => {
        state.cacheStep = next;
        onRerender();
      });
      return true;
    }

    if (state.mode === 'cache-perf') {
      const params = C.CACHE_PERF_PRESETS[state.preset] || C.CACHE_PERF_PRESETS.exam201_clc;
      const res = C.calculateCachePerf(params);
      body.innerHTML = `
        <div class="callout callout-amber mb-2"><strong>Cấu hình:</strong> ${esc(params.name)}</div>
        ${renderCachePerfHTML(params, res)}
      `;
      return true;
    }

    if (state.mode === 'vm') {
      const vmTab = state.vmTab || 'replace';
      const timerKey = `${prefix}-vm-trace`;
      const tabBar = `
        <div class="sub-pill-tabs">
          <button type="button" class="sub-pill-tab ${vmTab==='replace'?'active':''}" data-sv-vmtab="replace">📋 Thay trang (LRU/FIFO/OPT)</button>
          <button type="button" class="sub-pill-tab ${vmTab==='translate'?'active':''}" data-sv-vmtab="translate">🧭 VA → TLB → PT → Cache</button>
          <button type="button" class="sub-pill-tab ${vmTab==='ptsize'?'active':''}" data-sv-vmtab="ptsize">📐 Page Table Size</button>
        </div>`;
      if (vmTab === 'translate') {
        const tr = C.simulateVMTranslation(state.vmScen || 'tlb_miss_pt_hit');
        state.vmTransStep = Math.max(0, Math.min(tr.steps.length - 1, state.vmTransStep ?? 0));
        body.innerHTML = tabBar + renderVMTranslateHTML(tr, state.vmTransStep);
        body.querySelectorAll('[data-vmt-scen]').forEach(b => b.addEventListener('click', () => { state.vmScen = b.dataset.vmtScen; state.vmTransStep = 0; onRerender(); }));
        body.querySelector('[data-vmt-prev]')?.addEventListener('click', () => { state.vmTransStep--; onRerender(); });
        body.querySelector('[data-vmt-next]')?.addEventListener('click', () => { state.vmTransStep++; onRerender(); });
        body.querySelectorAll('[data-vmt-jump]').forEach(n => n.addEventListener('click', () => { state.vmTransStep = Number(n.dataset.vmtJump) || 0; onRerender(); }));
      } else if (vmTab === 'ptsize') {
        if (!state.ptState) state.ptState = { vaBits: 32, pageSizeBytes: 4096, pteBytes: 4, l1Bits: 10 };
        body.innerHTML = tabBar + renderPageTableCalcHTML(state.ptState);
        body.querySelectorAll('[data-pt-in]').forEach(el => {
          el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
            state.ptState[el.dataset.ptIn] = Number(el.value) || state.ptState[el.dataset.ptIn];
            onRerender();
          });
        });
      } else {
        const vm = C.simulatePageReplacement(state.pages || '7,0,1,2,0,3,0,4,2,3,0,3', state.frames || 3, state.algo || 'LRU');
        state.vmStep = Math.max(0, Math.min(Math.max(0, vm.steps.length - 1), state.vmStep ?? 0));
        body.innerHTML = tabBar + `
          <div class="flex flex-wrap gap-2 mb-2 items-center">
            <button class="btn btn-sm ${vm.algo==='LRU'?'btn-primary':''}" data-vm-algo="LRU">LRU</button>
            <button class="btn btn-sm ${vm.algo==='FIFO'?'btn-primary':''}" data-vm-algo="FIFO">FIFO</button>
            <button class="btn btn-sm ${vm.algo==='OPT'?'btn-primary':''}" data-vm-algo="OPT">OPT</button>
            <span class="text-sm text-muted">Chuỗi: <code>${esc(state.pages || '7,0,1,2,0,3,0,4,2,3,0,3')}</code></span>
          </div>
          <div id="${prefix}-vm-trace-wrap">${renderVMHTML(vm, state.vmStep, { timerKey })}</div>
        `;
        body.querySelectorAll('[data-vm-algo]').forEach(b => b.addEventListener('click', () => {
          stopTraceTimer(timerKey);
          state.algo = b.dataset.vmAlgo; state.vmStep = 0; onRerender();
        }));
        wireVMControls($(prefix + '-vm-trace-wrap'), vm, timerKey, () => state.vmStep, (next) => {
          state.vmStep = next;
          onRerender();
        });
      }
      body.querySelectorAll('[data-sv-vmtab]').forEach(b => b.addEventListener('click', () => {
        stopTraceTimer(timerKey);
        state.vmTab = b.dataset.svVmtab;
        onRerender();
      }));
      return true;
    }

    if (state.mode === 'endian') {
      const p = buildEndianPreset(state);
      const op = state.op || p.defaultOp;
      const offset = state.offset !== undefined ? state.offset : p.defaultOffset;
      const endian = state.endian || p.endian;
      const res = I.executeMemOp({ op, baseAddr: p.baseAddr, bytes: p.bytes, regS0: p.regS0, offset, endian });
      const offOpts = Array.from({ length: p.bytes.length }, (_, i) => `<option value="${i}" ${offset === i ? 'selected' : ''}>+${i}</option>`).join('');

      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          ${['lb', 'lbu', 'lh', 'lhu', 'lw'].map(o => `<button class="btn btn-sm ${op===o?'btn-primary':''}" data-end-op="${o}">${o}</button>`).join('')}
          <button class="btn btn-sm btn-amber" data-end-flip>${endian==='big'?'Big-Endian':'Little-Endian'} ⇄</button>
          <label class="text-sm text-muted">offset:
            <select id="${prefix}-end-off" class="btn-sm">${offOpts}</select>
          </label>
          <span class="badge badge-cyan mono">$s0=${p.baseAddr >= 0x1000 ? I.hex32(p.regS0) : p.regS0}</span>
        </div>
        <div class="text-sm text-muted mb-1">${esc(p.name)}</div>
        ${renderByteMemoryGridHTML(p.baseAddr, p.bytes, res.accessedIndices)}
        ${res.ok
          ? `<div class="callout callout-emerald"><strong>${op} $t0, ${offset}($s0)</strong> ⇒ <code class="mono" style="font-size:15px">${res.resultHex}</code><div class="mt-2">${window.GeminiTutor.formatMarkdown(res.explanation)}</div></div>`
          : `<div class="callout callout-rose"><strong>⛔ LỖI:</strong> ${window.GeminiTutor.formatMarkdown(res.error)}</div>`}
      `;
      body.querySelectorAll('[data-end-op]').forEach(b => b.addEventListener('click', () => { state.op = b.dataset.endOp; onRerender(); }));
      body.querySelector('[data-end-flip]')?.addEventListener('click', () => { state.endian = endian === 'big' ? 'little' : 'big'; onRerender(); });
      $(prefix + '-end-off')?.addEventListener('change', (e) => { state.offset = Number(e.target.value) || 0; onRerender(); });
      return true;
    }

    if (state.mode === 'stack') {
      const steps = I.STACK_SCENARIOS.exam201_jal.steps;
      const idx = Math.max(0, Math.min(steps.length - 1, state.stackStep ?? 0));
      const cur = steps[idx];
      body.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
          <span class="badge badge-violet">Stack &amp; jal / jr $ra</span>
          <div class="flex flex-wrap gap-2 items-center">
            <button class="btn btn-sm" data-stk-prev ${idx<=0?'disabled':''}>◀</button>
            <span class="badge badge-cyan">${idx+1}/${steps.length}</span>
            <button class="btn btn-sm" data-stk-next ${idx>=steps.length-1?'disabled':''}>▶</button>
          </div>
        </div>
        <div class="metrics-row">
          <div class="metric-card"><div class="metric-label">PC → Next PC</div><div class="metric-value" style="font-size:13px;color:var(--cyan)">${cur.pc} → ${cur.nextPC}</div></div>
          <div class="metric-card"><div class="metric-label">$ra</div><div class="metric-value" style="font-size:13px;color:var(--amber)">${cur.ra}</div></div>
          <div class="metric-card"><div class="metric-label">$sp</div><div class="metric-value" style="font-size:13px;color:var(--emerald)">${cur.sp}</div></div>
        </div>
        <div class="callout"><strong class="mono">${esc(cur.inst)}</strong><div class="mt-2">${window.GeminiTutor.formatMarkdown(cur.note)}</div></div>
      `;
      body.querySelector('[data-stk-prev]')?.addEventListener('click', () => { state.stackStep = idx - 1; onRerender(); });
      body.querySelector('[data-stk-next]')?.addEventListener('click', () => { state.stackStep = idx + 1; onRerender(); });
      return true;
    }

    if (state.mode === 'ieee754') {
      const prec = state.precision || 32;
      const decVal = state.decimal !== undefined ? state.decimal : (state.value !== undefined ? Number(state.value) : 12.625);
      const info = state.hex ? A.hexToIEEE754(state.hex, prec) : A.decimalToIEEE754(decVal, prec);
      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          <input type="text" id="${prefix}-fp-hex" value="${info.hex}" style="width:185px;font-family:var(--font-mono)">
          <button class="btn btn-primary btn-sm" id="${prefix}-fp-go">Giải mã Hex</button>
          <button class="btn btn-sm" data-fp-q="0x40C80000" data-fp-p="32">0x40C80000</button>
          <button class="btn btn-sm" data-fp-q="0x414A0000" data-fp-p="32">12.625</button>
          <button class="btn btn-sm" data-fp-q="0x41A00000" data-fp-p="32">20.0</button>
          <button class="btn btn-sm" data-fp-q="0x7FFF7FFF7FFF7FFF" data-fp-p="64">NaN 64b</button>
        </div>
        ${renderIEEE754HTML(info)}
      `;
      $(prefix + '-fp-go')?.addEventListener('click', () => { state.hex = $(prefix + '-fp-hex').value; onRerender(); });
      body.querySelectorAll('[data-fp-q]').forEach(b => b.addEventListener('click', () => {
        state.hex = b.dataset.fpQ; state.precision = Number(b.dataset.fpP); onRerender();
      }));
      return true;
    }

    if (state.mode === 'arith') {
      const aVal = state.a ?? 80;
      const bVal = state.b ?? 60;
      const opVal = state.op || 'add';
      const bitsVal = state.bits || 8;
      const r = A.analyzeIntegerArith(aVal, bVal, opVal, bitsVal);
      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          <button class="btn btn-sm ${aVal===80&&bVal===60&&opVal==='add'?'btn-primary':''}" data-ar-q="80,60,add,8">(+80) + (+60) Tràn số</button>
          <button class="btn btn-sm ${aVal===-90&&bVal===-40&&opVal==='sub'?'btn-primary':''}" data-ar-q="-90,-40,sub,8">(−90) − (−40) An toàn</button>
          <button class="btn btn-sm ${aVal===-80&&bVal===-60&&opVal==='add'?'btn-primary':''}" data-ar-q="-80,-60,add,8">(−80) + (−60) Tràn âm</button>
          <button class="btn btn-sm ${aVal===7&&bVal===2&&opVal==='add'?'btn-primary':''}" data-ar-q="7,2,add,8">div 7, 2 (HI/LO)</button>
        </div>
        <div class="callout ${r.overflow ? 'callout-rose' : 'callout-emerald'} mb-2">
          <strong>Phép tính ${r.aS} ${r.op === 'add' ? '+' : '−'} ${r.bS} (${r.bits}-bit bù 2):</strong>
          <div class="mono mt-1"><code>${r.aBin} ${r.op === 'add' ? '+' : '−'} ${r.bBin} = ${r.resBin}</code></div>
          <div class="mt-1">Giá trị lưu được: <strong>${r.wrappedResult}</strong> · Kết quả toán học đúng: <strong>${r.trueResult}</strong></div>
          <div class="mt-1"><strong>${esc(r.reason)}</strong></div>
        </div>
        <div class="metrics-row">
          <div class="metric-card"><div class="metric-label">div ${aVal}, ${bVal} → LO (Thương)</div><div class="metric-value" style="color:var(--cyan)">${r.div.lo}</div><div class="metric-sub">Lấy bằng <code>mflo</code></div></div>
          <div class="metric-card"><div class="metric-label">div ${aVal}, ${bVal} → HI (Số dư)</div><div class="metric-value" style="color:var(--amber)">${r.div.hi}</div><div class="metric-sub">Lấy bằng <code>mfhi</code></div></div>
          <div class="metric-card"><div class="metric-label">mult → Tích 64-bit</div><div class="metric-value" style="color:var(--emerald)">${r.mult.prod64}</div></div>
        </div>
      `;
      body.querySelectorAll('[data-ar-q]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [a, b, op, bits] = btn.dataset.arQ.split(',');
          state.a = Number(a); state.b = Number(b); state.op = op; state.bits = Number(bits);
          onRerender();
        });
      });
      return true;
    }

    if (state.mode === 'amdahl') {
      const p = A.PERF_PRESETS[state.preset] || A.PERF_PRESETS.exam201_2002;
      const res = A.calculateCPUPerf(p);
      body.innerHTML = `
        <div class="callout mb-2"><strong>Bài toán:</strong> ${esc(p.name)}</div>
        ${renderCPUPerfHTML(res)}
      `;
      return true;
    }

    if (state.mode === 'cs-decoder' || state.mode === 'chip-select') {
      const addrIn = state.csAddr ?? state.addr ?? '15128';
      const presetIn = state.csPreset ?? state.preset ?? 'standard_16b';
      const cs = C.decodeChipSelect(addrIn, presetIn);
      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          <input type="text" id="${prefix}-cs-in" value="${esc(addrIn)}" style="width:110px" class="mono">
          <select id="${prefix}-cs-preset" class="btn-sm">
            <option value="standard_16b" ${presetIn==='standard_16b'?'selected':''}>Chuẩn 4×16KiB</option>
            <option value="exam151_overlap" ${presetIn==='exam151_overlap'?'selected':''}>Đề 151 (8/8/32KiB)</option>
            <option value="exam1922_74139" ${presetIn==='exam1922_74139'?'selected':''}>Đề 182/1922 (74139+7408)</option>
            <option value="exam202_74139" ${presetIn==='exam202_74139'?'selected':''}>Đề 202 (A17,A15 Aliasing)</option>
          </select>
          <button class="btn btn-primary btn-sm" id="${prefix}-cs-go">Giải mã CS</button>
        </div>
        ${renderCSDecoderHTML(cs)}
      `;
      $(prefix + '-cs-go')?.addEventListener('click', () => { state.csAddr = $(prefix + '-cs-in').value; onRerender(); });
      $(prefix + '-cs-preset')?.addEventListener('change', (e) => { state.csPreset = e.target.value; onRerender(); });
      return true;
    }

    if (state.mode === 'banks') {
      const bkAddr = state.bankAddr ?? state.addr ?? '0x0FE12C3D';
      const bkBus = state.busBits ?? state.busWidth ?? 32;
      const mb = C.analyzeMemoryBanks(bkAddr, bkBus);
      body.innerHTML = `
        <div class="flex flex-wrap gap-2 mb-2 items-center">
          <button class="btn btn-sm ${mb.busBits===32?'btn-primary':''}" data-bk-bus="32">Bus 32-bit (4 Banks)</button>
          <button class="btn btn-sm ${mb.busBits===64?'btn-primary':''}" data-bk-bus="64">Bus 64-bit (8 Banks)</button>
        </div>
        ${renderBanksHTML(mb)}
      `;
      body.querySelectorAll('[data-bk-bus]').forEach(b => b.addEventListener('click', () => { state.busBits = Number(b.dataset.bkBus); onRerender(); }));
      return true;
    }

    if (state.mode === 'mult-hw') {
      const a = state.a ?? 2, b = state.b ?? 3, hwMode = state.hwMode || 'mul';
      const res = hwMode === 'div'
        ? A.simulateRestoringDivision(a, b, 4)
        : (hwMode === 'booth' ? A.simulateBoothMultiply(a, b, 4) : A.simulateShiftAddMultiply(a, b, 4));
      const timerKey = `${prefix}-hw-trace`;
      state.hwStep = Math.max(0, Math.min(Math.max(0, res.steps.length - 1), state.hwStep ?? 0));
      body.innerHTML = `<div id="${prefix}-hw-trace-wrap">${renderMultDivHWHTML(a, b, hwMode, state.hwStep, { timerKey })}</div>`;
      wireHWControls($(prefix + '-hw-trace-wrap'), res.steps.length, timerKey, () => state.hwStep, (next) => {
        state.hwStep = next;
        onRerender();
      });
      return true;
    }

    if (state.mode === 'fp-arith') {
      const fa = state.fpA ?? state.a ?? 1.5;
      const fb = state.fpB ?? state.b ?? 0.75;
      const fop = state.fpOp ?? state.op ?? 'add';
      const res = A.simulateIEEE754AddSub(fa, fb, fop);
      const timerKey = `${prefix}-fpa-trace`;
      state.fpStep = Math.max(0, Math.min(res.steps.length - 1, state.fpStep ?? 0));
      body.innerHTML = `<div id="${prefix}-fpa-trace-wrap">${renderFPAddSubHTML(res, state.fpStep, { timerKey })}</div>`;
      wireFPAddSubControls($(prefix + '-fpa-trace-wrap'), res.steps.length, timerKey, () => state.fpStep, (next) => {
        state.fpStep = next;
        onRerender();
      });
      return true;
    }

    return false;
  }

  function renderBanksHTML(mb) {
    const banks = [];
    for (let b = 0; b < mb.numBanks; b++) {
      const active = b === mb.bankIdx;
      banks.push(`<div style="padding:8px;border-radius:8px;text-align:center;font-family:var(--font-mono);background:${active?'var(--emerald-dim)':'var(--bg-input)'};border:2px solid ${active?'var(--emerald)':'var(--border)'}"><div style="font-size:10px;color:var(--text-secondary)">Bank ${b}</div><div style="font-weight:800;color:${active?'var(--emerald)':'var(--text-muted)'}">${active ? '★ CHỌN' : '—'}</div></div>`);
    }
    const showRows = Math.max(1, Math.min(5, Math.max(mb.rows || 4, (mb.i || 0) + 1)));
    const showCols = Math.max(1, Math.min(8, Math.max(mb.cols || 4, (mb.j || 0) + 1)));
    const baseNum = parseInt(String(mb.base2DHex || '0x10018000').replace(/^0x/i, ''), 16) >>> 0;
    const bankCols = ['#38bdf8', '#10b981', '#f59e0b', '#a78bfa', '#fb7185', '#22d3ee', '#84cc16', '#f97316'];
    let gridCells = '';
    for (let r = 0; r < showRows; r++) {
      for (let c = 0; c < showCols; c++) {
        const byteOff = (r * (mb.cols || showCols) + c) * 4;
        const elAddr = (baseNum + byteOff) >>> 0;
        const bkStart = elAddr % mb.numBanks;
        const bkEnd = (bkStart + 3) % mb.numBanks;
        const bkLabel = mb.numBanks === 4 ? 'Bk 0–3' : `Bk ${bkStart}–${bkEnd}`;
        const colIdx = mb.numBanks === 4 ? (r % 4) : (bkStart === 0 ? 0 : 2);
        const isT = r === mb.i && c === mb.j;
        gridCells += `<div class="bank-2d-cell ${isT ? 'is-target' : ''}" style="border-top:2px solid ${bankCols[colIdx]}" title="B[${r},${c}] @ 0x${elAddr.toString(16).toUpperCase()} (${bkLabel})">
          <div>${isT ? '★ ' : ''}B[${r},${c}]</div>
          <div style="color:${bankCols[colIdx]};font-weight:700">+0x${byteOff.toString(16).toUpperCase()} · ${bkLabel}</div>
        </div>`;
      }
    }
    return `
      <div class="callout">
        <strong>Địa chỉ:</strong> <code class="mono">${mb.addrHex}</code> (chữ số cuối <code>${mb.lastHexDigit}</code>) với Bus <strong>${mb.busBits}-bit</strong> (${mb.numBanks} băng nhớ) ⇒ <code>${mb.addr} mod ${mb.numBanks} = <strong>Bank ${mb.bankIdx}</strong></code> (dòng/offset nội chip = <code>⌊${mb.addr}/${mb.numBanks}⌋ = ${Math.floor(mb.addr / mb.numBanks)}</code>).<br>
        <strong>Mảng 2D B[${mb.i}, ${mb.j}]</strong> (${mb.cols} cột × 4 byte, gốc <code>${mb.base2DHex}</code>): <code>${mb.base2DHex} + (${mb.i}×${mb.cols} + ${mb.j})×4 = <strong>${mb.addr2DHex}</strong></code>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${mb.numBanks},1fr);gap:6px;margin-top:8px">${banks.join('')}</div>
      <div class="fw-700 text-sm mt-3">Lưới ánh xạ mảng 2D Row-Major B[r, c] → Memory Bank (★ = phần tử đang truy cập):</div>
      <div class="bank-2d-grid" style="grid-template-columns:repeat(${showCols},minmax(44px,1fr))">${gridCells}</div>
    `;
  }

  function renderCSDecoderHTML(cs) {
    const inputs = cs.inputs || [{ name: 'A15', val: cs.a15 }, { name: 'A14', val: cs.a14 }];
    const inH = Math.max(96, cs.chips.length * 28 + 20);
    const inSvg = inputs.map((inp, idx) => {
      const y = 26 + idx * 28;
      const col = inp.val ? '#10b981' : '#64748b';
      return `
        <rect x="6" y="${y - 11}" width="72" height="22" rx="6" fill="${inp.val ? 'var(--emerald-dim)' : 'var(--bg-elevated)'}" stroke="${col}" stroke-width="1.5"/>
        <text x="42" y="${y + 4}" text-anchor="middle" fill="${col}" font-size="10.5" font-weight="800" font-family="var(--font-mono)">${esc(inp.name)}=${inp.val}</text>
        <line x1="78" y1="${y}" x2="152" y2="${y}" stroke="${col}" stroke-width="2"/>`;
    }).join('');
    const outSvg = cs.chips.map((ch, idx) => {
      const y = 24 + idx * 28;
      const col = ch.active ? '#10b981' : '#64748b';
      return `
        <line x1="286" y1="${y}" x2="344" y2="${y}" stroke="${col}" stroke-width="${ch.active ? '2.4' : '1.4'}" stroke-dasharray="${ch.active ? '' : '4 2'}"/>
        <rect x="346" y="${y - 11}" width="186" height="22" rx="6" fill="${ch.active ? 'var(--emerald-dim)' : 'var(--bg-elevated)'}" stroke="${col}" stroke-width="${ch.active ? '2' : '1.2'}"/>
        <text x="439" y="${y + 4}" text-anchor="middle" fill="${col}" font-size="10.2" font-weight="800" font-family="var(--font-mono)">${esc(ch.name)} (${ch.sizeKB}KiB) ${ch.active ? '★ ON' : 'OFF'}</text>`;
    }).join('');

    // Build proportional Memory Map Bar (showing Address Hole cleanly for exam151_overlap!)
    const segs = cs.preset === 'exam151_overlap'
      ? [
          { label: 'CS1 (8K)', pct: 12.5, active: cs.chips[0]?.active, hole: false },
          { label: 'CS2 (8K)', pct: 12.5, active: cs.chips[1]?.active, hole: false },
          { label: 'Vùng trống 16K', pct: 25, active: false, hole: true },
          { label: 'CS3 (32K)', pct: 50, active: cs.chips[2]?.active, hole: false }
        ]
      : cs.chips.map(ch => ({
          label: `${ch.name} (${ch.sizeKB}K)`,
          pct: Math.max(12, Math.round((ch.sizeKB / (cs.totalKB || 64)) * 100)),
          active: ch.active, hole: false
        }));

    return `
      <div class="callout callout-emerald mb-2">
        <strong>Địa chỉ ${cs.bitWidth || 16}-bit:</strong> <code class="mono">${cs.addr} = ${cs.hex}</code> = <code class="mono">${cs.bin16.replace(/(.{4})(?=.)/g, '$1_')}</code>
        (${inputs.map(i => `${i.name}=<strong>${i.val}</strong>`).join(', ')})<br>
        <strong>Chip tích cực:</strong> ${cs.activeChips.length ? cs.activeChips.map(x => `<span class="badge badge-emerald">${x}</span>`).join(' ') : '<span class="badge badge-rose">Không có chip nào (Address Hole!)</span>'}
        ${cs.holeNote ? `<div class="text-sm mt-1" style="color:var(--amber)">💡 ${esc(cs.holeNote)}</div>` : ''}
      </div>
      <div class="viz-svg-card">
        <div class="fw-700 text-sm mb-1">Sơ đồ Mạch giải mã địa chỉ (Address Decoder Gate Flow):</div>
        <svg viewBox="0 0 540 ${inH}" role="img" aria-label="Sơ đồ mạch giải mã Chip Select">
          ${inSvg}
          <rect x="152" y="10" width="134" height="${inH - 20}" rx="10" fill="var(--cyan-dim)" stroke="var(--cyan)" stroke-width="1.8"/>
          <text x="219" y="${Math.round(inH / 2) - 4}" text-anchor="middle" fill="var(--cyan)" font-size="11.5" font-weight="800">Address Decoder</text>
          <text x="219" y="${Math.round(inH / 2) + 12}" text-anchor="middle" fill="var(--text-secondary)" font-size="9.5" font-family="var(--font-mono)">NOT / AND / 74139</text>
          ${outSvg}
        </svg>
        <div class="cs-map-bar">
          ${segs.map(sg => `<div class="cs-map-seg ${sg.active ? 'is-active' : (sg.hole ? 'is-hole' : '')}" style="flex:${sg.pct}" title="${esc(sg.label)}">${esc(sg.label)}</div>`).join('')}
        </div>
      </div>
      <table class="data-table mono text-sm">
        <thead><tr><th>Tín hiệu</th><th>Điều kiện bit cao</th><th>Không gian địa chỉ</th><th>Kích thước</th><th>Trạng thái</th></tr></thead>
        <tbody>
          ${cs.chips.map(ch => `
            <tr style="${ch.active?'background:var(--emerald-dim)':''}">
              <td><strong>${ch.name}</strong></td>
              <td>${ch.rule}</td>
              <td>${ch.range}</td>
              <td>${ch.sizeKB} KiB</td>
              <td><span class="badge ${ch.active?'badge-emerald':'badge-rose'}">${ch.active?'TÍCH CỰC (Active)':'Tắt'}</span></td>
            </tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  function renderMultDivHWHTML(a, b, mode, stepIdx = 0, opts = {}) {
    const isDiv = mode === 'div';
    const isBooth = mode === 'booth';
    const d = isDiv
      ? A.simulateRestoringDivision(a, b, 4)
      : (isBooth ? A.simulateBoothMultiply(a, b, 4) : A.simulateShiftAddMultiply(a, b, 4));
    const total = d.steps.length;
    const idx = Math.max(0, Math.min(total - 1, stepIdx ?? 0));
    const cur = d.steps[idx];
    const isPlaying = !!(opts.timerKey && traceTimers.has(opts.timerKey));
    const stepLabel = cur.iter === 0 ? `Khởi tạo (0/${total - 1})` : `Vòng ${cur.iter}/${total - 1}`;

    const navBar = `
      <div class="step-trace-bar">
        <div class="step-trace-nav">
          <button class="btn btn-sm" data-hw-first ${idx <= 0 ? 'disabled' : ''}>⏮</button>
          <button class="btn btn-sm" data-hw-prev ${idx <= 0 ? 'disabled' : ''}>◀</button>
          <span class="badge badge-cyan mono">${stepLabel}</span>
          <button class="btn btn-sm" data-hw-next ${idx >= total - 1 ? 'disabled' : ''}>▶</button>
          <button class="btn btn-sm" data-hw-last ${idx >= total - 1 ? 'disabled' : ''}>⏭</button>
          <button class="btn btn-sm ${isPlaying ? 'btn-amber' : 'btn-primary'}" data-hw-play>${isPlaying ? '⏸ Dừng' : '▶ Tự chạy'}</button>
        </div>
        <span class="text-sm text-muted">Nhấn dòng bất kỳ để nhảy vòng lặp</span>
      </div>`;

    if (isBooth) {
      return `
        <div class="callout mb-2"><strong>Thuật toán Booth có dấu (4-bit Bù 2, [−8..+7]):</strong> <code>(${d.a}) × (${d.b})</code> = <strong>${d.result}</strong> (<code>${d.resultBin}₂</code>) · Quy tắc: <code>10 → A−M</code>, <code>01 → A+M</code>, <code>00/11 → chỉ ASR</code></div>
        ${navBar}
        <div class="step-trace-callout">
          <strong>${stepLabel}</strong> <span class="badge badge-violet">${cur.op} (${cur.pair})</span>: ${esc(cur.action)}<br>
          <span class="mono text-sm">A(5b) = <strong style="color:var(--cyan)">${cur.aBin}</strong> · Q(4b) = <strong style="color:var(--emerald)">${cur.qBin}</strong> · Q₋₁ = <strong style="color:var(--amber)">${cur.qm1}</strong></span>
        </div>
        <div class="trace-scroll-wrap" style="max-height:220px;overflow-y:auto">
          <table class="data-table mono text-sm trace-clickable-table">
            <thead><tr><th>Vòng</th><th>(Q₀,Q₋₁)</th><th>Thao tác Booth</th><th>A (5b)</th><th>Q (4b)</th><th>Q₋₁</th></tr></thead>
            <tbody>
              ${d.steps.map((s, i) => `<tr data-hw-step="${i}" class="${i === idx ? 'trace-row-active' : (i > idx ? 'trace-row-future' : '')}"><td>${s.iter}</td><td><strong>${s.pair}</strong></td><td style="font-family:var(--font-sans)">${esc(s.action)}</td><td style="color:var(--cyan)">${s.aBin}</td><td style="color:var(--emerald)">${s.qBin}</td><td style="color:var(--amber)">${s.qm1}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (isDiv) {
      return `
        <div class="callout mb-2"><strong>Restoring Division (4-bit):</strong> <code>${d.dividend} ÷ ${d.divisor}</code> ⇒ Thương <strong>Q = ${d.quotient}</strong>, Số dư <strong>R = ${d.remainder}</strong></div>
        ${navBar}
        <div class="step-trace-callout">
          <strong>${stepLabel}:</strong> ${esc(cur.action)}<br>
          <span class="mono text-sm">Quotient = <strong style="color:var(--emerald)">${cur.quotientBin}</strong> · Divisor = <strong>${cur.divisorBin}</strong> · Remainder = <strong style="color:var(--cyan)">${cur.remBin} (${cur.remVal})</strong></span>
        </div>
        <div class="trace-scroll-wrap" style="max-height:220px;overflow-y:auto">
          <table class="data-table mono text-sm trace-clickable-table">
            <thead><tr><th>Vòng</th><th>Thao tác phần cứng</th><th>Quotient</th><th>Divisor (8b)</th><th>Remainder (8b)</th></tr></thead>
            <tbody>
              ${d.steps.map((s, i) => `<tr data-hw-step="${i}" class="${i === idx ? 'trace-row-active' : (i > idx ? 'trace-row-future' : '')}"><td>${s.iter}</td><td style="font-family:var(--font-sans)">${esc(s.action)}</td><td style="color:var(--emerald)">${s.quotientBin}</td><td>${s.divisorBin}</td><td style="color:var(--cyan)">${s.remBin} (${s.remVal})</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    return `
      <div class="callout mb-2"><strong>Shift-Add Multiplier (4-bit, Ch3 Slide 7–9):</strong> <code>${d.a} × ${d.b}</code> = <strong>${d.result}</strong> (<code>${d.resultBin}₂</code>)</div>
      ${navBar}
      <div class="step-trace-callout">
        <strong>${stepLabel}:</strong> ${esc(cur.action)}<br>
        <span class="mono text-sm">Mplier = <strong style="color:var(--amber)">${cur.mplierBin}</strong> · Mcand = <strong>${cur.mcandBin}</strong> · Product = <strong style="color:var(--emerald)">${cur.productBin} (${cur.productDec})</strong></span>
      </div>
      <div class="trace-scroll-wrap" style="max-height:220px;overflow-y:auto">
        <table class="data-table mono text-sm trace-clickable-table">
          <thead><tr><th>Vòng</th><th>Thao tác phần cứng</th><th>Mplier</th><th>Mcand (8b)</th><th>Product (8b)</th></tr></thead>
          <tbody>
            ${d.steps.map((s, i) => `<tr data-hw-step="${i}" class="${i === idx ? 'trace-row-active' : (i > idx ? 'trace-row-future' : '')}"><td>${s.iter}</td><td style="font-family:var(--font-sans)">${esc(s.action)}</td><td style="color:var(--amber)">${s.mplierBin}</td><td>${s.mcandBin}</td><td style="color:var(--emerald)">${s.productBin} (${s.productDec})</td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function wireHWControls(container, total, timerKey, getIdx, onStep) {
    if (!container || !total) return;
    container.querySelector('[data-hw-first]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(0); });
    container.querySelector('[data-hw-prev]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.max(0, getIdx() - 1)); });
    container.querySelector('[data-hw-next]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(Math.min(total - 1, getIdx() + 1)); });
    container.querySelector('[data-hw-last]')?.addEventListener('click', () => { stopTraceTimer(timerKey); onStep(total - 1); });
    container.querySelector('[data-hw-play]')?.addEventListener('click', () => {
      toggleTraceTimer(timerKey, total, getIdx, onStep, 1200);
    });
    container.querySelectorAll('[data-hw-step]').forEach(tr => {
      tr.addEventListener('click', () => {
        stopTraceTimer(timerKey);
        onStep(Number(tr.dataset.hwStep) || 0);
      });
    });
    scrollActiveRow(container);
  }

  function getSideModeSummary(state) {
    if (!state) return null;
    if (state.mode === 'cache') {
      const cfg = {
        addrBits: state.addrBits || 32,
        cacheSizeBytes: state.cacheSizeBytes || 131072,
        blockSizeBytes: state.blockSizeBytes || 32,
        accessUnitBytes: state.accessUnitBytes || 1,
        addrIsByteSpace: !!state.addrIsByteSpace,
        mapping: state.mapping || '4-way',
        writePolicy: state.writePolicy || 'write-through'
      };
      const geom = C.computeCacheGeometry(cfg);
      const split = C.splitAddress(state.sampleAddr || '19012021', geom);
      const trace = C.simulateCacheTrace(cfg, state.traceAddrs || '100, 104, 112, 160, 164', state.replacement || 'LRU');
      return {
        badge: `Cache ${geom.mapping} • Tag=${geom.tagBits}/Idx=${geom.indexBits}/Off=${geom.offsetBits} • Hit=${trace.hitRate}%`,
        summary: `Chế độ: Cache Mapping & Hit/Miss (${geom.mapping}, ${geom.cacheSizeBytes}B, Block=${geom.blockSizeBytes}B, Unit=${geom.accessUnitBytes}B, ${geom.writePolicy}).\nHình học: ${geom.numBlocks} blocks, ${geom.numSets} sets; Tag=${geom.tagBits}b, Index=${geom.indexBits}b, Offset=${geom.offsetBits}b; Tổng phần cứng=${geom.totalBits} bits (${geom.totalKbits} Kbit).\nĐịa chỉ tách mẫu (${split.hex} / ${split.addr}): Tag=${split.tag}, Index(Set)=${split.index}, Offset=${split.offset}.\nTrace (${trace.replacement}): ${trace.hits}/${trace.total} Hit (${trace.hitRate}%), Miss=${trace.misses}.`
      };
    }
    if (state.mode === 'cache-perf') {
      const params = C.CACHE_PERF_PRESETS[state.preset] || C.CACHE_PERF_PRESETS.exam201_clc;
      const res = C.calculateCachePerf(params);
      return {
        badge: `Cache Perf • L1 CPI=${res.cpiL1Only} · L1+L2=${res.cpiWithL2}`,
        summary: `Chế độ: Hiệu suất Cache L1/L2 & AMAT (${params.name}).\nMissPenalty=${res.missPenaltyCycles} CC, CombinedMiss=${res.combinedMissPerInst}, CPI không Cache=${res.cpiNoCache}, CPI L1=${res.cpiL1Only}, CPI L1+L2=${res.cpiWithL2}, AMAT L1=${res.amatL1}, Speedup L2 vs L1=${res.speedupL2vsL1}x.`
      };
    }
    if (state.mode === 'vm') {
      const vm = C.simulatePageReplacement(state.pages || '7,0,1,2,0,3,0,4,2,3,0,3', state.frames || 3, state.algo || 'LRU');
      return {
        badge: `Virtual Memory (${vm.algo}) • Faults=${vm.faults}/${vm.total}`,
        summary: `Chế độ: Virtual Memory & Thay trang (${vm.algo}, ${vm.numFrames} khung trang).\nChuỗi trang: ${state.pages || '7,0,1,2,0,3,0,4,2,3,0,3'}.\nKết quả: Page Faults=${vm.faults}/${vm.total} (${vm.faultRate}%), Hits=${vm.hits} (${vm.hitRate}%).`
      };
    }
    if (state.mode === 'endian') {
      const p = buildEndianPreset(state);
      const op = state.op || p.defaultOp;
      const offset = state.offset !== undefined ? state.offset : p.defaultOffset;
      const endian = state.endian || p.endian;
      const res = I.executeMemOp({ op, baseAddr: p.baseAddr, bytes: p.bytes, regS0: p.regS0, offset, endian });
      return {
        badge: `Endian (${endian}) • ${op} ${offset}($s0) → ${res.ok ? res.resultHex : 'Alignment Error'}`,
        summary: `Chế độ: Bộ nhớ Byte & Endianness (${endian}-endian, preset=${p.name}).\nLệnh: ${op} $t0, ${offset}($s0) (với $s0=${I.hex32(p.regS0)}).\nKết quả: ${res.ok ? res.resultHex + ' (' + res.explanation + ')' : 'LỖI CĂN BIÊN: ' + res.error}`
      };
    }
    if (state.mode === 'stack') {
      const steps = I.STACK_SCENARIOS.exam201_jal.steps;
      const idx = Math.max(0, Math.min(steps.length - 1, state.stackStep ?? 0));
      const cur = steps[idx];
      return {
        badge: `Stack & jal/jr • Bước ${idx + 1}/${steps.length} (${cur.inst})`,
        summary: `Chế độ: Ngăn xếp ($sp) & Gọi hàm (jal / jr $ra).\nBước ${idx + 1}/${steps.length}: lệnh "${cur.inst}".\nPC=${cur.pc} -> NextPC=${cur.nextPC}, $ra=${cur.ra}, $sp=${cur.sp}.\nGhi chú: ${cur.note}`
      };
    }
    if (state.mode === 'ieee754') {
      const prec = state.precision || 32;
      const decVal = state.decimal !== undefined ? state.decimal : (state.value !== undefined ? Number(state.value) : 12.625);
      const info = state.hex ? A.hexToIEEE754(state.hex, prec) : A.decimalToIEEE754(decVal, prec);
      return {
        badge: `IEEE 754 (${info.precision}b) • ${info.hex} = ${info.valueStr}`,
        summary: `Chế độ: Số thực IEEE 754 (${info.precision}-bit).\nHex=${info.hex}, Sign=${info.signBit}, Exp=${info.expStr} (raw=${info.expRaw}, unbiased=${info.expUnbiased}), Frac=${info.fracStr}.\nPhân loại: ${info.category}, Giá trị=${info.valueStr}, Công thức=${info.formula}, Đổi dấu=${info.flippedHex}.`
      };
    }
    if (state.mode === 'arith') {
      const a = state.a ?? 7, b = state.b ?? 2, op = state.op || 'add';
      const r = A.analyzeIntegerArith(a, b, op, state.bits || 8);
      return {
        badge: `Số học MIPS • div(${a},${b}): LO=${r.div.lo}, HI=${r.div.hi}`,
        summary: `Chế độ: Số học nguyên MIPS (a=${a}, b=${b}, op=${op}).\nLệnh div ${a}, ${b}: Thương LO=${r.div.lo}, Số dư HI=${r.div.hi}; mult -> 64-bit=${r.mult.prod64}; Overflow=${r.overflow ? 'CÓ' : 'KHÔNG'}.`
      };
    }
    if (state.mode === 'amdahl') {
      const p = A.PERF_PRESETS[state.preset] || A.PERF_PRESETS.exam201_2002;
      const res = A.calculateCPUPerf(p);
      return {
        badge: `Hiệu suất & Amdahl • AvgCPI=${res.avgCPI} @ ${res.freqGHz}GHz`,
        summary: `Chế độ: Hiệu suất CPU & Định luật Amdahl (${p.name}).\nTổng IC=${res.totalIC}, f=${res.freqGHz}GHz, AvgCPI=${res.avgCPI}, Tổng chu kỳ=${res.totalCycles}, ExecTime=${res.execTimeNs}ns, TargetSpeedup=${res.targetSpeedup}x (TargetAvgCPI=${res.targetNewAvgCPI}).`
      };
    }
    if (state.mode === 'cs-decoder' || state.mode === 'chip-select') {
      const cs = C.decodeChipSelect(state.csAddr ?? state.addr ?? '15128', state.csPreset ?? state.preset ?? 'standard_16b');
      return {
        badge: `Chip Select • ${cs.hex} → ${cs.activeChips.join(',') || 'None'}`,
        summary: `Chế độ: Giải mã địa chỉ Chip nhớ (CS1/CS2/CS3).\nĐịa chỉ=${cs.addr} (${cs.hex} = ${cs.bin16}, A15=${cs.a15}, A14=${cs.a14}, A13=${cs.a13}).\nChip tích cực: ${cs.activeChips.join(', ') || 'Không có'}.`
      };
    }
    if (state.mode === 'banks') {
      const mb = C.analyzeMemoryBanks(state.bankAddr ?? state.addr ?? '0x0FE12C3D', state.busBits ?? state.busWidth ?? 32);
      return {
        badge: `Memory Banks (${mb.busBits}b) • ${mb.addrHex} → Bank ${mb.bankIdx}`,
        summary: `Chế độ: Tổ chức Băng nhớ (Memory Banks, Bus ${mb.busBits}-bit = ${mb.numBanks} băng).\nĐịa chỉ ${mb.addrHex} -> Bank ${mb.bankIdx}; Mảng 2D B[${mb.i},${mb.j}] -> ${mb.addr2DHex}.`
      };
    }
    if (state.mode === 'mult-hw') {
      const a = state.a ?? 2, b = state.b ?? 3, hwMode = state.hwMode || 'mul';
      if (hwMode === 'div') {
        const d = A.simulateRestoringDivision(a, b, 4);
        return {
          badge: `Chia phục hồi • ${d.dividend} ÷ ${d.divisor} → Q=${d.quotient}, R=${d.remainder}`,
          summary: `Chế độ: Phần cứng Chia phục hồi 4-bit (${d.dividend} ÷ ${d.divisor}): Thương Q=${d.quotient}, Số dư R=${d.remainder} (${d.steps.length} bước).`
        };
      }
      if (hwMode === 'booth') {
        const bo = A.simulateBoothMultiply(a, b, 4);
        return {
          badge: `Booth có dấu • (${bo.a}) × (${bo.b}) = ${bo.result}`,
          summary: `Chế độ: Phần cứng Nhân có dấu Booth 4-bit ((${bo.a}) × (${bo.b}) = ${bo.result} = ${bo.resultBin}₂, ${bo.steps.length} bước).`
        };
      }
      const m = A.simulateShiftAddMultiply(a, b, 4);
      return {
        badge: `Nhân Shift-Add • ${m.a} × ${m.b} = ${m.result}`,
        summary: `Chế độ: Phần cứng Nhân dịch bit Shift-Add 4-bit (${m.a} × ${m.b} = ${m.result} = ${m.resultBin}₂, ${m.steps.length} bước).`
      };
    }
    if (state.mode === 'fp-arith') {
      const fa = state.fpA ?? state.a ?? 1.5, fb = state.fpB ?? state.b ?? 0.75, fop = state.fpOp ?? state.op ?? 'add';
      const r = A.simulateIEEE754AddSub(fa, fb, fop);
      return {
        badge: `IEEE 754 ${r.opSym} • ${r.a} ${r.opSym} ${r.b} = ${r.infoRes.valueStr}`,
        summary: `Chế độ: Phép toán IEEE 754 32-bit từng bước: ${r.a} ${r.opSym} ${r.b} = ${r.infoRes.valueStr} (${r.infoRes.hex}).`
      };
    }
    return null;
  }

  function initAll() {
    initCacheLab();
    initISALab();
    initIEEE754Lab();
    initPerfLab();
  }

  global.ExtendedLabsUI = {
    initAll,
    renderSideMode,
    getSideModeSummary,
    stopAllTimers,
    buildEndianPreset
  };
})(window);
