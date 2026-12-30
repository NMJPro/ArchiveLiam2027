import { useEffect, useRef, useState } from 'react'

/**
 * Pause respiration : petite interaction (2 cycles par defaut, < 10s) posee
 * en surcouche d'un ecran de lecture noir sans illustration, pour decorer
 * 1 a 3 moments forts du recit (voir le champ `interaction: "respiration"`
 * d'un noeud dans recit.json et son branchement dans SceneVN.jsx).
 *
 * Volontairement independante de toute stat/jauge : `onComplete` est le seul
 * contrat avec l'appelant, appele aussi bien a la fin des cycles qu'au clic
 * sur « Passer ». Fonctionne au clic/tactile (toute la zone noire, pas
 * seulement le cercle - plus facile a viser au pouce sur telephone) et au
 * clavier (Espace, maintenir/relacher).
 */
export default function Respiration({ onComplete, totalCycles = 2 }) {
  const [phase, setPhase] = useState('attente') // 'attente' | 'inspire' | 'pret' | 'expire'
  const [cycle, setCycle] = useState(0)
  const [tropTot, setTropTot] = useState(false)

  const phaseRef = useRef('attente')
  const cycleRef = useRef(0)
  const timerRef = useRef(null)
  const finiRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  const totalCyclesRef = useRef(totalCycles)

  useEffect(() => { onCompleteRef.current = onComplete }, [onComplete])
  useEffect(() => { totalCyclesRef.current = totalCycles }, [totalCycles])

  const changerPhase = (nouvellePhase) => {
    phaseRef.current = nouvellePhase
    setPhase(nouvellePhase)
  }

  const finir = () => {
    if (finiRef.current) return
    finiRef.current = true
    clearTimeout(timerRef.current)
    onCompleteRef.current?.()
  }

  const commencer = () => {
    if (phaseRef.current !== 'attente') return
    setTropTot(false)
    changerPhase('inspire')
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => { changerPhase('pret') }, 2200)
  }

  const relacher = () => {
    if (phaseRef.current === 'inspire') {
      clearTimeout(timerRef.current)
      setTropTot(true)
      changerPhase('attente')
    } else if (phaseRef.current === 'pret') {
      changerPhase('expire')
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        const suivant = cycleRef.current + 1
        cycleRef.current = suivant
        setCycle(suivant)
        if (suivant >= totalCyclesRef.current) finir()
        else changerPhase('attente')
      }, 1800)
    }
  }

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'BUTTON') return
      if (e.code === 'Space' && !e.repeat) { e.preventDefault(); commencer() }
    }
    const onKeyUp = (e) => { if (e.code === 'Space') relacher() }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', relacher)
    return () => {
      clearTimeout(timerRef.current)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', relacher)
    }
  }, [])

  return (
    <div
      className="resp-overlay"
      onPointerDown={commencer}
      onPointerUp={relacher}
      onPointerCancel={relacher}
      onContextMenu={(e) => e.preventDefault()}
    >
      <button
        type="button"
        className="resp-passer"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); finir() }}
      >
        [ Passer ]
      </button>

      <p className="resp-titre">• RESPIRATION •</p>

      <div className="resp-zone-cercle">
        <div className="resp-cercle-guide-ext" />
        <div className="resp-cercle-guide" />
        <div className="resp-fleches" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="resp-fleche" style={{ '--i': i }}>↑</span>
          ))}
        </div>
        <div className={`resp-cercle ${phase}`} />
      </div>

      <p className="resp-texte">Maintiens appuyé pour inspirer…</p>
      <p className="resp-sous-texte">
        {phase === 'inspire' && 'INSPIRE…'}
        {phase === 'pret' && 'RELÂCHE…'}
        {phase === 'expire' && 'EXPIRE…'}
        {phase === 'attente' && (tropTot ? 'MAINTIENS UN PEU PLUS LONGTEMPS' : 'PRÊT')}
      </p>
      <p className="resp-cycle">Cycle {Math.min(cycle + 1, totalCycles)} / {totalCycles}</p>
      <div className="resp-points" aria-label={`Cycle ${cycle} sur ${totalCycles}`}>
        {Array.from({ length: totalCycles }).map((_, i) => (
          <span key={i} className={`resp-point ${i < cycle ? 'plein' : ''}`} />
        ))}
      </div>
    </div>
  )
}
