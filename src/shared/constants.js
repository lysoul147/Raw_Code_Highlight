(function (global) {
  const RawCodeViewer = (global.RawCodeViewer = global.RawCodeViewer || {});

  RawCodeViewer.constants = {
    tabSize: 4,
    maxAutoLines: 4000,
    codeThreshold: 0.42
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RawCodeViewer.constants;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
