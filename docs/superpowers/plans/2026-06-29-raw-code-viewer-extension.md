# Raw Code Viewer Extension Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Chrome Manifest V3 extension that auto-detects raw/plain-text code pages, replaces them with a syntax-highlighted code view, and provides an in-page button to switch back to the original raw text.

**Architecture:** Keep the extension dependency-free and ship it as plain JavaScript modules loaded as ordered content scripts. Use a small shared utility layer for page detection, indentation normalization, tokenization, and HTML rendering, then let the content script own DOM replacement, Shadow DOM UI, and toggle state. This keeps the browser-facing behavior isolated while making the core heuristics easy to unit test in Node.

**Tech Stack:** Chrome Extension Manifest V3, content scripts, Shadow DOM, plain JavaScript, Node `node:test` for unit tests.

---

### Task 1: Scaffold the extension and lock the content-script surface

**Files:**
- Create: `manifest.json`
- Create: `src/content.js`
- Create: `README.md`

- [ ] **Step 1: Write the manifest and content-script bootstrap**

```json
{
  "manifest_version": 3,
  "name": "Raw Code Viewer",
  "version": "0.1.0",
  "description": "Replace raw text code pages with a syntax-highlighted code view and a toggle back to raw text.",
  "permissions": ["storage"],
  "host_permissions": ["<all_urls>", "file:///"],
  "content_scripts": [
    {
      "matches": ["<all_urls>", "file:///"],
      "js": [
        "src/shared/constants.js",
        "src/shared/detect.js",
        "src/shared/format.js",
        "src/shared/highlight.js",
        "src/shared/render.js",
        "src/content.js"
      ],
      "run_at": "document_idle"
    }
  ]
}
```

- [ ] **Step 2: Add a minimal content-script entry point**

```js
(function () {
  if (!globalThis.RawCodeViewer) return;
  globalThis.RawCodeViewer.boot();
})();
```

- [ ] **Step 3: Document install and local-file enablement**

```md
## Install locally

1. Open `chrome://extensions`
2. Enable `Developer mode`
3. Click `Load unpacked`
4. Select this repository
5. For local files, open the extension card and enable `Allow access to file URLs`

## What it does

- Detects raw/plain-text code pages
- Replaces them with a code view
- Keeps a button to switch back to the raw page
```

- [ ] **Step 4: Verify the extension loads**

Run:

```bash
chrome://extensions
```

Expected: the unpacked extension loads without manifest errors and shows `Raw Code Viewer`.

- [ ] **Step 5: Commit the scaffold**

```bash
git add manifest.json src/content.js README.md
git commit -m "feat: scaffold raw code viewer extension"
```

### Task 2: Implement page detection and indentation normalization

**Files:**
- Create: `src/shared/constants.js`
- Create: `src/shared/detect.js`
- Create: `src/shared/format.js`
- Create: `test/detect.test.js`
- Create: `test/format.test.js`

- [ ] **Step 1: Write failing detection tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { detectLanguage, isLikelyCodePage } = require('../src/shared/detect');

test('detectLanguage prefers file extension', () => {
  assert.equal(detectLanguage('https://example.com/app.ts', 'const x = 1;'), 'typescript');
});

test('isLikelyCodePage recognizes raw code text', () => {
  assert.equal(isLikelyCodePage({
    url: 'https://raw.githubusercontent.com/org/repo/main/index.py',
    title: 'index.py',
    text: 'def main():\n    return 1\n'
  }), true);
});
```

```js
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run:

```bash
node --test test/detect.test.js test/format.test.js
```

Expected: `Cannot find module` or missing export failures.

- [ ] **Step 3: Implement the detection and formatting helpers**

```js
// detect.js
function detectLanguage(url, text) {
  // extension-first, then a small heuristic fallback
}

function isLikelyCodePage({ url, title, text }) {
  // raw-file URLs, single-pre pages, and code-like text scoring
}

module.exports = { detectLanguage, isLikelyCodePage };
```

```js
// format.js
function normalizeIndentation(text) {
  // convert tabs, trim trailing spaces, and remove a single common margin
}

module.exports = { normalizeIndentation };
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run:

```bash
node --test test/detect.test.js test/format.test.js
```

Expected: all tests pass.

- [ ] **Step 5: Commit the heuristics**

