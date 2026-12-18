/* ==========================================================================
   Interactive 5-Stage MIPS Pipeline Renderer (Gantt Diagram + Pipeline SVG)
   Faithful to HCMUT Chapter 4 Slides 34–70
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ------------------------------------------------------------------------
     1. Multi-Cycle Pipeline Gantt Diagram (Clickable Clock Cycles!)
     ------------------------------------------------------------------------ */
  function renderPipelineGantt(container, simResult, selectedCC = 1, onSelectCycle = null) {
    if (!container) return;
    if (!simResult || simResult.totalCycles === 0) {
      container.innerHTML = `<div class="text-muted" style="padding:20px;text-align:center">Nhập mã hợp ngữ MIPS để chạy mô phỏng Pipeline.</div>`;
      return;
    }

    const totalCC = simResult.totalCycles;
    const ccClamped = Math.max(1, Math.min(totalCC, selectedCC));

    let html = `<table class="pipeline-table"><thead><tr><th style="text-align:left;min-width:190px;cursor:default">Lệnh MIPS</th>`;
    for (let c = 1; c <= totalCC; c++) {
      html += `<th class="${c === ccClamped ? 'cc-selected' : ''}" data-cc="${c}" title="Click để xem trạng thái phần cứng ở chu kỳ ${c}">CC${c}</th>`;
    }
    html += `</tr></thead><tbody>`;

    simResult.instructions.forEach((ins, idx) => {
      html += `<tr><td class="inst-col"><span style="color:var(--text-muted);margin-right:6px">I${idx + 1}.</span>${esc(ins.text)}</td>`;
      for (let c = 1; c <= totalCC; c++) {
        const cell = simResult.grid[idx][c];
        const colHL = c === ccClamped ? ' col-highlight' : '';
        if (!cell) {
          html += `<td data-cc="${c}" style="cursor:pointer"></td>`;
        } else {
          const st = cell.stage;
          const badge = (cell.fwdTags && cell.fwdTags.length > 0)
            ? `<span class="cell-FWD-TAG" title="Forwarding: ${esc(cell.fwdTags.join(', '))}">FWD</span>` : '';
          const title = cell.reason
            ? cell.reason
            : (cell.fwdTags && cell.fwdTags.length ? `EX nhận Forwarding: ${cell.fwdTags.join(', ')}` : `I${idx+1} ở giai đoạn ${st} tại CC${c}`);
          html += `<td class="pipe-cell cell-${st}${colHL}" data-cc="${c}" title="${esc(title)}">${st === 'STALL' ? 'STALL' : st}${badge}</td>`;
        }
      }
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;

    if (onSelectCycle) {
      container.querySelectorAll('[data-cc]').forEach(el => {
        el.addEventListener('click', () => {
          const cc = parseInt(el.getAttribute('data-cc'), 10);
          if (!isNaN(cc)) onSelectCycle(cc);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Single-Cycle Pipeline Hardware Datapath SVG (with Pipeline Registers,
        Forwarding Unit F1/F2 & Hazard Detection Unit!)
     ------------------------------------------------------------------------ */
  function renderPipelineDatapathSVG(container, simResult, selectedCC = 1) {
    if (!container) return;
    if (!simResult || !simResult.cycles || simResult.cycles.length === 0) {
      container.innerHTML = `<div class="text-muted" style="padding:24px;text-align:center">Chưa có dữ liệu chu kỳ Pipeline.</div>`;
      return;
    }

    const ccIdx = Math.max(0, Math.min(simResult.cycles.length - 1, selectedCC - 1));
    const cyc = simResult.cycles[ccIdx];
    const st = cyc.stages;
    const fa = cyc.ForwardA;
    const fb = cyc.ForwardB;
    const isStall = cyc.stall;
    const ac = cyc.activeControl;

    const labelIF = st.IF ? `I${st.IF.idx+1}: ${st.IF.text}` : (isStall ? '⏸ PC Frozen' : '—');
    const labelID = st.ID ? `I${st.ID.idx+1}: ${st.ID.text}` + (st.ID.stalled ? ' [STALL]' : '') : '—';
    const labelEX = st.EX ? `I${st.EX.idx+1}: ${st.EX.text}` : 'Bubble (NOP)';
    const labelMEM = st.MEM ? `I${st.MEM.idx+1}: ${st.MEM.text}` : 'Bubble (NOP)';
    const labelWB = st.WB ? `I${st.WB.idx+1}: ${st.WB.text}` : 'Bubble (NOP)';

    const exRs = st.EX ? `${st.EX.inst.rs}(${MIPSCore.regName(st.EX.inst.rs)})` : '—';
    const exRt = st.EX ? `${st.EX.inst.rt}(${MIPSCore.regName(st.EX.inst.rt)})` : '—';
    const exMemRd = st.MEM && st.MEM.inst.writeReg !== null ? `${st.MEM.inst.writeReg}(${MIPSCore.regName(st.MEM.inst.writeReg)})` : '—';
    const memWbRd = st.WB && st.WB.inst.writeReg !== null ? `${st.WB.inst.writeReg}(${MIPSCore.regName(st.WB.inst.writeReg)})` : '—';

    const fwdExActive = (fa === '10' || fb === '10');
    const fwdMemActive = (fa === '01' || fb === '01');

    const svg = `
<svg viewBox="0 0 1140 500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="p-arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
    <marker id="p-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
    <marker id="p-arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/>
    </marker>
  </defs>

  <!-- Top Stage Instruction Banners -->
  <g>
    <rect x="14" y="10" width="182" height="44" rx="8" fill="rgba(56,189,248,0.14)" stroke="#38bdf8"/>
    <text x="105" y="26" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="800" font-family="monospace">IF STAGE (CC${cyc.cc})</text>
    <text x="105" y="43" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700" font-family="monospace">${esc(labelIF.slice(0,22))}</text>

    <rect x="234" y="10" width="214" height="44" rx="8" fill="${isStall?'rgba(244,63,94,0.18)':'rgba(167,139,250,0.14)'}" stroke="${isStall?'#f43f5e':'#a78bfa'}"/>
    <text x="341" y="26" text-anchor="middle" fill="${isStall?'#fb7185':'#a78bfa'}" font-size="10" font-weight="800" font-family="monospace">ID STAGE ${isStall?'(STALLED!)':''}</text>
    <text x="341" y="43" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700" font-family="monospace">${esc(labelID.slice(0,26))}</text>

    <rect x="486" y="10" width="224" height="44" rx="8" fill="rgba(245,158,11,0.14)" stroke="#f59e0b"/>
    <text x="598" y="26" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="800" font-family="monospace">EX STAGE</text>
    <text x="598" y="43" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700" font-family="monospace">${esc(labelEX.slice(0,26))}</text>

    <rect x="748" y="10" width="194" height="44" rx="8" fill="rgba(16,185,129,0.14)" stroke="#10b981"/>
    <text x="845" y="26" text-anchor="middle" fill="#34d399" font-size="10" font-weight="800" font-family="monospace">MEM STAGE</text>
    <text x="845" y="43" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700" font-family="monospace">${esc(labelMEM.slice(0,23))}</text>

    <rect x="966" y="10" width="164" height="44" rx="8" fill="rgba(236,72,153,0.14)" stroke="#ec4899"/>
    <text x="1048" y="26" text-anchor="middle" fill="#f472b6" font-size="10" font-weight="800" font-family="monospace">WB STAGE</text>
    <text x="1048" y="43" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700" font-family="monospace">${esc(labelWB.slice(0,22))}</text>
  </g>

  <!-- ================== HAZARD DETECTION UNIT (TOP) ================== -->
  <g>
    <rect x="262" y="68" width="166" height="42" rx="7" fill="${isStall?'rgba(244,63,94,0.22)':'#182235'}" stroke="${isStall?'#f43f5e':'#334155'}" stroke-width="${isStall?2.2:1.4}"/>
    <text x="345" y="85" text-anchor="middle" fill="${isStall?'#fb7185':'#94a3b8'}" font-size="10" font-weight="800">Hazard Detection Unit</text>
    <text x="345" y="101" text-anchor="middle" fill="${isStall?'#fda4af':'#64748b'}" font-size="9" font-family="monospace">PCWrite=${cyc.PCWrite} | IF/ID.W=${cyc.IFIDWrite}</text>
    ${isStall ? `<path d="M 262 89 L 44 89 L 44 196" class="hw-wire" style="stroke:#f43f5e;stroke-width:2.4;stroke-dasharray:5 3" marker-end="url(#p-arr-rose)"/>` : ''}
    ${isStall ? `<path d="M 262 96 L 214 96 L 214 134" class="hw-wire" style="stroke:#f43f5e;stroke-width:2.4;stroke-dasharray:5 3" marker-end="url(#p-arr-rose)"/>` : ''}
  </g>

  <!-- ================== PIPELINE REGISTERS (4 VERTICAL BARS) ================== -->
  <!-- IF/ID -->
  <rect x="202" y="134" width="26" height="240" rx="6" fill="#1e293b" stroke="${isStall?'#f43f5e':'#38bdf8'}" stroke-width="2.2"/>
  <text x="215" y="254" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800" font-family="monospace" transform="rotate(-90 215 254)">IF / ID</text>

  <!-- ID/EX -->
  <rect x="454" y="114" width="28" height="260" rx="6" fill="#1e293b" stroke="#a78bfa" stroke-width="2.2"/>
  <rect x="456" y="116" width="24" height="22" rx="3" fill="rgba(236,72,153,0.28)"/>
  <text x="468" y="130" text-anchor="middle" fill="#f472b6" font-size="8.5" font-weight="800">WB</text>
  <rect x="456" y="140" width="24" height="22" rx="3" fill="rgba(16,185,129,0.28)"/>
  <text x="468" y="154" text-anchor="middle" fill="#34d399" font-size="8.5" font-weight="800">M</text>
  <rect x="456" y="164" width="24" height="22" rx="3" fill="rgba(245,158,11,0.28)"/>
  <text x="468" y="178" text-anchor="middle" fill="#fbbf24" font-size="8.5" font-weight="800">EX</text>
  <text x="468" y="280" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800" font-family="monospace" transform="rotate(-90 468 280)">ID / EX</text>

  <!-- EX/MEM -->
  <rect x="716" y="114" width="28" height="260" rx="6" fill="#1e293b" stroke="${fwdExActive?'#10b981':'#f59e0b'}" stroke-width="2.2"/>
  <rect x="718" y="116" width="24" height="22" rx="3" fill="rgba(236,72,153,0.28)"/>
  <text x="730" y="130" text-anchor="middle" fill="#f472b6" font-size="8.5" font-weight="800">WB</text>
  <rect x="718" y="140" width="24" height="22" rx="3" fill="rgba(16,185,129,0.28)"/>
  <text x="730" y="154" text-anchor="middle" fill="#34d399" font-size="8.5" font-weight="800">M</text>
  <text x="730" y="275" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800" font-family="monospace" transform="rotate(-90 730 275)">EX / MEM</text>

  <!-- MEM/WB -->
  <rect x="948" y="114" width="28" height="260" rx="6" fill="#1e293b" stroke="${fwdMemActive?'#38bdf8':'#10b981'}" stroke-width="2.2"/>
  <rect x="950" y="116" width="24" height="22" rx="3" fill="rgba(236,72,153,0.28)"/>
  <text x="962" y="130" text-anchor="middle" fill="#f472b6" font-size="8.5" font-weight="800">WB</text>
  <text x="962" y="265" text-anchor="middle" fill="#e2e8f0" font-size="10.5" font-weight="800" font-family="monospace" transform="rotate(-90 962 265)">MEM / WB</text>

  <!-- ================== STAGE HARDWARE BLOCKS ================== -->
  <!-- IF: PC & IMem -->
  <rect x="22" y="198" width="42" height="62" rx="6" fill="#182235" stroke="${st.IF?'#38bdf8':'#334155'}" stroke-width="1.8"/>
  <text x="43" y="233" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800" font-family="monospace">PC</text>
  <path d="M 64 229 L 88 229" class="${st.IF?'hw-wire hw-wire-active':'hw-wire'}" marker-end="url(#p-arr-cyan)"/>

  <rect x="90" y="182" width="90" height="96" rx="7" fill="#182235" stroke="${st.IF?'#38bdf8':'#334155'}" stroke-width="1.8"/>
  <text x="135" y="220" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">Instruction</text>
  <text x="135" y="236" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">Memory</text>
  <text x="135" y="258" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="monospace">${st.IF?st.IF.inst.op.toUpperCase():'idle'}</text>
  <path d="M 180 230 L 202 230" class="${st.IF?'hw-wire hw-wire-active':'hw-wire'}"/>

  <!-- ID: Control + RegFile + SignExt -->
  <ellipse cx="300" cy="148" rx="44" ry="22" fill="#2e1d0f" stroke="${st.ID && !isStall?'#f59e0b':'#475569'}" stroke-width="1.8"/>
  <text x="300" y="152" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="800">Control</text>
  <path d="M 344 148 L 454 148" class="${st.ID && !isStall?'hw-wire hw-wire-ctrl':'hw-wire hw-wire-ctrl-zero'}"/>

  <rect x="284" y="188" width="114" height="110" rx="7" fill="#182235" stroke="${st.ID||st.WB?'#a78bfa':'#334155'}" stroke-width="1.8"/>
  <text x="341" y="210" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">Registers</text>
  <text x="292" y="232" fill="#94a3b8" font-size="8.5" font-family="monospace">Read1: ${st.ID?st.ID.inst.rs+'('+MIPSCore.regName(st.ID.inst.rs)+')':'—'}</text>
  <text x="292" y="249" fill="#94a3b8" font-size="8.5" font-family="monospace">Read2: ${st.ID?st.ID.inst.rt+'('+MIPSCore.regName(st.ID.inst.rt)+')':'—'}</text>
  <text x="292" y="274" fill="#f472b6" font-size="8.5" font-family="monospace">WB Reg: ${st.WB && st.WB.inst.writeReg!==null ? st.WB.inst.writeReg+'('+MIPSCore.regName(st.WB.inst.writeReg)+')' : '—'}</text>
  <text x="292" y="289" fill="#f472b6" font-size="8.5" font-family="monospace">RegWrite=${ac.atWB.RegWrite}</text>

  <ellipse cx="341" cy="336" rx="46" ry="20" fill="#182235" stroke="${st.ID?'#a78bfa':'#334155'}" stroke-width="1.6"/>
  <text x="341" y="340" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-weight="700">Sign-Ext</text>

  <path d="M 228 232 L 284 232" class="${st.ID?'hw-wire hw-wire-active':'hw-wire'}"/>
  <path d="M 398 220 L 454 220" class="${st.ID?'hw-wire hw-wire-active':'hw-wire'}"/>
  <path d="M 398 268 L 454 268" class="${st.ID?'hw-wire hw-wire-active':'hw-wire'}"/>

  <!-- EX: Forwarding MUX A, MUX B, ALU -->
  <rect x="524" y="196" width="32" height="54" rx="10" fill="#182235" stroke="${fa!=='00'?'#10b981':'#475569'}" stroke-width="${fa!=='00'?2.4:1.6}"/>
  <text x="540" y="213" text-anchor="middle" fill="${fa==='00'?'#38bdf8':'#64748b'}" font-size="8.5" font-weight="800">00</text>
  <text x="540" y="227" text-anchor="middle" fill="${fa==='10'?'#10b981':'#64748b'}" font-size="8.5" font-weight="800">10</text>
  <text x="540" y="241" text-anchor="middle" fill="${fa==='01'?'#38bdf8':'#64748b'}" font-size="8.5" font-weight="800">01</text>

  <rect x="524" y="264" width="32" height="54" rx="10" fill="#182235" stroke="${fb!=='00'?'#10b981':'#475569'}" stroke-width="${fb!=='00'?2.4:1.6}"/>
  <text x="540" y="281" text-anchor="middle" fill="${fb==='00'?'#38bdf8':'#64748b'}" font-size="8.5" font-weight="800">00</text>
  <text x="540" y="295" text-anchor="middle" fill="${fb==='10'?'#10b981':'#64748b'}" font-size="8.5" font-weight="800">10</text>
  <text x="540" y="309" text-anchor="middle" fill="${fb==='01'?'#38bdf8':'#64748b'}" font-size="8.5" font-weight="800">01</text>

  <path d="M 482 212 L 524 212" class="${st.EX && fa==='00'?'hw-wire hw-wire-active':'hw-wire'}"/>
  <path d="M 482 280 L 524 280" class="${st.EX && fb==='00'?'hw-wire hw-wire-active':'hw-wire'}"/>
  <path d="M 556 223 L 606 223" class="${st.EX?'hw-wire hw-wire-active':'hw-wire'}" marker-end="url(#p-arr-cyan)"/>
  <path d="M 556 291 L 606 291" class="${st.EX?'hw-wire hw-wire-active':'hw-wire'}" marker-end="url(#p-arr-cyan)"/>

  <polygon points="606,196 688,224 688,298 606,326 606,278 626,261 606,244" fill="#182235" stroke="${st.EX?'#f59e0b':'#334155'}" stroke-width="2.2"/>
  <text x="652" y="256" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="800">ALU</text>
  <text x="652" y="274" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="monospace">${st.EX?st.EX.inst.ctrl.ALUFnName:'NOP'}</text>
  <text x="652" y="346" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="monospace">ALUSrc=${ac.atEX.ALUSrc} | RegDst=${ac.atEX.RegDst}</text>
  <path d="M 688 261 L 716 261" class="${st.EX?'hw-wire hw-wire-active':'hw-wire'}"/>

  <!-- MEM: Data Memory -->
  <rect x="784" y="206" width="122" height="114" rx="8" fill="#182235" stroke="${st.MEM && (st.MEM.inst.isLoad||st.MEM.inst.isStore)?'#10b981':'#334155'}" stroke-width="2"/>
  <text x="845" y="238" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">Data Memory</text>
  <text x="845" y="258" text-anchor="middle" fill="${ac.atMEM.MemRead==='1'?'#34d399':'#64748b'}" font-size="9" font-family="monospace">MemRead=${ac.atMEM.MemRead}</text>
  <text x="845" y="274" text-anchor="middle" fill="${ac.atMEM.MemWrite==='1'?'#fb7185':'#64748b'}" font-size="9" font-family="monospace">MemWrite=${ac.atMEM.MemWrite}</text>
  <text x="845" y="290" text-anchor="middle" fill="${ac.atMEM.Branch==='1'?'#fbbf24':'#64748b'}" font-size="9" font-family="monospace">Branch=${ac.atMEM.Branch}</text>
  <path d="M 744 261 L 784 261" class="${st.MEM?'hw-wire hw-wire-active':'hw-wire'}"/>
  <path d="M 906 261 L 948 261" class="${st.MEM?'hw-wire hw-wire-active':'hw-wire'}"/>

  <!-- WB: MemtoReg MUX -->
  <rect x="1034" y="226" width="38" height="68" rx="13" fill="#182235" stroke="${st.WB?'#ec4899':'#334155'}" stroke-width="2"/>
  <text x="1053" y="250" text-anchor="middle" fill="${ac.atWB.MemtoReg==='1'?'#10b981':'#64748b'}" font-size="10" font-weight="800">1</text>
  <text x="1053" y="280" text-anchor="middle" fill="${ac.atWB.MemtoReg==='0'?'#10b981':'#64748b'}" font-size="10" font-weight="800">0</text>
  <text x="1053" y="310" text-anchor="middle" fill="#f472b6" font-size="8.5" font-family="monospace">MtoR=${ac.atWB.MemtoReg}</text>
  <path d="M 976 260 L 1034 260" class="${st.WB?'hw-wire hw-wire-active':'hw-wire'}"/>

  <!-- WB Feedback wire back to RegFile -->
  <path d="M 1072 260 L 1102 260 L 1102 396 L 260 396 L 260 278 L 284 278" class="${st.WB && ac.atWB.RegWrite==='1'?'hw-wire hw-wire-active':'hw-wire'}" style="${st.WB && ac.atWB.RegWrite==='1'?'stroke:#ec4899':''}"/>

  <!-- ================== FORWARDING UNIT (BOTTOM) ================== -->
  <g>
    <rect x="462" y="416" width="352" height="68" rx="9" fill="${(fwdExActive||fwdMemActive)?'rgba(16,185,129,0.16)':'#182235'}" stroke="${(fwdExActive||fwdMemActive)?'#10b981':'#334155'}" stroke-width="${(fwdExActive||fwdMemActive)?2.4:1.5}"/>
    <text x="638" y="436" text-anchor="middle" fill="${(fwdExActive||fwdMemActive)?'#34d399':'#94a3b8'}" font-size="11" font-weight="800">Forwarding Unit (${simResult.forwarding?'ENABLED':'DISABLED'})</text>
    <text x="638" y="454" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="monospace">ForwardA (F1) = ${fa}  |  ForwardB (F2) = ${fb}</text>
    <text x="638" y="472" text-anchor="middle" fill="#94a3b8" font-size="8.8" font-family="monospace">ID/EX.rs=${exRs} rt=${exRt} | EX/MEM.rd=${exMemRd} | MEM/WB.rd=${memWbRd}</text>
  </g>

  <!-- Animated Forwarding Bypass Wires! -->
  <!-- EX/MEM -> MUX A/B (10) -->
  ${fa === '10' ? `<path d="M 744 261 L 760 261 L 760 176 L 504 176 L 504 227 L 524 227" class="hw-wire hw-wire-fwd-ex" marker-end="url(#p-arr-green)"/>` : ''}
  ${fb === '10' ? `<path d="M 744 261 L 760 261 L 760 356 L 504 356 L 504 295 L 524 295" class="hw-wire hw-wire-fwd-ex" marker-end="url(#p-arr-green)"/>` : ''}

  <!-- MEM/WB -> MUX A/B (01) -->
  ${fa === '01' ? `<path d="M 1072 260 L 1086 260 L 1086 382 L 494 382 L 494 241 L 524 241" class="hw-wire hw-wire-fwd-mem" marker-end="url(#p-arr-cyan)"/>` : ''}
  ${fb === '01' ? `<path d="M 1072 260 L 1086 260 L 1086 382 L 494 382 L 494 309 L 524 309" class="hw-wire hw-wire-fwd-mem" marker-end="url(#p-arr-cyan)"/>` : ''}
</svg>`;

    container.innerHTML = svg;
  }

  global.PipelineRenderer = {
    renderPipelineGantt,
    renderPipelineDatapathSVG
  };
})(window);
