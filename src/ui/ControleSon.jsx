import { useGame, ECRAN } from '../store/useGame'
import { useReglages } from '../audio/reglages'
import { sfx } from '../audio/sfx'

/** Toujours visible : menu, muet, volume - / +. */
export default function ControleSon() {
  const r = useReglages()
  const ecran = useGame((s) => s.ecran)
  const ouvrirMenu = useGame((s) => s.ouvrirMenu)
  const enJeu = ecran !== ECRAN.TITRE && ecran !== ECRAN.INTRO
  const niveau = r.muet ? 0 : Math.round(r.general * 100)
  return (
    <div className="son" onClick={(e) => e.stopPropagation()}>
      {enJeu && (
        <button className="son__btn" title="Menu (Échap)" aria-label="Menu" onClick={() => { sfx.valider(); ouvrirMenu('pause', 'jeu') }}>☰</button>
      )}
      <button className="son__btn" title="Moins fort ( - )" aria-label="Baisser le volume" onClick={r.moinsFort}>−</button>
      <button className={`son__btn son__btn--mute ${r.muet ? 'son__btn--off' : ''}`} title="Muet (M)" aria-label="Couper ou activer le son" onClick={() => r.basculerMuet()}>
        {r.muet || niveau === 0 ? '🔇' : niveau < 40 ? '🔈' : '🔊'}
      </button>
      <button className="son__btn" title="Plus fort ( + )" aria-label="Augmenter le volume" onClick={r.plusFort}>+</button>
      <span className="son__val">{niveau}</span>
    </div>
  )
}
