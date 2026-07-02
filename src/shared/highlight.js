const hljs = require('highlight.js/lib/common');

function getLanguageOptions() {
  const RawCodeViewer =
    (typeof globalThis !== 'undefined' && globalThis.RawCodeViewer) ||
    (typeof window !== 'undefined' && window.RawCodeViewer) ||
    {};
  const t = RawCodeViewer.i18n && RawCodeViewer.i18n.t ? RawCodeViewer.i18n.t : (key) => key;

  return [
    ['auto', t('autoDetect')],
    ['text', t('plainText')],
    ['html', 'HTML'],
    ['xml', 'XML'],
    ['javascript', 'JavaScript'],
    ['typescript', 'TypeScript'],
    ['json', 'JSON'],
    ['css', 'CSS'],
    ['python', 'Python'],
    ['bash', 'Bash'],
    ['go', 'Go'],
    ['rust', 'Rust'],
    ['java', 'Java'],
    ['c', 'C'],
    ['cpp', 'C++'],
    ['csharp', 'C#'],
    ['php', 'PHP'],
    ['ruby', 'Ruby'],
    ['sql', 'SQL'],
    ['markdown', 'Markdown'],
    ['yaml', 'YAML'],
    ['ini', 'INI'],
    ['makefile', 'Makefile'],
    ['diff', 'Diff']
  ];
}

const LANGUAGE_OPTIONS = getLanguageOptions();

const AUTO_LANGUAGE_SUBSET = [
  'html',
  'xml',
  'javascript',
  'typescript',
  'json',
  'css',
  'python',
  'bash',
  'go',
  'rust',
  'java',
  'c',
  'cpp',
  'csharp',
  'php',
  'ruby',
  'sql',
  'markdown',
  'yaml',
  'ini',
  'makefile',
  'diff'
];

const LANGUAGE_ALIASES = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  sh: 'bash',
  shell: 'bash',
  yml: 'yaml',
  txt: 'text'
};

function normalizeLanguage(language) {
  const value = String(language || 'auto').toLowerCase();
  return LANGUAGE_ALIASES[value] || value;
}

function isSupportedLanguage(language) {
  const value = normalizeLanguage(language);
  return value === 'auto' || value === 'text' || !!hljs.getLanguage(value);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function highlightLine(line, language) {
  const source = String(line || '');
  if (!source) return '&nbsp;';

  const normalized = normalizeLanguage(language);
  if (normalized === 'text') return escapeHtml(source);

  try {
    if (normalized === 'auto') {
      return hljs.highlightAuto(source, AUTO_LANGUAGE_SUBSET).value || escapeHtml(source);
    }
    if (!hljs.getLanguage(normalized)) {
      return escapeHtml(source);
    }
    return hljs.highlight(source, { language: normalized, ignoreIllegals: true }).value || escapeHtml(source);
  } catch {
    return escapeHtml(source);
  }
}

function highlightText(text, language) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => highlightLine(line, language))
    .join('\n');
}

function buildLineModel(text) {
  const lines = String(text || '')
    .replace(/\r\n/g, '\n')
    .split('\n');

  return lines.map((line, index) => {
    const trimmed = line.trim();
    const indent = (line.match(/^ */) || [''])[0].length;
    const foldable =
      /[\{\[]\s*$/.test(trimmed) ||
      /:\s*$/.test(trimmed) ||
      /^\s*(class|def|function|interface|type|struct|enum|if|for|while|switch|case)\b/.test(trimmed);

    return {
      index: index + 1,
      text: line,
      indent,
      foldable,
      foldEnd: null
    };
  });
}

function getLanguageLabel(language) {
  const normalized = normalizeLanguage(language);
  const option = LANGUAGE_OPTIONS.find(([value]) => value === normalized);
  return option ? option[1] : normalized;
}

const api = {
  hljs,
  LANGUAGE_OPTIONS,
  AUTO_LANGUAGE_SUBSET,
  normalizeLanguage,
  isSupportedLanguage,
  highlightLine,
  highlightText,
  buildLineModel,
  getLanguageLabel
};

if (typeof globalThis !== 'undefined') {
  const RawCodeViewer = (globalThis.RawCodeViewer = globalThis.RawCodeViewer || {});
  Object.assign(RawCodeViewer, api);
}

module.exports = api;
