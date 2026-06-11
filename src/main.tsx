import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Konva from 'konva';
import App from './App';
import './index.css';

// Decoraciones nítidas también en el export PNG de alta resolución.
Konva.pixelRatio = Math.max(window.devicePixelRatio || 1, 3);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
