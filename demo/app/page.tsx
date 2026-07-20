'use client';

import { useState, useEffect, useMemo, useSyncExternalStore, useCallback } from 'react';
import { Examples } from './Examples';
import { Playground } from './Playground';
import { Documentation } from './Documentation';

type ThemePreference = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';
type Locale = 'tr-TR' | 'en-US';
type Tab = 'examples' | 'playground' | 'docs';

const THEME_STORAGE_KEY = 'mrdp-demo-theme';
const THEME_ORDER: ThemePreference[] = ['system', 'light', 'dark'];

function readStoredTheme(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    // localStorage erisilemezse varsayilan
  }
  return 'system';
}

function subscribeSystemTheme(onStoreChange: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getSystemThemeSnapshot(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getSystemThemeServerSnapshot(): ResolvedTheme {
  return 'light';
}

function nextTheme(current: ThemePreference): ThemePreference {
  const idx = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
}

function themeTitle(pref: ThemePreference, locale: Locale): string {
  if (locale === 'tr-TR') {
    if (pref === 'system') return 'Tema: Sistem — açık için tıkla';
    if (pref === 'light') return 'Tema: Açık — koyu için tıkla';
    return 'Tema: Koyu — sistem için tıkla';
  }
  if (pref === 'system') return 'Theme: System — click for light';
  if (pref === 'light') return 'Theme: Light — click for dark';
  return 'Theme: Dark — click for system';
}

export default function DemoPage() {
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemThemeSnapshot,
    getSystemThemeServerSnapshot,
  );
  const [locale, setLocale] = useState<Locale>('tr-TR');
  const [activeTab, setActiveTab] = useState<Tab>('examples');

  // Kayitli tercihi hydrate sonrasi yukle (SSR uyumsuzlugu olmasin)
  useEffect(() => {
    setThemePref(readStoredTheme());
  }, []);

  const resolvedTheme: ResolvedTheme = themePref === 'system' ? systemTheme : themePref;

  useEffect(() => {
    document.documentElement.dataset.pageTheme = resolvedTheme;
  }, [resolvedTheme]);

  const cycleTheme = useCallback(() => {
    setThemePref((prev) => {
      const next = nextTheme(prev);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // yazilamazsa sessizce gec
      }
      return next;
    });
  }, []);

  const themeIcon = useMemo(() => {
    if (themePref === 'system') {
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    }
    if (themePref === 'light') {
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      );
    }
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z" />
      </svg>
    );
  }, [themePref]);

  return (
    <main className="page">
      <header className="page-header">
        <div className="page-header-left">
          <nav className="tabs" role="tablist" aria-label="Demo sekmeleri">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'examples'}
              className={`tab-btn${activeTab === 'examples' ? ' active' : ''}`}
              onClick={() => setActiveTab('examples')}
            >
              {locale === 'tr-TR' ? 'Örnekler' : 'Examples'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'playground'}
              className={`tab-btn${activeTab === 'playground' ? ' active' : ''}`}
              onClick={() => setActiveTab('playground')}
            >
              Playground
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'docs'}
              className={`tab-btn${activeTab === 'docs' ? ' active' : ''}`}
              onClick={() => setActiveTab('docs')}
            >
              {locale === 'tr-TR' ? 'Dokümantasyon' : 'Docs'}
            </button>
          </nav>
        </div>

        <div className="page-header-center">
          <h1>Modern RDP Pro</h1>
          <span className="page-header-tagline">
            {locale === 'tr-TR'
              ? 'React / Next.js için modern DateTime Picker bileşen kütüphanesi'
              : 'Modern DateTime Picker component library for React / Next.js'}
          </span>
        </div>

        <div className="page-header-right">
          <button
            type="button"
            className="header-icon-btn"
            title={locale === 'tr-TR' ? 'Dil: Türkçe — İngilizce için tıkla' : 'Language: English — click for Turkish'}
            aria-label={locale === 'tr-TR' ? 'Dili İngilizce yap' : 'Switch language to Turkish'}
            onClick={() => setLocale(locale === 'tr-TR' ? 'en-US' : 'tr-TR')}
          >
            <span className="header-lang-code">{locale === 'tr-TR' ? 'TR' : 'EN'}</span>
          </button>

          <button
            type="button"
            className="header-icon-btn"
            title={themeTitle(themePref, locale)}
            aria-label={themeTitle(themePref, locale)}
            onClick={cycleTheme}
          >
            {themeIcon}
          </button>

          <a
            className="header-icon-btn"
            href="https://github.com/Deneshiqua/modern-rdp-pro"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
            aria-label="GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.202 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg>
          </a>

          <a
            className="header-icon-btn"
            href="https://www.npmjs.com/package/modern-rdp-pro"
            target="_blank"
            rel="noopener noreferrer"
            title="npm"
            aria-label="npm"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M4 4h16v16H4V4zm2.4 2.4v11.2h5.6V8.8h3.2v8.8h2.4V6.4H6.4z" />
            </svg>
          </a>
        </div>
      </header>

      <div
        role="tabpanel"
        hidden={activeTab !== 'examples'}
        className="tab-panel"
      >
        {activeTab === 'examples' && <Examples pageTheme={resolvedTheme} locale={locale} />}
      </div>

      <div
        role="tabpanel"
        hidden={activeTab !== 'playground'}
        className="tab-panel"
      >
        {activeTab === 'playground' && <Playground locale={locale} />}
      </div>

      <div
        role="tabpanel"
        hidden={activeTab !== 'docs'}
        className="tab-panel"
      >
        {activeTab === 'docs' && <Documentation locale={locale} />}
      </div>

      <footer className="footer">
        <a
          href="https://github.com/Deneshiqua/modern-rdp-pro"
          target="_blank"
          rel="noopener noreferrer"
        >
          {locale === 'tr-TR' ? "GitHub'da görüntüle" : 'View on GitHub'}
        </a>
        <span className="footer-sep" aria-hidden>·</span>
        <a
          href="https://www.npmjs.com/package/modern-rdp-pro"
          target="_blank"
          rel="noopener noreferrer"
        >
          npm
        </a>
      </footer>
    </main>
  );
}
