import { useState } from 'react'
import { useGame, ECRAN } from '../store/useGame'
import { ARCHIVES, RESSOURCES_QR, FRAGMENTS, MOT_SECRET, SEUIL_SECRET } from '../data/archives'
import { QUETES } from '../data/quetes'
import { SITES } from '../data/plans'
import { sfx } from '../audio/sfx'

const ONGLETS = [
  ['archives', 'ARCHIVES'],
  ['quetes', 'QUÊTES'],
  ['qr', 'QR-CODES'],
  ['plan', 'LIEUX']
]

/** Le journal de Liam : archives, quetes, QR-codes, lieux (voyage rapide). */
export default function Journal() {
  const [onglet, setOnglet] = useState('archives')
  const s = useGame()

  return (
    <>
      <h2 className="fiche__titre">Journal</h2>
      <div className="onglets">
        {ONGLETS.map(([id, nom]) => (
          <button
            key={id}
            className={`onglet ${onglet === id ? 'onglet--actif' : ''}`}
            onClick={() => { sfx.survol(); setOnglet(id) }}
          >
            {nom}
          </button>
        ))}
      </div>

      {onglet === 'archives' && <Archives s={s} />}
      {onglet === 'quetes' && <Quetes s={s} />}
      {onglet === 'qr' && <Qr s={s} />}
      {onglet === 'plan' && <Lieux s={s} />}
    </>
  )
}

function Archives({ s }) {
  return (
    <>
      <p className="fiche__sous">Ce que Liam a gardé. Utilisable pendant les moments difficiles.</p>
      <div className="journal-liste">
        {Object.entries(ARCHIVES).map(([id, a]) => {
          const eu = s.archives.includes(id)
          return (
            <div key={id} className={`carte ${eu ? '' : 'carte--vide'}`}>
              <span className="carte__icone">{eu ? a.icone : '?'}</span>
              <div>
                <strong>{eu ? a.titre : 'Souvenir non retrouvé'}</strong>
                <p>{eu ? a.texte : 'Quelque part dans l’appartement.'}</p>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Quetes({ s }) {
  const liste = Object.entries(QUETES)
    .filter(([, q]) => q.ordre > 0)
    .sort((a, b) => a[1].ordre - b[1].ordre)
  if (s.phase === 'nuit')
    return <p className="fiche__sous">La journée n’a pas commencé. Il faut d’abord passer la nuit.</p>
  return (
    <div className="journal-liste">
      {liste.map(([id, q]) => {
        const faite = s.quetesFaites.includes(id)
        return (
          <div key={id} className={`carte carte--quete ${faite ? 'carte--faite' : ''}`}>
            <span className="carte__icone">{faite ? '■' : '□'}</span>
            <div>
              <strong>{q.titre}</strong>
              <p>{q.description}</p>
              <ul className="etapes">
                {q.etapes.map((e) => (
                  <li key={e.flag} className={s.flags[e.flag] ? 'fait' : ''}>{e.texte}</li>
                ))}
              </ul>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Qr({ s }) {
  const cles = Object.keys(FRAGMENTS)
  const nb = s.qrScannes.length
  return (
    <>
      <p className="fiche__sous">
        {nb} / {cles.length} QR-codes · {SEUIL_SECRET} fragments suffisent pour ouvrir quelque chose.
      </p>
      <div className="mot">
        {cles.map((id) => (
          <span key={id} className={s.qrScannes.includes(id) ? 'trouve' : ''}>
            {s.qrScannes.includes(id) ? FRAGMENTS[id] : '_'}
          </span>
        ))}
      </div>
      {s.qrScannes.length === cles.length && (
        <p className="fiche__sous">Le mot complet : {MOT_SECRET}</p>
      )}
      <div className="journal-liste">
        {cles.map((id) => {
          const eu = s.qrScannes.includes(id)
          const r = RESSOURCES_QR[id]
          return (
            <div key={id} className={`carte ${eu ? '' : 'carte--vide'}`}>
              <span className="carte__icone">{eu ? FRAGMENTS[id] : '?'}</span>
              <div>
                <strong>{eu ? r.titre : 'QR-code non scanné'}</strong>
                <p>{eu ? r.sous_titre : 'Il y en a un quelque part.'}</p>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Lieux({ s }) {
  const peutVoyager = s.phase !== 'nuit' && s.ecran === ECRAN.CARTE
  const aller = (id) => {
    sfx.porte()
    s.fermerPanneau()
    s.changerCarte(id, 'depart')
  }
  return (
    <>
      <p className="fiche__sous">
        {peutVoyager
          ? 'Les lieux déjà visités. Un clic pour y retourner.'
          : 'Les lieux visités.'}
      </p>
      <div className="journal-liste">
        {SITES.map((site) => {
          const vu = s.visites.includes(site.id)
          const ici = s.carte === site.id
          return (
            <button
              key={site.id}
              className={`lieu-ligne ${vu ? '' : 'lieu-ligne--vide'}`}
              disabled={!vu || ici || !peutVoyager}
              onClick={() => aller(site.id)}
            >
              <strong>{vu ? site.nom : '???'}</strong>
              <span>{ici ? 'vous êtes ici' : vu ? site.sous : 'pas encore visité'}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
