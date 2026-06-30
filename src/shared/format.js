(function (global) {
  const RawCodeViewer = (global.RawCodeViewer = global.RawCodeViewer || {});

  function normalizeIndentation(text) {
    const source = String(text || '').replace(/\r\n/g, '\n').replace(/\t/g, '    ');
    const lines = source.split('\n');
    let minIndent = Infinity;

    for (const line of lines) {
      if (!line.trim()) continue;
      const match = line.match(/^ */);
      const indent = match ? match[0].length : 0;
      if (indent < minIndent) minIndent = indent;
    }

    const margin = Number.isFinite(minIndent) && minIndent > 0 ? minIndent : 0;
    return lines
      .map((line) => {
        const trimmedRight = line.replace(/[ \t]+$/g, '');
        return margin && trimmedRight.startsWith(' '.repeat(margin))
          ? trimmedRight.slice(margin)
          : trimmedRight;
      })
      .join('\n');
  }

  RawCodeViewer.normalizeIndentation = normalizeIndentation;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normalizeIndentation };
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
