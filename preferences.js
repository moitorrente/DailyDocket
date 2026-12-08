(function () {
  const PREFS_KEY = 'dd-preferences';
  const DEFAULTS = {
    theme: 'system', // 'system' | 'light' | 'dark'
    haptics: true,
    sound: true,
    fontSize: 'normal', // 'normal' | 'large'
    sortBy: 'manual', // 'manual' | 'priority' | 'due'
    pullAction: 'filter', // 'filter' | 'today' | 'pad' | 'new' | 'off'
    closedOpen: false
  };

  const DARK_MEDIA_RE = /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/g;
  const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (saved && typeof saved === 'object') {
        return { ...DEFAULTS, ...saved };
      }
    } catch (e) {}
    return { ...DEFAULTS };
  }

  let prefs = loadPrefs();
  let closedAppliedOnBoot = false;

  function getResolvedTheme(theme = prefs.theme) {
    if (theme === 'dark') return 'dark';
    if (theme === 'light') return 'light';
    return darkMediaQuery.matches ? 'dark' : 'light';
  }

  function applyThemeToStyleElements(root, theme) {
    if (!root || !root.querySelectorAll) return;
    const replacement =
      theme === 'dark'
        ? '@media all'
        : theme === 'light'
          ? '@media not all'
          : '@media (prefers-color-scheme: dark)';

    const styles = root.querySelectorAll('style');
    for (let i = 0; i < styles.length; i++) {
      const styleEl = styles[i];
      if (styleEl.__ddOrigCss === undefined) {
        if (!DARK_MEDIA_RE.test(styleEl.textContent)) {
          DARK_MEDIA_RE.lastIndex = 0;
          continue;
        }
        DARK_MEDIA_RE.lastIndex = 0;
        styleEl.__ddOrigCss = styleEl.textContent;
      }
      const nextCss = theme === 'system'
        ? styleEl.__ddOrigCss
        : styleEl.__ddOrigCss.replace(DARK_MEDIA_RE, replacement);
      if (styleEl.textContent !== nextCss) {
        styleEl.textContent = nextCss;
      }
    }
  }

  function applyThemeToTree(root, theme) {
    if (!root) return;
    applyThemeToStyleElements(root, theme);

    const elements = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (let i = 0; i < elements.length; i++) {
      if (elements[i].shadowRoot) {
        applyThemeToTree(elements[i].shadowRoot, theme);
      }
    }
  }

  function updateThemeColorMeta(resolvedTheme) {
    const color = resolvedTheme === 'dark' ? '#111827' : '#f8fafc';
    const existing = document.querySelectorAll('meta[name="theme-color"]');
    if (prefs.theme === 'system') {
      if (existing.length >= 2) {
        existing[0].setAttribute('media', '(prefers-color-scheme: light)');
        existing[0].setAttribute('content', '#f8fafc');
        existing[1].setAttribute('media', '(prefers-color-scheme: dark)');
        existing[1].setAttribute('content', '#111827');
      }
    } else {
      existing.forEach(meta => {
        meta.removeAttribute('media');
        meta.setAttribute('content', color);
      });
    }
  }

  function applyAllPreferences() {
    const resolved = getResolvedTheme(prefs.theme);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-theme-mode', prefs.theme);
    document.documentElement.style.colorScheme = prefs.theme === 'system' ? 'light dark' : resolved;
    document.documentElement.setAttribute('data-font-size', prefs.fontSize);

    updateThemeColorMeta(resolved);
    applyThemeToTree(document, prefs.theme);

    if (!closedAppliedOnBoot) {
      const closedDetails = document.querySelector('details');
      if (closedDetails) {
        closedDetails.open = Boolean(prefs.closedOpen);
        closedAppliedOnBoot = true;
      }
    }

    document.dispatchEvent(new CustomEvent('theme-changed', {
      detail: { mode: prefs.theme, resolved, isDark: resolved === 'dark' }
    }));
    document.dispatchEvent(new CustomEvent('preferences-changed', {
      detail: { ...prefs, resolvedTheme: resolved }
    }));
  }

  // Interceptar attachShadow para que cualquier Web Component nuevo adopte el tema elegido al instante
  const originalAttachShadow = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (init) {
    const shadow = originalAttachShadow.call(this, init);
    const syncShadow = () => {
      if (prefs.theme !== 'system') {
        applyThemeToTree(shadow, prefs.theme);
      }
    };
    queueMicrotask(syncShadow);
    requestAnimationFrame(syncShadow);
    return shadow;
  };

  if (darkMediaQuery.addEventListener) {
    darkMediaQuery.addEventListener('change', () => {
      if (prefs.theme === 'system') {
        applyAllPreferences();
      }
    });
  }

  window.DailyDocketPrefs = {
    get() {
      return { ...prefs };
    },
    set(partial) {
      prefs = { ...prefs, ...partial };
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyAllPreferences();
      return { ...prefs };
    },
    getResolvedTheme() {
      return getResolvedTheme(prefs.theme);
    },
    isDark() {
      return getResolvedTheme(prefs.theme) === 'dark';
    },
    applyToRoot(root) {
      if (prefs.theme !== 'system') {
        applyThemeToTree(root, prefs.theme);
      }
    },
    apply() {
      applyAllPreferences();
    }
  };

  // Ejecutar ahora y volver a sincronizar tras montar todos los scripts defer
  applyAllPreferences();
  document.addEventListener('DOMContentLoaded', () => applyAllPreferences());
  window.addEventListener('load', () => applyAllPreferences());
})();
