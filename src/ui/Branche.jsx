import SceneVN from './SceneVN'
import { BRANCHES } from '../data/branches'
import { useGame } from '../store/useGame'

/**
 * Lance un embranchement narratif. Les noeuds sont decrits dans
 * `data/branches.js` ; ici on se contente de les derouler avec la meme
 * grammaire visuelle que le reste du jeu (SceneVN) et d'appliquer les effets
 * des choix : Couleur, Stabilite, drapeaux.
 */
export default function Branche() {
  const {
    brancheActive, avancerBranche, terminerBranche, modifierStabilite,
    gagnerCouleur, poserFlag, enregistrerChoix, archives
  } = useGame()
  if (!brancheActive) return null

  const def = BRANCHES[brancheActive.id]
  const noeud = def.nodes[brancheActive.noeud]

  const suivant = () => {
    if (noeud.fin) terminerBranche(noeud.fin)
    else if (noeud.suite) avancerBranche(noeud.suite)
    else terminerBranche({})
  }

  const choisir = (c) => {
    if (c.stabilite) modifierStabilite(c.stabilite)
    if (c.couleur) gagnerCouleur(c.couleur, 'Un bon choix')
    if (c.flag) poserFlag(c.flag)
    enregistrerChoix({
      noeud: `${brancheActive.id}:${brancheActive.noeud}`,
      note: c.flag,
      texte: c.texte,
      stabilite: c.stabilite || 0
    })
    avancerBranche(c.suite)
  }

  const entete = (
    <div className="vocal vocal--branche">
      <span className="vocal__point" />
      <span className="vocal__salon">{def.titre}</span>
      <span className="vocal__sep">·</span>
      <span className="vocal__membres">{def.lieu}</span>
    </div>
  )

  return (
    <SceneVN
      noeud={noeud}
      onSuivant={suivant}
      onChoix={choisir}
      entete={entete}
      archives={archives}
    />
  )
}
