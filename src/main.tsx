import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { installGlobalButtonBounce } from './game/bounce'
import { applyGlassTuning } from './game/glassTuning'
import './index.css'

applyGlassTuning()
installGlobalButtonBounce()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
