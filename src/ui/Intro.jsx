import { useEffect, useRef, useState } from 'react'
import { useGame } from '../store/useGame'
import { useReglages, volume } from '../audio/reglages'
import { fichier } from '../chemins'
import SceneVN from './SceneVN'
import INTRO from '../data/intro.json'
import { debloquerAudio, sfx } from '../audio/sfx'

/**
 * Nouvelle partie : avertissement de contenu, puis video d'introduction
 * (public/video/intro.mp4). Si la video est absente ou ne peut pas etre lue,
 * le texte des deux videos (Liam, Clara) est joue en dialogues a la place.
 */
export default function Intro() {
  const [etape, setEtape] = useState('avertissement') // avertissement | video | texte
  const [i, setI] = useState(0)
  const demarrerRecit = useGame((s) => s.demarrerRecit)
  const ref = useRef(null)

  // Le volume de la video suit les reglages, en direct.
  const muet = useReglages((r) => r.muet)
  const general = useReglages((r) => r.general)
  useEffect(() => {
    if (ref.current) {
      ref.current.volume = volume('general')
      ref.current.muted = muet
    }
  }, [muet, general, etape])

  const commencer = () => {
    debloquerAudio()
    sfx.valider()
    setEtape('video')
  }
  const terminer = () => demarrerRecit()

  if (etape === 'avertissement') {
    return (
      <div className="intro intro--avert">
        <div className="intro__carte">
          <p className="intro__surtitre">AVERTISSEMENT DE CONTENU</p>
          <p>
            L’expérience interactive des archives de Liam (<strong>ARCHIVE // LIAM</strong>) est un
            jeu narratif qui explore la perte totale de motivation (aboulie) et l’anxiété liées à la
            dépression. Pour être au plus proche de la réalité, ce jeu aborde directement des thèmes
            difficiles qui peuvent heurter, angoisser ou réveiller de mauvais souvenirs.
          </p>
          <ul>
            <li>L’isolement et le décrochage étudiant.</li>
            <li>Les crises de panique et l’état d’alerte permanent (hypervigilance).</li>
            <li>La sensation d’être détaché de la réalité ou de son propre corps (dissociation).</li>
            <li>Les pensées sombres et la forte dévalorisation de soi.</li>
          </ul>
          <p>
            L’objectif de cette œuvre est de montrer que s’enfermer sur soi-même n’est pas une
            fatalité et qu’il existe toujours des solutions concrètes pour en sortir. Si vous ou l’un
            de vos proches ressentez une souffrance similaire, des structures d’aide gratuites et sans
            jugement sont à votre disposition : <strong>1813</strong> (numéro gratuit, Belgique) ;
            pour les étudiants de la HEAJ, le <strong>service inclusif (ESI)</strong>.
          </p>
          <p className="intro__petit">
            En cliquant sur [COMMENCER], vous confirmez avoir lu cet avertissement et vous sentir
            prêt·e à vivre cette expérience narrative.
          </p>
          <button className="bouton" onClick={commencer}>COMMENCER</button>
        </div>
      </div>
    )
  }

  if (etape === 'video') {
    return (
      <div className="intro intro--video">
        <video
          ref={ref}
          className="intro__video"
          src={fichier('video/intro.mp4')}
          autoPlay
          playsInline
          onLoadedMetadata={(e) => {
            e.currentTarget.volume = volume('general')
            e.currentTarget.muted = useReglages.getState().muet
          }}
          onEnded={terminer}
          onError={() => setEtape('texte')}
        />
        <button className="intro__passer" onClick={terminer}>PASSER L’INTRO ›</button>
      </div>
    )
  }

  // Repli texte : les monologues de Liam et de Clara.
  const n = INTRO[i]
  return (
    <SceneVN
      key={i}
      noeud={{ perso: n.perso, texte: n.texte, emotion: n.perso === 'liam' ? 'neutre' : 'tendre' }}
      onSuivant={() => (i + 1 < INTRO.length ? setI(i + 1) : terminer())}
      onChoix={() => {}}
      entete={<button className="intro__passer" onClick={(e) => { e.stopPropagation(); terminer() }}>PASSER ›</button>}
    />
  )
}
