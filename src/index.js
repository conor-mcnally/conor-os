import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { StoreProvider } from './store';
import { GarminProvider } from './garmin';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <StoreProvider>
    <GarminProvider>
      <App />
    </GarminProvider>
  </StoreProvider>
);
