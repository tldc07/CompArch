/* ==========================================================================
   Interactive Single-Cycle MIPS Datapath SVG Renderer
   Faithful to HCMUT Chapter 4 Slides 21 & 24 (Patterson & Hennessy Fig 4.24)
   ========================================================================== */

(function (global) {
  'use strict';

  const BLOCK_DOCS = {
    PC: {
      title: 'PC — Program Counter (Bộ đếm chương trình)',
      stage: 'IF',
      desc: 'Thanh ghi 32-bit lưu địa chỉ của lệnh hiện tại đang được thực thi trong Instruction Memory. Ở mỗi cạnh lên xung nhịp, PC nhận giá trị mới: PC+4, địa chỉ rẽ nhánh (Branch Target), hoặc địa chỉ nhảy (Jump Target).'
    },
    Add4: {
      title: 'Adder (+4)',
      stage: 'IF',
      desc: 'Bộ cộng chuyên dụng luôn cộng thêm 4 byte vào PC hiện tại (vì mỗi lệnh MIPS dài đúng 32 bit = 4 byte) để tạo địa chỉ lệnh kế tiếp (PC+4).'
    },
    IMem: {
      title: 'Instruction Memory (Bộ nhớ lệnh)',
      stage: 'IF',
      desc: 'Nhận địa chỉ 32-bit từ PC và đọc ra từ lệnh máy 32-bit tương ứng (Instruction[31:0]). Chỉ đọc trong quá trình thực thi lệnh.'
    },
    Control: {
      title: 'Main Control Unit (Khối điều khiển chính)',
      stage: 'ID',
      desc: 'Giải mã 6 bit Opcode (Instruction[31:26]) để phát sinh toàn bộ tín hiệu điều khiển: RegDst, Jump, Branch, MemRead, MemtoReg, ALUOp[1:0], MemWrite, ALUSrc, RegWrite.'
    },
    RegFile: {
      title: 'Registers File (Tập 32 thanh ghi 32-bit)',
      stage: 'ID & WB',
      desc: 'Gồm 32 thanh ghi 32-bit ($0–$31), nên các chân chọn Read register 1, Read register 2, Write register rộng 5 bit (2⁵ = 32). Đọc 2 thanh ghi đồng thời ở ID và ghi kết quả ở WB khi RegWrite = 1.'
    },
    SignExt: {
      title: 'Sign-Extend (Bộ mở rộng dấu 16 → 32 bit)',
      stage: 'ID',
      desc: 'Nhân bản bit dấu (bit 15) của trường Immediate[15:0] lên 16 bit cao để tạo số nguyên bù 2 đầy đủ 32 bit cho các lệnh I-type (lw, sw, addi, beq...).'
    },
    ShiftLeft2: {
      title: 'Shift Left 2 (Dịch trái 2 bit)',
      stage: 'EX',
      desc: 'Dịch trái offset 2 bit (nhân 4) để chuyển khoảng cách theo đơn vị "từ lệnh (word)" sang đơn vị "byte" cho bộ cộng tính địa chỉ rẽ nhánh Branch Target.'
    },
    BranchAdd: {
      title: 'Branch Target Adder',
      stage: 'EX',
      desc: 'Cộng (PC + 4) với (SignExtImm << 2) để tính địa chỉ đích của lệnh rẽ nhánh có điều kiện beq/bne.'
    },
    ALUCtrl: {
      title: 'ALU Control (Giải mã mức 2 cho ALU)',
      stage: 'EX',
      desc: 'Nhận 2-bit ALUOp từ Main Control kết hợp 6-bit Funct (Instruction[5:0]) để xuất 4-bit ALU Operation: 0000=AND, 0001=OR, 0010=ADD, 0110=SUB, 0111=SLT.'
    },
    ALU: {
      title: 'ALU (Arithmetic Logic Unit)',
      stage: 'EX',
      desc: 'Khối tính toán số học & logic 32-bit: tính kết quả phép toán R/I-type, tính địa chỉ bộ nhớ (Rs + Offset) cho lw/sw, hoặc thực hiện phép trừ (Rs - Rt) để xuất cờ Zero cho beq/bne.'
    },
    DMem: {
      title: 'Data Memory (Bộ nhớ dữ liệu)',
      stage: 'MEM',
      desc: 'Chỉ tham gia khi thực thi lệnh Load (MemRead = 1) hoặc Store (MemWrite = 1). Với R-type, addi, beq, j, khối này không đọc và không ghi.'
    },
    MuxRegDst: {
      title: 'MUX RegDst (Chọn thanh ghi ghi)',
      stage: 'ID',
      desc: 'RegDst = 0 → chọn rt (Instruction[20:16]) cho lệnh I-type (lw, addi). RegDst = 1 → chọn rd (Instruction[15:11]) cho lệnh R-type (add, sub...).'
    },
    MuxALUSrc: {
      title: 'MUX ALUSrc (Chọn toán hạng 2 cho ALU)',
      stage: 'EX',
      desc: 'ALUSrc = 0 → lấy Read Data 2 từ Registers File (R-type, beq). ALUSrc = 1 → lấy hằng số 32-bit từ Sign-Extend (lw, sw, addi).'
    },
    MuxMemtoReg: {
      title: 'MUX MemtoReg (Chọn dữ liệu ghi về thanh ghi)',
      stage: 'WB',
      desc: 'MemtoReg = 0 → ghi ALU Result về Registers (R-type, addi). MemtoReg = 1 → ghi Read Data từ Data Memory về Registers (lw).'
    },
    AndBranch: {
      title: 'Cổng AND (PCSrc = Branch & Zero)',
      stage: 'MEM',
      desc: 'Quyết định có rẽ nhánh hay không. Với beq: PCSrc = Branch AND Zero. Nếu PCSrc = 1, MUX chọn Branch Target thay vì PC+4.'
    },
    MuxPCSrc: {
      title: 'MUX PCSrc (Chọn PC+4 hay Branch Target)',
      stage: 'MEM',
      desc: 'PCSrc = 0 → giữ PC+4. PCSrc = 1 → nhảy sang địa chỉ rẽ nhánh PC+4 + (SignExtImm << 2).'
    },
    MuxJump: {
      title: 'MUX Jump (Chọn đích nhảy tuyệt đối J-type)',
      stage: 'IF / MEM',
      desc: 'Jump = 1 → nạp PC = { (PC+4)[31:28], Instruction[25:0], 00 }. Jump = 0 → lấy kết quả từ MUX PCSrc.'
    }
  };

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderSingleCycleSVG(container, stepData, options = {}) {
    if (!container) return;
    const stage = options.stage || 'ALL'; // ALL, IF, ID, EX, MEM, WB
    const showCritPath = !!options.showCritPath;
    const onBlockClick = options.onBlockClick || null;

    if (!stepData) {
      container.innerHTML = `<div style="padding:36px;text-align:center;color:var(--text-muted)">Chưa có lệnh nào để mô phỏng.</div>`;
      return;
    }

    const ins = stepData.inst;
    const c = ins.ctrl;
    const act = stepData.activeBlocks;

    // Stage visibility logic
    const stageBlocks = {
      IF: new Set(['PC', 'Add4', 'IMem', 'MuxJump']),
      ID: new Set(['IMem', 'Control', 'RegFile', 'MuxRegDst', 'SignExt']),
      EX: new Set(['RegFile', 'SignExt', 'ShiftLeft2', 'BranchAdd', 'ALUCtrl', 'MuxALUSrc', 'ALU']),
      MEM: new Set(['ALU', 'DMem', 'AndBranch', 'MuxPCSrc', 'MuxJump', 'BranchAdd']),
      WB: new Set(['DMem', 'ALU', 'MuxMemtoReg', 'RegFile'])
    };

    function isBlockLit(id) {
      if (!act[id]) return false;
      if (stage === 'ALL') return true;
      return stageBlocks[stage]?.has(id) ?? false;
    }

    function wireClass(activeCond, stageMatch, isCrit = false, isCtrl = false) {
      if (showCritPath && isCrit) return 'hw-wire hw-wire-crit hw-wire-animated';
      if (isCtrl) {
        return activeCond ? 'hw-wire hw-wire-ctrl' : 'hw-wire hw-wire-ctrl-zero';
      }
      if (activeCond && (stage === 'ALL' || stageMatch)) {
        return 'hw-wire hw-wire-active' + (stage !== 'ALL' ? ' hw-wire-animated' : '');
      }
      return 'hw-wire';
    }

    // Determine critical path flags based on instruction type
    const critIM = true;
    const critReg = !ins.isJump;
    const critALU = !ins.isJump;
    const critDMem = ins.isLoad || ins.isStore;
    const critWB = ins.ctrl.RegWrite === '1' && !ins.isJump;

    const hexPC = MIPSCore.toHex32(stepData.pc);
    const hexPC4 = MIPSCore.toHex32(stepData.pcPlus4);
    const hexNextPC = MIPSCore.toHex32(stepData.nextPC);
    const rsLabel = `[25:21]=${ins.rs} (${MIPSCore.regName(ins.rs)})`;
    const rtLabel = `[20:16]=${ins.rt} (${MIPSCore.regName(ins.rt)})`;
    const rdLabel = `[15:11]=${ins.rd} (${MIPSCore.regName(ins.rd)})`;

    const svg = `
<svg viewBox="0 0 1120 580" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
    </marker>
    <marker id="arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b"/>
    </marker>
    <marker id="arr-crit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/>
    </marker>
  </defs>

  <!-- Background Stage Columns -->
  <g opacity="0.55">
    <rect x="10" y="10" width="205" height="560" rx="10" fill="${stage==='IF'?'rgba(56,189,248,0.10)':'rgba(15,23,42,0.45)'}" stroke="${stage==='IF'?'#38bdf8':'#1e293b'}"/>
    <text x="112" y="30" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800" font-family="monospace">1. IF (NẠP LỆNH)</text>

    <rect x="223" y="10" width="295" height="560" rx="10" fill="${stage==='ID'?'rgba(167,139,250,0.10)':'rgba(15,23,42,0.45)'}" stroke="${stage==='ID'?'#a78bfa':'#1e293b'}"/>
    <text x="370" y="30" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="800" font-family="monospace">2. ID (GIẢI MÃ &amp; ĐỌC THANH GHI)</text>

    <rect x="526" y="10" width="248" height="560" rx="10" fill="${stage==='EX'?'rgba(245,158,11,0.10)':'rgba(15,23,42,0.45)'}" stroke="${stage==='EX'?'#f59e0b':'#1e293b'}"/>
    <text x="650" y="30" text-anchor="middle" fill="#f59e0b" font-size="11" font-weight="800" font-family="monospace">3. EX (THỰC THI ALU)</text>

    <rect x="782" y="10" width="215" height="560" rx="10" fill="${stage==='MEM'?'rgba(16,185,129,0.10)':'rgba(15,23,42,0.45)'}" stroke="${stage==='MEM'?'#10b981':'#1e293b'}"/>
    <text x="889" y="30" text-anchor="middle" fill="#10b981" font-size="11" font-weight="800" font-family="monospace">4. MEM (TRUY XUẤT RAM)</text>

    <rect x="1005" y="10" width="105" height="560" rx="10" fill="${stage==='WB'?'rgba(236,72,153,0.10)':'rgba(15,23,42,0.45)'}" stroke="${stage==='WB'?'#ec4899':'#1e293b'}"/>
    <text x="1057" y="30" text-anchor="middle" fill="#ec4899" font-size="11" font-weight="800" font-family="monospace">5. WB</text>
  </g>

  <!-- ================== DATA & CONTROL WIRES ================== -->
  <!-- PC -> IMem & PC -> Add4 -->
  <path d="M 68 300 L 104 300" class="${wireClass(true, stage==='IF', critIM)}" marker-end="url(#${showCritPath?'arr-crit':'arr-cyan'})"/>
  <path d="M 84 300 L 84 115 L 114 115" class="${wireClass(true, stage==='IF', false)}" marker-end="url(#arr-cyan)"/>
  <!-- Add4 -> BranchAdd & MuxPCSrc -->
  <path d="M 176 125 L 700 125 L 700 96 L 862 96" class="${wireClass(true, stage==='IF'||stage==='MEM', false)}" marker-end="url(#arr-cyan)"/>
  <path d="M 555 125 L 555 148 L 622 148" class="${wireClass(act.BranchAdd, stage==='EX', false)}" marker-end="url(#${act.BranchAdd?'arr-cyan':'arr-dim'})"/>

  <!-- IMem -> Bus Split -->
  <path d="M 204 300 L 238 300" class="${wireClass(true, stage==='IF'||stage==='ID', critIM)}"/>
  <!-- Bus -> Control [31:26] -->
  <path d="M 238 300 L 238 195 L 266 195" class="${wireClass(true, stage==='ID', false)}" marker-end="url(#arr-cyan)"/>
  <!-- Bus -> Read Reg 1 [25:21] -->
  <path d="M 238 300 L 238 282 L 386 282" class="${wireClass(act.RegFile, stage==='ID', critReg)}" marker-end="url(#${act.RegFile?(showCritPath&&critReg?'arr-crit':'arr-cyan'):'arr-dim'})"/>
  <!-- Bus -> Read Reg 2 [20:16] -->
  <path d="M 238 300 L 238 316 L 386 316" class="${wireClass(act.RegFile, stage==='ID', false)}" marker-end="url(#${act.RegFile?'arr-cyan':'arr-dim'})"/>
  <!-- Bus -> MuxRegDst (0: rt [20:16], 1: rd [15:11]) -->
  <path d="M 290 316 L 290 348 L 326 348" class="${wireClass(act.MuxRegDst && c.RegDst==='0', stage==='ID', false)}"/>
  <path d="M 238 300 L 238 370 L 326 370" class="${wireClass(act.MuxRegDst && c.RegDst==='1', stage==='ID', false)}"/>
  <!-- MuxRegDst -> Write Register -->
  <path d="M 358 359 L 386 359" class="${wireClass(act.MuxRegDst, stage==='ID'||stage==='WB', false)}" marker-end="url(#${act.MuxRegDst?'arr-cyan':'arr-dim'})"/>
  <!-- Bus -> SignExtend [15:0] -->
  <path d="M 238 300 L 238 456 L 372 456" class="${wireClass(act.SignExt, stage==='ID', false)}" marker-end="url(#${act.SignExt?'arr-cyan':'arr-dim'})"/>
  <!-- Bus -> ALU Control [5:0] -->
  <path d="M 238 456 L 238 518 L 626 518" class="${wireClass(act.ALUCtrl && ins.format==='R', stage==='EX', false)}" marker-end="url(#${act.ALUCtrl&&ins.format==='R'?'arr-cyan':'arr-dim'})"/>

  <!-- RegFile ReadData1 -> ALU In1 -->
  <path d="M 502 296 L 634 296" class="${wireClass(act.ALU, stage==='EX', critALU)}" marker-end="url(#${act.ALU?(showCritPath&&critALU?'arr-crit':'arr-cyan'):'arr-dim'})"/>
  <!-- RegFile ReadData2 -> MuxALUSrc(0) & DataMem WriteData -->
  <path d="M 502 356 L 560 356" class="${wireClass(act.MuxALUSrc && c.ALUSrc==='0', stage==='EX', false)}" marker-end="url(#${act.MuxALUSrc&&c.ALUSrc==='0'?'arr-cyan':'arr-dim'})"/>
  <path d="M 526 356 L 526 420 L 824 420" class="${wireClass(ins.isStore, stage==='MEM', false)}" marker-end="url(#${ins.isStore?'arr-cyan':'arr-dim'})"/>

  <!-- SignExt -> MuxALUSrc(1) & ShiftLeft2 -->
  <path d="M 466 456 L 542 456 L 542 384 L 560 384" class="${wireClass(act.SignExt && c.ALUSrc==='1', stage==='EX', false)}" marker-end="url(#${act.SignExt&&c.ALUSrc==='1'?'arr-cyan':'arr-dim'})"/>
  <path d="M 542 384 L 542 204 L 560 204" class="${wireClass(act.ShiftLeft2, stage==='EX', false)}" marker-end="url(#${act.ShiftLeft2?'arr-cyan':'arr-dim'})"/>
  <!-- ShiftLeft2 -> BranchAdd -->
  <path d="M 606 204 L 614 204 L 614 176 L 622 176" class="${wireClass(act.BranchAdd, stage==='EX', false)}" marker-end="url(#${act.BranchAdd?'arr-cyan':'arr-dim'})"/>
  <!-- BranchAdd -> MuxPCSrc(1) -->
  <path d="M 686 162 L 842 162 L 842 122 L 862 122" class="${wireClass(act.BranchAdd, stage==='EX'||stage==='MEM', false)}" marker-end="url(#${act.BranchAdd?'arr-cyan':'arr-dim'})"/>

  <!-- MuxALUSrc -> ALU In2 -->
  <path d="M 594 370 L 634 370" class="${wireClass(act.ALU, stage==='EX', critALU)}" marker-end="url(#${act.ALU?(showCritPath&&critALU?'arr-crit':'arr-cyan'):'arr-dim'})"/>

  <!-- ALU Zero -> AND gate -->
  <path d="M 730 314 L 764 314 L 764 214 L 806 214" class="${wireClass(act.AndBranch, stage==='EX'||stage==='MEM', false)}" marker-end="url(#${act.AndBranch?'arr-cyan':'arr-dim'})"/>
  <!-- ALU Result -> DMem Address & MuxMemtoReg(0) -->
  <path d="M 730 356 L 824 356" class="${wireClass(act.DMem, stage==='EX'||stage==='MEM', critDMem)}" marker-end="url(#${act.DMem?(showCritPath&&critDMem?'arr-crit':'arr-cyan'):'arr-dim'})"/>
  <path d="M 764 356 L 764 470 L 1020 470 L 1020 398 L 1036 398" class="${wireClass(c.RegWrite==='1' && c.MemtoReg==='0', stage==='EX'||stage==='WB', critWB && !ins.isLoad)}" marker-end="url(#${c.RegWrite==='1'&&c.MemtoReg==='0'?'arr-cyan':'arr-dim'})"/>

  <!-- DMem ReadData -> MuxMemtoReg(1) -->
  <path d="M 946 364 L 1036 364" class="${wireClass(ins.isLoad, stage==='MEM'||stage==='WB', ins.isLoad)}" marker-end="url(#${ins.isLoad?(showCritPath?'arr-crit':'arr-cyan'):'arr-dim'})"/>

  <!-- MuxMemtoReg -> WriteData loop back to RegFile -->
  <path d="M 1070 381 L 1094 381 L 1094 550 L 366 550 L 366 392 L 386 392" class="${wireClass(c.RegWrite==='1', stage==='WB', critWB)}" marker-end="url(#${c.RegWrite==='1'?(showCritPath&&critWB?'arr-crit':'arr-cyan'):'arr-dim'})"/>

  <!-- Jump Address wire -> MuxJump(1) -->
  <path d="M 238 195 L 238 66 L 946 66 L 946 84" class="${wireClass(c.Jump==='1', stage==='IF'||stage==='MEM', ins.isJump)}" marker-end="url(#${c.Jump==='1'?'arr-cyan':'arr-dim'})"/>
  <!-- MuxPCSrc -> MuxJump(0) -->
  <path d="M 896 109 L 932 109" class="${wireClass(c.Jump==='0', stage==='IF'||stage==='MEM', false)}" marker-end="url(#${c.Jump==='0'?'arr-cyan':'arr-dim'})"/>
  <!-- MuxJump -> PC feedback loop -->
  <path d="M 966 98 L 990 98 L 990 48 L 46 48 L 46 266" class="${wireClass(true, stage==='IF'||stage==='MEM', false)}" marker-end="url(#arr-cyan)"/>

  <!-- Control Wires (Amber Dashed) -->
  <path d="M 346 168 L 806 196" class="${wireClass(c.Branch==='1', true, false, true)}"/>
  <path d="M 346 184 L 444 184 L 444 260" class="${wireClass(c.RegWrite==='1', true, false, true)}"/>
  <path d="M 346 200 L 577 200 L 577 340" class="${wireClass(c.ALUSrc==='1', true, false, true)}"/>
  <path d="M 346 216 L 885 216 L 885 322" class="${wireClass(c.MemWrite==='1'||c.MemRead==='1', true, false, true)}"/>
  <path d="M 306 238 L 306 332 L 342 332" class="${wireClass(c.RegDst==='1', true, false, true)}"/>
  <path d="M 346 226 L 664 226 L 664 494" class="${wireClass(c.ALUOp!=='XX', true, false, true)}"/>
  <!-- AND -> MuxPCSrc -->
  <path d="M 848 205 L 879 205 L 879 136" class="${wireClass(stepData.pcSrc===1, true, false, true)}"/>
  <!-- ALUCtrl -> ALU -->
  <path d="M 682 494 L 682 404" class="${wireClass(act.ALUCtrl, stage==='EX', false, true)}" marker-end="url(#arr-amber)"/>

  <!-- ================== HARDWARE BLOCKS ================== -->
  <!-- PC -->
  <g class="hw-block ${isBlockLit('PC')?'':'hw-dim'}" data-block="PC">
    <rect x="24" y="266" width="44" height="68" rx="7" fill="#1e293b" stroke="${isBlockLit('PC')?'#38bdf8':'#475569'}" stroke-width="2"/>
    <text x="46" y="295" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800" font-family="monospace">PC</text>
    <text x="46" y="314" text-anchor="middle" fill="#38bdf8" font-size="8.5" font-family="monospace">${hexPC.slice(-4)}</text>
  </g>

  <!-- Add (+4) -->
  <g class="hw-block ${isBlockLit('Add4')?'':'hw-dim'}" data-block="Add4">
    <polygon points="114,96 176,110 176,144 114,158 114,136 130,127 114,118" fill="#1e293b" stroke="${isBlockLit('Add4')?'#38bdf8':'#475569'}" stroke-width="1.8"/>
    <text x="150" y="131" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800" font-family="monospace">+4</text>
  </g>

  <!-- Instruction Memory -->
  <g class="hw-block ${isBlockLit('IMem')?'':'hw-dim'}" data-block="IMem">
    <rect x="104" y="246" width="100" height="114" rx="8" fill="#1e293b" stroke="${showCritPath&&critIM?'#f43f5e':(isBlockLit('IMem')?'#38bdf8':'#475569')}" stroke-width="2.2"/>
    <text x="154" y="274" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">Instruction</text>
    <text x="154" y="290" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">Memory</text>
    <rect x="112" y="304" width="84" height="22" rx="4" fill="#0f172a" stroke="#334155"/>
    <text x="154" y="319" text-anchor="middle" fill="#38bdf8" font-size="9.5" font-weight="700" font-family="monospace">${ins.hex}</text>
    <text x="154" y="346" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="monospace">${esc(ins.op.toUpperCase())} (${ins.format}-type)</text>
  </g>

  <!-- Control Unit -->
  <g class="hw-block ${isBlockLit('Control')?'':'hw-dim'}" data-block="Control">
    <ellipse cx="306" cy="196" rx="42" ry="44" fill="#2e1d0f" stroke="${isBlockLit('Control')?'#f59e0b':'#475569'}" stroke-width="2.2"/>
    <text x="306" y="191" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="800">Control</text>
    <text x="306" y="207" text-anchor="middle" fill="#fde68a" font-size="9.5" font-family="monospace">op=${MIPSCore.toBin(ins.opcode,6)}</text>
  </g>

  <!-- MUX RegDst -->
  <g class="hw-block ${isBlockLit('MuxRegDst')?'':'hw-dim'}" data-block="MuxRegDst">
    <rect x="326" y="334" width="32" height="50" rx="12" fill="#1e293b" stroke="${isBlockLit('MuxRegDst')?'#a78bfa':'#475569'}" stroke-width="1.8"/>
    <text x="342" y="352" text-anchor="middle" fill="${c.RegDst==='0'?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">0</text>
    <text x="342" y="375" text-anchor="middle" fill="${c.RegDst==='1'?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">1</text>
    <text x="342" y="397" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-family="monospace">RegDst=${c.RegDst}</text>
  </g>

  <!-- Registers File -->
  <g class="hw-block ${isBlockLit('RegFile')?'':'hw-dim'}" data-block="RegFile">
    <rect x="386" y="260" width="116" height="150" rx="8" fill="#1e293b" stroke="${showCritPath&&critReg?'#f43f5e':(isBlockLit('RegFile')?'#a78bfa':'#475569')}" stroke-width="2.2"/>
    <text x="444" y="280" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800">Registers</text>
    <text x="392" y="298" fill="#94a3b8" font-size="8.5" font-family="monospace">R1:${ins.rs}(${MIPSCore.regName(ins.rs)})</text>
    <text x="392" y="320" fill="#94a3b8" font-size="8.5" font-family="monospace">R2:${ins.rt}(${MIPSCore.regName(ins.rt)})</text>
    <text x="392" y="362" fill="#94a3b8" font-size="8.5" font-family="monospace">WR:${stepData.writeReg}(${MIPSCore.regName(stepData.writeReg)})</text>
    <text x="392" y="395" fill="#ec4899" font-size="8.5" font-family="monospace">WD:${c.RegWrite==='1'?stepData.writeData:'—'}</text>
    <text x="496" y="300" text-anchor="end" fill="#38bdf8" font-size="9" font-weight="700" font-family="monospace">${stepData.readData1}</text>
    <text x="496" y="360" text-anchor="end" fill="#38bdf8" font-size="9" font-weight="700" font-family="monospace">${stepData.readData2}</text>
    <text x="444" y="253" text-anchor="middle" fill="${c.RegWrite==='1'?'#10b981':'#64748b'}" font-size="9" font-weight="700" font-family="monospace">RegWrite=${c.RegWrite}</text>
  </g>

  <!-- Sign-Extend -->
  <g class="hw-block ${isBlockLit('SignExt')?'':'hw-dim'}" data-block="SignExt">
    <ellipse cx="420" cy="456" rx="46" ry="26" fill="#1e293b" stroke="${isBlockLit('SignExt')?'#a78bfa':'#475569'}" stroke-width="1.8"/>
    <text x="420" y="452" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">Sign-Extend</text>
    <text x="420" y="467" text-anchor="middle" fill="#38bdf8" font-size="9" font-family="monospace">imm=${stepData.signExt}</text>
  </g>

  <!-- Shift Left 2 -->
  <g class="hw-block ${isBlockLit('ShiftLeft2')?'':'hw-dim'}" data-block="ShiftLeft2">
    <ellipse cx="583" cy="204" rx="24" ry="22" fill="#1e293b" stroke="${isBlockLit('ShiftLeft2')?'#f59e0b':'#475569'}" stroke-width="1.8"/>
    <text x="583" y="201" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="800">&lt;&lt; 2</text>
    <text x="583" y="214" text-anchor="middle" fill="#38bdf8" font-size="8.5" font-family="monospace">${stepData.sl2}</text>
  </g>

  <!-- Branch Adder -->
  <g class="hw-block ${isBlockLit('BranchAdd')?'':'hw-dim'}" data-block="BranchAdd">
    <polygon points="622,134 686,148 686,178 622,192 622,171 638,163 622,155" fill="#1e293b" stroke="${isBlockLit('BranchAdd')?'#f59e0b':'#475569'}" stroke-width="1.8"/>
    <text x="658" y="166" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800">Add</text>
  </g>

  <!-- MUX ALUSrc -->
  <g class="hw-block ${isBlockLit('MuxALUSrc')?'':'hw-dim'}" data-block="MuxALUSrc">
    <rect x="560" y="340" width="34" height="60" rx="13" fill="#1e293b" stroke="${isBlockLit('MuxALUSrc')?'#f59e0b':'#475569'}" stroke-width="1.8"/>
    <text x="577" y="360" text-anchor="middle" fill="${c.ALUSrc==='0'?'#10b981':'#64748b'}" font-size="10" font-weight="800">0</text>
    <text x="577" y="388" text-anchor="middle" fill="${c.ALUSrc==='1'?'#10b981':'#64748b'}" font-size="10" font-weight="800">1</text>
    <text x="577" y="414" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-family="monospace">ALUSrc=${c.ALUSrc}</text>
  </g>

  <!-- ALU -->
  <g class="hw-block ${isBlockLit('ALU')?'':'hw-dim'}" data-block="ALU">
    <polygon points="634,264 730,296 730,382 634,414 634,358 656,339 634,320" fill="#1e293b" stroke="${showCritPath&&critALU?'#f43f5e':(isBlockLit('ALU')?'#f59e0b':'#475569')}" stroke-width="2.4"/>
    <text x="688" y="330" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="800">ALU</text>
    <text x="688" y="347" text-anchor="middle" fill="#38bdf8" font-size="9.5" font-weight="700" font-family="monospace">${c.ALUFnName}</text>
    <text x="688" y="366" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="800" font-family="monospace">=${stepData.aluResult}</text>
    <text x="724" y="310" text-anchor="end" fill="${stepData.zeroFlag?'#10b981':'#94a3b8'}" font-size="8.5" font-weight="800" font-family="monospace">Z=${stepData.zeroFlag}</text>
  </g>

  <!-- ALU Control -->
  <g class="hw-block ${isBlockLit('ALUCtrl')?'':'hw-dim'}" data-block="ALUCtrl">
    <ellipse cx="682" cy="518" rx="56" ry="24" fill="#2e1d0f" stroke="${isBlockLit('ALUCtrl')?'#f59e0b':'#475569'}" stroke-width="1.8"/>
    <text x="682" y="514" text-anchor="middle" fill="#fbbf24" font-size="10" font-weight="800">ALU Control</text>
    <text x="682" y="529" text-anchor="middle" fill="#fde68a" font-size="8.5" font-family="monospace">Op=${c.ALUOp} → ${c.ALUCtrl}</text>
  </g>

  <!-- AND Gate (Branch & Zero) -->
  <g class="hw-block ${isBlockLit('AndBranch')?'':'hw-dim'}" data-block="AndBranch">
    <path d="M 806 188 L 828 188 A 17 17 0 0 1 828 222 L 806 222 Z" fill="#1e293b" stroke="${stepData.pcSrc?'#10b981':(isBlockLit('AndBranch')?'#f59e0b':'#475569')}" stroke-width="2"/>
    <text x="822" y="209" text-anchor="middle" fill="#f8fafc" font-size="9" font-weight="800">&amp;</text>
    <text x="826" y="236" text-anchor="middle" fill="${stepData.pcSrc?'#10b981':'#94a3b8'}" font-size="8.5" font-family="monospace">PCSrc=${stepData.pcSrc}</text>
  </g>

  <!-- Data Memory -->
  <g class="hw-block ${isBlockLit('DMem')?'':'hw-dim'}" data-block="DMem">
    <rect x="824" y="322" width="122" height="128" rx="8" fill="#1e293b" stroke="${showCritPath&&critDMem?'#f43f5e':(isBlockLit('DMem')?'#10b981':'#475569')}" stroke-width="2.2"/>
    <text x="885" y="346" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">Data Memory</text>
    <text x="832" y="364" fill="#94a3b8" font-size="8.5" font-family="monospace">Addr: ${stepData.aluResult}</text>
    <text x="832" y="424" fill="#94a3b8" font-size="8.5" font-family="monospace">WD: ${stepData.readData2}</text>
    <text x="938" y="388" text-anchor="end" fill="#34d399" font-size="9" font-weight="700" font-family="monospace">RD:${ins.isLoad?stepData.memReadData:'—'}</text>
    <text x="885" y="314" text-anchor="middle" fill="${c.MemWrite==='1'?'#f43f5e':'#64748b'}" font-size="8.5" font-family="monospace">MemWrite=${c.MemWrite}</text>
    <text x="885" y="464" text-anchor="middle" fill="${c.MemRead==='1'?'#10b981':'#64748b'}" font-size="8.5" font-family="monospace">MemRead=${c.MemRead}</text>
  </g>

  <!-- MUX MemtoReg -->
  <g class="hw-block ${isBlockLit('MuxMemtoReg')?'':'hw-dim'}" data-block="MuxMemtoReg">
    <rect x="1036" y="348" width="34" height="66" rx="13" fill="#1e293b" stroke="${isBlockLit('MuxMemtoReg')?'#ec4899':'#475569'}" stroke-width="2"/>
    <text x="1053" y="369" text-anchor="middle" fill="${c.MemtoReg==='1'?'#10b981':'#64748b'}" font-size="10" font-weight="800">1</text>
    <text x="1053" y="401" text-anchor="middle" fill="${c.MemtoReg==='0'?'#10b981':'#64748b'}" font-size="10" font-weight="800">0</text>
    <text x="1053" y="428" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-family="monospace">MtoR=${c.MemtoReg}</text>
  </g>

  <!-- MUX PCSrc -->
  <g class="hw-block ${isBlockLit('MuxPCSrc')?'':'hw-dim'}" data-block="MuxPCSrc">
    <rect x="862" y="82" width="34" height="54" rx="12" fill="#1e293b" stroke="${isBlockLit('MuxPCSrc')?'#10b981':'#475569'}" stroke-width="1.8"/>
    <text x="879" y="100" text-anchor="middle" fill="${stepData.pcSrc===0?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">0</text>
    <text x="879" y="126" text-anchor="middle" fill="${stepData.pcSrc===1?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">1</text>
  </g>

  <!-- MUX Jump -->
  <g class="hw-block ${isBlockLit('MuxJump')?'':'hw-dim'}" data-block="MuxJump">
    <rect x="932" y="72" width="34" height="52" rx="12" fill="#1e293b" stroke="${c.Jump==='1'?'#38bdf8':'#475569'}" stroke-width="1.8"/>
    <text x="949" y="90" text-anchor="middle" fill="${c.Jump==='1'?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">1</text>
    <text x="949" y="114" text-anchor="middle" fill="${c.Jump==='0'?'#10b981':'#64748b'}" font-size="9.5" font-weight="800">0</text>
    <text x="949" y="138" text-anchor="middle" fill="#f59e0b" font-size="8.5" font-family="monospace">Jump=${c.Jump}</text>
  </g>

  <!-- Live Value Badges on Wires -->
  <g>
    <rect x="28" y="348" width="68" height="18" class="wire-label-bg"/>
    <text x="62" y="360" text-anchor="middle" class="wire-label-text">Next:${hexNextPC.slice(-4)}</text>

    <rect x="508" y="274" width="66" height="17" class="wire-label-bg"/>
    <text x="541" y="286" text-anchor="middle" class="wire-label-text">In1=${stepData.aluIn1}</text>

    <rect x="598" y="382" width="54" height="17" class="wire-label-bg"/>
    <text x="625" y="394" text-anchor="middle" class="wire-label-text">In2=${stepData.aluIn2}</text>
  </g>
</svg>`;

    container.innerHTML = svg;

    if (onBlockClick) {
      container.querySelectorAll('.hw-block').forEach(el => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-block');
          onBlockClick(id, BLOCK_DOCS[id], stepData);
        });
      });
    }
  }

  global.DatapathRenderer = {
    BLOCK_DOCS,
    renderSingleCycleSVG
  };
})(window);
