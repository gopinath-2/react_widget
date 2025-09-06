import React from 'react'
import ReactDOM from 'react-dom/client'
import Widget from './Widget'
import './Widget.css'

// Global widget initialization function
declare global {
  interface Window {
    initWidget: (containerId: string, options?: any) => void;
    Widget: typeof Widget;
  }
}

// Make Widget available globally
window.Widget = Widget;

// Initialize widget function
window.initWidget = (containerId: string, options = {}) => {
  const container = document.getElementById(containerId);
  if (container) {
    const root = ReactDOM.createRoot(container);
    root.render(React.createElement(Widget, options));
  } else {
    console.error(`Container with id "${containerId}" not found`);
  }
};

// Auto-initialize if container exists
document.addEventListener('DOMContentLoaded', () => {
  const autoContainer = document.getElementById('widget-container');
  if (autoContainer) {
    window.initWidget('widget-container');
  }
});

export default Widget;