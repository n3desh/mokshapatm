import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MobileApp from './MobileApp.jsx';
import { LanguageProvider } from './i18n/index.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider initial="mr">
      <MobileApp />
    </LanguageProvider>
  </StrictMode>,
);
