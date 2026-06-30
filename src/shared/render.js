const {
  LANGUAGE_OPTIONS,
  highlightLine,
  normalizeLanguage,
  getLanguageLabel
} = require('./highlight');

function renderCodeView({
  text,
  language,
  selectedLanguage = 'auto',
  showLineNumbers = false,
  lineModel,
  sourceVisible = false
}) {
  const shellClass = showLineNumbers ? 'rcv-shell show-lines' : 'rcv-shell';
  const codeLines = String(text || '').split(/\r?\n/);

  const selectOptions = LANGUAGE_OPTIONS.map(([value, label]) => {
    const selected = value === normalizeLanguage(selectedLanguage) ? ' selected' : '';
    return `<option value="${value}"${selected}>${label}</option>`;
  }).join('');

  const lineNumbers = codeLines
    .map((_, index) => `<span class="line-number" data-line="${index + 1}">${index + 1}</span>`)
    .join('');

  const lineMarkup = codeLines
    .map((line, index) => {
      const meta = lineModel && lineModel[index];
      const foldAttr = meta && meta.foldable ? ' data-foldable="true"' : '';
      const lineAttr = ` data-line="${index + 1}"`;
      const foldEndAttr = meta && meta.foldEnd ? ` data-fold-end="${meta.foldEnd}"` : '';
      const highlighted = highlightLine(line, language);
      return `<div class="code-line"${lineAttr}${foldAttr}${foldEndAttr}><span class="code-gutter"></span><span class="code-text">${highlighted}</span></div>`;
    })
    .join('');

  const toggleText = sourceVisible ? '代码高亮' : '原始文本';

  return `
    <div class="${shellClass}${sourceVisible ? ' source-visible' : ''}">
      <style>
        :host, * { box-sizing: border-box; }
        .rcv-shell {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: flex;
          flex-direction: column;
          --bg: #1c1b1b;
          background: var(--bg);
          color: #d7dae0;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
        }
        .rcv-shell.source-visible {
          background: transparent;
          pointer-events: none;
        }
        .rcv-controls {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 2147483647;
          padding: 12px 4px;
          pointer-events: auto;
        }
        [hidden] {
          display: none !important;
        }
        .rcv-lines-toggle {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          height: 32px;
          padding: 0 10px;
          border: 1px solid rgba(255,255,255,0.18);
          color: inherit;
          border-radius: 12px;
          font-size: 11px;
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .rcv-btn,
        .rcv-select {
          appearance: none;
          border: 1px solid rgba(255,255,255,0.18);
          color: inherit;
          border-radius: 12px;
          padding: 0 12px;
          font-size: 11px;
          line-height: 1;
          background-color: transparent;
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .rcv-btn {
          height: 32px;
          cursor: pointer;
          margin-left: auto;
          background-color: transparent;
        }
        .rcv-select {
          height: 28px;
        }
        .rcv-select-shell {
          position: relative;
          display: inline-flex;
          align-items: center;
          height: 32px;
          min-width: 146px;
          border-radius: 12px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.18);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .rcv-select-shell.is-active {
          box-shadow:
            0 0 0 2px rgba(125, 211, 252, 0.26),
            0 10px 30px rgba(0,0,0,0.25);
        }
        .rcv-select-shell::after {
          content: '';
          position: absolute;
          right: 11px;
          top: 50%;
          width: 8px;
          height: 8px;
          transform: translateY(-60%);
          background: rgba(226, 232, 240, 0.82);
          clip-path: polygon(50% 100%, 0 0, 100% 0);
          filter: drop-shadow(0 0 0.25px rgba(0, 0, 0, 0.35));
          pointer-events: none;
          border-radius: 2px 2px 2px 2px;
          opacity: 0.9;
        }
        .rcv-select {
          width: 100%;
          min-width: 0;
          border-radius: inherit;
          cursor: pointer;
          padding-right: 30px;
          background: transparent;
          box-shadow: none;
          border: 0;
        }
        .rcv-lines-toggle input {
          width: 12px;
          height: 12px;
          margin: 0;
          accent-color: #7dd3fc;
        }
        .rcv-lines-toggle span {
          font-size: 11px;
        }
        .rcv-stage {
          position: relative;
          flex: 1;
          min-height: 0;
          overflow: auto;
          padding-top: 14px;
        }
        .rcv-shell.source-visible .rcv-stage {
          display: none;
        }
        .rcv-main {
          display: grid;
          grid-template-columns: 72px minmax(0, 1fr);
          min-height: 0;
          min-width: 0;
        }
        .rcv-lines {
          display: none;
          padding: 14px 0;
          text-align: right;
          color: rgba(215,218,224,0.42);
          border-right: 1px solid rgba(255,255,255,0.08);
          user-select: none;
        }
        .rcv-shell.show-lines .rcv-lines {
          display: block;
        }
        .line-number {
          display: block;
          padding: 0 12px 0 0;
          line-height: 1.68;
          min-height: 1.68em;
        }
        .rcv-code {
          margin: 0;
          padding: 14px 18px;
          white-space: pre;
          overflow: visible;
          line-height: 1.68;
          tab-size: 4;
        }
        .code-line {
          display: flex;
          align-items: stretch;
          min-height: 1.68em;
        }
        .code-gutter { width: 0; }
        .code-text { white-space: pre; }
        .hljs {
          color: #ffffff;
          background: var(--bg);
        }
        .hljs-subst {
          color: #ffffff;
        }
        .hljs-comment {
          color: #999999;
        }
        .hljs-keyword,
        .hljs-selector-tag,
        .hljs-meta .hljs-keyword,
        .hljs-doctag,
        .hljs-section {
          color: #88aece;
        }
        .hljs-attr {
          color: #88aece;
        }
        .hljs-attribute {
          color: #c59bc1;
        }
        .hljs-name,
        .hljs-type,
        .hljs-number,
        .hljs-selector-id,
        .hljs-quote,
        .hljs-template-tag {
          color: #f08d49;
        }
        .hljs-selector-class {
          color: #88aece;
        }
        .hljs-string,
        .hljs-regexp,
        .hljs-symbol,
        .hljs-variable,
        .hljs-template-variable,
        .hljs-link,
        .hljs-selector-attr {
          color: #b5bd68;
        }
        .hljs-meta,
        .hljs-selector-pseudo {
          color: #88aece;
        }
        .hljs-built_in,
        .hljs-title,
        .hljs-literal {
          color: #f08d49;
        }
        .hljs-bullet,
        .hljs-code {
          color: #cccccc;
        }
        .hljs-meta .hljs-string {
          color: #b5bd68;
        }
        .hljs-deletion {
          color: #de7176;
        }
        .hljs-addition {
          color: #76c490;
        }
      </style>
      <div class="rcv-controls">
        <span class="rcv-select-shell${normalizeLanguage(selectedLanguage) !== 'auto' ? ' is-active' : ''}" aria-label="选择语法" ${sourceVisible ? 'hidden' : ''}>
          <select class="rcv-select" data-action="language-select">
            ${selectOptions}
          </select>
        </span>
        <label class="rcv-lines-toggle" aria-label="切换行号" ${sourceVisible ? 'hidden' : ''}>
          <input type="checkbox" data-action="toggle-lines" ${showLineNumbers ? 'checked' : ''}>
          <span>行号</span>
        </label>
        <button class="rcv-btn" data-action="toggle-source">${toggleText}</button>
      </div>
      <div class="rcv-stage">
        <div class="rcv-main">
          <div class="rcv-lines" aria-hidden="true">${lineNumbers}</div>
          <pre class="rcv-code"><code class="hljs">${lineMarkup}</code></pre>
        </div>
      </div>
    </div>
  `;
}

const api = {
  renderCodeView,
  getLanguageLabel
};

if (typeof globalThis !== 'undefined') {
  const RawCodeViewer = (globalThis.RawCodeViewer = globalThis.RawCodeViewer || {});
  Object.assign(RawCodeViewer, api);
}

module.exports = api;
