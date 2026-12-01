import { render } from 'preact';
import './ui/theme/ink-gold.css';
import { App } from './ui/App';

render(<App />, document.getElementById('app')!);

if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
  const addLink = (rel: string, href: string, type?: string) => {
    const el = document.createElement('link');
    el.rel = rel;
    el.href = href;
    if (type) el.type = type;
    document.head.appendChild(el);
  };
  addLink('manifest', '/manifest.webmanifest');
  addLink('icon', '/icon-192.png', 'image/png');
  addLink('apple-touch-icon', '/icon-192.png');
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}
