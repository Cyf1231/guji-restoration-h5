import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { watchImages } from './assets';
import App from './App';
import './styles.css';
import './stage2.css';
import './modules.css';
import './jian-du.css';
import './jian-du-operations.css';
import './jian-du-final-tasks.css';
import './paper-refinements.css';
import './paper-phone.css';
import './motion.css';

watchImages(document.getElementById('root')!);
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./image-cache.js').catch(() => { /* Browser HTTP cache remains available. */ });
  }, { once: true });
}
