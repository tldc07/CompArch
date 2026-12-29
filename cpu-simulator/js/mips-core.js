/* ==========================================================================
   MIPS-32 Core CPU Engine (Assembler, Decoder, Single-Cycle & 5-Stage Pipeline)
   Aligned with HCMUT Computer Architecture (CO2007 / CO2008)
   ========================================================================== */

(function (global) {
  'use strict';

  const REG_NAMES = [
    '$zero', '$at', '$v0', '$v1',
    '$a0', '$a1', '$a2', '$a3',
    '$t0', '$t1', '$t2', '$t3', '$t4', '$t5', '$t6', '$t7',
    '$s0', '$s1', '$s2', '$s3', '$s4', '$s5', '$s6', '$s7',
    '$t8', '$t9', '$k0', '$k1',
    '$gp', '$sp', '$fp', '$ra'
  ];

  const REG_MAP = {};
  REG_NAMES.forEach((name, idx) => {
    REG_MAP[name] = idx;
    REG_MAP['$' + idx] = idx;
    REG_MAP[name.slice(1)] = idx;
  });
  REG_MAP['$0'] = 0;
  REG_MAP['$s8'] = 30;

  const OPCODES = {
    add: 0x00, addu: 0x00, sub: 0x00, subu: 0x00,
    and: 0x00, or: 0x00, nor: 0x00, xor: 0x00,
    slt: 0x00, sltu: 0x00, sll: 0x00, srl: 0x00, sra: 0x00,
    sllv: 0x00, srlv: 0x00, srav: 0x00,
    mult: 0x00, multu: 0x00, div: 0x00, divu: 0x00,
    mfhi: 0x00, mflo: 0x00, mthi: 0x00, mtlo: 0x00,
    jr: 0x00, jalr: 0x00, syscall: 0x00, nop: 0x00,
    bltz: 0x01, bgez: 0x01,
    j: 0x02, jal: 0x03,
    beq: 0x04, bne: 0x05, blez: 0x06, bgtz: 0x07,
    addi: 0x08, addiu: 0x09, slti: 0x0A, sltiu: 0x0B,
    andi: 0x0C, ori: 0x0D, xori: 0x0E, lui: 0x0F,
    lb: 0x20, lh: 0x21, lw: 0x23, lbu: 0x24, lhu: 0x25,
    sb: 0x28, sh: 0x29, sw: 0x2B
  };

  const FUNCTS = {
    sll: 0x00, srl: 0x02, sra: 0x03,
    sllv: 0x04, srlv: 0x06, srav: 0x07,
    jr: 0x08, jalr: 0x09, syscall: 0x0C, nop: 0x00,
    mfhi: 0x10, mthi: 0x11, mflo: 0x12, mtlo: 0x13,
    mult: 0x18, multu: 0x19, div: 0x1A, divu: 0x1B,
    add: 0x20, addu: 0x21, sub: 0x22, subu: 0x23,
    and: 0x24, or: 0x25, xor: 0x26, nor: 0x27,
    slt: 0x2A, sltu: 0x2B
  };

  const R_TYPES = new Set(['add','addu','sub','subu','and','or','nor','xor','slt','sltu','sll','srl','sra','sllv','srlv','srav','mult','multu','div','divu','mfhi','mflo','mthi','mtlo','jr','jalr','syscall','nop']);
  const J_TYPES = new Set(['j','jal']);
  const LOAD_OPS = new Set(['lw','lb','lh','lbu','lhu']);
  const STORE_OPS = new Set(['sw','sb','sh']);
  const BRANCH_OPS = new Set(['beq','bne','blez','bgtz','bltz','bgez']);
  const BRANCH_ZERO_OPS = new Set(['blez','bgtz','bltz','bgez']);

  function toHex32(val) {
    return '0x' + ((val >>> 0).toString(16).toUpperCase().padStart(8, '0'));
  }

  function toBin(val, bits) {
    const mask = bits >= 32 ? 0xFFFFFFFF : ((1 << bits) - 1);
    return ((val & mask) >>> 0).toString(2).padStart(bits, '0');
  }

  function signExtend16(v) {
    const u = v & 0xFFFF;
    return (u & 0x8000) ? (u | 0xFFFF0000) : u;
  }

  function parseReg(token) {
    if (!token) return 0;
    const clean = token.trim().replace(/,$/, '').toLowerCase();
    if (clean in REG_MAP) return REG_MAP[clean];
    return 0;
  }

  function parseNumber(token) {
    if (token === undefined || token === null) return 0;
    const s = String(token).trim();
    if (/^-?0x[0-9a-f]+$/i.test(s)) return parseInt(s, 16);
    if (/^-?0b[01]+$/i.test(s)) return parseInt(s.replace(/0b/i, ''), 2);
    const n = parseInt(s, 10);
    return isNaN(n) ? 0 : n;
  }

  function regName(idx) {
    return REG_NAMES[idx & 31] || ('$'+idx);
  }

  /* ------------------------------------------------------------------------
     Control Signals & ALU Control (Exact HCMUT Chapter 4 Slide 20-21)
     ------------------------------------------------------------------------ */
  function getControlSignals(inst) {
    const op = inst.op;
    let RegDst = '0', ALUSrc = '0', MemtoReg = '0', RegWrite = '0';
    let MemRead = '0', MemWrite = '0', Branch = '0', Jump = '0';
    let ALUOp = '00', ALUCtrl = '0010', ALUFnName = 'ADD';

    if (op === 'nop') {
      RegDst = '1'; ALUSrc = '0'; MemtoReg = '0'; RegWrite = '0';
      MemRead = '0'; MemWrite = '0'; Branch = '0'; Jump = '0';
      ALUOp = '00'; ALUCtrl = '0000'; ALUFnName = 'NOP (SLL $0,$0,0)';
    } else if (R_TYPES.has(op)) {
      RegDst = '1'; ALUSrc = '0'; MemtoReg = '0';
      RegWrite = (op === 'jr' || op === 'mult' || op === 'multu' || op === 'div' || op === 'divu' || op === 'mthi' || op === 'mtlo' || op === 'syscall' ? '0' : '1');
      MemRead = '0'; MemWrite = '0'; Branch = '0'; Jump = (op === 'jr' || op === 'jalr' ? '1' : '0');
      ALUOp = '10';
      switch (op) {
        case 'add': case 'addu': ALUCtrl = '0010'; ALUFnName = 'ADD'; break;
        case 'sub': case 'subu': ALUCtrl = '0110'; ALUFnName = 'SUB'; break;
        case 'and': ALUCtrl = '0000'; ALUFnName = 'AND'; break;
        case 'or': ALUCtrl = '0001'; ALUFnName = 'OR'; break;
        case 'slt': case 'sltu': ALUCtrl = '0111'; ALUFnName = 'SLT'; break;
        case 'nor': ALUCtrl = '1100'; ALUFnName = 'NOR'; break;
        case 'xor': ALUCtrl = '0011'; ALUFnName = 'XOR'; break;
        case 'sll': case 'sllv': ALUCtrl = '1000'; ALUFnName = op.toUpperCase(); break;
        case 'srl': case 'srlv': ALUCtrl = '1001'; ALUFnName = op.toUpperCase(); break;
        case 'sra': case 'srav': ALUCtrl = '1011'; ALUFnName = op.toUpperCase(); break;
        case 'mult': case 'multu': ALUCtrl = '1101'; ALUFnName = op.toUpperCase() + ' (HI/LO)'; break;
        case 'div': case 'divu': ALUCtrl = '1110'; ALUFnName = op.toUpperCase() + ' (HI/LO)'; break;
        case 'mfhi': ALUCtrl = '1111'; ALUFnName = 'MFHI'; break;
        case 'mflo': ALUCtrl = '1111'; ALUFnName = 'MFLO'; break;
        case 'mthi': ALUCtrl = '1111'; ALUFnName = 'MTHI (HI←rs)'; break;
        case 'mtlo': ALUCtrl = '1111'; ALUFnName = 'MTLO (LO←rs)'; break;
        case 'jr': ALUCtrl = '0010'; ALUFnName = 'JR (PC←rs)'; break;
        case 'jalr': ALUCtrl = '0010'; ALUFnName = 'JALR (rd←PC+4, PC←rs)'; break;
        case 'syscall': ALUCtrl = '0000'; ALUFnName = 'SYSCALL (OS Trap)'; break;
      }
    } else if (LOAD_OPS.has(op)) {
      RegDst = '0'; ALUSrc = '1'; MemtoReg = '1'; RegWrite = '1';
      MemRead = '1'; MemWrite = '0'; Branch = '0'; Jump = '0';
      ALUOp = '00'; ALUCtrl = '0010'; ALUFnName = 'ADD (Addr)';
    } else if (STORE_OPS.has(op)) {
      RegDst = 'X'; ALUSrc = '1'; MemtoReg = 'X'; RegWrite = '0';
      MemRead = '0'; MemWrite = '1'; Branch = '0'; Jump = '0';
      ALUOp = '00'; ALUCtrl = '0010'; ALUFnName = 'ADD (Addr)';
    } else if (BRANCH_OPS.has(op)) {
      RegDst = 'X'; ALUSrc = '0'; MemtoReg = 'X'; RegWrite = '0';
      MemRead = '0'; MemWrite = '0'; Branch = '1'; Jump = '0';
      ALUOp = '01'; ALUCtrl = '0110'; ALUFnName = 'SUB (Compare)';
    } else if (J_TYPES.has(op)) {
      RegDst = 'X'; ALUSrc = 'X'; MemtoReg = 'X'; RegWrite = (op === 'jal' ? '1' : '0');
      MemRead = '0'; MemWrite = '0'; Branch = '0'; Jump = '1';
      ALUOp = 'XX'; ALUCtrl = 'XXXX'; ALUFnName = 'JUMP';
    } else {
      // Immediate ALU instructions (addi, addiu, andi, ori, xori, slti, lui)
      RegDst = '0'; ALUSrc = '1'; MemtoReg = '0'; RegWrite = '1';
      MemRead = '0'; MemWrite = '0'; Branch = '0'; Jump = '0';
      if (op === 'addi' || op === 'addiu') { ALUOp = '00'; ALUCtrl = '0010'; ALUFnName = 'ADD'; }
      else if (op === 'andi') { ALUOp = '11'; ALUCtrl = '0000'; ALUFnName = 'AND'; }
      else if (op === 'ori') { ALUOp = '11'; ALUCtrl = '0001'; ALUFnName = 'OR'; }
      else if (op === 'xori') { ALUOp = '11'; ALUCtrl = '0011'; ALUFnName = 'XOR'; }
      else if (op === 'slti' || op === 'sltiu') { ALUOp = '11'; ALUCtrl = '0111'; ALUFnName = 'SLT'; }
      else if (op === 'lui') { ALUOp = '11'; ALUCtrl = '1010'; ALUFnName = 'LUI (<<16)'; }
    }

    return {
      RegDst, ALUSrc, MemtoReg, RegWrite,
      MemRead, MemWrite, Branch, Jump,
      ALUOp, ALUCtrl, ALUFnName
    };
  }

  /* ------------------------------------------------------------------------
     Assembler: MIPS Assembly -> Parsed Instructions + 32-bit Machine Code
     ------------------------------------------------------------------------ */
  function assemble(source, basePC = 0x00400000) {
    const rawLines = (source || '').split(/\r?\n/);
    const labels = {};
    const cleaned = [];

    // Pass 1: extract labels
    let idx = 0;
    for (let i = 0; i < rawLines.length; i++) {
      let line = rawLines[i].replace(/#.*/, '').replace(/\/\/.*/, '').trim();
      if (!line) continue;
      while (line.includes(':')) {
        const colonIdx = line.indexOf(':');
        const label = line.slice(0, colonIdx).trim();
        if (label) labels[label] = basePC + idx * 4;
        line = line.slice(colonIdx + 1).trim();
      }
      if (!line) continue;
      // Handle simple pseudo-instructions
      const parts = line.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
      const op = parts[0].toLowerCase();
      if (op === 'move' && parts.length >= 3) {
        line = `add ${parts[1]}, ${parts[2]}, $zero`;
      } else if (op === 'li' && parts.length >= 3) {
        line = `addi ${parts[1]}, $zero, ${parts[2]}`;
      }
      cleaned.push({ text: line, pc: basePC + idx * 4, index: idx });
      idx++;
    }

    // Pass 2: parse operands and encode 32-bit machine code
    const instructions = cleaned.map((item) => {
      const pc = item.pc;
      const tokens = item.text.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
      const op = tokens[0].toLowerCase();
      let format = 'R';
      let rs = 0, rt = 0, rd = 0, shamt = 0, funct = 0, imm = 0, targetAddr = 0;
      let targetLabel = null;
      let readRegs = [];
      let writeReg = null;
      let opcode = OPCODES[op] ?? 0;

      if (op === 'nop') {
        format = 'R'; opcode = 0; funct = 0;
      } else if (R_TYPES.has(op)) {
        format = 'R';
        funct = FUNCTS[op] ?? 0;
        if (op === 'sll' || op === 'srl' || op === 'sra') {
          rd = parseReg(tokens[1]);
          rt = parseReg(tokens[2]);
          shamt = parseNumber(tokens[3]) & 0x1F;
          readRegs = [rt];
          writeReg = rd !== 0 ? rd : null;
        } else if (op === 'sllv' || op === 'srlv' || op === 'srav') {
          rd = parseReg(tokens[1]);
          rt = parseReg(tokens[2]);
          rs = parseReg(tokens[3]);
          readRegs = [rs, rt];
          writeReg = rd !== 0 ? rd : null;
        } else if (op === 'mult' || op === 'multu' || op === 'div' || op === 'divu') {
          rs = parseReg(tokens[1]);
          rt = parseReg(tokens[2]);
          readRegs = [rs, rt];
          writeReg = null;
        } else if (op === 'mfhi' || op === 'mflo') {
          rd = parseReg(tokens[1]);
          readRegs = [];
          writeReg = rd !== 0 ? rd : null;
        } else if (op === 'mthi' || op === 'mtlo') {
          rs = parseReg(tokens[1]);
          readRegs = [rs];
          writeReg = null;
        } else if (op === 'jr') {
          rs = parseReg(tokens[1]);
          readRegs = [rs];
          writeReg = null;
        } else if (op === 'jalr') {
          if (tokens.length >= 3) {
            rd = parseReg(tokens[1]);
            rs = parseReg(tokens[2]);
          } else {
            rd = 31;
            rs = parseReg(tokens[1]);
          }
          readRegs = [rs];
          writeReg = rd !== 0 ? rd : null;
        } else if (op === 'syscall') {
          readRegs = [2, 4];
          writeReg = null;
        } else {
          rd = parseReg(tokens[1]);
          rs = parseReg(tokens[2]);
          rt = parseReg(tokens[3]);
          readRegs = [rs, rt];
          writeReg = rd !== 0 ? rd : null;
        }
      } else if (J_TYPES.has(op)) {
        format = 'J';
        const targetTok = tokens[1] || '0';
        if (targetTok in labels) {
          targetLabel = targetTok;
          targetAddr = labels[targetTok];
          imm = (targetAddr >>> 2) & 0x03FFFFFF;
        } else {
          const val = parseNumber(targetTok);
          imm = val & 0x03FFFFFF;
          targetAddr = ((pc + 4) & 0xF0000000) | (imm << 2);
        }
        writeReg = op === 'jal' ? 31 : null;
      } else {
        format = 'I';
        if (LOAD_OPS.has(op) || STORE_OPS.has(op)) {
          rt = parseReg(tokens[1]);
          const memTok = tokens[2] || '0($zero)';
          const m = memTok.match(/^(-?(?:0x)?[0-9a-f]+)?\(([^)]+)\)$/i);
          if (m) {
            imm = m[1] ? parseNumber(m[1]) : 0;
            rs = parseReg(m[2]);
          } else {
            imm = parseNumber(memTok);
            rs = 0;
          }
          if (LOAD_OPS.has(op)) {
            readRegs = [rs];
            writeReg = rt !== 0 ? rt : null;
          } else {
            readRegs = [rs, rt];
            writeReg = null;
          }
        } else if (BRANCH_ZERO_OPS.has(op)) {
          rs = parseReg(tokens[1]);
          rt = op === 'bgez' ? 1 : 0;
          const targetTok = tokens[2] || '0';
          if (targetTok in labels) {
            targetLabel = targetTok;
            targetAddr = labels[targetTok];
            imm = (targetAddr - (pc + 4)) >> 2;
          } else {
            imm = parseNumber(targetTok);
            targetAddr = (pc + 4) + (imm << 2);
          }
          readRegs = [rs];
          writeReg = null;
        } else if (BRANCH_OPS.has(op)) {
          rs = parseReg(tokens[1]);
          rt = parseReg(tokens[2]);
          const targetTok = tokens[3] || '0';
          if (targetTok in labels) {
            targetLabel = targetTok;
            targetAddr = labels[targetTok];
            imm = (targetAddr - (pc + 4)) >> 2;
          } else {
            imm = parseNumber(targetTok);
            targetAddr = (pc + 4) + (imm << 2);
          }
          readRegs = [rs, rt];
          writeReg = null;
        } else if (op === 'lui') {
          rt = parseReg(tokens[1]);
          imm = parseNumber(tokens[2]);
          rs = 0;
          readRegs = [];
          writeReg = rt !== 0 ? rt : null;
        } else {
          rt = parseReg(tokens[1]);
          rs = parseReg(tokens[2]);
          imm = parseNumber(tokens[3]);
          readRegs = [rs];
          writeReg = rt !== 0 ? rt : null;
        }
      }

      // Encode 32-bit machine code
      let word = 0;
      if (format === 'R') {
        word = ((opcode & 0x3F) << 26) | ((rs & 0x1F) << 21) | ((rt & 0x1F) << 16) |
               ((rd & 0x1F) << 11) | ((shamt & 0x1F) << 6) | (funct & 0x3F);
      } else if (format === 'I') {
        word = ((opcode & 0x3F) << 26) | ((rs & 0x1F) << 21) | ((rt & 0x1F) << 16) | (imm & 0xFFFF);
      } else {
        word = ((opcode & 0x3F) << 26) | (imm & 0x03FFFFFF);
      }
      word = word >>> 0;

      const ctrl = getControlSignals({ op, format, rs, rt, rd, imm });

      return {
        index: item.index,
        pc,
        text: item.text,
        op,
        format,
        opcode,
        rs, rt, rd, shamt, funct,
        imm: signExtend16(imm),
        imm16: imm & 0xFFFF,
        jAddr26: imm & 0x03FFFFFF,
        targetAddr: targetAddr >>> 0,
        targetLabel,
        readRegs: readRegs.filter(r => r !== 0),
        allReadRegs: readRegs,
        writeReg,
        isLoad: LOAD_OPS.has(op),
        isStore: STORE_OPS.has(op),
        isBranch: BRANCH_OPS.has(op),
        isJump: J_TYPES.has(op) || op === 'jr' || op === 'jalr',
        word,
        hex: toHex32(word),
        bin: toBin(word, 32),
        ctrl
      };
    });

    return { instructions, labels, basePC };
  }

  /* ------------------------------------------------------------------------
     32-bit Machine Code Decoder (Hex/Bin -> MIPS Assembly & Bitfields)
     ------------------------------------------------------------------------ */
  function decodeMachineCode(input, pc = 0x00400000) {
    let s = String(input || '').trim().replace(/_/g, '').replace(/\s+/g, '');
    let word = 0;
    if (/^[01]{32}$/.test(s)) {
      word = parseInt(s, 2) >>> 0;
    } else {
      if (!s.toLowerCase().startsWith('0x')) s = '0x' + s;
      word = (parseInt(s, 16) >>> 0);
    }
    const opcode = (word >>> 26) & 0x3F;
    const rs = (word >>> 21) & 0x1F;
    const rt = (word >>> 16) & 0x1F;
    const rd = (word >>> 11) & 0x1F;
    const shamt = (word >>> 6) & 0x1F;
    const funct = word & 0x3F;
    const imm16 = word & 0xFFFF;
    const immSigned = signExtend16(imm16);
    const addr26 = word & 0x03FFFFFF;

    let format = 'I';
    let op = 'unknown';
    let assembly = '';

    if (opcode === 0x00) {
      format = 'R';
      if (word === 0) {
        op = 'nop';
        assembly = 'nop  # sll $zero, $zero, 0';
      } else {
        const functMap = {
          0x20: 'add', 0x21: 'addu', 0x22: 'sub', 0x23: 'subu',
          0x24: 'and', 0x25: 'or', 0x26: 'xor', 0x27: 'nor',
          0x2A: 'slt', 0x2B: 'sltu', 0x00: 'sll', 0x02: 'srl', 0x03: 'sra',
          0x04: 'sllv', 0x06: 'srlv', 0x07: 'srav',
          0x08: 'jr', 0x09: 'jalr', 0x0C: 'syscall',
          0x10: 'mfhi', 0x11: 'mthi', 0x12: 'mflo', 0x13: 'mtlo',
          0x18: 'mult', 0x19: 'multu', 0x1A: 'div', 0x1B: 'divu'
        };
        op = functMap[funct] || `r_op(0x${funct.toString(16)})`;
        if (op === 'sll' || op === 'srl' || op === 'sra') assembly = `${op} ${regName(rd)}, ${regName(rt)}, ${shamt}`;
        else if (op === 'sllv' || op === 'srlv' || op === 'srav') assembly = `${op} ${regName(rd)}, ${regName(rt)}, ${regName(rs)}`;
        else if (op === 'jr' || op === 'mthi' || op === 'mtlo') assembly = `${op} ${regName(rs)}`;
        else if (op === 'jalr') assembly = rd === 31 ? `jalr ${regName(rs)}` : `jalr ${regName(rd)}, ${regName(rs)}`;
        else if (op === 'mfhi' || op === 'mflo') assembly = `${op} ${regName(rd)}`;
        else if (op === 'mult' || op === 'multu' || op === 'div' || op === 'divu') assembly = `${op} ${regName(rs)}, ${regName(rt)}`;
        else if (op === 'syscall') assembly = 'syscall';
        else assembly = `${op} ${regName(rd)}, ${regName(rs)}, ${regName(rt)}`;
      }
    } else if (opcode === 0x02 || opcode === 0x03) {
      format = 'J';
      op = opcode === 0x02 ? 'j' : 'jal';
      const target = (((pc + 4) & 0xF0000000) | (addr26 << 2)) >>> 0;
      assembly = `${op} ${toHex32(target)}`;
    } else {
      format = 'I';
      const opMap = {
        0x01: rt === 1 ? 'bgez' : 'bltz',
        0x04: 'beq', 0x05: 'bne', 0x06: 'blez', 0x07: 'bgtz',
        0x08: 'addi', 0x09: 'addiu',
        0x0A: 'slti', 0x0B: 'sltiu', 0x0C: 'andi', 0x0D: 'ori', 0x0E: 'xori', 0x0F: 'lui',
        0x20: 'lb', 0x21: 'lh', 0x23: 'lw', 0x24: 'lbu', 0x25: 'lhu',
        0x28: 'sb', 0x29: 'sh', 0x2B: 'sw'
      };
      op = opMap[opcode] || `i_op(0x${opcode.toString(16)})`;
      if (LOAD_OPS.has(op) || STORE_OPS.has(op)) {
        assembly = `${op} ${regName(rt)}, ${immSigned}(${regName(rs)})`;
      } else if (BRANCH_ZERO_OPS.has(op)) {
        const target = ((pc + 4) + (immSigned << 2)) >>> 0;
        assembly = `${op} ${regName(rs)}, ${immSigned}  # target = ${toHex32(target)}`;
      } else if (BRANCH_OPS.has(op)) {
        const target = ((pc + 4) + (immSigned << 2)) >>> 0;
        assembly = `${op} ${regName(rs)}, ${regName(rt)}, ${immSigned}  # target = ${toHex32(target)}`;
      } else if (op === 'lui') {
        assembly = `lui ${regName(rt)}, 0x${imm16.toString(16).toUpperCase()}`;
      } else {
        assembly = `${op} ${regName(rt)}, ${regName(rs)}, ${immSigned}`;
      }
    }

    const ctrl = getControlSignals({ op, format, rs, rt, rd, imm: immSigned });
    const branchTarget = ((pc + 4) + (immSigned << 2)) >>> 0;
    const jumpTarget = (((pc + 4) & 0xF0000000) | (addr26 << 2)) >>> 0;

    return {
      word, hex: toHex32(word), bin: toBin(word, 32),
      format, op, assembly,
      opcode, rs, rt, rd, shamt, funct, imm16, immSigned, addr26,
      pc, branchTarget, jumpTarget, ctrl
    };
  }

  /* ------------------------------------------------------------------------
     Single-Cycle CPU Execution Simulator
     ------------------------------------------------------------------------ */
  function createDefaultRegisters(preset = '2x') {
    const regs = new Int32Array(32);
    regs[0] = 0;
    if (preset === '2x') {
      // Chapter 4 Slide 22 convention: Reg[i] = 2 * i
      for (let i = 1; i < 32; i++) regs[i] = i * 2;
    } else if (preset === '3x') {
      // Practice Test Code 115 convention: Reg[i] = 3 * i
      for (let i = 1; i < 32; i++) regs[i] = i * 3;
    } else if (preset === 'zero') {
      regs.fill(0);
    } else {
      for (let i = 1; i < 32; i++) regs[i] = i * 4;
    }
    regs[29] = 0x7FFFEFFC | 0; // $sp
    if (preset === '2x' || preset === '3x') {
      regs[29] = preset === '2x' ? 58 : 87;
    }
    return regs;
  }

  function simulateSingleCycle(source, options = {}) {
    const basePC = options.basePC ?? 0x00400000;
    const maxSteps = options.maxSteps ?? 40;
    const assembled = assemble(source, basePC);
    const insts = assembled.instructions;
    const regs = options.cleanRegs
      ? (() => { const r = new Array(32).fill(0); r[29] = 0x7FFFF000; return r; })()
      : createDefaultRegisters(options.regPreset || '2x');
    if (options.regOverrides) {
      Object.entries(options.regOverrides).forEach(([k, v]) => {
        const idx = parseReg(k);
        if (idx !== 0) regs[idx] = v | 0;
      });
    }
    let hi = 0, lo = 0;
    const syscallOutputs = [];
    let haltedBySyscall = false;
    const mem = new Map();
    if (!options.cleanRegs) {
      // Pre-populate sample memory (e.g. Slide 22 address 136 -> 2021, etc.)
      mem.set(136, 2021);
      mem.set(52, 100);
      mem.set(56, 27);
      mem.set(100, 42);
    }
    if (options.memOverrides) {
      Object.entries(options.memOverrides).forEach(([k, v]) => mem.set(Number(k), v | 0));
    }

    const pcToIdx = new Map();
    insts.forEach((ins, i) => pcToIdx.set(ins.pc >>> 0, i));

    const steps = [];
    let pc = basePC >>> 0;
    let stepNum = 0;

    while (pcToIdx.has(pc) && stepNum < maxSteps) {
      const ins = insts[pcToIdx.get(pc)];
      const regsBefore = Array.from(regs);
      const pcPlus4 = (pc + 4) >>> 0;
      const readData1 = regs[ins.rs] | 0;
      const readData2 = regs[ins.rt] | 0;
      const signExt = ins.imm | 0;
      const zeroExt = ins.imm16 >>> 0;
      const sl2 = (signExt << 2) | 0;
      const branchTarget = (pcPlus4 + sl2) >>> 0;
      const jumpTarget = ((pcPlus4 & 0xF0000000) | (ins.jAddr26 << 2)) >>> 0;

      const isZeroExtOp = (ins.op === 'andi' || ins.op === 'ori' || ins.op === 'xori');
      const aluIn1 = readData1;
      const aluIn2 = (ins.ctrl.ALUSrc === '1') ? (isZeroExtOp ? zeroExt : signExt) : readData2;

      let aluResult = 0;
      switch (ins.op) {
        case 'add': case 'addu': case 'addi': case 'addiu':
        case 'lw': case 'sw': case 'lb': case 'lh': case 'sb': case 'sh':
          aluResult = (aluIn1 + aluIn2) | 0; break;
        case 'sub': case 'subu': case 'beq': case 'bne':
          aluResult = (aluIn1 - aluIn2) | 0; break;
        case 'and': case 'andi':
          aluResult = (aluIn1 & aluIn2) | 0; break;
        case 'or': case 'ori':
          aluResult = (aluIn1 | aluIn2) | 0; break;
        case 'xor': case 'xori':
          aluResult = (aluIn1 ^ aluIn2) | 0; break;
        case 'nor':
          aluResult = ~(aluIn1 | aluIn2) | 0; break;
        case 'slt': case 'slti':
          aluResult = (aluIn1 < aluIn2) ? 1 : 0; break;
        case 'sltu': case 'sltiu':
          aluResult = ((aluIn1 >>> 0) < (aluIn2 >>> 0)) ? 1 : 0; break;
        case 'sll':
          aluResult = (readData2 << ins.shamt) | 0; break;
        case 'srl':
          aluResult = (readData2 >>> ins.shamt) | 0; break;
        case 'sra':
          aluResult = (readData2 >> ins.shamt) | 0; break;
        case 'sllv':
          aluResult = (readData2 << (readData1 & 31)) | 0; break;
        case 'srlv':
          aluResult = (readData2 >>> (readData1 & 31)) | 0; break;
        case 'srav':
          aluResult = (readData2 >> (readData1 & 31)) | 0; break;
        case 'mult': {
          const prod = BigInt(aluIn1) * BigInt(aluIn2);
          lo = Number(BigInt.asIntN(32, prod)) | 0;
          hi = Number(BigInt.asIntN(32, prod >> 32n)) | 0;
          aluResult = lo;
          break;
        }
        case 'multu': {
          const prod = BigInt(aluIn1 >>> 0) * BigInt(aluIn2 >>> 0);
          lo = Number(BigInt.asUintN(32, prod)) | 0;
          hi = Number(BigInt.asUintN(32, prod >> 32n)) | 0;
          aluResult = lo;
          break;
        }
        case 'div':
          if (aluIn2 !== 0) {
            lo = Math.trunc(aluIn1 / aluIn2) | 0;
            hi = (aluIn1 % aluIn2) | 0;
          }
          aluResult = lo;
          break;
        case 'divu':
          if ((aluIn2 >>> 0) !== 0) {
            lo = Math.floor((aluIn1 >>> 0) / (aluIn2 >>> 0)) | 0;
            hi = ((aluIn1 >>> 0) % (aluIn2 >>> 0)) | 0;
          }
          aluResult = lo;
          break;
        case 'mfhi':
          aluResult = hi | 0; break;
        case 'mflo':
          aluResult = lo | 0; break;
        case 'mthi':
          hi = readData1 | 0; aluResult = hi; break;
        case 'mtlo':
          lo = readData1 | 0; aluResult = lo; break;
        case 'lui':
          aluResult = (ins.imm16 << 16) | 0; break;
        case 'jal':
        case 'jalr':
          aluResult = pcPlus4 | 0; break;
        case 'blez': case 'bgtz': case 'bltz': case 'bgez':
          aluResult = readData1 | 0; break;
        case 'syscall': {
          const v0 = regs[2] | 0;
          if (v0 === 1) syscallOutputs.push(String(regs[4] | 0));
          else if (v0 === 11) syscallOutputs.push(String.fromCharCode(regs[4] & 0xFF));
          else if (v0 === 10) haltedBySyscall = true;
          aluResult = v0;
          break;
        }
        default:
          aluResult = 0;
      }

      const zeroFlag = (aluResult === 0) ? 1 : 0;
      const branchTaken =
        (ins.op === 'beq' && zeroFlag === 1) ||
        (ins.op === 'bne' && zeroFlag === 0) ||
        (ins.op === 'blez' && readData1 <= 0) ||
        (ins.op === 'bgtz' && readData1 > 0) ||
        (ins.op === 'bltz' && readData1 < 0) ||
        (ins.op === 'bgez' && readData1 >= 0);
      const pcSrc = (ins.ctrl.Branch === '1' && branchTaken) ? 1 : 0;

      let memReadData = 0;
      let memWritten = null;
      if (ins.ctrl.MemRead === '1') {
        memReadData = mem.has(aluResult) ? mem.get(aluResult) : (options.cleanRegs ? 0 : (aluResult * 2 + 7));
      }
      if (ins.ctrl.MemWrite === '1') {
        mem.set(aluResult, readData2);
        memWritten = { address: aluResult, value: readData2 };
      }

      const writeRegIdx = ins.op === 'jal' ? 31 : (ins.ctrl.RegDst === '1' ? ins.rd : ins.rt);
      const writeData = (ins.ctrl.MemtoReg === '1') ? memReadData : aluResult;
      if (ins.ctrl.RegWrite === '1' && writeRegIdx !== 0) {
        regs[writeRegIdx] = writeData | 0;
      }

      let nextPC = pcPlus4;
      if (haltedBySyscall) nextPC = 0xFFFFFFFF;
      else if (ins.op === 'jr' || ins.op === 'jalr') nextPC = readData1 >>> 0;
      else if (ins.ctrl.Jump === '1') nextPC = jumpTarget;
      else if (pcSrc === 1) nextPC = branchTarget;

      // Determine active hardware blocks for pedagogy
      const activeBlocks = {
        PC: true,
        Add4: true,
        IMem: true,
        Control: true,
        RegFile: !J_TYPES.has(ins.op) || ins.op === 'jal',
        MuxRegDst: ins.ctrl.RegWrite === '1' && !J_TYPES.has(ins.op),
        SignExt: ins.format === 'I',
        ShiftLeft2: ins.isBranch,
        BranchAdd: ins.isBranch,
        ALUCtrl: !J_TYPES.has(ins.op),
        MuxALUSrc: !J_TYPES.has(ins.op),
        ALU: !J_TYPES.has(ins.op),
        AndBranch: ins.isBranch,
        DMem: ins.isLoad || ins.isStore,
        MuxMemtoReg: ins.ctrl.RegWrite === '1' && !J_TYPES.has(ins.op),
        MuxPCSrc: !J_TYPES.has(ins.op),
        MuxJump: true
      };

      steps.push({
        step: stepNum + 1,
        inst: ins,
        pc,
        pcPlus4,
        nextPC,
        readReg1: ins.rs,
        readReg2: ins.rt,
        writeReg: writeRegIdx,
        readData1,
        readData2,
        signExt,
        sl2,
        branchTarget,
        jumpTarget,
        aluIn1,
        aluIn2,
        aluResult,
        zeroFlag,
        pcSrc,
        branchTaken,
        memReadData,
        memWritten,
        writeData,
        activeBlocks,
        regsBefore,
        regsAfter: Array.from(regs),
        memSnapshot: Array.from(mem.entries()).slice(0, 16)
      });

      pc = nextPC;
      stepNum++;
    }

    return {
      assembled,
      steps,
      finalRegs: Array.from(regs),
      finalMem: Object.fromEntries(mem.entries()),
      hi,
      lo,
      syscallOutputs,
      halted: haltedBySyscall || !pcToIdx.has(pc)
    };
  }

  /* ------------------------------------------------------------------------
     Critical Path & Architecture Timing Calculator
     ------------------------------------------------------------------------ */
  const DELAY_PRESETS = {
    hcmut_ch4: {
      name: 'Slide Chương 4 (HCMUT Slide 28)',
      IMem: 200, Regs: 100, ALU: 200, DMem: 200, Mux: 0, Add: 0, SE: 0, SL2: 0, Ctrl: 0
    },
    exam_151: {
      name: 'Đề cuối kỳ 151 (Câu 1–6)',
      IMem: 200, Regs: 40, ALU: 80, DMem: 250, Mux: 10, Add: 50, SE: 15, SL2: 0, Ctrl: 0
    },
    exam_201: {
      name: 'Đề cuối kỳ 201 – Mã 2002 (Câu 11–16)',
      IMem: 200, Regs: 140, ALU: 100, DMem: 240, Mux: 20, Add: 0, SE: 15, SL2: 10, Ctrl: 0
    },
    ontap_2008: {
      name: 'Ôn tập CO2008 (Bài 2.1–2.5)',
      IMem: 200, Regs: 150, ALU: 180, DMem: 200, Mux: 30, Add: 10, SE: 0, SL2: 0, Ctrl: 10
    },
    test_115: {
      name: 'Practice Test Code 115 (Câu 38)',
      IMem: 220, Regs: 25, ALU: 60, DMem: 220, Mux: 5, Add: 12, SE: 5, SL2: 0, Ctrl: 0
    },
    handbook_d1: {
      name: '📖 Sổ tay Dạng 1 — Critical Path lw = 840ps (f_max = 1.19 GHz)',
      IMem: 200, Regs: 100, ALU: 150, DMem: 250, Mux: 20, Add: 0, SE: 0, SL2: 0, Ctrl: 0
    },
    handbook_d2: {
      name: '📖 Sổ tay Dạng 2 — Pipeline 5 tầng (900ps / 200ps → 4.5×)',
      IMem: 200, Regs: 150, ALU: 200, DMem: 200, Mux: 0, Add: 0, SE: 0, SL2: 0, Ctrl: 0
    },
    exam_1922: {
      name: 'Đề cuối kỳ 182 (Đề 1922 — Q1–Q6): Single=606ps / Multi=220ps',
      IMem: 200, Regs: 100, ALU: 80, DMem: 220, Mux: 3, Add: 20, SE: 5, SL2: 3, Ctrl: 2
    },
    exam_202: {
      name: 'Đề cuối kỳ HK202 (Q18): I-Mem=200, D-Mem=200, ALU=90, Regs=50',
      IMem: 200, Regs: 50, ALU: 90, DMem: 200, Mux: 2, Add: 20, SE: 2, SL2: 3, Ctrl: 0
    }
  };

  function calculateTimings(d) {
    const im = Number(d.IMem) || 0;
    const rg = Number(d.Regs) || 0;
    const alu = Number(d.ALU) || 0;
    const dm = Number(d.DMem) || 0;
    const mux = Number(d.Mux) || 0;
    const add = Number(d.Add) || 0;
    const se = Number(d.SE) || 0;
    const sl2 = Number(d.SL2) || 0;

    // Exact paths from Patterson & Hennessy / HCMUT slides
    const rPath = im + rg + mux + alu + mux + rg;
    const lwPath = im + Math.max(rg, se) + mux + alu + dm + mux + rg;
    const swPath = im + Math.max(rg, se) + mux + alu + dm;
    const beqPath = im + Math.max(rg + mux + alu, se + sl2 + add) + mux;
    const jPath = im + mux;

    const singleCyclePeriod = Math.max(rPath, lwPath, swPath, beqPath, jPath);
    const stageIF = im;
    const stageID = rg;
    const stageEX = alu + mux;
    const stageMEM = dm;
    const stageWB = rg;
    // Standard HCMUT exam convention: max of main blocks (IF, ID, EX, MEM, WB)
    const pipeCyclePeriod = Math.max(im, rg, alu, dm);
    const multiCyclePeriod = pipeCyclePeriod;

    return {
      paths: {
        'R-type (add/sub/and/or)': { delay: rPath, chain: `I-Mem(${im}) → Regs(${rg}) → Mux(${mux}) → ALU(${alu}) → Mux(${mux}) → Regs(${rg})` },
        'Load (lw)': { delay: lwPath, chain: `I-Mem(${im}) → Regs(${rg}) → Mux(${mux}) → ALU(${alu}) → D-Mem(${dm}) → Mux(${mux}) → Regs(${rg})` },
        'Store (sw)': { delay: swPath, chain: `I-Mem(${im}) → Regs(${rg}) → Mux(${mux}) → ALU(${alu}) → D-Mem(${dm})` },
        'Branch (beq)': { delay: beqPath, chain: `I-Mem(${im}) → Regs(${rg}) → Mux(${mux}) → ALU(${alu}) → Mux(${mux})` },
        'Jump (j)': { delay: jPath, chain: `I-Mem(${im}) → Mux(${mux})` }
      },
      stages: { IF: stageIF, ID: stageID, EX: stageEX, MEM: stageMEM, WB: stageWB },
      singleCyclePeriod,
      multiCyclePeriod,
      pipeCyclePeriod,
      singleFreqGHz: singleCyclePeriod > 0 ? +(1000 / singleCyclePeriod).toFixed(2) : 0,
      pipeFreqGHz: pipeCyclePeriod > 0 ? +(1000 / pipeCyclePeriod).toFixed(2) : 0,
      idealSpeedup: pipeCyclePeriod > 0 ? +(singleCyclePeriod / pipeCyclePeriod).toFixed(2) : 0
    };
  }

  /* ------------------------------------------------------------------------
     5-Stage Pipeline Simulator (Cycle-Accurate!)
     Matches HCMUT Ch4 Slides, Exam 151, Exam 201, Exam 201 CLC, Test 115
     ------------------------------------------------------------------------ */
  function detectStaticDependencies(instructions) {
    const deps = [];
    for (let i = 0; i < instructions.length; i++) {
      const prod = instructions[i];
      for (let j = i + 1; j < instructions.length; j++) {
        const cons = instructions[j];
        const dist = j - i;

        // RAW (True Dependence) -> causes Data Hazard if dist <= 2 (for 5-stage with same-cycle WB/ID)
        if (prod.writeReg !== null && cons.readRegs.includes(prod.writeReg)) {
          // Check if an intervening instruction overwrote prod.writeReg
          let overwritten = false;
          for (let k = i + 1; k < j; k++) {
            if (instructions[k].writeReg === prod.writeReg) { overwritten = true; break; }
          }
          if (!overwritten) {
            const isHazard = dist <= 2;
            deps.push({
              type: 'RAW',
              from: i, to: j, dist,
              reg: prod.writeReg,
              regName: regName(prod.writeReg),
              isHazard,
              isLoadUse: prod.isLoad && dist === 1,
              label: `I${i+1} → I${j+1} (${regName(prod.writeReg)})`
            });
          }
        }
        // WAR (Anti-Dependence - Name Dependence)
        if (cons.writeReg !== null && prod.readRegs.includes(cons.writeReg) && dist <= 2) {
          deps.push({
            type: 'WAR', from: i, to: j, dist,
            reg: cons.writeReg, regName: regName(cons.writeReg),
            isHazard: false,
            label: `I${i+1} ⇢ I${j+1} (${regName(cons.writeReg)} WAR)`
          });
        }
        // WAW (Output Dependence - Name Dependence)
        if (prod.writeReg !== null && cons.writeReg === prod.writeReg && dist <= 2) {
          deps.push({
            type: 'WAW', from: i, to: j, dist,
            reg: prod.writeReg, regName: regName(prod.writeReg),
            isHazard: false,
            label: `I${i+1} ⇢ I${j+1} (${regName(prod.writeReg)} WAW)`
          });
        }
      }
    }
    return deps;
  }

  function simulatePipeline(source, options = {}) {
    const forwarding = options.forwarding !== undefined ? !!options.forwarding : true;
    const sameCycleRegWB = options.sameCycleRegWB !== undefined ? !!options.sameCycleRegWB : true;
    const branchTakenIdx = options.branchTakenIdx ?? -1; // optional control hazard simulation
    const branchFlushCycles = options.branchFlushCycles ?? 3; // 3 cycles if resolved in MEM, 1 if ID

    const assembled = assemble(source, options.basePC ?? 0x00400000);
    const insts = assembled.instructions;
    const n = insts.length;

    if (n === 0) {
      return { assembled, cycles: [], grid: [], totalCycles: 0, stalls: 0, rawHazards: [], deps: [], forwards: [], cpi: 0, multiCycleTotal: 0, speedupVsMulti: 0 };
    }

    const deps = detectStaticDependencies(insts);
    const rawHazards = deps.filter(d => d.type === 'RAW' && d.isHazard);

    // Cycle-accurate 5-stage pipeline state machine!
    // Each pipeline register holds an entry: { instIdx, inst } or null (bubble/empty)
    let nextFetchIdx = 0;
    let ifId = null;
    let idEx = null;
    let exMem = null;
    let memWb = null;

    // Grid tracks per-instruction stage per cycle (1-indexed cycle)
    const grid = insts.map(() => ({})); // grid[instIdx][cc] = { stage, note, fwdFrom? }
    const cycles = [];
    const forwards = [];
    let totalStalls = 0;
    let totalFlushes = 0;
    let cc = 0;
    const MAX_CYCLES = 80;

    while (cc < MAX_CYCLES) {
      // Check if completely drained
      if (nextFetchIdx >= n && !ifId && !idEx && !exMem && !memWb) break;
      cc++;

      // Current cycle stage occupants BEFORE advancing at clock edge:
      // WB stage: memWb
      // MEM stage: exMem
      // EX stage: idEx
      // ID stage: ifId
      // IF stage: insts[nextFetchIdx] (if not stalled)

      // 1. Evaluate Forwarding Unit (for instruction currently in EX stage: idEx)
      let ForwardA = '00', ForwardB = '00';
      let fwdADetail = null, fwdBDetail = null;

      if (forwarding && idEx) {
        const exInst = idEx.inst;
        const exRs = exInst.rs;
        const exRt = exInst.rt;
        // Does EX instruction actually use rt as a source? (R-type, beq/bne, sw)
        const usesRt = (exInst.format === 'R' && exInst.op !== 'jr') || exInst.isBranch || exInst.isStore;

        // EX hazard (from EX/MEM -> EX)
        if (exMem && exMem.inst.writeReg !== null && exMem.inst.writeReg !== 0 && !exMem.inst.isLoad) {
          const exMemRd = exMem.inst.writeReg;
          if (exRs !== 0 && exMemRd === exRs) {
            ForwardA = '10';
            fwdADetail = { fromIdx: exMem.instIdx, toIdx: idEx.instIdx, reg: regName(exRs), source: 'EX/MEM', cc, code: '10' };
          }
          if (usesRt && exRt !== 0 && exMemRd === exRt) {
            ForwardB = '10';
            fwdBDetail = { fromIdx: exMem.instIdx, toIdx: idEx.instIdx, reg: regName(exRt), source: 'EX/MEM', cc, code: '10' };
          }
        }

        // MEM hazard (from MEM/WB -> EX), only if NOT already forwarded from EX/MEM
        if (memWb && memWb.inst.writeReg !== null && memWb.inst.writeReg !== 0) {
          const memWbRd = memWb.inst.writeReg;
          if (ForwardA === '00' && exRs !== 0 && memWbRd === exRs) {
            ForwardA = '01';
            fwdADetail = { fromIdx: memWb.instIdx, toIdx: idEx.instIdx, reg: regName(exRs), source: 'MEM/WB', cc, code: '01' };
          }
          if (ForwardB === '00' && usesRt && exRt !== 0 && memWbRd === exRt) {
            ForwardB = '01';
            fwdBDetail = { fromIdx: memWb.instIdx, toIdx: idEx.instIdx, reg: regName(exRt), source: 'MEM/WB', cc, code: '01' };
          }
        }
      }

      if (fwdADetail) forwards.push(fwdADetail);
      if (fwdBDetail) forwards.push(fwdBDetail);

      // 2. Evaluate Hazard Detection Unit (for instruction currently in ID stage: ifId)
      let stall = false;
      let stallReason = '';

      if (ifId) {
        const idInst = ifId.inst;
        const idReads = idInst.readRegs;

        if (forwarding) {
          // Load-Use Hazard Detection Unit (Ch4 Slide 68):
          // ID/EX.MemRead and ((ID/EX.rt == IF/ID.rs) or (ID/EX.rt == IF/ID.rt))
          if (idEx && idEx.inst.isLoad && idEx.inst.writeReg !== null) {
            if (idReads.includes(idEx.inst.writeReg)) {
              stall = true;
              stallReason = `Load-Use Hazard: I${idEx.instIdx + 1} (${idEx.inst.op} ${regName(idEx.inst.writeReg)}) chưa có dữ liệu đến hết MEM → chèn 1 Stall`;
            }
          }
        } else {
          // NO FORWARDING: ID cannot proceed if any producer is still in EX or MEM
          // (or WB too if !sameCycleRegWB)
          if (idEx && idEx.inst.writeReg !== null && idReads.includes(idEx.inst.writeReg)) {
            stall = true;
            stallReason = `RAW Hazard (No Forwarding): ${regName(idEx.inst.writeReg)} đang ở EX (I${idEx.instIdx + 1}) → chèn Stall chờ WB`;
          } else if (exMem && exMem.inst.writeReg !== null && idReads.includes(exMem.inst.writeReg)) {
            stall = true;
            stallReason = `RAW Hazard (No Forwarding): ${regName(exMem.inst.writeReg)} đang ở MEM (I${exMem.instIdx + 1}) → chèn Stall chờ WB`;
          } else if (!sameCycleRegWB && memWb && memWb.inst.writeReg !== null && idReads.includes(memWb.inst.writeReg)) {
            stall = true;
            stallReason = `RAW Hazard (No Internal RegFile Bypass): ${regName(memWb.inst.writeReg)} đang ở WB (I${memWb.instIdx + 1}) → chờ chu kỳ sau`;
          }
        }
      }

      // 3. Record stage occupancy in grid & cycle snapshot
      const curIF = (!stall && nextFetchIdx < n) ? { instIdx: nextFetchIdx, inst: insts[nextFetchIdx] } : null;
      const heldIF = (stall && nextFetchIdx < n) ? { instIdx: nextFetchIdx, inst: insts[nextFetchIdx] } : null;

      if (memWb) grid[memWb.instIdx][cc] = { stage: 'WB' };
      if (exMem) grid[exMem.instIdx][cc] = { stage: 'MEM' };
      if (idEx) {
        const fwdTags = [];
        if (fwdADetail) fwdTags.push(`A:${fwdADetail.source}`);
        if (fwdBDetail) fwdTags.push(`B:${fwdBDetail.source}`);
        grid[idEx.instIdx][cc] = { stage: 'EX', fwdTags };
      }
      if (ifId) {
        if (stall) {
          grid[ifId.instIdx][cc] = { stage: 'STALL', reason: stallReason };
          totalStalls++;
        } else {
          grid[ifId.instIdx][cc] = { stage: 'ID' };
        }
      }
      if (curIF) {
        grid[curIF.instIdx][cc] = { stage: 'IF' };
      } else if (heldIF && !grid[heldIF.instIdx][cc]) {
        // Instruction waiting to enter IF because IF/ID is frozen
        // (Shown cleanly as waiting or only fetched once IF/ID opens)
      }

      // Control signals active at functional units in this cycle (HCMUT Slide 45 & Exam 201 CLC Q29!)
      const activeControl = {
        atControlUnit_ID: ifId && !stall ? ifId.inst.ctrl : null,
        atEX: idEx ? {
          RegDst: idEx.inst.ctrl.RegDst,
          ALUSrc: idEx.inst.ctrl.ALUSrc,
          ALUOp: idEx.inst.ctrl.ALUOp,
          ALUCtrl: idEx.inst.ctrl.ALUCtrl,
          inst: idEx.inst.text
        } : { RegDst: '0', ALUSrc: '0', ALUOp: '00', ALUCtrl: '0000', inst: 'Bubble / NOP' },
        atMEM: exMem ? {
          Branch: exMem.inst.ctrl.Branch,
          MemRead: exMem.inst.ctrl.MemRead,
          MemWrite: exMem.inst.ctrl.MemWrite,
          inst: exMem.inst.text
        } : { Branch: '0', MemRead: '0', MemWrite: '0', inst: 'Bubble / NOP' },
        atWB: memWb ? {
          RegWrite: memWb.inst.ctrl.RegWrite,
          MemtoReg: memWb.inst.ctrl.MemtoReg,
          inst: memWb.inst.text
        } : { RegWrite: '0', MemtoReg: '0', inst: 'Bubble / NOP' }
      };

      cycles.push({
        cc,
        stages: {
          IF: curIF ? { idx: curIF.instIdx, text: curIF.inst.text, inst: curIF.inst } : null,
          ID: ifId ? { idx: ifId.instIdx, text: ifId.inst.text, inst: ifId.inst, stalled: stall } : null,
          EX: idEx ? { idx: idEx.instIdx, text: idEx.inst.text, inst: idEx.inst } : null,
          MEM: exMem ? { idx: exMem.instIdx, text: exMem.inst.text, inst: exMem.inst } : null,
          WB: memWb ? { idx: memWb.instIdx, text: memWb.inst.text, inst: memWb.inst } : null
        },
        ForwardA,
        ForwardB,
        fwdADetail,
        fwdBDetail,
        stall,
        stallReason,
        PCWrite: stall ? '0' : '1',
        IFIDWrite: stall ? '0' : '1',
        activeControl
      });

      // 4. Advance pipeline registers at rising clock edge
      const nextMemWb = exMem;
      const nextExMem = idEx;
      let nextIdEx = null;
      let nextIfId = ifId;

      if (stall) {
        // Inject bubble into ID/EX; freeze IF/ID and PC!
        nextIdEx = null;
        nextIfId = ifId;
      } else {
        nextIdEx = ifId;
        if (nextFetchIdx < n) {
          nextIfId = { instIdx: nextFetchIdx, inst: insts[nextFetchIdx] };
          nextFetchIdx++;
        } else {
          nextIfId = null;
        }
      }

      memWb = nextMemWb;
      exMem = nextExMem;
      idEx = nextIdEx;
      ifId = nextIfId;
    }

    // Calculate Multi-cycle equivalent cycles (HCMUT convention: lw=5, sw=4, R/I-ALU=4, beq/bne=3, j=2)
    let multiCycleTotal = 0;
    insts.forEach(ins => {
      if (ins.isLoad) multiCycleTotal += 5;
      else if (ins.isBranch) multiCycleTotal += 3;
      else if (ins.isJump) multiCycleTotal += 2;
      else multiCycleTotal += 4;
    });

    const totalCycles = cycles.length;
    const cpi = n > 0 ? +(totalCycles / n).toFixed(2) : 0;
    const speedupVsMulti = totalCycles > 0 ? +(multiCycleTotal / totalCycles).toFixed(2) : 0;

    return {
      assembled,
      instructions: insts,
      cycles,
      grid,
      totalCycles,
      stalls: totalStalls,
      flushes: totalFlushes,
      deps,
      rawHazards,
      forwards,
      cpi,
      multiCycleTotal,
      speedupVsMulti,
      forwarding,
      sameCycleRegWB
    };
  }

  /* ------------------------------------------------------------------------
     2-Bit & 1-Bit Dynamic Branch Predictor Simulator
     ------------------------------------------------------------------------ */
  function simulateBranchPredictor(outcomesStr, bits = 2, initState = 0) {
    // outcomesStr e.g. "T,T,T,N,T,T,T,N"
    const outcomes = outcomesStr.toUpperCase().replace(/[^TN]/g, '').split('');
    const maxState = bits === 2 ? 3 : 1;
    let state = Math.max(0, Math.min(maxState, initState));
    const names2 = ['00 (Strongly Not Taken)', '01 (Weakly Not Taken)', '10 (Weakly Taken)', '11 (Strongly Taken)'];
    const names1 = ['0 (Not Taken)', '1 (Taken)'];
    const history = [];
    let hits = 0;

    outcomes.forEach((actual, idx) => {
      const pred = bits === 2 ? (state >= 2 ? 'T' : 'N') : (state === 1 ? 'T' : 'N');
      const correct = pred === actual;
      if (correct) hits++;
      const prevState = state;
      if (actual === 'T') state = Math.min(maxState, state + 1);
      else state = Math.max(0, state - 1);

      history.push({
        step: idx + 1,
        prevState,
        prevLabel: bits === 2 ? names2[prevState] : names1[prevState],
        predicted: pred,
        actual,
        correct,
        nextState: state,
        nextLabel: bits === 2 ? names2[state] : names1[state]
      });
    });

    return {
      bits,
      history,
      finalState: state,
      total: outcomes.length,
      hits,
      misses: outcomes.length - hits,
      accuracy: outcomes.length > 0 ? +((hits / outcomes.length) * 100).toFixed(1) : 0
    };
  }

  /* ------------------------------------------------------------------------
     Export Global Namespace
     ------------------------------------------------------------------------ */
  global.MIPSCore = {
    REG_NAMES,
    regName,
    parseReg,
    toHex32,
    toBin,
    signExtend16,
    getControlSignals,
    assemble,
    decodeMachineCode,
    createDefaultRegisters,
    simulateSingleCycle,
    DELAY_PRESETS,
    calculateTimings,
    detectStaticDependencies,
    simulatePipeline,
    simulateBranchPredictor
  };
})(window);
