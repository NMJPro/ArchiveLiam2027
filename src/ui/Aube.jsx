import { useState } from 'react'
import SceneVN from './SceneVN'
import { AUBE } from '../data/script'
import { useGame } from '../store/useGame'

/** Le matin d'apres : un court interlude, puis la porte s'ouvre sur la journee. */
export default function Aube() {
  const resultat = useGame((s) => s.resultatCombat)
  const commencerJour = useGame((s) => s.commencerJour)
  const [script] = useState(() => AUBE(resultat))
  const [i, setI] = useState(0)

  const suivant = () => {
    if (i + 1 < script.length) setI(i + 1)
    else commencerJour()
  }

  return (
    <SceneVN
      noeud={script[i]}
      onSuivant={suivant}
      onChoix={() => {}}
      onRetour={i > 0 ? () => setI(i - 1) : null}
    />
  )
}
