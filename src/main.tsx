import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { installGlobalButtonBounce } from './game/bounce'
import './index.css'

installGlobalButtonBounce()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
