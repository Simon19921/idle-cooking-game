// The game's screens come with WO-13. Until then this page only shows that the project starts, on fake services.
import { services } from './services.ts';

const app = document.querySelector('#app');
const started = new Date(services.clock.read().wall).toISOString().slice(0, 10);
if (app) app.textContent = `Leftover Lane: the project starts on fake services (${started}). Nothing to play yet.`;
