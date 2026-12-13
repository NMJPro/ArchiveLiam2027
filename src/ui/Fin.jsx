import { useEffect } from 'react'
import { useGame, ECRAN } from '../store/useGame'
import { sfx } from '../audio/sfx'
import { musique } from '../audio/musique'

const RESSOURCES = [
  ['1813', 'Ligne d’écoute gratuite (Belgique) · prévention du suicide et détresse morale'],
  ['0800 32 123', 'Ligne d’écoute gratuite et anonyme'],
  ['107', 'Télé-Accueil'],
  ['Écoute-Jeunes', '078 / 15 10 10'],
  ['Service psycho-social (ESI)', 'Ton établissement (HEAJ ou pôle académique namurois) : aménagement et soutien psychologique']
]

/** Fin d'un parcours : ressources d'aide reelles et, si victoire, le code de la communaute. */
export default function Fin() {
  const fin = useGame((s) => s.fin)
  const retourTitre = useGame((s) => s.retourTitre)
  const nouvellePartie = useGame((s) => s.nouvellePartie)
  const couleur = useGame((s) => s.couleur)

  // Sting « Game over » sur une fin qui n'est pas une victoire.
  useEffect(() => {
    if (fin && !fin.victoire) musique.jouerSting('game-over')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fin?.id])

  if (!fin) return null

  const explorer = () => {
    sfx.valider()
    useGame.setState({ ecran: ECRAN.CARTE, phase: 'jour', carte: 'studio', entree: 'depart', fin: null, recit: null, objectif: null, combat: null })
  }

  return (
    <div className="fin">
      <div className="fin__colonne">
        <p className="fin__surtitre">{fin.victoire ? 'FIN DE L’ARC NARRATIF PRINCIPAL' : 'LE SILENCE EST RESTÉ'}</p>
        <h1 className="fin__titre">ARCHIVE // LIAM</h1>
        {fin.victoire ? (
          <p className="fin__texte">
            Le code unique de déverrouillage de la communauté s’affiche à l’écran. Il te permettra
            de rejoindre le canal du serveur Discord de soutien.
          </p>
        ) : (
          <p className="fin__texte">
            Cette fin n’est pas une sentence. Demander de l’aide reste possible, à chaque instant.
            Tu peux recommencer et faire d’autres choix.
          </p>
        )}
        {fin.victoire && <div className="fin__code">[{fin.code}]</div>}

        <div className="fin__discord">
          <p className="fin__texte fin__texte--petit">
            Rejoins le serveur Discord du jeu :{' '}
            <a href="https://discord.com/channels/1473942838856388620/1473942839934062594" target="_blank" rel="noreferrer">
              discord.com/channels/1473942838856388620/1473942839934062594
            </a>
            . Code pour débloquer le canal secret : <strong>7153</strong>
          </p>
        </div>

        <h2 className="fin__sous">Ressources d’aide et de soutien</h2>
        <p className="fin__texte fin__texte--petit">
          Si toi aussi, ou l’un de tes proches, traverses une période d’isolement, de détresse
          psychologique ou de burn-out étudiant, n’hésite jamais à demander de l’aide. Tu n’es pas seul.
        </p>
        <ul className="fin__liste">
          {RESSOURCES.map(([a, b]) => (
            <li key={a}>
              <strong>{a}</strong>
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="fin__boutons">
          <button className="bouton" onClick={() => { sfx.valider(); nouvellePartie() }}>REJOUER</button>
          <button className="bouton bouton--sec" onClick={explorer}>EXPLORER LE MONDE</button>
          <button className="bouton bouton--sec" onClick={() => { sfx.valider(); retourTitre() }}>TITRE</button>
        </div>
        <p className="fin__pied">Couleur retrouvée : {Math.round(couleur)} %</p>
      </div>
    </div>
  )
}
