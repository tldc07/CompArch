/* ==========================================================================
   Chapter 5 Engine: Memory Hierarchy, Cache Mapping, Hit/Miss Trace,
   CPI Memory Stalls / AMAT (L1+L2), and Virtual Memory / TLB / Page Replace
   Aligned with HCMUT CO2007 / CO2008 Exams (151, 201, 201 CLC, Test 115)
   ========================================================================== */

(function (global) {
  'use strict';

  function log2Int(n) {
    return Math.round(Math.log2(Math.max(1, n)));
  }

  function toBinStr(val, bits) {
    if (bits <= 0) return '';
    // Handle up to 32-bit cleanly via BigInt to avoid JS signed shift bugs
    const mask = (1n << BigInt(bits)) - 1n;
    return (BigInt(val >>> 0) & mask).toString(2).padStart(bits, '0');
  }

  function toHexAddr(val, addrBits = 32) {
    const nibbles = Math.ceil(addrBits / 4);
    return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(nibbles, '0');
  }

  /* ------------------------------------------------------------------------
     1. Cache Geometry, Total Hardware Bits & Address Bit Splitting
        Supports 1-byte (Byte-addressed), 2-byte (Halfword), and 4-byte (Word-addressed)!
     ------------------------------------------------------------------------ */
  function computeCacheGeometry(cfg) {
    const addrBits = Math.max(8, Math.min(32, Number(cfg.addrBits) || 32));
    const cacheSizeBytes = Math.max(16, Number(cfg.cacheSizeBytes) || 65536);
    const blockSizeBytes = Math.max(4, Number(cfg.blockSizeBytes) || 16);
    const accessUnitBytes = Math.max(1, Number(cfg.accessUnitBytes) || 1); // 1=Byte, 2=Halfword (Đề 142 Q22), 4=Word (Đề Anh Tuấn Q2)
    const mapping = cfg.mapping || 'direct'; // 'direct' | '2-way' | '4-way' | '8-way' | 'fully'
    const writePolicy = cfg.writePolicy || 'write-through'; // 'write-through' (V=1) | 'write-back' (V+D=2)

    const numBlocks = Math.max(1, Math.floor(cacheSizeBytes / blockSizeBytes));
    let ways = 1;
    if (mapping === 'direct') ways = 1;
    else if (mapping === 'fully') ways = numBlocks;
    else {
      const m = String(mapping).match(/^(\d+)/);
      ways = m ? Math.min(numBlocks, Math.max(1, parseInt(m[1], 10))) : 2;
    }

    const numSets = Math.max(1, Math.floor(numBlocks / ways));
    const unitsPerBlock = Math.max(1, Math.floor(blockSizeBytes / accessUnitBytes));
    const offsetBits = log2Int(unitsPerBlock);
    const indexBits = mapping === 'fully' ? 0 : log2Int(numSets);
    // Note: in Word-addressed mode with 32-bit byte address (e.g. Đề Anh Tuấn Q2),
    // byte-in-word uses 2 low bits (ignored in word address), so Tag = addrBits - indexBits - offsetBits - byteInUnitBits
    const byteInUnitBits = cfg.addrIsByteSpace ? log2Int(accessUnitBytes) : 0;
    const tagBits = Math.max(0, addrBits - indexBits - offsetBits - byteInUnitBits);

    const validBits = 1;
    const dirtyBits = writePolicy === 'write-back' ? 1 : 0;
    const dataBitsPerBlock = blockSizeBytes * 8;
    const bitsPerBlock = dataBitsPerBlock + tagBits + validBits + dirtyBits;
    const totalBits = numBlocks * bitsPerBlock;
    const totalKbits = +(totalBits / 1024).toFixed(2);
    const overheadBits = numBlocks * (tagBits + validBits + dirtyBits);
    const mainMemBytes = Math.pow(2, addrBits);

    return {
      addrBits,
      mainMemBytes,
      cacheSizeBytes,
      blockSizeBytes,
      accessUnitBytes,
      addrIsByteSpace: !!cfg.addrIsByteSpace,
      byteInUnitBits,
      mapping,
      writePolicy,
      ways,
      numBlocks,
      numSets,
      offsetBits,
      indexBits,
      tagBits,
      validBits,
      dirtyBits,
      dataBitsPerBlock,
      bitsPerBlock,
      totalBits,
      totalKbits,
      overheadBits
    };
  }

  function splitAddress(addrInput, geom) {
    const s = String(addrInput ?? '0').trim();
    const addr = (/^0x/i.test(s) ? parseInt(s, 16) : (/^[01]{8,32}$/.test(s.replace(/\s+/g, '')) ? parseInt(s.replace(/\s+/g, ''), 2) : parseInt(s, 10))) >>> 0;
    const effBits = geom.addrBits - (geom.byteInUnitBits || 0);
    const maskAll = effBits >= 32 ? 0xFFFFFFFFn : ((1n << BigInt(effBits)) - 1n);
    const big = BigInt(addr) & maskAll;

    const offMask = geom.offsetBits > 0 ? ((1n << BigInt(geom.offsetBits)) - 1n) : 0n;
    const idxMask = geom.indexBits > 0 ? ((1n << BigInt(geom.indexBits)) - 1n) : 0n;

    const offset = geom.offsetBits > 0 ? Number(big & offMask) : 0;
    const blockAddr = Number(big >> BigInt(geom.offsetBits));
    const index = geom.indexBits > 0 ? Number((big >> BigInt(geom.offsetBits)) & idxMask) : 0;
    const tag = Number(big >> BigInt(geom.offsetBits + geom.indexBits));

    return {
      addr,
      hex: toHexAddr(addr, geom.addrBits),
      bin: big.toString(2).padStart(effBits, '0'),
      tag,
      index,
      offset,
      blockAddr,
      tagBin: toBinStr(tag, geom.tagBits),
      indexBin: toBinStr(index, geom.indexBits),
      offsetBin: toBinStr(offset, geom.offsetBits)
    };
  }

  /* ------------------------------------------------------------------------
     2. Step-by-Step Cache Hit / Miss & Replacement Simulator (LRU / FIFO)
     ------------------------------------------------------------------------ */
  function parseAddressList(str) {
    return String(str || '')
      .split(/[\s,;]+/)
      .map(s => s.trim())
      .filter(Boolean)
      .map(tok => (/^0x/i.test(tok) ? parseInt(tok, 16) : parseInt(tok, 10)))
      .filter(n => !isNaN(n) && n >= 0);
  }

  function simulateCacheTrace(cfg, addrStr, replacement = 'LRU') {
    const geom = computeCacheGeometry(cfg);
    const addrs = parseAddressList(addrStr);

    // Track only sets that get touched so even 1MB caches simulate instantaneously!
    const sets = new Map(); // setIdx -> Array of ways: { valid, tag, blockAddr, insertedAt, lastUsedAt }
    const steps = [];
    let hits = 0;
    let misses = 0;

    addrs.forEach((rawAddr, stepIdx) => {
      const sp = splitAddress(rawAddr, geom);
      const setIdx = sp.index;
      if (!sets.has(setIdx)) {
        const arr = [];
        for (let w = 0; w < Math.min(geom.ways, 16); w++) {
          arr.push({ way: w, valid: 0, tag: null, blockAddr: null, insertedAt: -1, lastUsedAt: -1 });
        }
        sets.set(setIdx, arr);
      }
      const setLines = sets.get(setIdx);
      const maxWays = geom.ways;

      // Search for tag hit
      let hitWay = -1;
      for (let w = 0; w < setLines.length; w++) {
        if (setLines[w].valid && setLines[w].tag === sp.tag) {
          hitWay = w;
          break;
        }
      }

      let outcome = 'MISS';
      let chosenWay = 0;
      let evicted = null;

      if (hitWay !== -1) {
        outcome = 'HIT';
        chosenWay = hitWay;
        setLines[hitWay].lastUsedAt = stepIdx;
        hits++;
      } else {
        misses++;
        // Find empty way first
        let emptyWay = setLines.findIndex(l => !l.valid);
        if (emptyWay === -1 && setLines.length < maxWays) {
          emptyWay = setLines.length;
          setLines.push({ way: emptyWay, valid: 0, tag: null, blockAddr: null, insertedAt: -1, lastUsedAt: -1 });
        }

        if (emptyWay !== -1) {
          chosenWay = emptyWay;
        } else {
          // Need replacement: LRU or FIFO
          let victim = 0;
          for (let w = 1; w < setLines.length; w++) {
            const metricW = replacement === 'FIFO' ? setLines[w].insertedAt : setLines[w].lastUsedAt;
            const metricV = replacement === 'FIFO' ? setLines[victim].insertedAt : setLines[victim].lastUsedAt;
            if (metricW < metricV) victim = w;
          }
          chosenWay = victim;
          evicted = { tag: setLines[victim].tag, blockAddr: setLines[victim].blockAddr };
        }

        setLines[chosenWay] = {
          way: chosenWay,
          valid: 1,
          tag: sp.tag,
          blockAddr: sp.blockAddr,
          blockStart: sp.blockAddr * geom.blockSizeBytes,
          blockEnd: (sp.blockAddr + 1) * geom.blockSizeBytes - 1,
          insertedAt: stepIdx,
          lastUsedAt: stepIdx
        };
      }

      // Snapshot active sets for visualization
      const activeSetsSnapshot = [];
      Array.from(sets.keys()).sort((a, b) => a - b).forEach(sId => {
        activeSetsSnapshot.push({
          setIdx: sId,
          lines: sets.get(sId).map(l => ({ ...l }))
        });
      });

      steps.push({
        step: stepIdx + 1,
        ...sp,
        outcome,
        chosenWay,
        evicted,
        hitsSoFar: hits,
        missesSoFar: misses,
        activeSetsSnapshot
      });
    });

    const total = addrs.length;
    return {
      geom,
      replacement,
      steps,
      total,
      hits,
      misses,
      hitRate: total > 0 ? +((hits / total) * 100).toFixed(2) : 0,
      missRate: total > 0 ? +((misses / total) * 100).toFixed(2) : 0
    };
  }

  /* ------------------------------------------------------------------------
     3. Cache Performance: CPI with Memory Stalls, L1 + L2 & AMAT
     Matches HCMUT Đề 151 Q23-26, Đề 201 Q5-10, Đề 201 CLC Q38-40
     ------------------------------------------------------------------------ */
  const CACHE_PERF_PRESETS = {
    exam201_clc: {
      name: 'Đề cuối kỳ 201 CLC (Câu 38–40): 4GHz, L1 + L2',
      freqGHz: 4, baseCPI: 1.0, lsRatioPct: 100,
      iMissPct: 2.0, dMissPct: 0, mainMemNs: 100,
      useL2: true, l2HitNs: 5, l2GlobalMissPct: 0.5, l2IsLocalRate: false
    },
    exam151: {
      name: 'Đề cuối kỳ 151 (Câu 23–26): 1GHz, 22% L/S, D-Miss 11%',
      freqGHz: 1, baseCPI: 2.5, lsRatioPct: 22,
      iMissPct: 0, dMissPct: 11, mainMemNs: 61,
      useL2: true, l2HitNs: 3, l2GlobalMissPct: 20, l2IsLocalRate: true
    },
    exam201_2002_q5: {
      name: 'Đề cuối kỳ 201 Mã 2002 (Câu 5–6): 4GHz, I-Miss 5%, D-Miss 10%',
      freqGHz: 4, baseCPI: 2.0, lsRatioPct: 25,
      iMissPct: 5, dMissPct: 10, mainMemNs: 40.5,
      useL2: false, l2HitNs: 0, l2GlobalMissPct: 0, l2IsLocalRate: false
    },
    exam201_2002_q9: {
      name: 'Đề cuối kỳ 201 Mã 2002 (Câu 9–10): 2GHz, L1 Miss 10% + L2 20ns',
      freqGHz: 2, baseCPI: 1.0, lsRatioPct: 0,
      iMissPct: 10, dMissPct: 0, mainMemNs: 100,
      useL2: true, l2HitNs: 20, l2GlobalMissPct: 5, l2IsLocalRate: false
    },
    quiz_q73: {
      name: 'KTMT Quizzes (Câu 73–74): 2GHz, I-Miss 2%, D-Miss 5%, 35% L/S',
      freqGHz: 2, baseCPI: 1.5, lsRatioPct: 35,
      iMissPct: 2, dMissPct: 5, mainMemNs: 37.5,
      useL2: false, l2HitNs: 0, l2GlobalMissPct: 0, l2IsLocalRate: false
    },
    handbook_d4: {
      name: '📖 Sổ tay Dạng 4: 2GHz, L1 Miss 2% + L2 5ns Global 0.5% (CPI 5.0 → 2.2)',
      freqGHz: 2, baseCPI: 1.0, lsRatioPct: 0,
      iMissPct: 2.0, dMissPct: 0, mainMemNs: 100,
      useL2: true, l2HitNs: 5, l2GlobalMissPct: 0.5, l2IsLocalRate: false
    },
    slide29_ch5: {
      name: 'Slide 29 (Ch5): Base CPI=2, 36% L/S, I-Miss 2%, D-Miss 4%, Penalty 100 CC',
      freqGHz: 1, baseCPI: 2.0, lsRatioPct: 36,
      iMissPct: 2.0, dMissPct: 4.0, mainMemNs: 100,
      useL2: false, l2HitNs: 0, l2GlobalMissPct: 0, l2IsLocalRate: false
    },
    mock_gemini_l2: {
      name: 'Đề thi thử #2 (Câu 28): CPI=1.0, L1 Miss 5% (10 CC), L2 Local 20% (100 CC)',
      freqGHz: 1, baseCPI: 1.0, lsRatioPct: 0,
      iMissPct: 5.0, dMissPct: 0, mainMemNs: 100,
      useL2: true, l2HitNs: 10, l2GlobalMissPct: 20, l2IsLocalRate: true
    }
  };

  function calculateCachePerf(p) {
    const f = Math.max(0.01, Number(p.freqGHz) || 1); // GHz => cycles/ns
    const baseCPI = Math.max(0, Number(p.baseCPI) || 1);
    const lsRatio = Math.max(0, Number(p.lsRatioPct) || 0) / 100;
    const iMiss = Math.max(0, Number(p.iMissPct) || 0) / 100;
    const dMiss = Math.max(0, Number(p.dMissPct) || 0) / 100;
    const mainMemNs = Math.max(0, Number(p.mainMemNs) || 100);
    const missPenaltyCycles = +(mainMemNs * f).toFixed(2);

    const combinedMissPerInst = iMiss + lsRatio * dMiss;
    const cpiNoCache = +(baseCPI + (1 + lsRatio) * missPenaltyCycles).toFixed(3);
    const cpiL1Only = +(baseCPI + combinedMissPerInst * missPenaltyCycles).toFixed(3);

    const l2HitNs = Math.max(0, Number(p.l2HitNs) || 0);
    const l2HitCycles = +(l2HitNs * f).toFixed(2);
    const l2Rate = Math.max(0, Number(p.l2GlobalMissPct) || 0) / 100;

    let cpiWithL2 = cpiL1Only;
    let l2StallPerInst = 0;
    if (p.useL2) {
      if (p.l2IsLocalRate) {
        // Local miss rate of L2 given L1 miss (e.g. Exam 151 Q25)
        l2StallPerInst = combinedMissPerInst * (l2HitCycles + l2Rate * missPenaltyCycles);
      } else {
        // Global miss rate of L2 per instruction (e.g. Exam 201 CLC Q40, Exam 201 Q10)
        l2StallPerInst = combinedMissPerInst * l2HitCycles + l2Rate * missPenaltyCycles;
      }
      cpiWithL2 = +(baseCPI + l2StallPerInst).toFixed(3);
    }

    const l1HitTimeCycles = 1;
    const amatL1 = +(l1HitTimeCycles + (iMiss > 0 ? iMiss : dMiss) * missPenaltyCycles).toFixed(2);
    const speedupL1vsNone = cpiL1Only > 0 ? +(cpiNoCache / cpiL1Only).toFixed(2) : 1;
    const speedupL2vsL1 = cpiWithL2 > 0 ? +(cpiL1Only / cpiWithL2).toFixed(2) : 1;

    return {
      missPenaltyCycles,
      l2HitCycles,
      combinedMissPerInst: +(combinedMissPerInst * 100).toFixed(2),
      cpiNoCache,
      cpiL1Only,
      cpiWithL2,
      amatL1,
      speedupL1vsNone,
      speedupL2vsL1
    };
  }

  /* ------------------------------------------------------------------------
     4. Virtual Memory, Page Table, TLB & Page Replacement (FIFO vs LRU)
     ------------------------------------------------------------------------ */
  function simulatePageReplacement(pagesStr, numFrames = 3, algo = 'LRU') {
    const refs = String(pagesStr || '')
      .split(/[\s,;]+/)
      .map(s => s.trim())
      .filter(Boolean)
      .map(n => parseInt(n, 10))
      .filter(n => !isNaN(n));

    const frames = []; // { page, insertedAt, lastUsedAt }
    const steps = [];
    let hits = 0;
    let faults = 0;

    refs.forEach((page, idx) => {
      const found = frames.findIndex(f => f.page === page);
      let status = 'PAGE FAULT';
      let evicted = null;

      if (found !== -1) {
        status = 'HIT';
        frames[found].lastUsedAt = idx;
        hits++;
      } else {
        faults++;
        if (frames.length < numFrames) {
          frames.push({ page, insertedAt: idx, lastUsedAt: idx });
        } else {
          let vic = 0;
          for (let i = 1; i < frames.length; i++) {
            const mI = algo === 'FIFO' ? frames[i].insertedAt : frames[i].lastUsedAt;
            const mV = algo === 'FIFO' ? frames[vic].insertedAt : frames[vic].lastUsedAt;
            if (mI < mV) vic = i;
          }
          evicted = frames[vic].page;
          frames[vic] = { page, insertedAt: idx, lastUsedAt: idx };
        }
      }

      steps.push({
        step: idx + 1,
        page,
        status,
        evicted,
        frames: frames.map(f => f.page)
      });
    });

    const total = refs.length;
    return {
      algo,
      numFrames,
      steps,
      total,
      hits,
      faults,
      hitRate: total > 0 ? +((hits / total) * 100).toFixed(1) : 0,
      faultRate: total > 0 ? +((faults / total) * 100).toFixed(1) : 0
    };
  }

  /* ------------------------------------------------------------------------
     5. Chapter 6 & Exam 151/142: Memory Banks, 2D Array & Chip Select Decoder
     ------------------------------------------------------------------------ */
  function analyzeMemoryBanks(addrStr, busBits = 32, base2DStr = '0x10018000', rows = 5, cols = 7, i = 3, j = 5) {
    const parseHexOrDec = (v) => {
      const s = String(v ?? '0').trim();
      return (/^0x/i.test(s) ? parseInt(s, 16) : parseInt(s, 10)) >>> 0;
    };
    const addr = parseHexOrDec(addrStr);
    const numBanks = busBits === 64 ? 8 : 4;
    const bankIdx = addr % numBanks;
    const base2D = parseHexOrDec(base2DStr);
    const offset2D = (i * cols + j) * 4;
    const addr2D = (base2D + offset2D) >>> 0;

    return {
      addr,
      addrHex: toHexAddr(addr, 32),
      busBits,
      numBanks,
      bankIdx,
      lastHexDigit: (addr & 0xF).toString(16).toUpperCase(),
      base2DHex: toHexAddr(base2D, 32),
      rows, cols, i, j,
      offset2D,
      addr2DHex: toHexAddr(addr2D, 32)
    };
  }

  function decodeChipSelect(addrStr, preset = 'standard_16b') {
    const s = String(addrStr ?? '15128').trim();
    const addr = (/^0x/i.test(s) ? parseInt(s, 16) : parseInt(s, 10)) & 0xFFFF;
    const bin16 = addr.toString(2).padStart(16, '0');
    const a15 = (addr >>> 15) & 1;
    const a14 = (addr >>> 14) & 1;
    const a13 = (addr >>> 13) & 1;

    // Preset schematics matching classic HCMUT Exam 142 (Q8-10) & Exam 151 (Q20-22)
    const layouts = {
      standard_16b: {
        name: 'Bộ giải mã 2-to-4 chuẩn (A15, A14 → 4 chip 16 KiB)',
        chips: [
          { name: 'CS1', rule: 'A15=0, A14=0', range: '0x0000 – 0x3FFF', sizeKB: 16, active: a15 === 0 && a14 === 0 },
          { name: 'CS2', rule: 'A15=0, A14=1', range: '0x4000 – 0x7FFF', sizeKB: 16, active: a15 === 0 && a14 === 1 },
          { name: 'CS3', rule: 'A15=1, A14=0', range: '0x8000 – 0xBFFF', sizeKB: 16, active: a15 === 1 && a14 === 0 },
          { name: 'CS4', rule: 'A15=1, A14=1', range: '0xC000 – 0xFFFF', sizeKB: 16, active: a15 === 1 && a14 === 1 }
        ]
      },
      exam151_overlap: {
        name: 'Mạch giải mã rút gọn (CS1: 8KiB, CS2: 16KiB, CS3: 32KiB)',
        chips: [
          { name: 'CS1', rule: 'A15=0, A14=0, A13=0', range: '0x0000 – 0x1FFF', sizeKB: 8, active: a15 === 0 && a14 === 0 && a13 === 0 },
          { name: 'CS2', rule: 'A15=0, A14=0, A13=1', range: '0x2000 – 0x3FFF', sizeKB: 8, active: a15 === 0 && a14 === 0 && a13 === 1 },
          { name: 'CS3', rule: 'A15=1 (A14 don\'t care)', range: '0x8000 – 0xFFFF', sizeKB: 32, active: a15 === 1 }
        ]
      }
    };

    const layout = layouts[preset] || layouts.standard_16b;
    const activeChips = layout.chips.filter(c => c.active).map(c => c.name);
    return {
      addr,
      hex: '0x' + addr.toString(16).toUpperCase().padStart(4, '0'),
      bin16,
      a15, a14, a13,
      layoutName: layout.name,
      chips: layout.chips,
      activeChips
    };
  }

  function reconstructBlockAddress(tagHex, lineIdx, geom) {
    const tag = (parseInt(String(tagHex || '0').replace(/^0x/i, ''), 16) || 0) >>> 0;
    const line = (Number(lineIdx) || 0) >>> 0;
    const blockStart = ((tag << (geom.indexBits + geom.offsetBits)) | (line << geom.offsetBits)) >>> 0;
    const blockEnd = (blockStart + (1 << geom.offsetBits) - 1) >>> 0;
    return {
      tag, line,
      blockStartHex: toHexAddr(blockStart, geom.addrBits),
      blockEndHex: toHexAddr(blockEnd, geom.addrBits)
    };
  }

  global.CacheMemoryEngine = {
    computeCacheGeometry,
    splitAddress,
    simulateCacheTrace,
    CACHE_PERF_PRESETS,
    calculateCachePerf,
    simulatePageReplacement,
    analyzeMemoryBanks,
    decodeChipSelect,
    reconstructBlockAddress
  };
})(window);
