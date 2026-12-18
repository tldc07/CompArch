/* ==========================================================================
   Chapter 2 Engine: Byte-Addressable Memory, Big/Little-Endian,
   Load/Store (lb/lbu/lh/lhu/lw/sb/sh/sw), Stack ($sp) & jal/jr Trace,
   and Branch/Jump Address Reach Calculator
   Aligned with HCMUT CO2007 / CO2008 Exams (201, 201 CLC, Quizzes, Test 115)
   ========================================================================== */

(function (global) {
  'use strict';

  function hexByte(b) {
    return '0x' + ((b & 0xFF).toString(16).toUpperCase().padStart(2, '0'));
  }

  function hex32(v) {
    return '0x' + ((v >>> 0).toString(16).toUpperCase().padStart(8, '0'));
  }

  const MEMORY_PRESETS = {
    exam201_clc: {
      name: 'Đề cuối kỳ 201 CLC (Fig. 1, Câu 9–10) & Quizzes (Câu 20–22)',
      endian: 'big',
      baseAddr: 8,
      regS0: 8,
      bytes: [0x12, 0x34, 0x56, 0x78, 0x9A, 0xBC, 0xDE, 0xF0],
      defaultOp: 'lb',
      defaultOffset: 6
    },
    exam201_q31: {
      name: 'Đề cuối kỳ 201 Mã 2002 (Câu 31): 0x00CA2021 Little-Endian',
      endian: 'little',
      baseAddr: 0x10000000,
      regS0: 0x10000000,
      bytes: [0x21, 0x20, 0xCA, 0x00, 0x78, 0x56, 0x34, 0x12],
      defaultOp: 'lb',
      defaultOffset: 3
    },
    test115_q23: {
      name: 'Practice Test 115 (Câu 23): Big-Endian Word 27 (0x1B) tại địa chỉ 56..59',
      endian: 'big',
      baseAddr: 56,
      regS0: 56,
      bytes: [0x00, 0x00, 0x00, 0x1B, 0xFF, 0xFF, 0xFF, 0xE5],
      defaultOp: 'lw',
      defaultOffset: 0
    }
  };

  /* ------------------------------------------------------------------------
     1. Execute Load / Store on Byte-Addressable Memory (Big / Little Endian)
     ------------------------------------------------------------------------ */
  function executeMemOp({ op, baseAddr, bytes, regS0, offset, endian = 'big', writeVal = 0x00CA2021 }) {
    const effAddr = (regS0 + offset) >>> 0;
    const relIdx = effAddr - baseAddr;
    const isLoad = ['lb', 'lbu', 'lh', 'lhu', 'lw'].includes(op);
    const size = (op === 'lb' || op === 'lbu' || op === 'sb') ? 1 : ((op === 'lh' || op === 'lhu' || op === 'sh') ? 2 : 4);

    // Alignment check (MIPS strict hardware requirement)
    if (size === 4 && (effAddr % 4 !== 0)) {
      return {
        ok: false,
        error: `Lỗi căn lề bộ nhớ (Address Alignment Error)! Lệnh \`${op}\` yêu cầu địa chỉ chia hết cho 4, nhưng \`$s0 + ${offset} = ${effAddr}\` (${effAddr} mod 4 = ${effAddr % 4}).`,
        effAddr, size, accessedIndices: []
      };
    }
    if (size === 2 && (effAddr % 2 !== 0)) {
      return {
        ok: false,
        error: `Lỗi căn lề bộ nhớ! Lệnh \`${op}\` yêu cầu địa chỉ chia hết cho 2, nhưng địa chỉ là ${effAddr}.`,
        effAddr, size, accessedIndices: []
      };
    }
    if (relIdx < 0 || relIdx + size > bytes.length) {
      return {
        ok: false,
        error: `Địa chỉ ${effAddr} (${hex32(effAddr)}) vượt ngoài phạm vi bảng bộ nhớ mô phỏng (${baseAddr}..${baseAddr + bytes.length - 1}).`,
        effAddr, size, accessedIndices: []
      };
    }

    const accessedIndices = [];
    for (let i = 0; i < size; i++) accessedIndices.push(relIdx + i);

    const newBytes = [...bytes];
    let result32 = 0;
    let explanation = '';

    if (isLoad) {
      const slice = accessedIndices.map(i => bytes[i] & 0xFF);
      let raw = 0;
      if (size === 1) {
        raw = slice[0];
      } else if (endian === 'big') {
        slice.forEach(b => { raw = ((raw << 8) | b) >>> 0; });
      } else {
        for (let i = slice.length - 1; i >= 0; i--) {
          raw = ((raw << 8) | slice[i]) >>> 0;
        }
      }

      if (op === 'lb') {
        result32 = (raw & 0x80) ? (raw | 0xFFFFFF00) >>> 0 : raw;
        explanation = `Đọc 1 byte tại địa chỉ ${effAddr} = \`${hexByte(raw)}\` (bit dấu = ${(raw >> 7) & 1}) → Mở rộng dấu (Sign-Extend) thành \`${hex32(result32)}\` (dec: ${result32 | 0}).`;
      } else if (op === 'lbu') {
        result32 = raw >>> 0;
        explanation = `Đọc 1 byte tại địa chỉ ${effAddr} = \`${hexByte(raw)}\` → Mở rộng không (Zero-Extend) thành \`${hex32(result32)}\` (dec: ${result32}).`;
      } else if (op === 'lh') {
        result32 = (raw & 0x8000) ? (raw | 0xFFFF0000) >>> 0 : raw;
        explanation = `Đọc 2 byte [${slice.map(hexByte).join(', ')}] theo chuẩn **${endian === 'big' ? 'Big-Endian (MSB ở địa chỉ thấp)' : 'Little-Endian (LSB ở địa chỉ thấp)'}** = \`0x${raw.toString(16).toUpperCase().padStart(4, '0')}\` → Sign-Extend thành \`${hex32(result32)}\` (dec: ${result32 | 0}).`;
      } else if (op === 'lhu') {
        result32 = raw >>> 0;
        explanation = `Đọc 2 byte [${slice.map(hexByte).join(', ')}] (${endian === 'big' ? 'Big-Endian' : 'Little-Endian'}) → Zero-Extend thành \`${hex32(result32)}\` (dec: ${result32}).`;
      } else {
        result32 = raw >>> 0;
        explanation = `Đọc 4 byte [${slice.map(hexByte).join(', ')}] theo **${endian === 'big' ? 'Big-Endian' : 'Little-Endian'}** → Word 32-bit = \`${hex32(result32)}\` (signed: ${result32 | 0}).`;
      }
    } else {
      // Store operation
      const val = writeVal >>> 0;
      const storeBytes = [];
      for (let i = 0; i < size; i++) {
        const shift = endian === 'big' ? ((size - 1 - i) * 8) : (i * 8);
        const b = (val >>> shift) & 0xFF;
        newBytes[relIdx + i] = b;
        storeBytes.push(b);
      }
      result32 = val;
      explanation = `Ghi ${size} byte từ \`${hex32(val)}\` vào các ô nhớ [${accessedIndices.map(i => baseAddr + i).join(', ')}] theo **${endian === 'big' ? 'Big-Endian' : 'Little-Endian'}**: [${storeBytes.map(hexByte).join(', ')}].`;
    }

    return {
      ok: true,
      op,
      isLoad,
      size,
      endian,
      effAddr,
      accessedIndices,
      result32,
      resultHex: hex32(result32),
      resultSigned: result32 | 0,
      newBytes,
      explanation
    };
  }

  /* ------------------------------------------------------------------------
     2. Stack ($sp) & Procedure Call (jal / jr $ra) Step-by-Step Tracer
     Matches Đề 201 Mã 2002 (Câu 28–30) & Đề 201 CLC (Câu 8)
     ------------------------------------------------------------------------ */
  const STACK_SCENARIOS = {
    exam201_jal: {
      name: 'Đề cuối kỳ 201 (Câu 28–30): jal funcX & jr $ra',
      steps: [
        {
          pc: '0x40000000', inst: 'jal funcX  # funcX tại 0x4000000C',
          nextPC: '0x4000000C', ra: '0x40000004', sp: '0x7FFFEFFC', a0: 5,
          stack: [],
          note: 'Lệnh `jal` lưu địa chỉ lệnh kế tiếp `PC + 4 = 0x40000004` vào thanh ghi `$ra`, đồng thời nhảy `PC = 0x4000000C` (đầu hàm `funcX`).'
        },
        {
          pc: '0x4000000C', inst: 'addi $sp, $sp, -4  # cấp phát 1 word trên Stack',
          nextPC: '0x40000010', ra: '0x40000004', sp: '0x7FFFEFF8', a0: 5,
          stack: [{ addr: '0x7FFFEFF8', label: '(trống - vừa mở)', val: '—' }],
          note: 'Stack trong MIPS mọc từ **địa chỉ cao xuống địa chỉ thấp** ⇒ muốn đẩy 1 word (4 byte) vào đỉnh Stack phải giảm `$sp` đi 4.'
        },
        {
          pc: '0x40000010', inst: 'sw $ra, 0($sp)  # Push $ra lên đỉnh Stack',
          nextPC: '0x40000014', ra: '0x40000004', sp: '0x7FFFEFF8', a0: 5,
          stack: [{ addr: '0x7FFFEFF8', label: '$ra đã lưu', val: '0x40000004' }],
          note: 'Cặp lệnh `addi $sp, $sp, -4` + `sw $ra, 0($sp)` thực hiện thao tác **Push `$ra` lên đỉnh Stack** (Đề 201 CLC Câu 8!).'
        },
        {
          pc: '0x40000014', inst: 'addi $a0, $a0, 1  # thân hàm funcX',
          nextPC: '0x40000018', ra: '0x40000004', sp: '0x7FFFEFF8', a0: 6,
          stack: [{ addr: '0x7FFFEFF8', label: '$ra đã lưu', val: '0x40000004' }],
          note: 'Thực thi công việc trong hàm `funcX`: tăng `$a0` từ 5 lên 6.'
        },
        {
          pc: '0x40000018', inst: 'lw $ra, 0($sp)  # Pop $ra từ Stack',
          nextPC: '0x4000001C', ra: '0x40000004', sp: '0x7FFFEFF8', a0: 6,
          stack: [{ addr: '0x7FFFEFF8', label: '$ra vừa đọc lại', val: '0x40000004' }],
          note: 'Khôi phục địa chỉ trở về từ đỉnh Stack vào `$ra`.'
        },
        {
          pc: '0x4000001C', inst: 'addi $sp, $sp, 4  # giải phóng Stack',
          nextPC: '0x40000020', ra: '0x40000004', sp: '0x7FFFEFFC', a0: 6,
          stack: [],
          note: 'Trả thanh ghi `$sp` về vị trí ban đầu trước khi thoát hàm.'
        },
        {
          pc: '0x40000020', inst: 'jr $ra  # trở về địa chỉ lưu trong $ra',
          nextPC: '0x40000004', ra: '0x40000004', sp: '0x7FFFEFFC', a0: 6,
          stack: [],
          note: 'Lệnh `jr $ra` gán `PC ← $ra = 0x40000004`, quay lại đúng lệnh ngay sau `jal funcX` (Đề 201 Câu 30!).'
        }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     3. Branch & Jump Range Calculator + 32-bit Constant / Bitwise Helper
     ------------------------------------------------------------------------ */
  function analyzeBranchJump(pcHex, jWordHex) {
    const pc = (parseInt(String(pcHex).replace(/^0x/i, ''), 16) || 0x40000080) >>> 0;
    const pcPlus4 = (pc + 4) >>> 0;
    const minBranchAddr = (pcPlus4 - (32768 * 4)) >>> 0;
    const maxBranchAddr = (pcPlus4 + (32767 * 4)) >>> 0;
    const jumpSegStart = (pcPlus4 & 0xF0000000) >>> 0;
    const jumpSegEnd = (jumpSegStart | 0x0FFFFFFC) >>> 0;

    let jTarget = null;
    if (jWordHex) {
      const w = (parseInt(String(jWordHex).replace(/^0x/i, ''), 16) || 0) >>> 0;
      const addr26 = w & 0x03FFFFFF;
      jTarget = ((pcPlus4 & 0xF0000000) | (addr26 << 2)) >>> 0;
    }

    return {
      pcHex: hex32(pc),
      pcPlus4Hex: hex32(pcPlus4),
      branchRangeInst: '−32,768 đến +32,767 lệnh (±2¹⁵ lệnh từ PC+4)',
      branchRangeBytes: '−131,072 đến +131,068 byte (±2¹⁷ byte từ PC+4)',
      minBranchHex: hex32(minBranchAddr),
      maxBranchHex: hex32(maxBranchAddr),
      top4Bits: ((pcPlus4 >>> 28) & 0xF).toString(2).padStart(4, '0'),
      jumpSegStartHex: hex32(jumpSegStart),
      jumpSegEndHex: hex32(jumpSegEnd),
      jTargetHex: jTarget !== null ? hex32(jTarget) : null
    };
  }

  global.ISAMemoryEngine = {
    MEMORY_PRESETS,
    executeMemOp,
    STACK_SCENARIOS,
    analyzeBranchJump,
    hexByte,
    hex32
  };
})(window);