```bash
git add src/shared/constants.js src/shared/detect.js src/shared/format.js test/detect.test.js test/format.test.js
git commit -m "feat: add raw-page detection and indentation normalization"
```

### Task 3: Implement syntax tokenization, rendering, and folding hooks

**Files:**
- Create: `src/shared/highlight.js`
- Create: `src/shared/render.js`
- Create: `test/highlight.test.js`

- [ ] **Step 1: Write failing tokenization tests**

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { highlightToHtml } = require('../src/shared/highlight');

test('highlights JavaScript keywords and strings', () => {
  const html = highlightToHtml('const name = "raw";\nfunction go() {}\n', 'javascript');
  assert.match(html, /token keyword/);
  assert.match(html, /token string/);
});

test('highlights Python comments', () => {
  const html = highlightToHtml('# comment\nprint("x")\n', 'python');
  assert.match(html, /token comment/);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run:

```bash
node --test test/highlight.test.js
```

Expected: missing export failures.

- [ ] **Step 3: Implement a dependency-free tokenizer**

```js
function highlightToHtml(text, language) {
  // tokenize line-by-line with language keyword sets,
  // comments, strings, numbers, punctuation, and identifiers
}

function buildLineModel(text) {
  // returns line metadata for line numbers and basic fold markers
}

module.exports = { highlightToHtml, buildLineModel };
```

```js
function renderCodeView({ title, url, text, language }) {
  // returns shadow-root HTML for toolbar, line numbers, code surface, and fold gutters
}

module.exports = { renderCodeView };
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run:

```bash
node --test test/highlight.test.js
```

Expected: all tests pass.

- [ ] **Step 5: Commit the renderer**

```bash
git add src/shared/highlight.js src/shared/render.js test/highlight.test.js
git commit -m "feat: add syntax highlighting and code view rendering"
```

### Task 4: Wire the page replacement flow and raw-text toggle

**Files:**
- Modify: `src/content.js`
- Modify: `README.md`

- [ ] **Step 1: Implement the content-script boot flow**

```js
(function () {
  const state = {
    active: false,
    originalBodyStyle: '',
    host: null,
    shadow: null
  };

  function boot() {
    if (state.active) return;
    if (!globalThis.RawCodeViewer.isLikelyEnhanceablePage(document)) return;
    state.active = true;
    globalThis.RawCodeViewer.mount(document, state);
  }

  globalThis.RawCodeViewer = {
    boot,
    mount(document, state) {
      // build Shadow DOM, render code view, wire toggle buttons, observe changes
    }
  };
})();
```

- [ ] **Step 2: Implement toggle-back behavior**

```js
function showRawText(state) {
  // remove overlay, restore body display/overflow, and leave the page intact
}

function showCodeView(state) {
  // rebuild overlay from the preserved source text
}
```

- [ ] **Step 3: Update docs with local-file caveat and usage**

```md
## Notes

- The extension only enhances pages that look like raw code or raw text.
- For `file://` pages, Chrome requires the user to enable `Allow access to file URLs`.
- The page toolbar includes a button to switch back to the original raw text.
```

- [ ] **Step 4: Smoke test on real pages**

Run:

1. Load the unpacked extension in Chrome.
2. Visit a GitHub raw `.js`, `.py`, or `.json` file.
3. Visit a local `file://` code file.
4. Confirm the page opens in code view and the toggle returns the original raw text.

Expected: the code view is rendered, the toggle works, and non-code pages are left unchanged.

- [ ] **Step 5: Final commit**

```bash
git add src/content.js README.md
git commit -m "feat: mount raw code viewer and raw-text toggle"
```

### Task 5: Final verification and cleanup

**Files:**
- Modify: any file changed during implementation

- [ ] **Step 1: Run the full unit-test suite**

Run:

```bash
node --test test/*.test.js
```

Expected: all tests pass.

- [ ] **Step 2: Load the extension and inspect a representative page**

Run:

1. `chrome://extensions`
2. Reload the unpacked extension
3. Open one GitHub raw file and one local code file

Expected: the extension enhances both pages and the raw toggle still works.

- [ ] **Step 3: Verify there are no placeholder strings or unfinished branches**

Run:

```bash
rg -n "TBD|TODO|implement later|fill in details" .
```

Expected: no matches.

- [ ] **Step 4: Commit any final fixes**

```bash
git add .
git commit -m "chore: finalize raw code viewer extension"
```
