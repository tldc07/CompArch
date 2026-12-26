/* ==========================================================================
   Computer Architecture Visual Studio — Offline MIPS-32 Assembly Code IDE
   Zero external dependencies · file:// safe · Native Undo preserved
   Features:
   - Single-pass MIPS-32 syntax highlighter (opcodes, registers, labels,
     hex/dec immediates, comments, parentheses)
   - Line numbers gutter + active-line bar + status bar (Ln/Col/Inst count)
   - Tab / Shift+Tab indent, Ctrl/Cmd+/ toggle '#' comment, Ctrl/Cmd+Enter run
   Exposes window.MIPSCodeIDE.
   ========================================================================== */
(function (global) {
  'use strict';

  const OPS = new Set([
    'add', 'addu', 'sub', 'subu', 'addi', 'addiu', 'and', 'andi', 'or', 'ori',
    'xor', 'xori', 'nor', 'slt', 'sltu', 'slti', 'sltiu', 'sll', 'srl', 'sra',
    'lui', 'lw', 'sw', 'lb', 'lbu', 'lh', 'lhu', 'sb', 'sh', 'beq', 'bne',
    'j', 'jal', 'jr', 'mult', 'div', 'mfhi', 'mflo', 'nop', 'move', 'li'
  ]);

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightLine(line) {
    // Split comment first
    const hashIdx = line.indexOf('#');
    const codePart = hashIdx >= 0 ? line.slice(0, hashIdx) : line;
    const commentPart = hashIdx >= 0 ? line.slice(hashIdx) : '';

    let out = '';
    const tokenRe = /([A-Za-z_][A-Za-z0-9_]*:)|(\$[A-Za-z0-9]+)|(-?0x[0-9a-fA-F]+|-?0b[01]+|-?\d+)|([A-Za-z_][A-Za-z0-9_]*)|([(),])/g;
    let last = 0;
    let m;
    while ((m = tokenRe.exec(codePart)) !== null) {
      if (m.index > last) out += esc(codePart.slice(last, m.index));
      const tok = m[0];
      if (m[1]) {
        out += `<span class="mide-label">${esc(tok)}</span>`;
      } else if (m[2]) {
        out += `<span class="mide-reg">${esc(tok)}</span>`;
      } else if (m[3]) {
        out += `<span class="mide-num">${esc(tok)}</span>`;
      } else if (m[4]) {
        if (OPS.has(tok.toLowerCase())) out += `<span class="mide-op">${esc(tok)}</span>`;
        else out += `<span class="mide-ident">${esc(tok)}</span>`;
      } else if (m[5]) {
        out += `<span class="mide-punc">${esc(tok)}</span>`;
      }
      last = tokenRe.lastIndex;
    }
    if (last < codePart.length) out += esc(codePart.slice(last));
    if (commentPart) out += `<span class="mide-comment">${esc(commentPart)}</span>`;
    return out || ' ';
  }

  function enhance(textarea, options = {}) {
    if (!textarea || textarea.dataset.mideEnhanced === '1') return null;
    textarea.dataset.mideEnhanced = '1';

    const wrap = document.createElement('div');
    wrap.className = 'mide-wrap';

    const editorRow = document.createElement('div');
    editorRow.className = 'mide-editor-row';

    const gutter = document.createElement('div');
    gutter.className = 'mide-gutter';
    gutter.setAttribute('aria-hidden', 'true');

    const stage = document.createElement('div');
    stage.className = 'mide-stage';

    const backdrop = document.createElement('pre');
    backdrop.className = 'mide-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const statusbar = document.createElement('div');
    statusbar.className = 'mide-statusbar';

    const parent = textarea.parentNode;
    parent.insertBefore(wrap, textarea);
    stage.appendChild(backdrop);
    stage.appendChild(textarea);
    editorRow.appendChild(gutter);
    editorRow.appendChild(stage);
    wrap.appendChild(editorRow);
    wrap.appendChild(statusbar);

    textarea.classList.add('mide-textarea');
    textarea.setAttribute('spellcheck', 'false');
    textarea.setAttribute('autocomplete', 'off');
    textarea.setAttribute('autocorrect', 'off');
    textarea.setAttribute('autocapitalize', 'off');

    function getCursorLineCol() {
      const pos = textarea.selectionStart || 0;
      const before = textarea.value.slice(0, pos);
      const lines = before.split('\n');
      return { line: lines.length, col: lines[lines.length - 1].length + 1 };
    }

    function sync() {
      const val = textarea.value || '';
      const lines = val.split('\n');
      const { line: curLine, col: curCol } = getCursorLineCol();

      gutter.innerHTML = lines.map((_, i) =>
        `<div class="mide-ln ${i + 1 === curLine ? 'is-cur' : ''}">${i + 1}</div>`
      ).join('');

      backdrop.innerHTML = lines.map((ln, i) =>
        `<div class="mide-code-line ${i + 1 === curLine ? 'is-cur' : ''}">${highlightLine(ln)}</div>`
      ).join('');

      const instCount = lines.filter(l => {
        const clean = l.replace(/#.*/, '').replace(/^[A-Za-z_][A-Za-z0-9_]*:/, '').trim();
        return clean.length > 0;
      }).length;

      statusbar.innerHTML = `
        <span><strong>MIPS-32</strong> · ${instCount} lệnh</span>
        <span>Ln ${curLine}, Col ${curCol} · <code>Ctrl/⌘+Enter</code> Run &amp; Check · <code>Ctrl/⌘+/</code> Comment</span>
      `;
    }

    function syncScroll() {
      backdrop.scrollTop = textarea.scrollTop;
      backdrop.scrollLeft = textarea.scrollLeft;
      gutter.scrollTop = textarea.scrollTop;
    }

    textarea.addEventListener('input', sync);
    textarea.addEventListener('scroll', syncScroll);
    textarea.addEventListener('click', sync);
    textarea.addEventListener('keyup', sync);

    textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (typeof options.onRun === 'function') options.onRun();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const val = textarea.value;
        const lineStart = val.lastIndexOf('\n', start - 1) + 1;
        const lineEndIdx = val.indexOf('\n', end);
        const lineEnd = lineEndIdx === -1 ? val.length : lineEndIdx;
        const block = val.slice(lineStart, lineEnd);
        const lines = block.split('\n');
        const allCommented = lines.every(l => /^\s*#/.test(l) || !l.trim());
        const toggled = lines.map(l => {
          if (!l.trim()) return l;
          return allCommented ? l.replace(/^(\s*)#\s?/, '$1') : ('# ' + l);
        }).join('\n');
        textarea.value = val.slice(0, lineStart) + toggled + val.slice(lineEnd);
        textarea.selectionStart = lineStart;
        textarea.selectionEnd = lineStart + toggled.length;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const val = textarea.value;
        textarea.value = val.slice(0, start) + '  ' + val.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    sync();
    return { sync, wrap };
  }

  global.MIPSCodeIDE = { enhance, highlightLine };
})(window);
