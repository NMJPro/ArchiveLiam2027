import { useEffect, useState } from 'react'
import { useGame } from '../store/useGame'
import { derniere } from '../store/sauvegarde'
import { debloquerAudio, sfx } from '../audio/sfx'
import { musique } from '../audio/musique'
import { fichier } from '../chemins'

export default function Titre() {
  const nouvellePartie = useGame((s) => s.nouvellePartie)
  const charger = useGame((s) => s.charger)
  const ouvrirMenu = useGame((s) => s.ouvrirMenu)
  const [derniereSauv] = useState(() => derniere())
  // Tant que ce drapeau est faux, un voile invite au premier geste qui
  // debloquera le son (voir useEffect ci-dessous). Il disparait des que
  // la musique a pu demarrer.
  const [demarre, setDemarre] = useState(false)
  // Juste apres ce premier geste, avant le menu : on demande au joueur s'il
  // veut voir le tutoriel video, plutot que de le lui imposer ou de le
  // cacher dans un sous-menu qu'il ne pensera pas forcement a ouvrir.
  // 'choix' -> 'video' (s'il repond oui) -> 'menu' (des qu'il a repondu non,
  // ou que la video est terminee/fermee).
  const [etape, setEtape] = useState('choix')

  // Musique du menu principal. Les navigateurs bloquent toute lecture audio
  // tant qu'aucun geste utilisateur n'a eu lieu sur la page : le premier essai
  // echoue donc silencieusement ici. On ecoute alors le tout premier geste,
  // ou qu'il ait lieu sur l'ecran (pas seulement un clic sur un bouton du
  // menu), pour debloquer l'audio et relancer la musique immediatement.
  // Le voile "cliquez pour commencer" rend ce geste explicite et immediat
  // au lieu de le laisser au hasard d'un clic involontaire.
  useEffect(() => {
    musique.jouerMenu()
    const debloquer = () => {
      debloquerAudio()
      musique.jouerMenu()
      setDemarre(true)
    }
    window.addEventListener('pointerdown', debloquer, { once: true, capture: true })
    window.addEventListener('keydown', debloquer, { once: true, capture: true })
    return () => {
      musique.arreter()
      window.removeEventListener('pointerdown', debloquer, { capture: true })
      window.removeEventListener('keydown', debloquer, { capture: true })
    }
  }, [])

  // Pendant le tutoriel video, la musique du menu se tait pour ne pas se
  // superposer au son de la video ; elle reprend au retour sur le menu.
  useEffect(() => {
    if (!demarre) return
    if (etape === 'video') musique.arreter()
    else musique.jouerMenu()
  }, [etape, demarre])

  const go = (f) => () => {
    debloquerAudio() // le son a besoin d'un geste utilisateur
    musique.jouerMenu()
    sfx.valider()
    f()
  }

  // Tant que le son n'a pas ete debloque, on n'affiche QUE l'invite a cliquer :
  // un ecran a part entiere (pas un voile pose par-dessus le menu), pour que
  // ce dernier n'apparaisse qu'une fois le son deja pret, sans aucun texte
  // superpose aux boutons.
  if (!demarre) {
    return (
      <div className="titre titre--demarrer">
        <div className="titre__bruit" />
        <div className="titre__demarrer">
          <p>Cliquez ou appuyez sur une touche pour commencer</p>
        </div>
      </div>
    )
  }

  if (etape === 'choix') {
    return (
      <div className="titre titre--demarrer">
        <div className="titre__bruit" />
        <div className="titre__tutoriel-choix">
          <p>Voulez-vous regarder le tutoriel vidéo avant de commencer ?</p>
          <div className="titre__tutoriel-boutons">
            <button className="titre__start" onClick={() => { sfx.valider(); setEtape('video') }}>OUI</button>
            <button className="titre__option" onClick={() => { sfx.valider(); setEtape('menu') }}>NON</button>
          </div>
        </div>
      </div>
    )
  }

  if (etape === 'video') {
    return (
      <div className="titre titre--demarrer">
        <div className="titre__bruit" />
        <div className="titre__tutoriel-video">
          <video
            src={fichier('videos/tutoriel.mp4')}
            controls
            autoPlay
            onEnded={() => setEtape('menu')}
          />
          <button className="titre__option titre__tutoriel-passer" onClick={() => { sfx.valider(); setEtape('menu') }}>
            PASSER
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="titre">
      <div className="titre__bruit" />

      <div className="titre__bloc">
        <h1 className="titre__logo" data-texte="ARCHIVE //">ARCHIVE //</h1>
        <p className="titre__nom">LIAM</p>
        <p className="titre__accroche">
          Un récit sur la solitude, le deuil,<br />et ce que valent les liens qu’on tisse en ligne.
        </p>

        <div className="titre__menu">
          <button className="titre__start" onClick={go(nouvellePartie)}>NOUVELLE PARTIE</button>
          <button
            className="titre__option"
            disabled={!derniereSauv}
            onClick={go(() => charger(derniereSauv.id))}
            title={derniereSauv ? 'Reprendre la dernière sauvegarde' : 'Aucune sauvegarde'}
          >
            CONTINUER
          </button>
          <button className="titre__option" onClick={go(() => ouvrirMenu('charger', 'titre'))}>CHARGER UNE PARTIE</button>
          <button className="titre__option" onClick={go(() => ouvrirMenu('options', 'titre'))}>OPTIONS</button>
        </div>

        <p className="titre__commandes si-clavier">
          Flèches / ZQSD : se déplacer · Maj : courir · Espace : interagir · J : journal · Échap : menu · M : muet · +/- : volume
        </p>
        <p className="titre__commandes si-doigt">
          Croix directionnelle pour se déplacer · OK pour interagir
        </p>
      </div>

      <div className="titre__avertissement">
        <strong>Avant de commencer.</strong> Ce jeu parle d’isolement, de deuil et
        d’anxiété. Si le sujet vous touche de près, vous pouvez arrêter à tout moment.
        Des ressources réelles sont rappelées à la fin de chaque parcours.
        <br />
        Liam, Clara et les autres personnages sont fictifs : ils ne correspondent à
        personne de réel et n’existent pas.
      </div>
    </div>
  )
}
