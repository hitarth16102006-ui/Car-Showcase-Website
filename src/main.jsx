import React from 'react';
import { createRoot } from 'react-dom/client';
import { CarProvider } from './context/CarContext';
import App from './App';
import '../CSS/style.css';
import '../CSS/home.css';
import '../CSS/cars.css';
import '../CSS/animations.css';
import '../CSS/responsive.css';
import './styles/app.css';

let theme = 'dark';
try {
  theme = JSON.parse(window.localStorage.getItem('autoverse:theme') || '"dark"');
} catch (error) {
  console.error('Unable to read the saved theme preference.', error);
}
document.body.classList.toggle('light-theme', theme === 'light');

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CarProvider>
      <App />
    </CarProvider>
  </React.StrictMode>
);
