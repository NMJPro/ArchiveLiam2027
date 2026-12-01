import { useGame, ECRAN, COULEUR_MAX } from './store/useGame'
import Titre from './ui/Titre'
import Intro from './ui/Intro'
import PhaserMount from './ui/PhaserMount'
import Recit from './ui/Recit'
import Combat from './ui/Combat'
import Fin from './ui/Fin'
import HUD from './ui/HUD'
import Objectif from './ui/Objectif'
import Panneau from './ui/Panneau'
import Notifications from './ui/Notifications'
import TitreChapitre from './ui/TitreChapitre'
import Tactile from './ui/Tactile'
import Rotation from './ui/Rotation'
import PleinEcran from './ui/PleinEcran'
import ControleSon from './ui/ControleSon'
import Menus, { useRaccourcis } from './ui/Menus'
import { useEchelle } from './ui/useEchelle'

export default function App() {
  const ecran = useGame((s) => s.ecran)
  const couleur = useGame((s) => s.couleur)
  const eclat = useGame((s) => s.evenementCouleur)

  // Adapte le cadre 1280x720 a la fenetre, quelle qu'elle soit.
  useEchelle()

  useRaccourcis()

  const sceneVivante = ecran !== ECRAN.TITRE && ecran !== ECRAN.INTRO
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
          {ecran === ECRAN.INTRO && <Intro />}

          {sceneVivante && <PhaserMount />}
          {sur_carte && <Tactile />}

          {ecran === ECRAN.RECIT && <Recit />}
          {ecran === ECRAN.COMBAT && <Combat />}
          {ecran === ECRAN.FIN && <Fin />}

          <Panneau />
        </div>

        {sur_carte && <HUD />}
        {sur_carte && <Objectif />}
        {sur_carte && <TitreChapitre />}
        <Notifications />
        <ControleSon />
        <Menus />
        {ecran === ECRAN.TITRE && <PleinEcran />}
      </div>

      {/* Hors du cadre : en portrait, le cadre lui-meme est masque. */}
      <Rotation />
    </div>
  )
}
