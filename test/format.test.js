const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeIndentation } = require('../src/shared/format');

test('normalizeIndentation removes common leading margin', () => {
  assert.equal(
    normalizeIndentation('    def a():\n        return 1\n'),
    'def a():\n    return 1\n'
  );
});

test('normalizeIndentation converts tabs to spaces', () => {
  assert.equal(
    normalizeIndentation('\tif x:\n\t\tprint(x)\n'),
    'if x:\n    print(x)\n'
  );
});
