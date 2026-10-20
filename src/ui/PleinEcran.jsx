import { useEffect, useState } from 'react'

/** Bouton plein ecran (affiche sur appareils tactiles uniquement, via CSS). */
export default function PleinEcran() {
  const [actif, setActif] = useState(!!document.fullscreenElement)

  useEffect(() => {
    const maj = () => setActif(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', maj)
    return () => document.removeEventListener('fullscreenchange', maj)
  }, [])

  const basculer = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      /* iOS Safari : pas d'API plein ecran sur les pages, on ignore. */
    }
  }

  return (
    <button className="plein-ecran" onClick={basculer}>
      {actif ? 'QUITTER ⤢' : 'PLEIN ÉCRAN ⤢'}
    </button>
  )
}
