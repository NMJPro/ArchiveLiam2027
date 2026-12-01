import { useGame, STABILITE_MAX, COULEUR_MAX } from '../store/useGame'
import { ARCHIVES } from '../data/archives'
import { QUETES } from '../data/quetes'
import { CARTES } from '../game/cartes'
import Coeur from './Coeur'
import { sfx } from '../audio/sfx'

/** La quete a suivre : la premiere non terminee, par ordre, en privilegiant le lieu courant. */
function objectifCourant(s) {
  const restantes = Object.entries(QUETES)
    .filter(([id, q]) => !s.quetesFaites.includes(id) && q.ordre > 0)
    .sort((a, b) => a[1].ordre - b[1].ordre)
  if (!restantes.length) return null
  const ici = restantes.find(([, q]) => q.lieu === s.carte)
  const [, q] = ici || restantes[0]
  const etape = q.etapes.find((e) => !s.flags[e.flag])
  return { titre: q.titre, etape: etape ? etape.texte : '', ailleurs: q.lieu !== s.carte && !!q.lieu }
}

/** Barre superposee a la map : Stabilite, Couleur, objectif, journal, invite. */
export default function HUD() {
  const s = useGame()
  const { stabilite, couleur, archives, interaction, ouvrirPanneau, panneau, phase, carte } = s
  const pct = Math.max(0, Math.min(100, (stabilite / STABILITE_MAX) * 100))
  const pctC = Math.max(0, Math.min(100, (couleur / COULEUR_MAX) * 100))
  const objectif = phase !== 'nuit' && !s.objectif ? objectifCourant(s) : null
  const lieu = CARTES[carte]?.nom

  if (panneau) return null

  return (
    <>
      <div className="hud">
        <div className="hud__bloc">
          <div className="hud__stab">
            <span className="hud__coeur"><Coeur taille={16} /></span>
            <div className="hud__piste">
              <div className="hud__remplissage" style={{ width: `${pct}%` }} />
            </div>
            <span className="hud__valeur">{Math.round(stabilite)}</span>
          </div>

          <div className="hud__couleur" title="Couleur du monde">
            <span className="hud__etiquette">COULEUR</span>
            <div className="hud__piste hud__piste--couleur">
              <div className="hud__arcenciel" style={{ width: `${pctC}%` }} />
            </div>
            <span className="hud__valeur">{Math.round(couleur)}</span>
          </div>
        </div>

        <button
          className="hud__archives"
          onMouseEnter={() => sfx.survol()}
          onClick={() => {
            sfx.survol()
            ouvrirPanneau({ type: 'journal' })
          }}
        >
          JOURNAL <b>J</b>
          <span className="hud__sous">ARCHIVES {archives.length}/{Object.keys(ARCHIVES).length}</span>
        </button>
      </div>

      {objectif && (
        <div className="objectif">
          <span className="objectif__titre">{objectif.titre}</span>
          <span className="objectif__etape">
            {objectif.ailleurs ? '→ ' : '› '}
            {objectif.etape}
          </span>
        </div>
      )}

      {phase !== 'nuit' && lieu && <div className="lieu">{lieu}</div>}

      {interaction && (
        <div className="invite">
          {/* La touche annoncée dépend du support : les deux sont rendues, le CSS
              n'en montre qu'une selon la finesse du pointeur. */}
          <kbd className="si-clavier">Espace</kbd>
          <kbd className="si-doigt">OK</kbd>
          <span>{interaction.label}</span>
        </div>
      )}
    </>
  )
}
