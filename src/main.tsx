import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { installGlobalButtonBounce } from './game/bounce'
import { installGlassRenderBudget } from './game/renderBudget'
import './index.css'

// Must run before the glass engine creates any canvas.
installGlassRenderBudget()
installGlobalButtonBounce()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
