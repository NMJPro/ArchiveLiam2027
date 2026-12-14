import { useEffect, useRef, useState } from 'react'
import { useGame } from '../store/useGame'
import { useReglages, volume } from '../audio/reglages'
import { fichier } from '../chemins'
import SceneVN from './SceneVN'
import INTRO from '../data/intro.json'
import { debloquerAudio, sfx } from '../audio/sfx'

/**
 * Nouvelle partie : avertissement de contenu, puis les deux videos
 * d'introduction (public/video/intro_liam.mp4 puis intro_clara.mp4), lues
 * l'une apres l'autre avec un fondu enchaine (pas de coupure brusque).
 * Chaque video a son propre bouton « Passer » : sur la premiere, il mene a
 * la seconde (jamais directement au jeu) ; sur la seconde, il demarre le
 * recit. Si une video est absente ou ne peut pas etre lue, le texte des deux
 * monologues (Liam, Clara) est joue en dialogues a la place.
 */
const VIDEOS = ['video/intro_liam.mp4', 'video/intro_clara.mp4']

export default function Intro() {
  const [etape, setEtape] = useState('avertissement') // avertissement | video | texte
  const [index, setIndex] = useState(0) // 0 = video de Liam, 1 = video de Clara
  const [i, setI] = useState(0)
  const demarrerRecit = useGame((s) => s.demarrerRecit)
  const refLiam = useRef(null)
  const refClara = useRef(null)
  const refs = [refLiam, refClara]

  // Le volume des videos suit les reglages, en direct.
  const muet = useReglages((r) => r.muet)
  const general = useReglages((r) => r.general)
  useEffect(() => {
    refs.forEach((r) => {
      if (r.current) {
        r.current.volume = volume('general')
        r.current.muted = muet
      }
    })
  }, [muet, general, etape])

  const commencer = () => {
    debloquerAudio()
    sfx.valider()
    setEtape('video')
  }
  const terminer = () => demarrerRecit()

  // Passage fluide de la video de Liam a celle de Clara : on la (re)lance
  // avant le fondu, pour qu'elle soit deja en mouvement une fois visible.
  const passerAClara = () => {
    setIndex(1)
    refLiam.current?.pause()
    const clara = refClara.current
    if (clara) {
      clara.currentTime = 0
      clara.play().catch(() => {})
    }
  }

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
          <p className="intro__annonce-liste">Plus précisément, ce récit touche notamment à :</p>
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
            pour les étudiants de la HEAJ, le <strong>service psycho-social (ESI)</strong>.
          </p>
          <p className="intro__petit">
            En cliquant sur [COMMENCER], vous confirmez avoir lu cet avertissement et vous sentir
            prêt à vivre cette expérience narrative.
          </p>
          <button className="bouton" onClick={commencer}>COMMENCER</button>
        </div>
      </div>
    )
  }

  if (etape === 'video') {
    const onLoaded = (e) => {
      e.currentTarget.volume = volume('general')
      e.currentTarget.muted = useReglages.getState().muet
    }
    return (
      <div className="intro intro--video">
        <div className="intro__scene">
          <video
            ref={refLiam}
            className={`intro__video ${index === 0 ? 'intro__video--actif' : ''}`}
            src={fichier(VIDEOS[0])}
            autoPlay
            playsInline
            preload="auto"
            onLoadedMetadata={onLoaded}
            onEnded={passerAClara}
            onError={() => setEtape('texte')}
          />
          <video
            ref={refClara}
            className={`intro__video ${index === 1 ? 'intro__video--actif' : ''}`}
            src={fichier(VIDEOS[1])}
            playsInline
            preload="auto"
            onLoadedMetadata={onLoaded}
            onEnded={terminer}
            onError={() => setEtape('texte')}
          />
        </div>
        {index === 0 && (
          <button className="intro__passer" onClick={passerAClara}>PASSER ›</button>
        )}
        {index === 1 && (
          <button className="intro__passer" onClick={terminer}>PASSER L’INTRO ›</button>
        )}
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
      onRetour={i > 0 ? () => setI(i - 1) : null}
      entete={<button className="intro__passer" onClick={(e) => { e.stopPropagation(); terminer() }}>PASSER ›</button>}
    />
  )
}
