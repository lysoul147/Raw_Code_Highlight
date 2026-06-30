(function (global) {
  const RawCodeViewer = (global.RawCodeViewer = global.RawCodeViewer || {});

  function boot() {
    if (document.documentElement.dataset.rcvMounted === 'true') return;
    const title = document.title || '';
    const text = document.body ? (document.body.innerText || document.body.textContent || '') : '';
    const url = location.href;
    const contentType = String(document.contentType || '').toLowerCase();
    const isRawUrl = RawCodeViewer.isRawTextUrl(url);
    const isLocalFile = location.protocol === 'file:';
    const shouldEnhance = isRawUrl || (isLocalFile && text.trim().length > 0);
    if (!shouldEnhance) return;
    const path = String(new URL(url).pathname).toLowerCase();
    if (path.endsWith('.md') || path.endsWith('.markdown')) return;

    document.documentElement.dataset.rcvMounted = 'true';

    const sourceSnapshot = text;
    const autoLanguage = RawCodeViewer.detectLanguage(url, sourceSnapshot, title);
    let selectedLanguage = 'auto';
    let showLineNumbers = false;
    let sourceVisible = false;
    let darkMode = true;
    let preEl = document.querySelector('pre');
    // GitHub raw pages put content in <pre>, try to capture it
    if (!preEl) {
      // fallback: search common containers
      preEl = document.querySelector('body > pre, body > div > pre, #plain-text');
    }

    const normalized = RawCodeViewer.normalizeIndentation(sourceSnapshot);
    const lineModel = RawCodeViewer.buildLineModel(normalized);

    const host = document.createElement('div');
    host.id = 'rcv-root';
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });

    // Measure scrollbar width before any overflow manipulation
    const initialScrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    function updateOverflow(visible) {
      if (visible) {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        if (preEl) {
          preEl.style.overflow = '';
          preEl.style.maxHeight = '';
        }
      } else {
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        if (preEl) {
          preEl.style.overflow = 'hidden';
          preEl.style.maxHeight = '100vh';
        }
      }
    }

      const render = () => {
        const language = selectedLanguage === 'auto' ? autoLanguage : selectedLanguage;
        const effectiveDarkMode = sourceVisible ? true : darkMode;

        shadow.innerHTML = RawCodeViewer.renderCodeView({
          text: normalized,
          language,
          selectedLanguage,
          showLineNumbers,
          lineModel,
          sourceVisible,
          darkMode: effectiveDarkMode
        });

        const controls = shadow.querySelector('.rcv-controls');
        if (controls) {
          controls.style.right = sourceVisible ? '14px' : `${14 + initialScrollbarWidth}px`;
        }

        const toggle = shadow.querySelector('[data-action="toggle-source"]');
      const select = shadow.querySelector('[data-action="language-select"]');
      const linesToggle = shadow.querySelector('[data-action="toggle-lines"]');
      const themeToggle = shadow.querySelector('[data-action="toggle-theme"]');

      if (toggle) {
        toggle.addEventListener('click', () => {
          sourceVisible = !sourceVisible;
          updateOverflow(sourceVisible);
          render();
        });
      }

      if (select) {
        select.addEventListener('change', () => {
          selectedLanguage = select.value;
          render();
        });
      }

      if (linesToggle) {
        linesToggle.addEventListener('change', () => {
          showLineNumbers = linesToggle.checked;
          const shell = shadow.querySelector('.rcv-shell');
          if (shell) {
            shell.classList.toggle('show-lines', showLineNumbers);
          }
        });
      }

      if (themeToggle) {
        themeToggle.addEventListener('click', () => {
          darkMode = !darkMode;
          render();
        });
      }

      enableFolding(shadow);
    };

    updateOverflow(false);
    render();
  }

  function enableFolding(shadowRoot) {
    const shell = shadowRoot.querySelector('.rcv-shell');
    if (!shell) return;

    shell.addEventListener('click', (event) => {
      const line = event.target.closest('.code-line[data-fold-end]');
      if (!line || !shell.contains(line)) return;
      line.dataset.collapsed = line.dataset.collapsed === 'true' ? 'false' : 'true';
      syncFoldState(shadowRoot);
    });

    syncFoldState(shadowRoot);
  }

  function syncFoldState(shadowRoot) {
    const shell = shadowRoot.querySelector('.rcv-shell');
    if (!shell) return;
    const collapsedRanges = Array.from(shell.querySelectorAll('.code-line[data-fold-end][data-collapsed="true"]'))
      .map((line) => ({
        start: Number(line.dataset.line),
        end: Number(line.dataset.foldEnd)
      }))
      .filter((range) => Number.isFinite(range.start) && Number.isFinite(range.end));

    const allLines = Array.from(shell.querySelectorAll('.code-line[data-line]'));
    const allNumbers = Array.from(shell.querySelectorAll('.line-number[data-line]'));

    for (const line of allLines) {
      const lineNo = Number(line.dataset.line);
      const hidden = collapsedRanges.some((range) => lineNo > range.start && lineNo <= range.end);
      line.hidden = hidden;
    }

    for (const number of allNumbers) {
      const lineNo = Number(number.dataset.line);
      const hidden = collapsedRanges.some((range) => lineNo > range.start && lineNo <= range.end);
      number.hidden = hidden;
    }
  }

  RawCodeViewer.boot = boot;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { boot };
  }

  boot();
})(typeof globalThis !== 'undefined' ? globalThis : window);
