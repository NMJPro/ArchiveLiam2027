import { useEffect } from 'react'
import { useGame, ECRAN, COULEUR_MAX } from './store/useGame'
import Titre from './ui/Titre'
import Prologue from './ui/Prologue'
import PhaserMount from './ui/PhaserMount'
import Conversation from './ui/Conversation'
import Combat from './ui/Combat'
import Epilogue from './ui/Epilogue'
import Aube from './ui/Aube'
import Branche from './ui/Branche'
import HUD from './ui/HUD'
import Panneau from './ui/Panneau'
import Notifications from './ui/Notifications'
import TitreChapitre from './ui/TitreChapitre'
import Tactile from './ui/Tactile'
import Rotation from './ui/Rotation'
import PleinEcran from './ui/PleinEcran'
import { useEchelle } from './ui/useEchelle'
import { sfx } from './audio/sfx'

export default function App() {
  const ecran = useGame((s) => s.ecran)
  const phase = useGame((s) => s.phase)
  const carte = useGame((s) => s.carte)
  const couleur = useGame((s) => s.couleur)
  const eclat = useGame((s) => s.evenementCouleur)
  const notifier = useGame((s) => s.notifier)

  // Adapte le cadre 1280x720 a la fenetre, quelle qu'elle soit.
  useEchelle()

  // Notification d'arrivee dans le studio, la nuit : c'est elle qui pousse vers
  // l'ordinateur. Une seule fois par partie.
  useEffect(() => {
    if (ecran !== ECRAN.CARTE || phase !== 'nuit' || carte !== 'studio') return
    if (useGame.getState().flags.notif_clara) return
    const t = setTimeout(() => {
      useGame.getState().poserFlag('notif_clara')
      sfx.notification()
      notifier({
        titre: 'Discord - Clara',
        corps: 'Clara a rejoint « la cabane ». Elle n’a rien écrit.',
        type: 'info'
      })
    }, 1800)
    return () => clearTimeout(t)
  }, [ecran, phase, carte, notifier])

  const sceneVivante = ecran !== ECRAN.TITRE && ecran !== ECRAN.PROLOGUE
  const sur_carte = ecran === ECRAN.CARTE

  // Le monde passe du noir et blanc a la couleur : un seul filtre, pose sur tout
  // ce qui est « dans » le monde (map, dialogues, panneaux). L'interface de
  // suivi (jauges, notifications) reste hors du filtre pour rester lisible.
  const gris = 1 - Math.min(1, couleur / COULEUR_MAX)

  return (
    <div className={`app app--${ecran}`}>
      <div className="cadre">
        <div
          className={`monde ${gris === 0 ? 'monde--plein' : ''} ${eclat ? `monde--eclat-${eclat % 2 ? 'a' : 'b'}` : ''}`}
          style={{ '--g': gris }}
        >
          {ecran === ECRAN.TITRE && <Titre />}
          {ecran === ECRAN.PROLOGUE && <Prologue />}

          {sceneVivante && <PhaserMount />}
          {sur_carte && <Tactile />}

          {ecran === ECRAN.CONVERSATION && <Conversation />}
          {ecran === ECRAN.COMBAT && <Combat />}
          {ecran === ECRAN.AUBE && <Aube />}
          {ecran === ECRAN.BRANCHE && <Branche />}
          {ecran === ECRAN.EPILOGUE && <Epilogue />}

          <Panneau />
        </div>

        {sur_carte && <HUD />}
        {sur_carte && <TitreChapitre />}
        <Notifications />
        {ecran === ECRAN.TITRE && <PleinEcran />}
      </div>

      {/* Hors du cadre : en portrait, le cadre lui-meme est masque. */}
      <Rotation />
    </div>
  )
}
