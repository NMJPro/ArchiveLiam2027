import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { useGame } from './store/useGame'
import { prechargerPersonnages } from './game/precharge-personnages'
import './styles/main.scss'

// Confort de dev : permet de sauter a une scene depuis la console du navigateur,
// par exemple `__jeu.getState().allerA('combat')`.
if (import.meta.env.DEV) window.__jeu = useGame

// Lance le telechargement de tous les portraits en arriere-plan des l'ouverture
// du jeu, pour qu'ils soient deja en cache le moment venu dans le recit.
prechargerPersonnages()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
