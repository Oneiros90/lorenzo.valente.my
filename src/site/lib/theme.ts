export type Theme = 'dark' | 'light';
export type Accent = 'amber' | 'crimson' | 'violet' | 'cyan' | 'emerald';

export const ACCENT_PRESETS: { id: Accent; label: string; hex: string }[] = [
  { id: 'crimson', label: 'Arkadium Red', hex: '#ef4444' },
  { id: 'amber', label: 'Solar Amber', hex: '#e89b3c' },
  { id: 'violet', label: 'Neural Violet', hex: '#8b5cf6' },
  { id: 'cyan', label: 'Cryo Cyan', hex: '#38bdf8' },
  { id: 'emerald', label: 'Matrix Emerald', hex: '#10b981' }
];

const KEY = 'valente-theme';
const ACCENT_KEY = 'valente-accent';

export function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    /* private mode */
  }
  return 'dark';
}

export function getInitialAccent(): Accent {
  try {
    const stored = localStorage.getItem(ACCENT_KEY);
    if (
      stored === 'amber' ||
      stored === 'crimson' ||
      stored === 'violet' ||
      stored === 'cyan' ||
      stored === 'emerald'
    ) {
      return stored;
    }
  } catch {
    /* private mode */
  }
  return 'crimson';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#050506' : '#e6dfd6');
}

export function applyAccent(accent: Accent) {
  document.documentElement.dataset.accent = accent;
}

/* Call these only when the visitor picks a value: nothing is stored otherwise. */
export function saveTheme(theme: Theme) {
  save(KEY, theme);
}

export function saveAccent(accent: Accent) {
  save(ACCENT_KEY, accent);
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode */
  }
}
