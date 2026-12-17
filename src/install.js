// "Install the app" support. Chrome, Edge and Android fire `beforeinstallprompt`
// once the page qualifies as installable; we keep that event so the game can
// open the install dialog from its own button. iPhone/iPad Safari has no such
// event: there the player is shown how to use Share → Add to Home Screen.
import { useEffect, useState } from 'react';

let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });
}

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// 'prompt' (one-tap install), 'ios' (show Add to Home Screen steps) or null.
const currentMode = () => {
  if (isStandalone()) return null;
  if (deferredPrompt) return 'prompt';
  if (isIOS()) return 'ios';
  return null;
};

export function useInstall() {
  const [mode, setMode] = useState(currentMode);
  useEffect(() => {
    const update = () => setMode(currentMode());
    listeners.add(update);
    return () => listeners.delete(update);
  }, []);
  const install = async () => {
    if (!deferredPrompt) return;
    const e = deferredPrompt;
    deferredPrompt = null;
    e.prompt();
    await e.userChoice.catch(() => null);
    notify();
  };
  return { mode, install, installed: isStandalone() };
}
