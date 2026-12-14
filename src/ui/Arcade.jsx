import { useEffect, useRef, useState } from 'react'
import { useGame } from '../store/useGame'
import { sfx } from '../audio/sfx'
import { musique } from '../audio/musique'
import { CARTES } from '../game/cartes'

/**
 * Mini-jeu de la borne : une barre qui oscille, une zone a viser.
 * Trois tirs reussis sur cinq pour battre le record du club.
 */
const TIRS = 5
const REUSSITES = 3

export default function Arcade() {
  const [pos, setPos] = useState(0) // 0..1
  const [zone, setZone] = useState(0.42)
  const [tirs, setTirs] = useState([]) // true / false
  const [msg, setMsg] = useState('')
  const poser = useGame((s) => s.poserFlag)
  const dejaGagne = useGame((s) => s.flags.arcade_ok)
  const t0 = useRef(performance.now())
  const gel = useRef(false)

  // La musique de la borne ne dure que le temps ou ce panneau reste ouvert :
  // au demontage (Echap, bouton Fermer, clic hors cadre...), on retrouve
  // l'ambiance du lieu plutot que de laisser la borne jouer indefiniment.
  useEffect(() => {
    musique.jouerPiste('arcade')
    return () => {
      const def = CARTES[useGame.getState().carte]
      sfx.demarrerAmbiance(def?.ambiance || 'pluie', def?.id)
    }
  }, [])

  const largeur = 0.16
  const reussis = tirs.filter(Boolean).length
  // On laisse le joueur faire ses TIRS tentatives jusqu'au bout (remplir tous
  // les points), meme une fois le record battu : on ne coupe plus la partie
  // des que REUSSITES est atteint.
  const fini = tirs.length >= TIRS
  const gagne = reussis >= REUSSITES

  // Va-et-vient de plus en plus vif a chaque tir.
  useEffect(() => {
    let raf
    const boucle = (t) => {
      if (!gel.current && !fini) {
        const v = 0.0009 + tirs.length * 0.00025
        const x = ((t - t0.current) * v) % 2
        setPos(x < 1 ? x : 2 - x)
      }
      raf = requestAnimationFrame(boucle)
    }
    raf = requestAnimationFrame(boucle)
    return () => cancelAnimationFrame(raf)
  }, [tirs.length])

  const tirer = () => {
    if (fini || gel.current) return
    const touche = Math.abs(pos - (zone + largeur / 2)) <= largeur / 2
    sfx[touche ? 'ramasser' : 'refus']()
    setMsg(touche ? 'PERFECT' : 'RATÉ')
    gel.current = true
    const nouveau = [...tirs, touche]
    setTimeout(() => {
      gel.current = false
      setMsg('')
      setTirs(nouveau)
      setZone(0.1 + Math.random() * 0.7)
      if (nouveau.filter(Boolean).length >= REUSSITES) {
        poser('arcade_ok')
        sfx.quete()
      }
    }, 420)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault()
        e.stopPropagation()
        tirer()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const recommencer = () => { setTirs([]); setZone(0.42); t0.current = performance.now() }

  return (
    <div className="arcade">
      <h2 className="fiche__titre">BORNE D’ARCADE</h2>
      <p className="fiche__sous">
        Arrêtez la barre dans la zone. {REUSSITES} tirs sur {TIRS} pour battre le record de <b>NMJ</b>.
      </p>

      <div className="arcade__piste" onPointerDown={tirer}>
        <div className="arcade__zone" style={{ left: `${zone * 100}%`, width: `${largeur * 100}%` }} />
        <div className="arcade__curseur" style={{ left: `${pos * 100}%` }} />
        {msg && <div className="arcade__msg">{msg}</div>}
      </div>

      <div className="arcade__tirs">
        {Array.from({ length: TIRS }).map((_, i) => (
          <span key={i} className={tirs[i] === undefined ? '' : tirs[i] ? 'ok' : 'ko'} />
        ))}
      </div>

      {!fini && <p className="fiche__sous">Espace / clic pour tirer.</p>}
      {fini && gagne && (
        <p className="fiche__corps">
          {dejaGagne ? 'Nouveau record.' : 'Nouveau record ! Les initiales de Liam apparaissent en haut du tableau.'}
        </p>
      )}
      {fini && !gagne && (
        <>
          <p className="fiche__corps">Pas cette fois.</p>
          <button className="fiche__fermer" onClick={recommencer}>Rejouer</button>
        </>
      )}
    </div>
  )
}
