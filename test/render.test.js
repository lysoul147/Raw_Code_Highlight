const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.navigator = { language: 'zh-CN' };
require('../src/shared/i18n');
const { renderCodeView } = require('../src/shared/render');

test('renderCodeView escapes raw html and renders code', () => {
  const html = renderCodeView({
    text: '<script>alert(1)</script>\nconst x = 1;\n',
    language: 'html',
    showLineNumbers: false,
    lineModel: [{ foldable: false }, { foldable: false }]
  });

  assert.match(html, /rcv-shell/);
  assert.match(html, /hljs-tag/);
  assert.match(html, /const x = 1;/);
});

test('renderCodeView renders controls and toggle', () => {
  const html = renderCodeView({
    text: 'test',
    language: 'javascript',
    selectedLanguage: 'auto',
    showLineNumbers: false,
    lineModel: [],
    sourceVisible: false
  });

  assert.match(html, /rcv-controls/);
  assert.match(html, /data-action="language-select"/);
  assert.match(html, /data-action="toggle-lines"/);
  assert.match(html, /data-action="toggle-source"/);
  assert.match(html, /原始文本/);
});

test('renderCodeView hides controls in source visible mode', () => {
  const html = renderCodeView({
    text: 'test',
    language: 'javascript',
    selectedLanguage: 'auto',
    showLineNumbers: false,
    lineModel: [],
    sourceVisible: true
  });

  assert.match(html, /source-visible/);
  assert.match(html, /代码高亮/);
  assert.match(html, /hidden/);
});
