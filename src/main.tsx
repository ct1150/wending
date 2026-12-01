import { render } from 'preact';
import './ui/theme/ink-gold.css';
import { App } from './ui/App';

render(<App />, document.getElementById('app')!);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
