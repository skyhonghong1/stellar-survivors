import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { installGlassRenderBudget } from './game/renderBudget'
import './index.css'

// Must run before the glass engine creates any canvas.
installGlassRenderBudget()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
