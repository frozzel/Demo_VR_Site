import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import DemoApp from './demo/DemoApp';
import reportWebVitals from './reportWebVitals';

// /demo (or ?demo) shows the restaurant ordering demo; everything else is the Cyrus site.
const isDemo =
  window.location.pathname.startsWith('/demo') ||
  new URLSearchParams(window.location.search).has('demo');

ReactDOM.render(
  <React.StrictMode>
    {isDemo ? <DemoApp /> : <App />}
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
