import { useEffect, useState } from 'react'
import { useGame, ECRAN } from '../store/useGame'
import { useReglages, DEFAUTS } from '../audio/reglages'
import { lister, effacer } from '../store/sauvegarde'
import { sfx } from '../audio/sfx'

const Ligne = ({ nom, valeur, onChange }) => (
  <label className="opt__ligne">
    <span className="opt__nom">{nom}</span>
    <input
      type="range" min="0" max="100" step="5"
      value={Math.round(valeur * 100)}
      onChange={(e) => onChange(Number(e.target.value) / 100)}
      onMouseUp={() => sfx.survol()}
    />
    <span className="opt__val">{Math.round(valeur * 100)}</span>
  </label>
)

function Options({ retour }) {
  const r = useReglages()
  return (
    <div className="menu__panneau">
      <h2 className="menu__titre">OPTIONS</h2>
      <h3 className="menu__sous">Son</h3>
      <Ligne nom="Volume général" valeur={r.general} onChange={(v) => r.regler({ general: v })} />
      <Ligne nom="Musique et ambiances" valeur={r.musique} onChange={(v) => r.regler({ musique: v })} />
      <Ligne nom="Effets sonores" valeur={r.effets} onChange={(v) => r.regler({ effets: v })} />
      <Ligne nom="Voix-off" valeur={r.voix} onChange={(v) => r.regler({ voix: v })} />
      <label className="opt__case">
        <input type="checkbox" checked={r.muet} onChange={() => r.basculerMuet()} /> Couper tout le son (touche M)
      </label>
      <label className="opt__case">
        <input type="checkbox" checked={r.voixAuto} onChange={(e) => r.regler({ voixAuto: e.target.checked })} /> Lire les voix-off automatiquement
      </label>

      <h3 className="menu__sous">Texte</h3>
      <div className="opt__choix">
        {[['lent', 'Lent'], ['normal', 'Normal'], ['rapide', 'Rapide'], ['instantane', 'Instantané']].map(([k, n]) => (
          <button key={k} className={`opt__btn ${r.vitesseTexte === k ? 'opt__btn--on' : ''}`} onClick={() => r.regler({ vitesseTexte: k })}>
            {n}
          </button>
        ))}
      </div>

      <div className="menu__actions">
        <button className="bouton bouton--sec" onClick={() => r.regler({ ...DEFAUTS })}>RÉINITIALISER</button>
        <button className="bouton" onClick={retour}>RETOUR</button>
      </div>
    </div>
  )
}

const fmt = (t) => new Date(t).toLocaleString('fr-BE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

function Slots({ mode, retour }) {
  const [liste, setListe] = useState(lister())
  const sauver = useGame((s) => s.sauver)
  const charger = useGame((s) => s.charger)
  const maj = () => setListe(lister())

  return (
    <div className="menu__panneau">
      <h2 className="menu__titre">{mode === 'sauver' ? 'SAUVEGARDER' : 'CHARGER UNE PARTIE'}</h2>
      <div className="slots">
        {liste.map(({ id, donnees }) => {
          const nom = id === 'auto' ? 'Sauvegarde auto' : `Emplacement ${id}`
          const interdit = mode === 'sauver' && id === 'auto'
          return (
            <div key={id} className={`slot ${donnees ? '' : 'slot--vide'}`}>
              <div className="slot__infos">
                <div className="slot__nom">{nom}</div>
                {donnees ? (
                  <div className="slot__detail">
                    {fmt(donnees.date)} · {donnees.apercu?.lieu} · Couleur {donnees.apercu?.couleur}% · {donnees.apercu?.archives} archives
                    {donnees.apercu?.parcours ? ` · Parcours ${donnees.apercu.parcours}` : ''}
                  </div>
                ) : (
                  <div className="slot__detail">— vide —</div>
                )}
              </div>
              <div className="slot__btns">
                {mode === 'sauver' && !interdit && (
                  <button className="opt__btn" onClick={() => { if (sauver(id)) { sfx.valider(); maj() } }}>SAUVER</button>
                )}
                {mode === 'charger' && donnees && (
                  <button className="opt__btn" onClick={() => { sfx.valider(); charger(id) }}>CHARGER</button>
                )}
                {donnees && id !== 'auto' && (
                  <button className="opt__btn opt__btn--danger" onClick={() => { effacer(id); maj() }}>✕</button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <div className="menu__actions"><button className="bouton" onClick={retour}>RETOUR</button></div>
    </div>
  )
}

/** Menu superpose : pause, sauvegarde, chargement, options. Disponible en jeu comme sur le titre. */
export default function Menus() {
  const menu = useGame((s) => s.menu)
  const origine = useGame((s) => s.menuOrigine)
  const ouvrirMenu = useGame((s) => s.ouvrirMenu)
  const fermerMenu = useGame((s) => s.fermerMenu)
  const retourTitre = useGame((s) => s.retourTitre)
  const peutSauver = useGame((s) => s.ecran === ECRAN.CARTE || s.ecran === ECRAN.RECIT)

  const retour = () => (origine === 'jeu' ? ouvrirMenu('pause') : fermerMenu())

  return (
    menu && (
      <div className="menu" onClick={(e) => e.stopPropagation()}>
        {menu === 'pause' && (
          <div className="menu__panneau menu__panneau--pause">
            <h2 className="menu__titre">PAUSE</h2>
            <button className="bouton" onClick={() => { sfx.valider(); fermerMenu() }}>REPRENDRE</button>
            <button className="bouton bouton--sec" disabled={!peutSauver} onClick={() => ouvrirMenu('sauver', 'jeu')}>SAUVEGARDER</button>
            <button className="bouton bouton--sec" onClick={() => ouvrirMenu('charger', 'jeu')}>CHARGER</button>
            <button className="bouton bouton--sec" onClick={() => ouvrirMenu('options', 'jeu')}>OPTIONS</button>
            <button className="bouton bouton--sec" onClick={() => { sfx.valider(); retourTitre() }}>QUITTER AU TITRE</button>
          </div>
        )}
        {menu === 'options' && <Options retour={retour} />}
        {(menu === 'sauver' || menu === 'charger') && <Slots mode={menu} retour={retour} />}
      </div>
    )
  )
}

/** Raccourcis globaux : Echap (menu), M (muet), + / - (volume). */
export function useRaccourcis() {
  useEffect(() => {
    const onKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && e.code !== 'Escape') return
      const g = useGame.getState()
      const r = useReglages.getState()
      if (e.code === 'Escape') {
        if (g.menu) {
          if (g.menu === 'pause' || g.menuOrigine === 'titre') g.fermerMenu()
          else g.ouvrirMenu('pause')
        } else if (![ECRAN.TITRE, ECRAN.INTRO].includes(g.ecran)) {
          if (g.panneau) return
          g.ouvrirMenu('pause', 'jeu')
        }
      } else if (e.code === 'KeyM') r.basculerMuet()
      else if (['Equal', 'NumpadAdd'].includes(e.code) || e.key === '+') r.plusFort()
      else if (['Minus', 'NumpadSubtract'].includes(e.code) || e.key === '-') r.moinsFort()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
