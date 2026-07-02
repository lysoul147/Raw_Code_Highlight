(function (global) {
  const RawCodeViewer = (global.RawCodeViewer = global.RawCodeViewer || {});

  const MESSAGES = {
    zh: {
      autoDetect: '自动识别',
      plainText: '纯文本',
      codeHighlight: '代码高亮',
      rawText: '原始文本',
      selectSyntax: '选择语法',
      toggleLineNumbers: '切换行号',
      lineNumbers: '行号',
      toggleTheme: '切换主题'
    },
    en: {
      autoDetect: 'Auto-detect',
      plainText: 'Plain text',
      codeHighlight: 'Code Highlight',
      rawText: 'Raw Text',
      selectSyntax: 'Select syntax',
      toggleLineNumbers: 'Toggle line numbers',
      lineNumbers: 'Line numbers',
      toggleTheme: 'Toggle theme'
    }
  };

  const SUPPORTED_LOCALES = Object.keys(MESSAGES);

  function getBrowserLocale() {
    const navLang = typeof navigator !== 'undefined' ? navigator.language : '';
    if (!navLang) return 'zh';
    const lang = navLang.split('-')[0].toLowerCase();
    return lang === 'zh' ? 'zh' : 'en';
  }

  function getLocale() {
    const locale = getBrowserLocale();
    return SUPPORTED_LOCALES.includes(locale) ? locale : 'en';
  }

  function t(key) {
    const locale = getLocale();
    return MESSAGES[locale][key] || MESSAGES.en[key] || key;
  }

  RawCodeViewer.i18n = {
    t,
    getLocale,
    MESSAGES
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RawCodeViewer.i18n;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
