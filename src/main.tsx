import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { applyGlassTuning } from './game/glassTuning'
import './index.css'

applyGlassTuning()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
