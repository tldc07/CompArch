/* ==========================================================================
   Chapter 3 & Chapter 1 Engine:
   - IEEE 754 Single (32-bit) & Double (64-bit) Floating-Point Visualizer
   - Two's Complement Overflow & 4-bit Hardware Shift-Add Multiplier + HI/LO
   - CPU Performance (Weighted CPI, CPU Time) & Amdahl's Law Forward/Inverse
   Aligned with HCMUT CO2007 / CO2008 Exams (151, 201, 201 CLC, Review)
   ========================================================================== */

(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. IEEE 754 Single (32-bit) & Double (64-bit) Precision Converter
     ------------------------------------------------------------------------ */
  function decimalToIEEE754(numInput, precision = 32) {
    const val = Number(numInput);
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);

    if (precision === 64) {
      view.setFloat64(0, val, false);
      const hi = view.getUint32(0, false);
      const lo = view.getUint32(4, false);
      const bin = hi.toString(2).padStart(32, '0') + lo.toString(2).padStart(32, '0');
      const hex = '0x' + hi.toString(16).toUpperCase().padStart(8, '0') + lo.toString(16).toUpperCase().padStart(8, '0');
      return decodeIEEE754Bits(bin, hex, 64);
    } else {
      view.setFloat32(0, val, false);
      const u32 = view.getUint32(0, false);
      const bin = u32.toString(2).padStart(32, '0');
      const hex = '0x' + u32.toString(16).toUpperCase().padStart(8, '0');
      return decodeIEEE754Bits(bin, hex, 32);
    }
  }

  function hexToIEEE754(hexInput, precision = 32) {
    let clean = String(hexInput || '0').trim().replace(/^0x/i, '').replace(/[\s_]/g, '');
    const targetLen = precision === 64 ? 16 : 8;
    clean = clean.padStart(targetLen, '0').slice(-targetLen).toUpperCase();
    const big = BigInt('0x' + clean);
    const bin = big.toString(2).padStart(precision, '0');
    return decodeIEEE754Bits(bin, '0x' + clean, precision);
  }

  function decodeIEEE754Bits(bin, hex, precision) {
    const expBits = precision === 64 ? 11 : 8;
    const fracBits = precision === 64 ? 52 : 23;
    const bias = precision === 64 ? 1023 : 127;
    const maxExp = (1 << expBits) - 1;

    const signBit = bin[0];
    const expStr = bin.slice(1, 1 + expBits);
    const fracStr = bin.slice(1 + expBits);

    const sign = signBit === '1' ? -1 : 1;
    const expRaw = parseInt(expStr, 2);
    const expUnbiased = expRaw - bias;
    const fracIsZero = /^0+$/.test(fracStr);

    // Reconstruct exact JS number via DataView
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    let value;
    if (precision === 64) {
      const hi = parseInt(bin.slice(0, 32), 2) >>> 0;
      const lo = parseInt(bin.slice(32, 64), 2) >>> 0;
      view.setUint32(0, hi, false);
      view.setUint32(4, lo, false);
      value = view.getFloat64(0, false);
    } else {
      const u32 = parseInt(bin, 2) >>> 0;
      view.setUint32(0, u32, false);
      value = view.getFloat32(0, false);
    }

    let category = 'Normalized (Số chuẩn hóa)';
    let formula = '';
    if (expRaw === maxExp) {
      if (fracIsZero) {
        category = sign === -1 ? 'Negative Infinity (−∞)' : 'Positive Infinity (+∞)';
        formula = `Exponent = toàn bit 1 (${maxExp}), Fraction = 0 ⇒ ${sign === -1 ? '−∞' : '+∞'}`;
      } else {
        category = 'NaN (Not a Number — Không phải số hợp lệ!)';
        formula = `Exponent = toàn bit 1 (${maxExp}), Fraction ≠ 0 ⇒ NaN`;
      }
    } else if (expRaw === 0) {
      if (fracIsZero) {
        category = sign === -1 ? 'Negative Zero (−0.0)' : 'Positive Zero (+0.0)';
        formula = 'Exponent = 0, Fraction = 0 ⇒ Giá trị bằng 0';
      } else {
        category = 'Denormalized (Số dưới chuẩn)';
        formula = `(-1)^${signBit} × 0.${fracStr.replace(/0+$/, '')}₂ × 2^(${1 - bias})`;
      }
    } else {
      const trimmedFrac = fracStr.replace(/0+$/, '') || '0';
      // Compute fraction decimal contribution
      let fracDec = 0;
      for (let i = 0; i < Math.min(fracStr.length, 30); i++) {
        if (fracStr[i] === '1') fracDec += Math.pow(2, -(i + 1));
      }
      formula = `(-1)^${signBit} × (1 + ${+fracDec.toFixed(6)}) × 2^(${expRaw} − ${bias}) = ${sign === -1 ? '−' : ''}(1.${trimmedFrac}₂) × 2^(${expUnbiased})`;
    }

    // Negated hex (XOR 0x80000000 for 32-bit)
    const flippedBin = (signBit === '1' ? '0' : '1') + bin.slice(1);
    const flippedHex = '0x' + BigInt('0b' + flippedBin).toString(16).toUpperCase().padStart(precision / 4, '0');

    return {
      precision,
      hex,
      bin,
      signBit,
      expStr,
      fracStr,
      expRaw,
      bias,
      expUnbiased,
      category,
      formula,
      value,
      valueStr: Number.isNaN(value) ? 'NaN' : (Object.is(value, -0) ? '-0' : String(value)),
      flippedHex
    };
  }

  /* ------------------------------------------------------------------------
     2. Two's Complement Overflow & MIPS mult / div (HI / LO)
     ------------------------------------------------------------------------ */
  function analyzeIntegerArith(a, b, op = 'add', bits = 8) {
    const mask = (1 << bits) - 1;
    const signBitMask = 1 << (bits - 1);
    const toSigned = (v) => (v & signBitMask) ? (v | ~mask) : (v & mask);
    const toBin = (v) => ((v & mask) >>> 0).toString(2).padStart(bits, '0');

    const aS = toSigned(a);
    const bS = toSigned(b);
    const rawRes = op === 'sub' ? (aS - bS) : (aS + bS);
    const wrapped = toSigned(rawRes);
    const minVal = -(1 << (bits - 1));
    const maxVal = (1 << (bits - 1)) - 1;
    const overflow = rawRes < minVal || rawRes > maxVal;

    let reason = 'Không tràn số (nằm trong khoảng biểu diễn [' + minVal + ', ' + maxVal + ']).';
    if (overflow) {
      if (op === 'add') {
        reason = aS > 0
          ? 'TRÀN SỐ (Overflow): Cộng 2 số DƯƠNG nhưng kết quả bị lật sang bit dấu ÂM (1)!'
          : 'TRÀN SỐ (Overflow): Cộng 2 số ÂM nhưng kết quả bị lật sang bit dấu DƯƠNG (0)!';
      } else {
        reason = aS >= 0
          ? 'TRÀN SỐ (Overflow): Số DƯƠNG trừ số ÂM vượt giới hạn dương (bit dấu thành 1)!'
          : 'TRÀN SỐ (Overflow): Số ÂM trừ số DƯƠNG vượt giới hạn âm (bit dấu thành 0)!';
      }
    }

    // 32-bit MIPS mult / div HI & LO
    const a32 = a | 0;
    const b32 = b | 0;
    const prod64 = BigInt(a32) * BigInt(b32);
    const hiMult = Number((prod64 >> 32n) & 0xFFFFFFFFn) | 0;
    const loMult = Number(prod64 & 0xFFFFFFFFn) | 0;
    const divLO = b32 !== 0 ? Math.trunc(a32 / b32) : 'Lỗi chia 0';
    const divHI = b32 !== 0 ? (a32 % b32) : 'Lỗi chia 0';

    return {
      bits, aS, bS, op,
      aBin: toBin(aS), bBin: toBin(bS), resBin: toBin(wrapped),
      trueResult: rawRes,
      wrappedResult: wrapped,
      overflow,
      reason,
      mult: { hi: hiMult, lo: loMult, prod64: prod64.toString() },
      div: { lo: divLO, hi: divHI }
    };
  }

  /* ------------------------------------------------------------------------
     3. Chapter 1: CPU Execution Time, Weighted CPI & Amdahl's Law
     Matches HCMUT Đề 201 CLC (Q3–5), Đề 201 (Q19–22), Quizzes (Q8–11), Review (Q1–4)
     ------------------------------------------------------------------------ */
  const PERF_PRESETS = {
    exam201_2002: {
      name: 'Đề cuối kỳ 201 Mã 2002 (Câu 19–22): 1000 lệnh, 2 GHz',
      freqGHz: 2.0,
      totalIC: 1000,
      targetSpeedup: 2.5,
      classes: [
        { name: 'Load / Store', pct: 40, cpi: 3.5 },
        { name: 'Jump', pct: 20, cpi: 1.0 },
        { name: 'Branch (Rẽ nhánh)', pct: 10, cpi: 2.5 },
        { name: 'ALU / Đại số', pct: 30, cpi: 3.0 }
      ]
    },
    exam201_clc: {
      name: 'Đề cuối kỳ 201 CLC (Câu 3–5): 420×10⁶ lệnh, 2 GHz',
      freqGHz: 2.0,
      totalIC: 420000000,
      targetSpeedup: 1.5,
      classes: [
        { name: 'Floating Point (FP)', pct: 47.6190476, count: 200000000, cpi: 2.0 },
        { name: 'Integer (ALU)', pct: 23.8095238, count: 100000000, cpi: 1.0 },
        { name: 'Data Transfer (L/S)', pct: 19.0476190, count: 80000000, cpi: 4.0 },
        { name: 'Branch', pct: 9.5238095, count: 40000000, cpi: 2.0 }
      ]
    },
    quiz_q8: {
      name: 'KTMT Quizzes (Câu 8–11): 1000 lệnh, 2 GHz',
      freqGHz: 2.0,
      totalIC: 1000,
      targetSpeedup: 1.5,
      classes: [
        { name: 'Load / Store', pct: 30, cpi: 2.5 },
        { name: 'Jump', pct: 10, cpi: 1.0 },
        { name: 'Branch', pct: 20, cpi: 1.5 },
        { name: 'ALU / Đại số', pct: 40, cpi: 2.0 }
      ]
    },
    handbook_d2_d3: {
      name: '📖 Sổ tay Dạng 2 & 3: 420M lệnh (FP=3, INT=2, L/S=4, Br=2) @ 2GHz',
      freqGHz: 2.0,
      totalIC: 420000000,
      targetSpeedup: 1.5,
      classes: [
        { name: 'Floating Point (FP)', pct: 47.6190476, count: 200000000, cpi: 3.0 },
        { name: 'Integer (INT)', pct: 23.8095238, count: 100000000, cpi: 2.0 },
        { name: 'Load / Store (L/S)', pct: 19.0476190, count: 80000000, cpi: 4.0 },
        { name: 'Branch', pct: 9.5238095, count: 40000000, cpi: 2.0 }
      ]
    }
  };

  function calculateCPUPerf(cfg) {
    const freqGHz = Math.max(0.001, Number(cfg.freqGHz) || 2.0);
    const totalIC = Math.max(1, Number(cfg.totalIC) || 1000);
    const classes = (cfg.classes || []).map(c => {
      const pct = Number(c.pct) || 0;
      const cpi = Number(c.cpi) || 0;
      const frac = pct / 100;
      const contribCPI = frac * cpi;
      return { name: c.name, pct, cpi, contribCPI };
    });

    const totalPct = classes.reduce((s, c) => s + c.pct, 0);
    const avgCPI = classes.reduce((s, c) => s + c.contribCPI, 0);
    const totalCycles = totalIC * avgCPI;
    const execTimeNs = totalCycles / freqGHz; // since 1 GHz = 1 cycle/ns
    const execTimeSec = execTimeNs / 1e9;

    // For each class, compute:
    // 1) Speedup if its CPI is halved (improved 2x)
    // 2) Required new CPI to achieve cfg.targetSpeedup
    const targetS = Math.max(1.01, Number(cfg.targetSpeedup) || 1.5);
    const targetNewAvgCPI = avgCPI / targetS;

    const analysis = classes.map(c => {
      const timeShare = avgCPI > 0 ? c.contribCPI / avgCPI : 0;
      const speedupIfHalved = avgCPI > 0 ? avgCPI / (avgCPI - c.contribCPI / 2) : 1;
      const maxTheoreticalSpeedup = (1 - timeShare) > 0.0001 ? (1 / (1 - timeShare)) : Infinity;
      const otherCPI = avgCPI - c.contribCPI;
      const reqClassContrib = targetNewAvgCPI - otherCPI;
      const reqNewCPI = c.pct > 0 ? (reqClassContrib / (c.pct / 100)) : -1;
      return {
        ...c,
        timeSharePct: +(timeShare * 100).toFixed(1),
        speedupIfHalved: +speedupIfHalved.toFixed(3),
        maxTheoreticalSpeedup: Number.isFinite(maxTheoreticalSpeedup) ? +maxTheoreticalSpeedup.toFixed(2) : '∞',
        reqNewCPI: +reqNewCPI.toFixed(3),
        feasible: reqNewCPI > 0
      };
    });

    return {
      freqGHz,
      totalIC,
      totalPct: +totalPct.toFixed(2),
      avgCPI: +avgCPI.toFixed(4),
      totalCycles: Math.round(totalCycles),
      execTimeNs: +execTimeNs.toFixed(2),
      execTimeSec: +execTimeSec.toFixed(6),
      targetSpeedup: targetS,
      targetNewAvgCPI: +targetNewAvgCPI.toFixed(4),
      analysis
    };
  }

  function calculateAmdahl(fractionPct, factorS) {
    const F = Math.max(0, Math.min(1, Number(fractionPct) / 100));
    const S = Math.max(0.01, Number(factorS) || 1);
    const speedup = 1 / ((1 - F) + F / S);
    const maxSpeedup = (1 - F) > 0.0001 ? 1 / (1 - F) : Infinity;
    return {
      F, S,
      speedup: +speedup.toFixed(3),
      maxSpeedup: Number.isFinite(maxSpeedup) ? +maxSpeedup.toFixed(2) : '∞',
      savedPct: +((1 - 1 / speedup) * 100).toFixed(1)
    };
  }

  /* ------------------------------------------------------------------------
     4. Chapter 3 Slides 7–19: 4-Bit Hardware Shift-Add Multiplier & Restoring Divider
     ------------------------------------------------------------------------ */
  function simulateShiftAddMultiply(mcandIn, mplierIn, bits = 4) {
    const mask = (1 << bits) - 1;
    let mcand = (Math.abs(Math.trunc(mcandIn)) & mask);
    let mplier = (Math.abs(Math.trunc(mplierIn)) & mask);
    let product = 0;
    const toB = (v, n) => (v >>> 0).toString(2).padStart(n, '0');
    const steps = [{
      iter: 0,
      action: 'Khởi tạo thanh ghi (Product = 0)',
      m0: mplier & 1,
      mcandBin: toB(mcand, bits * 2),
      mplierBin: toB(mplier, bits),
      productBin: toB(product, bits * 2),
      productDec: product
    }];

    for (let i = 1; i <= bits; i++) {
      const lsb = mplier & 1;
      let action = '';
      if (lsb === 1) {
        product += mcand;
        action = `m0 = 1 ⇒ Product += Multiplicand; dịch trái Mcand, dịch phải Mplier`;
      } else {
        action = `m0 = 0 ⇒ Không cộng; dịch trái Mcand, dịch phải Mplier`;
      }
      mcand = mcand << 1;
      mplier = mplier >>> 1;
      steps.push({
        iter: i,
        action,
        m0: lsb,
        mcandBin: toB(mcand, bits * 2),
        mplierBin: toB(mplier, bits),
        productBin: toB(product, bits * 2),
        productDec: product
      });
    }

    return {
      a: Math.abs(Math.trunc(mcandIn)) & mask,
      b: Math.abs(Math.trunc(mplierIn)) & mask,
      bits,
      result: product,
      resultBin: toB(product, bits * 2),
      steps
    };
  }

  function simulateRestoringDivision(dividendIn, divisorIn, bits = 4) {
    const mask = (1 << bits) - 1;
    const dividend = Math.abs(Math.trunc(dividendIn)) & mask;
    const divisorVal = Math.max(1, Math.abs(Math.trunc(divisorIn)) & mask);
    let remainder = dividend;
    let divisor = divisorVal << bits;
    let quotient = 0;
    const toB = (v, n) => ((v & ((1 << n) - 1)) >>> 0).toString(2).padStart(n, '0');

    const steps = [{
      iter: 0,
      action: 'Khởi tạo: Remainder = Dividend, Divisor ở nửa cao',
      quotientBin: toB(quotient, bits),
      divisorBin: toB(divisor, bits * 2),
      remBin: toB(remainder, bits * 2),
      remVal: remainder
    }];

    for (let i = 1; i <= bits + 1; i++) {
      const diff = remainder - divisor;
      let action = '';
      if (diff >= 0) {
        remainder = diff;
        quotient = ((quotient << 1) | 1) & mask;
        action = `Rem − Div ≥ 0 ⇒ Giữ Rem=${remainder}, dịch trái Q chèn 1; dịch phải Div`;
      } else {
        quotient = (quotient << 1) & mask;
        action = `Rem − Div < 0 ⇒ Phục hồi Rem=${remainder} (Restoring), dịch trái Q chèn 0; dịch phải Div`;
      }
      divisor = divisor >>> 1;
      steps.push({
        iter: i,
        action,
        quotientBin: toB(quotient, bits),
        divisorBin: toB(divisor, bits * 2),
        remBin: toB(remainder, bits * 2),
        remVal: remainder
      });
    }

    return {
      dividend, divisor: divisorVal, bits,
      quotient, remainder,
      steps
    };
  }

  /* ------------------------------------------------------------------------
     5. Signed Hardware Multiplication: Booth's Algorithm (4-bit Two's Complement)
     ------------------------------------------------------------------------ */
  function simulateBoothMultiply(mcandIn, mplierIn, bits = 4) {
    const minVal = -(1 << (bits - 1));
    const maxVal = (1 << (bits - 1)) - 1;
    const mask = (1 << bits) - 1;
    const accBits = bits + 1; // 1 extra guard bit prevents overflow when M = -2^(bits-1) (e.g. -8)!
    const accMask = (1 << accBits) - 1;
    const clampSigned = (v) => Math.max(minVal, Math.min(maxVal, Math.trunc(Number(v) || 0)));
    const aSigned = clampSigned(mcandIn);
    const bSigned = clampSigned(mplierIn);
    const toB = (v, n) => ((v & ((1 << n) - 1)) >>> 0).toString(2).padStart(n, '0');
    const toSigned = (v, n) => {
      const m = v & ((1 << n) - 1);
      return (m & (1 << (n - 1))) ? (m - (1 << n)) : m;
    };

    const M = aSigned & accMask;
    let A = 0;
    let Q = bSigned & mask;
    let Qm1 = 0;

    const steps = [{
      iter: 0,
      pair: `${Q & 1}${Qm1}`,
      op: 'INIT',
      action: `Khởi tạo: M = ${aSigned} (${toB(aSigned, bits)}₂), Q = ${bSigned} (${toB(Q, bits)}₂), A = ${toB(0, accBits)}₂ (có 1 bit bảo vệ dấu), Q₋₁ = 0`,
      aBin: toB(A, accBits),
      qBin: toB(Q, bits),
      qm1: Qm1,
      mBin: toB(aSigned, bits),
      combinedBin: `${toB(A & mask, bits)} ${toB(Q, bits)}`
    }];

    for (let i = 1; i <= bits; i++) {
      const q0 = Q & 1;
      const pair = `${q0}${Qm1}`;
      let op = 'NOP';
      let note = '';
      if (pair === '10') {
        A = (A - M) & accMask;
        op = 'SUB';
        note = `(Q₀, Q₋₁) = 10 ⇒ A ← A − M (${toB(A, accBits)}₂), rồi dịch phải số học ASR(A, Q, Q₋₁)`;
      } else if (pair === '01') {
        A = (A + M) & accMask;
        op = 'ADD';
        note = `(Q₀, Q₋₁) = 01 ⇒ A ← A + M (${toB(A, accBits)}₂), rồi dịch phải số học ASR(A, Q, Q₋₁)`;
      } else {
        note = `(Q₀, Q₋₁) = ${pair} ⇒ Không cộng/trừ, chỉ dịch phải số học ASR(A, Q, Q₋₁)`;
      }
      // Arithmetic Shift Right across (A[accBits], Q[bits], Qm1) preserving MSB of A
      const newQm1 = Q & 1;
      const aLsb = A & 1;
      const aSign = A & (1 << (accBits - 1));
      Q = ((Q >>> 1) | (aLsb << (bits - 1))) & mask;
      A = ((A >>> 1) | aSign) & accMask;
      Qm1 = newQm1;

      steps.push({
        iter: i,
        pair,
        op,
        action: note,
        aBin: toB(A, accBits),
        qBin: toB(Q, bits),
        qm1: Qm1,
        mBin: toB(aSigned, bits),
        combinedBin: `${toB(A & mask, bits)} ${toB(Q, bits)}`
      });
    }

    const rawProd = (((A & mask) << bits) | Q) & ((1 << (bits * 2)) - 1);
    const result = toSigned(rawProd, bits * 2);
    return {
      a: aSigned,
      b: bSigned,
      bits,
      mBin: toB(aSigned, bits),
      qInitBin: toB(bSigned & mask, bits),
      result,
      resultBin: toB(rawProd, bits * 2),
      steps
    };
  }

  /* ------------------------------------------------------------------------
     6. Step-by-Step IEEE 754 Single-Precision Addition / Subtraction (Ch3)
     ------------------------------------------------------------------------ */
  function simulateIEEE754AddSub(aIn, bIn, op = 'add') {
    const aNum = Number(aIn);
    const bOrig = Number(bIn);
    const aVal = Number.isFinite(aNum) ? Math.fround(aNum) : 0;
    const bValOrig = Number.isFinite(bOrig) ? Math.fround(bOrig) : 0;
    const bVal = op === 'sub' ? Math.fround(-bValOrig) : bValOrig;
    const infoA = decimalToIEEE754(aVal, 32);
    const infoB = decimalToIEEE754(bVal, 32);
    const finalFloat = Math.fround(aVal + bVal);
    const infoRes = decimalToIEEE754(finalFloat, 32);

    const fmtSig = (sigInt) => {
      const b24 = (sigInt >>> 0).toString(2).padStart(24, '0');
      return `${b24[0]}.${b24.slice(1, 13)}…`;
    };
    const sigA = infoA.expRaw === 0 ? parseInt(infoA.fracStr, 2) : (0x800000 | parseInt(infoA.fracStr, 2));
    const sigB = infoB.expRaw === 0 ? parseInt(infoB.fracStr, 2) : (0x800000 | parseInt(infoB.fracStr, 2));
    const eA = infoA.expRaw === 0 ? -126 : infoA.expUnbiased;
    const eB = infoB.expRaw === 0 ? -126 : infoB.expUnbiased;

    const aIsLargerExp = eA >= eB;
    const bigExp = aIsLargerExp ? eA : eB;
    const shift = Math.min(26, Math.abs(eA - eB));
    const alignedA = aIsLargerExp ? sigA : (sigA >>> shift);
    const alignedB = aIsLargerExp ? (sigB >>> shift) : sigB;

    const signedA = infoA.signBit === '1' ? -alignedA : alignedA;
    const signedB = infoB.signBit === '1' ? -alignedB : alignedB;
    const sumSigned = signedA + signedB;
    const resSign = sumSigned < 0 ? 1 : 0;
    let mag = Math.abs(sumSigned);
    let normExp = bigExp;
    let normAction = 'Đã ở dạng chuẩn 1.xxx (không cần dịch).';

    if (mag === 0) {
      normAction = 'Phần định trị bằng 0 ⇒ kết quả là +0.0 (toàn bit 0).';
    } else if (mag >= 0x1000000) {
      let rShifts = 0;
      while (mag >= 0x1000000) { mag = Math.round(mag / 2); normExp++; rShifts++; }
      normAction = `Tràn bit nhớ ở vị trí nguyên (≥ 2.0) ⇒ dịch phải ${rShifts} bit và tăng số mũ lên e = ${normExp}.`;
    } else if (mag < 0x800000) {
      let lShifts = 0;
      while (mag < 0x800000 && normExp > -126 && lShifts < 24) { mag <<= 1; normExp--; lShifts++; }
      normAction = `Bit dẫn đầu là 0 (< 1.0) ⇒ dịch trái ${lShifts} bit và giảm số mũ xuống e = ${normExp}.`;
    }

    const opSym = op === 'sub' ? '−' : '+';
    const steps = [
      {
        step: 1,
        title: 'Giải mã A và B về dạng chuẩn hóa (-1)^S × 1.frac × 2^e',
        summary: `A = ${aVal} (${infoA.hex}) → S=${infoA.signBit}, e=${eA}, M=${fmtSig(sigA)} | ${op === 'sub' ? '−B' : 'B'} = ${bVal} (${infoB.hex}) → S=${infoB.signBit}, e=${eB}, M=${fmtSig(sigB)}`,
        detail: op === 'sub'
          ? `Phép trừ A − B được chuyển thành cộng A + (−B) bằng cách đảo bit dấu của B (${bValOrig} → ${bVal}).`
          : `Khôi phục bit ẩn (hidden bit 1.) phía trước phần Fraction 23-bit để tạo định trị 24-bit.`
      },
      {
        step: 2,
        title: 'Căn chỉnh số mũ (Exponent Alignment)',
        summary: shift === 0
          ? `Hai số đã cùng số mũ e = ${bigExp} ⇒ không cần dịch phải!`
          : `Chọn số mũ lớn hơn e = ${bigExp} (chênh lệch Δe = ${shift}). Dịch phải định trị của ${aIsLargerExp ? 'B' : 'A'} đi ${shift} bit.`,
        detail: `Sau căn chỉnh ở 2^${bigExp}: M_A = ${infoA.signBit === '1' ? '−' : '+'}${fmtSig(alignedA)}, M_B = ${infoB.signBit === '1' ? '−' : '+'}${fmtSig(alignedB)}.`
      },
      {
        step: 3,
        title: 'Cộng / Trừ phần định trị có dấu (Significand ALU)',
        summary: `(${signedA >= 0 ? '+' : '−'}${(Math.abs(signedA) / 0x800000).toFixed(5)}) + (${signedB >= 0 ? '+' : '−'}${(Math.abs(signedB) / 0x800000).toFixed(5)}) = ${resSign ? '−' : '+'}${(Math.abs(sumSigned) / 0x800000).toFixed(5)} × 2^${bigExp}`,
        detail: infoA.signBit === infoB.signBit
          ? `Hai toán hạng cùng dấu ⇒ cộng độ lớn, giữ nguyên dấu (${resSign ? 'âm' : 'dương'}).`
          : `Hai toán hạng trái dấu ⇒ lấy số lớn trừ số bé và lấy dấu của toán hạng có độ lớn lớn hơn.`
      },
      {
        step: 4,
        title: 'Chuẩn hóa kết quả (Normalization)',
        summary: normAction,
        detail: mag === 0
          ? `Số mũ mã hóa = 0, định trị = 0.`
          : `Định trị sau chuẩn hóa: ${resSign ? '−' : '+'}${fmtSig(mag)} × 2^${normExp} (Exp biased = ${normExp} + 127 = ${normExp + 127}).`
      },
      {
        step: 5,
        title: 'Làm tròn (Round to Nearest Even) & Đóng gói 32-bit IEEE 754',
        summary: `${aVal} ${opSym} ${bValOrig} = ${infoRes.valueStr} ⇒ Hex = ${infoRes.hex}`,
        detail: `Sign=${infoRes.signBit} | Exp=${infoRes.expStr} (${infoRes.expRaw}) | Frac=${infoRes.fracStr}. (Khớp chuẩn phần cứng Float32!)`
      }
    ];

    return {
      a: aVal, b: bValOrig, op, opSym,
      infoA, infoB, infoRes,
      steps
    };
  }

  global.ArithmeticPerfEngine = {
    decimalToIEEE754,
    hexToIEEE754,
    analyzeIntegerArith,
    PERF_PRESETS,
    calculateCPUPerf,
    calculateAmdahl,
    simulateShiftAddMultiply,
    simulateRestoringDivision,
    simulateBoothMultiply,
    simulateIEEE754AddSub
  };
})(window);
