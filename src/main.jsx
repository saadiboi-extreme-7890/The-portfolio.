import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// SVG lens refraction inside backdrop-filter is Chromium-only; flag it so other
// engines keep the plain (still blurred) liquid glass instead of losing the blur.
if (navigator.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand))) {
  document.documentElement.setAttribute('data-refract', '');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
