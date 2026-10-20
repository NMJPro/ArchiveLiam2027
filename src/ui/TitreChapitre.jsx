import { useEffect } from 'react'
import { useGame } from '../store/useGame'

/** Carte-titre qui apparait a la premiere arrivee dans un lieu, puis s'efface. */
export default function TitreChapitre() {
  const titre = useGame((s) => s.titreCarte)
  const masquer = useGame((s) => s.masquerTitre)

  useEffect(() => {
    if (!titre) return
    const t = setTimeout(masquer, 3200)
    return () => clearTimeout(t)
  }, [titre, masquer])

  if (!titre) return null
  return (
    <div className="titre-chapitre" key={titre.nom}>
      <div className="titre-chapitre__trait" />
      <h2>{titre.nom}</h2>
      {titre.sous && <p>{titre.sous}</p>}
    </div>
  )
}
