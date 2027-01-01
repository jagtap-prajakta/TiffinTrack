
import React from 'react'
import ReactDOM from 'react-dom/client'

// Import Bootstrap styling
import 'bootstrap/dist/css/bootstrap.min.css'

// Import Bootstrap JavaScript for the mobile navigation menu
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

// Import our main homepage component
import App from './App.jsx'

// Import basic global CSS
import './index.css'

// Display the React application inside the root element
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
