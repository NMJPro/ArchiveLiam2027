import { useEffect, useRef } from 'react'
import { useGame, ECRAN } from '../store/useGame'

/**
 * Monte le jeu Phaser dans le DOM React.
 *
 * C'est le point de contact entre les deux couches : Phaser gere le
 * deplacement, React se superpose (HUD, panneaux, VN) et lit le meme store.
 *
 * Le jeu reste monte pendant les dialogues et les embranchements (on ne perd
 * ni la position de Liam ni l'etat de la map) : il est simplement cache et mis
 * en veille, puis reveille au retour sur la carte.
 *
 * Phaser (~340 Ko gzippe) et MapScene ne sont importes qu'ici, de maniere
 * dynamique : ce composant n'est monte qu'a partir du moment ou le joueur
 * atteint une carte pour la premiere fois (voir App.jsx), donc tout le prologue
 * (titre, intro, premieres scenes du recit) se joue sans jamais telecharger ni
 * executer le moteur de jeu - moins de travail pour le thread principal
 * pendant les dialogues, et un demarrage plus leger.
 */
export default function PhaserMount() {
  const conteneur = useRef(null)
  const jeu = useRef(null)
  const ecran = useGame((s) => s.ecran)
  const visible = ecran === ECRAN.CARTE

  useEffect(() => {
    if (jeu.current) return
    let annule = false

    Promise.all([import('phaser'), import('../game/MapScene')]).then(([{ default: Phaser }, { default: MapScene, LARGEUR, HAUTEUR }]) => {
      if (annule) return
      jeu.current = new Phaser.Game({
        type: Phaser.AUTO,
        parent: conteneur.current,
        width: LARGEUR,
        height: HAUTEUR,
        backgroundColor: '#000000',
        audio: { noAudio: true }, // le son passe par audio/sfx.js
        pixelArt: true,
        roundPixels: true,
        scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
        physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
        scene: [MapScene]
      })

      if (import.meta.env.DEV) window.__phaser = jeu.current
    })

    return () => {
      annule = true
      jeu.current?.destroy(true)
      jeu.current = null
    }
  }, [])

  useEffect(() => {
    const g = jeu.current
    if (!g) return
    if (visible) g.loop.wake()
    // Nom distinct de l'evenement natif Phaser 'visible'/'hidden' (emis par
    // son VisibilityHandler quand l'onglet du navigateur change, SANS
    // argument) : les deux partageaient avant le meme nom sur `game.events`,
    // si bien que revenir sur l'onglet appelait surVisibilite(undefined) -
    // une valeur fausse - et coupait clavier + ambiance au lieu de les
    // reveiller. Voir MapScene.surVisibilite.
    g.events.emit('ecran-carte-visible', visible)
    if (!visible) {
      // Laisse a la scene le temps de se taire, puis coupe la boucle.
      const t = setTimeout(() => g.loop?.sleep(), 60)
      return () => clearTimeout(t)
    }
  }, [visible])

  return <div className={`phaser ${visible ? '' : 'phaser--cache'}`} ref={conteneur} />
}
