import { useEffect, useState } from 'react'
import { useGame, ECRAN } from '../store/useGame'
import { fichier } from '../chemins'
import { sfx } from '../audio/sfx'
import Journal from './Journal'
import PlanPanneau from './PlanPanneau'
import Arcade from './Arcade'

/** Fenetres superposees : examen d'objet, QR, journal, plan, borne d'arcade. */
export default function Panneau() {
  const { panneau, fermerPanneau } = useGame()

  useEffect(() => {
    const onKey = (e) => {
      const s = useGame.getState()
      const p = s.panneau

      // J : ouvre / ferme le journal depuis la carte.
      if (e.code === 'KeyJ') {
        if (p?.type === 'journal') { e.preventDefault(); sfx.survol(); s.fermerPanneau() }
        else if (!p && s.ecran === ECRAN.CARTE) {
          e.preventDefault(); e.stopPropagation(); sfx.survol(); s.ouvrirPanneau({ type: 'journal' })
        }
        return
      }
      if (!p) return

      // Espace / Entree ferment les fiches courtes ; les panneaux riches
      // (journal, plan, arcade) ne se ferment qu'avec Echap ou le bouton.
      const courte = p.type === 'texte' || p.type === 'qr'
      if (e.code === 'Escape' || (courte && (e.code === 'Space' || e.code === 'Enter'))) {
        e.preventDefault()
        e.stopPropagation()
        sfx.survol()
        s.fermerPanneau()
      }
    }
    // capture : on ferme avant que la scene Phaser ne recoive la touche
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  if (!panneau) return null
  const large = panneau.type === 'journal' || panneau.type === 'plan'

  return (
    <div className="voile" onClick={fermerPanneau}>
      <div className={`fiche ${large ? 'fiche--large' : ''}`} onClick={(e) => e.stopPropagation()}>
        {panneau.type === 'texte' && (
          <>
            {panneau.photo && (
              <figure className="fiche__photo">
                <img src={fichier(panneau.photo)} alt={panneau.legende || panneau.titre} />
                {panneau.legende && <figcaption>{panneau.legende}</figcaption>}
              </figure>
            )}
            <h2 className="fiche__titre">{panneau.titre}</h2>
            {panneau.intro && <p className="fiche__intro">{panneau.intro}</p>}
            <p className="fiche__corps">{panneau.corps}</p>
            {panneau.badge && <span className="fiche__badge">{panneau.badge}</span>}
          </>
        )}

        {panneau.type === 'qr' && <Scan panneau={panneau} />}
        {panneau.type === 'journal' && <Journal />}
        {panneau.type === 'plan' && <PlanPanneau carte={panneau.carte} />}
        {panneau.type === 'arcade' && <Arcade />}

        <button className="fiche__fermer" onClick={fermerPanneau}>Fermer</button>
      </div>
    </div>
  )
}

/** Animation de scan (une seconde), puis la ressource et la lettre du fragment. */
function Scan({ panneau }) {
  const [lu, setLu] = useState(!panneau.nouveau)
  useEffect(() => {
    if (lu) return
    const t = setTimeout(() => setLu(true), 1000)
    return () => clearTimeout(t)
  }, [lu])

  if (!lu) {
    return (
      <div className="scan">
        <div className="scan__cadre"><div className="scan__laser" /></div>
        <p className="fiche__sous">Lecture du QR-code…</p>
      </div>
    )
  }

  const r = panneau.ressource
  return (
    <>
      <div className="fiche__scan">QR-CODE SCANNÉ</div>
      <h2 className="fiche__titre">{r.titre}</h2>
      <p className="fiche__sous">{r.sous_titre}</p>
      <ul className="fiche__liste">{r.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>
      {r.lien && (
        <p className="fiche__lien">
          <a href={r.lien.url} target="_blank" rel="noreferrer">{r.lien.texte}</a>
        </p>
      )}
      {r.note && <p className="fiche__note">{r.note}</p>}
      {panneau.fragment && (
        <div className="fragment">
          <span>Fragment</span>
          <b>{panneau.fragment}</b>
        </div>
      )}
    </>
  )
}
