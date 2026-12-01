import { useGame, ECRAN } from '../store/useGame'
import { CARTES } from '../game/cartes'

/** L'objectif du recit en cours : ou aller, et sur quelle map. */
export default function Objectif() {
  const objectif = useGame((s) => s.objectif)
  const carte = useGame((s) => s.carte)
  const ecran = useGame((s) => s.ecran)
  const panneau = useGame((s) => s.panneau)
  if (!objectif || ecran !== ECRAN.CARTE || panneau) return null
  const ailleurs = objectif.carte !== carte
  return (
    <div className="quete">
      <span className="quete__etiquette">OBJECTIF</span>
      <span className="quete__texte">{objectif.label}</span>
      {ailleurs && <span className="quete__lieu">→ {CARTES[objectif.carte]?.nom || objectif.carte}</span>}
    </div>
  )
}
