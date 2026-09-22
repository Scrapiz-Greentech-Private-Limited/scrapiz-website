import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { HelmetProvider } from 'react-helmet-async';
import IntercomMessenger from './components/IntercomMessenger';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HelmetProvider>
      <IntercomMessenger />
      <App />
    </HelmetProvider>
  </React.StrictMode>
);