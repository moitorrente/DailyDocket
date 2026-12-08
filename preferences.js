(function () {
  const PREFS_KEY = 'dd-preferences';
  const DEFAULTS = {
    theme: 'system', // 'system' | 'light' | 'dark'
    haptics: true,
    fontSize: 'normal', // 'normal' | 'large'
    closedOpen: false
  };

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

  function getResolvedTheme(theme = prefs.theme) {
    if (theme === 'dark') return 'dark';
    if (theme === 'light') return 'light';
    return darkMediaQuery.matches ? 'dark' : 'light';
  }

  function applyMediaRulesToSheets(styleSheets, theme) {
    if (!styleSheets) return;
    const targetMedia =
      theme === 'dark' ? 'all' : theme === 'light' ? 'not all' : '(prefers-color-scheme: dark)';

    for (let i = 0; i < styleSheets.length; i++) {
      let rules;
      try {
        rules = styleSheets[i].cssRules;
      } catch (e) {
        continue;
      }
      if (!rules) continue;
      for (let j = 0; j < rules.length; j++) {
        const rule = rules[j];
        if (rule.type === CSSRule.MEDIA_RULE) {
          if (rule.__ddDarkMedia || rule.media.mediaText === '(prefers-color-scheme: dark)') {
            rule.__ddDarkMedia = true;
            if (rule.media.mediaText !== targetMedia) {
              rule.media.mediaText = targetMedia;
            }
          }
        }
      }
    }
  }

  function applyThemeToTree(root, theme) {
    if (!root) return;
    if (root === document) {
      applyMediaRulesToSheets(document.styleSheets, theme);
    } else if (root.styleSheets) {
      applyMediaRulesToSheets(root.styleSheets, theme);
    }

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

    const closedDetails = document.querySelector('details');
    if (closedDetails && !closedDetails.__ddUserToggled) {
      closedDetails.open = Boolean(prefs.closedOpen);
    }

    document.dispatchEvent(new CustomEvent('theme-changed', {
      detail: { mode: prefs.theme, resolved, isDark: resolved === 'dark' }
    }));
    document.dispatchEvent(new CustomEvent('preferences-changed', {
      detail: { ...prefs, resolvedTheme: resolved }
    }));
  }

  // Intercept attachShadow so every newly created Web Component (including nested ones)
  // immediately inherits the user's chosen theme without FOUC.
  const originalAttachShadow = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (init) {
    const shadow = originalAttachShadow.call(this, init);
    queueMicrotask(() => {
      if (prefs.theme !== 'system') {
        applyThemeToTree(shadow, prefs.theme);
      }
    });
    requestAnimationFrame(() => {
      if (prefs.theme !== 'system') {
        applyThemeToTree(shadow, prefs.theme);
      }
    });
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
    apply() {
      applyAllPreferences();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const closedDetails = document.querySelector('details');
      if (closedDetails) {
        closedDetails.addEventListener('toggle', () => {
          closedDetails.__ddUserToggled = true;
        });
      }
      applyAllPreferences();
    });
  } else {
    applyAllPreferences();
  }
})();
