import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

const eventName = 'daulat-theme-change';
const getTheme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
const subscribe = (callback: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== 'daulat-theme') return;
    document.documentElement.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
    callback();
  };
  window.addEventListener(eventName, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener('storage', onStorage);
  };
};

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'dark');
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const toggle = () => {
    document.documentElement.dataset.theme = nextTheme;
    try { localStorage.setItem('daulat-theme', nextTheme); } catch { /* Keep the toggle usable when storage is unavailable. */ }
    window.dispatchEvent(new Event(eventName));
  };

  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${nextTheme} mode`} title={`Switch to ${nextTheme} mode`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-text-secondary transition-colors hover:bg-surface-soft hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {theme === 'dark' ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
