import { useEffect, useState } from 'react'
import { PERSONNAGES, EMOTIONS } from '../data/script'
import { fichier } from '../chemins'
import { useTypewriter } from './useTypewriter'
import Silhouette from './Silhouette'
import Respiration from './Respiration'
import Renaissance from './Renaissance'
import { sfx } from '../audio/sfx'
import { useReglages, VITESSES } from '../audio/reglages'
import { useGame } from '../store/useGame'

/**
 * Rendu d'un noeud de dialogue. Partage par le prologue et la conversation
 * pour que les deux aient exactement la meme grammaire visuelle.
 */
export default function SceneVN({ noeud, onSuivant, onChoix, entete, archives = [], discret, onRetour }) {
  const estNarration = !noeud.perso
  const vitesse = useReglages((r) => r.vitesseTexte)
  const { affiche, fini, complet } = useTypewriter(noeud.texte || noeud.narration, VITESSES[vitesse] ?? 22)

  // Pause respiration : decore 1 a 3 moments forts du recit (champ
  // `interaction: "respiration"` du noeud) au lieu d'une illustration -
  // reste 100% independante de toute stat/jauge, juste un rythme de lecture.
  const [respirationActive, setRespirationActive] = useState(false)
  const terminerRespiration = () => {
    setRespirationActive(false)
    sfx.survol()
    onSuivant()
  }

  const avancer = () => {
    if (!fini) return complet()
    if (noeud.choix) return
    if (noeud.interaction === 'respiration') { setRespirationActive(true); return }
    sfx.survol()
    onSuivant()
  }

  // Espace / Entree pour derouler, comme sur la map.
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (useGame.getState().menu) return
        if (respirationActive) return // Respiration gere son propre Espace (maintenir/relacher)
        e.preventDefault()
        avancer()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const perso = noeud.perso ? PERSONNAGES[noeud.perso] : null
  const defaut = { liam: 4, clara: 5, mere: 4 }[noeud.perso] || 1
  const numero =
    perso && !perso.silhouette
      ? typeof noeud.emotion === 'number'
        ? noeud.emotion
        : EMOTIONS[noeud.perso]?.[noeud.emotion] || defaut
      : null
  const cote = noeud.perso === 'liam' ? 'gauche' : 'droite'

  return (
    <div className="vn" onClick={respirationActive ? undefined : avancer}>
      {entete}

      {onRetour && (
        <button
          className="vn__retour"
          style={respirationActive ? { zIndex: 16 } : undefined}
          onClick={(e) => {
            e.stopPropagation()
            sfx.survol()
            setRespirationActive(false)
            onRetour()
          }}
          title="Revenir à l’écran précédent"
        >
          ‹ Précédent
        </button>
      )}

      <div className="vn__scene">
        {perso && perso.silhouette && (
          <Silhouette key={noeud.perso} perso={perso} emotion={noeud.emotion} cote={cote} />
        )}
        {perso && !perso.silhouette && (
          <img
            key={`${noeud.perso}-${numero}`}
            className={`vn__perso vn__perso--${cote}`}
            src={fichier(`personnages/${perso.dossier}-${numero}.png`)}
            alt={perso.nom}
          />
        )}
        {noeud.illustration === 'renaissance' && <Renaissance />}
      </div>

      <div
        className={`vn__boite ${estNarration ? 'vn__boite--narration' : ''}`}
        style={respirationActive ? { opacity: 0.4, pointerEvents: 'none' } : undefined}
      >
        {perso && <div className="vn__nom">{perso.nom}</div>}
        {noeud.dida && <div className="vn__dida">{noeud.dida}</div>}
        <p className="vn__texte">
          {affiche}
          {!fini && <span className="vn__curseur">▌</span>}
        </p>

        {fini && !noeud.choix && <div className="vn__suivant">▼</div>}
      </div>

      {respirationActive && <Respiration onComplete={terminerRespiration} />}

      {/* Chemin secret : visible aussi sur l'ecran de choix, mais a l'ecart de
          la liste (coin oppose), avec un style et une animation distincts -
          une faille, pas une option de plus parmi les autres. */}
      {fini && discret && (
        <button
          className="vn__secret"
          onClick={(e) => { e.stopPropagation(); sfx.survol(); discret.onClick() }}
          title=" "
        >
          {discret.texte}
        </button>
      )}

      {fini && noeud.choix && (
        <div
          className="vn__choix"
          style={{ bottom: 172 + Math.max(0, Math.ceil((noeud.texte || '').length / 66) - 2) * 36, maxHeight: 520, overflowY: 'auto' }}
          onClick={(e) => e.stopPropagation()}
        >
          {noeud.choix.map((c, i) => {
            const verrouille = c.verrou || (c.requiert && !archives.includes(c.requiert))
            return (
              <button
                key={i}
                className={`choix ${verrouille ? 'choix--verrouille' : ''}`}
                disabled={verrouille}
                onMouseEnter={() => !verrouille && sfx.survol()}
                onClick={() => {
                  sfx.valider()
                  onChoix(c)
                }}
              >
                <span className="choix__puce">›</span>
                <span className="choix__texte">{c.texte}</span>
                {verrouille && <span className="choix__indice">🔒 {c.indice}</span>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
