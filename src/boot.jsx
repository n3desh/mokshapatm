// Single entry for every page: picks the desktop or mobile layout from the
// screen size, and switches live on resize/rotation.
// Override with ?view=desktop or ?view=mobile.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Game from './Game.jsx';
import { LanguageProvider } from './i18n/index.jsx';
import './index.css';

const DESKTOP_QUERY = '(min-width: 1024px) and (min-height: 600px)';

const forcedView = () => {
  const v = new URLSearchParams(window.location.search).get('view');
  return v === 'desktop' || v === 'mobile' ? v : null;
};

const detectLayout = () => forcedView() || (window.matchMedia(DESKTOP_QUERY).matches ? 'desktop' : 'mobile');

function Root() {
  const [layout, setLayout] = useState(detectLayout);
  useEffect(() => {
    if (forcedView()) return undefined;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setLayout(mq.matches ? 'desktop' : 'mobile');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return <Game layout={layout} />;
}

export function boot({ initialLang } = {}) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <LanguageProvider initial={initialLang}>
        <Root />
      </LanguageProvider>
    </StrictMode>,
  );
}
