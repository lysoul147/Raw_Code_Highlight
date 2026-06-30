const test = require('node:test');
const assert = require('node:assert/strict');
const { detectLanguage, isLikelyCodePage, isRawTextUrl } = require('../src/shared/detect');

test('detectLanguage prefers file extension', () => {
  assert.equal(detectLanguage('https://example.com/app.ts', 'const x = 1;'), 'typescript');
});

test('isLikelyCodePage recognizes raw code text', () => {
  assert.equal(
    isLikelyCodePage({
      url: 'https://raw.githubusercontent.com/org/repo/main/index.py',
      title: 'index.py',
      text: 'def main():\n    return 1\n'
    }),
    true
  );
});

test('isLikelyCodePage rejects prose documents', () => {
  assert.equal(
    isLikelyCodePage({
      url: 'https://example.com/article.txt',
      title: 'article.txt',
      text: 'This is a plain paragraph with no code structure.\nAnother sentence.\n'
    }),
    false
  );
});

test('isLikelyCodePage rejects normal github repository pages', () => {
  assert.equal(
    isLikelyCodePage({
      url: 'https://github.com/org/repo/blob/main/index.js',
      title: 'index.js',
      text: 'Repository navigation and README text, not raw source.'
    }),
    false
  );
});

test('isRawTextUrl matches common git raw hosts', () => {
  assert.equal(isRawTextUrl('https://raw.githubusercontent.com/org/repo/main/index.js'), true);
  assert.equal(isRawTextUrl('https://gitlab.com/org/repo/-/raw/main/index.js'), true);
  assert.equal(isRawTextUrl('https://bitbucket.org/org/repo/raw/main/index.js'), true);
  assert.equal(isRawTextUrl('https://github.com/org/repo/blob/main/index.js'), false);
});
