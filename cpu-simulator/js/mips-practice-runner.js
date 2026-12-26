/* ==========================================================================
   Computer Architecture Visual Studio — Automated MIPS-32 Practice Grader
   Runs student MIPS-32 Assembly offline on window.MIPSCore (Single-Cycle &
   5-Stage Pipeline) and grades registers, Data Memory, HI/LO, instruction
   count budgets, opcode rules, and 0-Stall Pipeline Scheduling!
   Zero-build, 100% file:// safe IIFE exposing window.MIPSPracticeRunner.
   ========================================================================== */
(function (global) {
  'use strict';

  const KNOWN_OPS = new Set([
    'add', 'addu', 'sub', 'subu', 'addi', 'addiu', 'and', 'andi', 'or', 'ori',
    'xor', 'xori', 'nor', 'slt', 'sltu', 'slti', 'sltiu', 'sll', 'srl', 'sra',
    'lui', 'lw', 'sw', 'lb', 'lbu', 'lh', 'lhu', 'sb', 'sh', 'beq', 'bne',
    'j', 'jal', 'jr', 'mult', 'div', 'mfhi', 'mflo', 'nop'
  ]);

  function fmtRegMap(obj) {
    if (!obj) return '—';
    return Object.entries(obj).map(([k, v]) => `${k}=${v}`).join(', ');
  }
  function fmtMemMap(obj) {
    if (!obj) return '';
    return Object.entries(obj).map(([k, v]) => {
      const addr = Number(k);
      const hex = addr >= 0x1000 ? ('0x' + (addr >>> 0).toString(16).toUpperCase()) : String(addr);
      return `Mem[${hex}]=${v}`;
    }).join(', ');
  }

  function runExercise(problem, studentCode) {
    const MC = global.MIPSCore;
    if (!MC) {
      return { ok: false, passed: 0, total: 0, error: 'MIPSCore chưa sẵn sàng.', cases: [] };
    }
    const raw = String(studentCode || '').trim();
    if (!raw) {
      return { ok: false, passed: 0, total: (problem.testCases || []).length, error: 'Bạn chưa nhập mã MIPS-32 nào!', cases: [] };
    }

    const assembled = MC.assemble(raw);
    const insts = assembled.instructions || [];
    if (insts.length === 0) {
      return { ok: false, passed: 0, total: (problem.testCases || []).length, error: 'Không tìm thấy lệnh MIPS hợp lệ nào (kiểm tra lại cú pháp hoặc dấu # comment).', cases: [] };
    }

    // Validate all opcodes
    const badOp = insts.find(ins => !KNOWN_OPS.has(ins.op));
    if (badOp) {
      return {
        ok: false,
        passed: 0,
        total: (problem.testCases || []).length,
        error: `Lệnh không được hỗ trợ hoặc viết sai chính tả: "${badOp.op}" trong dòng "${badOp.text}"`,
        cases: []
      };
    }

    // Check forbidden / required opcodes
    if (Array.isArray(problem.forbidOps) && problem.forbidOps.length) {
      const hit = insts.find(ins => problem.forbidOps.includes(ins.op));
      if (hit) {
        return {
          ok: false,
          passed: 0,
          total: (problem.testCases || []).length,
          error: `Bài này yêu cầu KHÔNG dùng lệnh \`${hit.op}\`! Hãy tối ưu bằng cách khác theo gợi ý.`,
          cases: []
        };
      }
    }
    if (Array.isArray(problem.mustUseOps) && problem.mustUseOps.length) {
      const usedSet = new Set(insts.map(i => i.op));
      const missing = problem.mustUseOps.filter(op => !usedSet.has(op));
      if (missing.length) {
        return {
          ok: false,
          passed: 0,
          total: (problem.testCases || []).length,
          error: `Bài này yêu cầu sử dụng lệnh: ${missing.map(o => '`' + o + '`').join(', ')}.`,
          cases: []
        };
      }
    }

    // Optional static Pipeline check (e.g., Code Scheduling 0-Stall exercises!)
    let pipeSummary = null;
    if (problem.pipelineCheck) {
      const pOpts = {
        forwarding: problem.pipelineCheck.forwarding !== undefined ? !!problem.pipelineCheck.forwarding : true
      };
      pipeSummary = MC.simulatePipeline(raw, pOpts);
    }

    const cases = [];
    let passed = 0;

    for (const tc of (problem.testCases || [])) {
      const maxSteps = tc.maxSteps || 400;
      const sim = MC.simulateSingleCycle(raw, {
        cleanRegs: true,
        regOverrides: tc.initRegs || {},
        memOverrides: tc.initMem || {},
        maxSteps
      });

      const inputParts = [];
      if (tc.initRegs && Object.keys(tc.initRegs).length) inputParts.push(fmtRegMap(tc.initRegs));
      if (tc.initMem && Object.keys(tc.initMem).length) inputParts.push(fmtMemMap(tc.initMem));
      const inputDisplay = tc.inputDisplay || inputParts.join(' · ') || 'Mặc định';

      const expectedParts = [];
      const actualParts = [];
      const diffs = [];
      let pass = true;

      if (!sim.halted) {
        pass = false;
        diffs.push(`Quá giới hạn ${maxSteps} bước thực thi (vòng lặp vô tận / TLE — kiểm tra điều kiện dừng beq/bne!).`);
      }

      if (tc.expectRegs) {
        Object.entries(tc.expectRegs).forEach(([regTok, expVal]) => {
          const rIdx = MC.parseReg(regTok);
          const gotVal = sim.finalRegs[rIdx] | 0;
          const wantVal = expVal | 0;
          expectedParts.push(`${regTok}=${wantVal}`);
          actualParts.push(`${regTok}=${gotVal}`);
          if (gotVal !== wantVal) {
            pass = false;
            diffs.push(`Thanh ghi ${regTok}: mong đợi ${wantVal}, thực tế ${gotVal}`);
          }
        });
      }

      if (tc.expectMem) {
        Object.entries(tc.expectMem).forEach(([addrStr, expVal]) => {
          const addr = Number(addrStr);
          const gotVal = (sim.finalMem[addr] ?? 0) | 0;
          const wantVal = expVal | 0;
          const hex = addr >= 0x1000 ? ('0x' + (addr >>> 0).toString(16).toUpperCase()) : String(addr);
          expectedParts.push(`Mem[${hex}]=${wantVal}`);
          actualParts.push(`Mem[${hex}]=${gotVal}`);
          if (gotVal !== wantVal) {
            pass = false;
            diffs.push(`Ô nhớ [${hex}]: mong đợi ${wantVal}, thực tế ${gotVal}`);
          }
        });
      }

      if (tc.maxDynamicInsts && sim.steps.length > tc.maxDynamicInsts) {
        pass = false;
        diffs.push(`Số lệnh thực thi (${sim.steps.length}) vượt giới hạn tối ưu (≤ ${tc.maxDynamicInsts} lệnh).`);
      }

      if (problem.pipelineCheck && pipeSummary) {
        const maxSt = problem.pipelineCheck.maxStalls ?? 0;
        if (pipeSummary.stalls > maxSt) {
          pass = false;
          diffs.push(`Pipeline vẫn còn ${pipeSummary.stalls} Stall (yêu cầu ≤ ${maxSt} Stall khi Forwarding=${problem.pipelineCheck.forwarding !== false ? 'BẬT' : 'TẮT'})!`);
        }
        expectedParts.push(`Stalls ≤ ${maxSt}`);
        actualParts.push(`Stalls=${pipeSummary.stalls} (${pipeSummary.totalCycles} CC)`);
      }

      if (pass) passed++;
      cases.push({
        label: tc.label || 'Testcase',
        pass,
        inputDisplay,
        expectedDisplay: expectedParts.join(' · '),
        actualDisplay: actualParts.join(' · '),
        cycles: sim.steps.length,
        stalls: pipeSummary ? pipeSummary.stalls : null,
        note: diffs.join(' | ')
      });
    }

    return {
      ok: passed === cases.length && cases.length > 0,
      passed,
      total: cases.length,
      instCount: insts.length,
      pipeSummary,
      error: null,
      cases
    };
  }

  global.MIPSPracticeRunner = { runExercise };
})(window);
