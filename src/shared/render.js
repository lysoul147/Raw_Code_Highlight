const {
  LANGUAGE_OPTIONS,
  highlightLine,
  normalizeLanguage,
  getLanguageLabel
} = require('./highlight');

function getI18n() {
  const RawCodeViewer =
    (typeof globalThis !== 'undefined' && globalThis.RawCodeViewer) ||
    (typeof window !== 'undefined' && window.RawCodeViewer) ||
    {};
  return RawCodeViewer.i18n ? RawCodeViewer.i18n : { t: (k) => k };
}

function renderCodeView({
  text,
  language,
  selectedLanguage = 'auto',
  showLineNumbers = false,
  lineModel,
  sourceVisible = false,
  darkMode = true
}) {
  const i18n = getI18n();
  const shellClass = `rcv-shell${showLineNumbers ? ' show-lines' : ''}${!darkMode ? ' light' : ''}`;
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

  const toggleText = sourceVisible ? i18n.t('codeHighlight') : i18n.t('rawText');
  const themeIcon = darkMode
    ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
    : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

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
          --text: #d7dae0;
          --border: rgba(255,255,255,0.18);
          --line-num: rgba(215,218,224,0.42);
          --line-border: rgba(255,255,255,0.08);
          --arrow: rgba(226,232,240,0.82);
          --accent: #7dd3fc;
          --hljs-color: #ffffff;
          --hljs-subst: #ffffff;
          --hljs-comment: #999999;
          --hljs-keyword: #88aece;
          --hljs-attr: #88aece;
          --hljs-attribute: #c59bc1;
          --hljs-namespace: #f08d49;
          --hljs-string: #b5bd68;
          --hljs-bullet: #cccccc;
          --hljs-deletion: #de7176;
          --hljs-addition: #76c490;
          background: var(--bg);
          color: var(--text);
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
        }
        .rcv-shell.light {
          --bg: #f6f6f6;
          --text: #2f3337;
          --border: rgba(0,0,0,0.12);
          --line-num: rgba(47,51,55,0.42);
          --line-border: rgba(0,0,0,0.08);
          --arrow: rgba(47,51,55,0.82);
          --accent: #0284c7;
          --hljs-color: #2f3337;
          --hljs-subst: #2f3337;
          --hljs-comment: #656e77;
          --hljs-keyword: #015692;
          --hljs-attr: #015692;
          --hljs-attribute: #803378;
          --hljs-namespace: #b75501;
          --hljs-string: #54790d;
          --hljs-bullet: #535a60;
          --hljs-deletion: #c02d2e;
          --hljs-addition: #2f6f44;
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
          border: 1px solid var(--border);
          color: inherit;
          border-radius: 12px;
          font-size: 11px;
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .rcv-btn,
        .rcv-select {
          appearance: none;
          border: 1px solid var(--border);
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
          background-color: transparent;
        }
        .rcv-btn--source {
          margin-left: auto;
        }
        .rcv-btn svg {
          display: block;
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
          border: 1px solid var(--border);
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
          background: var(--arrow);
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
          accent-color: var(--accent);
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
          color: var(--line-num);
          border-right: 1px solid var(--line-border);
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
          color: var(--hljs-color);
          background: var(--bg);
        }
        .hljs-subst {
          color: var(--hljs-subst);
        }
        .hljs-comment {
          color: var(--hljs-comment);
        }
        .hljs-keyword,
        .hljs-selector-tag,
        .hljs-meta .hljs-keyword,
        .hljs-doctag,
        .hljs-section {
          color: var(--hljs-keyword);
        }
        .hljs-attr {
          color: var(--hljs-attr);
        }
        .hljs-attribute {
          color: var(--hljs-attribute);
        }
        .hljs-name,
        .hljs-type,
        .hljs-number,
        .hljs-selector-id,
        .hljs-quote,
        .hljs-template-tag {
          color: var(--hljs-namespace);
        }
        .hljs-selector-class {
          color: var(--hljs-keyword);
        }
        .hljs-string,
        .hljs-regexp,
        .hljs-symbol,
        .hljs-variable,
        .hljs-template-variable,
        .hljs-link,
        .hljs-selector-attr {
          color: var(--hljs-string);
        }
        .hljs-meta,
        .hljs-selector-pseudo {
          color: var(--hljs-keyword);
        }
        .hljs-built_in,
        .hljs-title,
        .hljs-literal {
          color: var(--hljs-namespace);
        }
        .hljs-bullet,
        .hljs-code {
          color: var(--hljs-bullet);
        }
        .hljs-meta .hljs-string {
          color: var(--hljs-string);
        }
        .hljs-deletion {
          color: var(--hljs-deletion);
        }
        .hljs-addition {
          color: var(--hljs-addition);
        }
      </style>
      <div class="rcv-controls">
        <span class="rcv-select-shell${normalizeLanguage(selectedLanguage) !== 'auto' ? ' is-active' : ''}" aria-label="${i18n.t('selectSyntax')}" ${sourceVisible ? 'hidden' : ''}>
          <select class="rcv-select" data-action="language-select">
            ${selectOptions}
          </select>
        </span>
        <label class="rcv-lines-toggle" aria-label="${i18n.t('toggleLineNumbers')}" ${sourceVisible ? 'hidden' : ''}>
          <input type="checkbox" data-action="toggle-lines" ${showLineNumbers ? 'checked' : ''}>
          <span>${i18n.t('lineNumbers')}</span>
        </label>
        <button class="rcv-btn" data-action="toggle-theme" aria-label="${i18n.t('toggleTheme')}" ${sourceVisible ? 'hidden' : ''}>${themeIcon}</button>
        <button class="rcv-btn rcv-btn--source" data-action="toggle-source">${toggleText}</button>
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
