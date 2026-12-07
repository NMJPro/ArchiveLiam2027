import { useEffect, useState } from 'react'
import { useGame } from '../store/useGame'
import { derniere } from '../store/sauvegarde'
import { debloquerAudio, sfx } from '../audio/sfx'
import { musique } from '../audio/musique'

export default function Titre() {
  const nouvellePartie = useGame((s) => s.nouvellePartie)
  const charger = useGame((s) => s.charger)
  const ouvrirMenu = useGame((s) => s.ouvrirMenu)
  const [derniereSauv] = useState(() => derniere())

  // Musique du menu principal. Si le navigateur bloque encore la lecture
  // (aucun geste utilisateur), le premier clic (go()) la relance.
  useEffect(() => {
    musique.jouerMenu()
    return () => musique.arreter()
  }, [])

  const go = (f) => () => {
    debloquerAudio() // le son a besoin d'un geste utilisateur
    musique.jouerMenu()
    sfx.valider()
    f()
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

      <div className="titre__pied">
        Prototype jouable · HEAJ - Master Architecture Transmédia
      </div>
    </div>
  )
}
