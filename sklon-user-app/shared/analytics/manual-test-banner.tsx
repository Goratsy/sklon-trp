'use client';

import { useEffect, useState } from 'react';

import { clearTestTraffic, getTestTraffic } from './traffic';

export function ManualTestBanner() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const active = getTestTraffic()?.type === 'manual_test';
    queueMicrotask(() => setEnabled(active));
    const url = new URL(location.href);
    if (url.searchParams.has('sklon_test')) {
      url.searchParams.delete('sklon_test');
      history.replaceState(history.state, '', url.href);
    }
  }, []);

  if (!enabled) return null;

  const disable = () => {
    clearTestTraffic();
    setEnabled(false);
    // Reload with an explicit off switch so no old marker can survive the transition.
    const url = new URL(location.href);
    url.searchParams.set('sklon_test', 'off');
    location.replace(url.href);
  };

  return (
    <div className="fixed top-0 inset-x-0 z-[100] flex items-center justify-center gap-3 bg-amber-300 px-3 py-1 text-center text-xs text-black">
      <span>Ручной тестовый режим включён</span>
      <button className="rounded border border-black px-2 py-0.5" onClick={disable} type="button">
        Выключить
      </button>
    </div>
  );
}
