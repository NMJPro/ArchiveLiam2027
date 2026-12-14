import { useState } from 'react'
import { PLANS_3D, LIENS, PLAN_PAR_CARTE } from '../data/plans'
import { sfx } from '../audio/sfx'

/**
 * Plan mural : les cartes reelles qui ont servi de modele (Mappedin 3D, Google Maps).
 * L'iframe Mappedin ne se charge qu'a la demande : elle est lourde et capte le clavier.
 */
export default function PlanPanneau({ carte }) {
  const def = PLAN_PAR_CARTE[carte] || PLAN_PAR_CARTE.rue
  const [actif, setActif] = useState(def.plans[0])
  const [charge, setCharge] = useState(false)
  const plan = PLANS_3D[actif]

  const NOMS_LIENS = {
    google_heaj: 'Google Maps - HEAJ',
    google_jv: 'Google Maps - HEAJ Jeux Vidéo',
    cartes_sites: 'Cartes des sites HEAJ'
  }

  return (
    <>
      <h2 className="fiche__titre">{def.titre}</h2>
      <p className="fiche__sous">{def.sous}</p>
      <p className="fiche__note">
        À titre illustratif : la carte explorable dans le jeu reprend fidèlement les locaux
        réels du lieu. Les liens ci-dessous renvoient vers les plans et photos réels qui ont
        servi de référence pour sa conception.
      </p>

      {def.plans.length > 1 && (
        <div className="onglets">
          {def.plans.map((id) => (
            <button
              key={id}
              className={`onglet ${actif === id ? 'onglet--actif' : ''}`}
              onClick={() => { sfx.survol(); setActif(id); setCharge(false) }}
            >
              {PLANS_3D[id].nom}
            </button>
          ))}
        </div>
      )}

      <div className="plan3d">
        {charge ? (
          <iframe
            title={plan.nom}
            src={`${plan.url}?embedded=true`}
            allow="fullscreen"
            loading="lazy"
          />
        ) : (
          <button className="plan3d__charger" onClick={() => { sfx.valider(); setCharge(true) }}>
            <strong>▶ Charger la carte 3D</strong>
            <span>{plan.nom}</span>
          </button>
        )}
      </div>

      <div className="plan__liens">
        <a href={plan.url} target="_blank" rel="noreferrer">Ouvrir dans un onglet ↗</a>
        {[...def.google, 'cartes_sites'].map((k) => (
          <a key={k} href={LIENS[k]} target="_blank" rel="noreferrer">{NOMS_LIENS[k]} ↗</a>
        ))}
      </div>
    </>
  )
}
