const test = require('node:test');
const assert = require('node:assert/strict');
const { highlightLine, buildLineModel } = require('../src/shared/highlight');

test('highlights JavaScript keywords and strings', () => {
  const html = highlightLine('const name = "raw";', 'javascript');
  assert.match(html, /hljs-keyword/);
  assert.match(html, /hljs-string/);
});

test('highlights Python comments', () => {
  const html = highlightLine('# comment', 'python');
  assert.match(html, /hljs-comment/);
});

test('highlights HTML tags and attributes', () => {
  const html = highlightLine('<div class="box" data-id="1">hello</div>', 'html');
  assert.match(html, /hljs-tag/);
  assert.match(html, /hljs-attr/);
});

test('buildLineModel exists for folding support', () => {
  const model = buildLineModel('function demo() {\n  return 1;\n}\n');
  assert.equal(Array.isArray(model), true);
  assert.equal(model[0].foldable, true);
});
