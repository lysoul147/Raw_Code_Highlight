(function (global) {
  const RawCodeViewer = (global.RawCodeViewer = global.RawCodeViewer || {});

  const EXTENSION_LANGUAGE_MAP = {
    '.c': 'c',
    '.cc': 'cpp',
    '.cpp': 'cpp',
    '.cs': 'csharp',
    '.css': 'css',
    '.go': 'go',
    '.h': 'c',
    '.hpp': 'cpp',
    '.html': 'html',
    '.htm': 'html',
    '.java': 'java',
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.json': 'json',
    '.md': 'markdown',
    '.mjs': 'javascript',
    '.php': 'php',
    '.py': 'python',
    '.rb': 'ruby',
    '.rs': 'rust',
    '.sh': 'bash',
    '.sql': 'sql',
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.txt': 'text',
    '.xml': 'xml',
    '.yaml': 'yaml',
    '.yml': 'yaml'
  };

  const codeIndicators = [
    /;\s*$/,
    /\{\s*$/,
    /\}\s*$/,
    /^\s*(def|class|function|const|let|var|import|from|package|public|private|export)\b/,
    /^\s*#\s*!/,
    /^\s*(if|for|while|switch|try|catch|except|elif|else|case)\b/,
    /^\s*<\/?[a-z][\w:-]*[^>]*>$/i
  ];

  const RAW_URL_PATTERNS = [
    /(^|\/\/)raw\.githubusercontent\.com(\/|$)/i,
    /(^|\/\/)gist\.githubusercontent\.com(\/|$)/i,
    /(^|\/\/)gitlab\.com\/.+\/-\/raw\//i,
    /(^|\/\/)[^/]+\/.+\/-\/raw\//i,
    /(^|\/\/)bitbucket\.org\/.+\/raw\//i,
    /(^|\/\/)codeberg\.org\/.+\/raw\//i,
    /(^|\/\/)gitea\.[^/]+\/.+\/raw\//i,
    /(^|\/\/)[^/]+\/gitea\/.+\/raw\//i,
    /(^|\/\/)gogs\.[^/]+\/.+\/raw\//i,
    /(^|\/\/)[^/]+\/gogs\/.+\/raw\//i,
    /(^|\/\/)sr\.ht\/~[^/]+\/.+\/raw\//i,
    /[?&]raw=1\b/i
  ];

  function splitPath(url) {
    try {
      return new URL(url).pathname.split('/').filter(Boolean);
    } catch {
      return String(url || '').split('/').filter(Boolean);
    }
  }

  function getExtension(url, title) {
    const candidates = [url, title];
    for (const candidate of candidates) {
      const parts = splitPath(candidate);
      const last = parts[parts.length - 1] || '';
      const dot = last.lastIndexOf('.');
      if (dot > 0) return last.slice(dot).toLowerCase();
    }
    return '';
  }

  function isRawTextUrl(url) {
    const value = String(url || '');
    return RAW_URL_PATTERNS.some((pattern) => pattern.test(value));
  }

  function detectLanguage(url, text = '', title = '') {
    const ext = getExtension(url, title);
    if (ext && EXTENSION_LANGUAGE_MAP[ext] && EXTENSION_LANGUAGE_MAP[ext] !== 'text') {
      return EXTENSION_LANGUAGE_MAP[ext];
    }

    const sample = String(text || '').slice(0, 2000);
    if (/^\s*[\[{]/.test(sample) && /[:",\]\}]/.test(sample)) return 'json';
    if (/^\s*<!doctype html>|<html[\s>]/i.test(sample)) return 'html';
    if (/^\s*#include\s+/m.test(sample)) return 'c';
    if (/^\s*package\s+[a-zA-Z0-9_.]+/m.test(sample)) return 'go';
    if (/^\s*fn\s+[a-zA-Z_]/m.test(sample)) return 'rust';
    if (/^\s*def\s+[a-zA-Z_]/m.test(sample)) return 'python';
    if (/^\s*(const|let|var)\s+[a-zA-Z_$]/m.test(sample)) return 'javascript';
    return 'text';
  }

  function scoreCodeLikeText(text) {
    const lines = String(text || '').split(/\r?\n/);
    if (lines.length <= 1) return 0;

    let score = 0;
    let nonEmpty = 0;
    let codeLike = 0;

    for (const line of lines) {
      if (!line.trim()) continue;
      nonEmpty += 1;
      if (codeIndicators.some((re) => re.test(line))) codeLike += 1;
      if (/^\s{2,}/.test(line)) codeLike += 0.2;
      if (/[{}()[\];=<>]/.test(line)) codeLike += 0.1;
    }

    if (nonEmpty === 0) return 0;
    score += Math.min(1, codeLike / nonEmpty);
    if (nonEmpty > 3) score += 0.1;
    if (/\b(import|export|class|function|def|let|const|var|return)\b/.test(text)) score += 0.15;
    if (/\b(package|namespace|interface|extends|implements)\b/.test(text)) score += 0.1;
    return Math.min(1, score);
  }

  function isLikelyCodePage({ url = '', title = '', text = '', contentType = '' }) {
    const sample = String(text || '');
    if (!sample.trim()) return false;
    const ext = getExtension(url, title);
    const isRawUrl = isRawTextUrl(url);
    const isLocalFile = /^file:/i.test(url);
    const normalizedContentType = String(contentType || '').toLowerCase();
    const threshold = (RawCodeViewer.constants && RawCodeViewer.constants.codeThreshold) || 0.42;
    const score = scoreCodeLikeText(sample);
    if ((isRawUrl || isLocalFile || normalizedContentType === 'text/plain' || normalizedContentType === 'text/markdown') && ext && ext !== '.txt' && ext !== '.md' && ext !== '.log') return true;
    if (isRawUrl && score >= threshold * 0.65) return true;
    if (isLocalFile && score >= threshold * 0.7) return true;
    if (normalizedContentType === 'text/plain' && score >= threshold * 0.85) return true;
    if (score >= threshold) return true;
    return false;
  }

  RawCodeViewer.detectLanguage = detectLanguage;
  RawCodeViewer.isLikelyCodePage = isLikelyCodePage;
  RawCodeViewer.isRawTextUrl = isRawTextUrl;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { detectLanguage, isLikelyCodePage, isRawTextUrl };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
