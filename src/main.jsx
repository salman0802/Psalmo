import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Psalmo from './Psalmo.jsx';

const devSheet = import.meta.env.DEV && new URLSearchParams(location.search).has('sheet');
const App = devSheet ? (await import('./dev/ContactSheet.jsx')).default : Psalmo;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
