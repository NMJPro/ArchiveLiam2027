import { useEffect } from 'react'
import SceneVN from './SceneVN'
import { useGame, NOEUDS } from '../store/useGame'
import { metaLire } from '../store/sauvegarde'
import { voix } from '../audio/voix'
import { musique } from '../audio/musique'

/**
 * Joue le noeud courant du recit (src/data/recit.json) avec la meme grammaire
 * visuelle que le reste du jeu, et declenche sa voix-off.
 */
export default function Recit() {
  const noeudId = useGame((s) => s.recit?.noeud)
  const archives = useGame((s) => s.archives)
  const flags = useGame((s) => s.flags)
  const suiteRecit = useGame((s) => s.suiteRecit)
  const choisirRecit = useGame((s) => s.choisirRecit)
  const noeud = NOEUDS[noeudId]

  // Voix-off : un fichier par ligne, joue a l'apparition de la ligne.
  useEffect(() => {
    if (noeud?.voix) voix.jouer(noeud.voix)
    else voix.arreter()
  }, [noeudId])
  useEffect(() => () => voix.arreter(), [])

  // Musique d'ambiance ponctuelle d'un passage du recit (ex. le reve de la
  // branche secrete). Se lance une fois ; reste en boucle tant que rien ne la
  // change (pas besoin de repeter le champ sur chaque noeud qui suit).
  useEffect(() => {
    if (noeud?.musique) musique.jouerPiste(noeud.musique)
  }, [noeudId])

  if (!noeud) return null
  const secretOuvert = metaLire().secret || flags.fragments_ok

  // Le choix secret (branche E) ne s'affiche jamais comme un bouton parmi
  // les autres : une fois debloque (fragments rassembles), il devient un
  // detail discret dans le texte lui-meme (cf. SceneVN, prop `discret`).
  const choixSecret = noeud.t === 'choix' ? noeud.choix.find((c) => c.secret) : null
  const discret = choixSecret && secretOuvert
    ? { texte: choixSecret.discret || '…', onClick: () => choisirRecit(choixSecret) }
    : null

  let n
  if (noeud.t === 'choix') {
    n = { narration: noeud.texte, choix: noeud.choix.filter((c) => !c.secret) }
  } else if (noeud.t === 'd') {
    n = { perso: noeud.perso, texte: noeud.texte, emotion: noeud.emotion, dida: noeud.dida }
  } else {
    n = { narration: noeud.texte }
  }

  const entete = noeud.combat ? (
    <div className="emprise">
      <div className="emprise__nom">{noeud.combat.boss}</div>
      <div className="emprise__piste">
        <div className="emprise__barre" style={{ width: `${noeud.combat.emp}%` }} />
      </div>
      <div className="emprise__valeur">EMPRISE {noeud.combat.emp}%</div>
    </div>
  ) : null

  return (
    <SceneVN
      key={noeudId}
      noeud={n}
      onSuivant={suiteRecit}
      onChoix={(c) => choisirRecit(c)}
      entete={entete}
      archives={archives}
      discret={discret}
    />
  )
}
