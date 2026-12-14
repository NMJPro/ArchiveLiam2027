import { fichier } from '../chemins'

/**
 * Portraits de personnages (public/personnages/*.png) : SceneVN affiche le
 * texte immediatement (via useTypewriter) mais l'image <img> ne s'affiche
 * qu'une fois telechargee par le navigateur. Au premier passage sur un
 * portrait donne, ca cree un decalage genant entre le dialogue (instantane)
 * et le visage du personnage (qui "pop" après un temps de chargement).
 *
 * On precharge donc tous les portraits en arriere-plan des le lancement du
 * jeu : une fois en cache navigateur, SceneVN les affiche sans delai, meme
 * la toute premiere fois qu'un noeud les utilise.
 */
const COMPTE_PAR_DOSSIER = {
  liam: 6,
  clara: 6,
  mere: 6,
  conseiller: 4,
  nathan: 4,
  prof: 4,
  archiviste: 4,
  grandmere: 2,
  double: 1,
  ombre: 1,
  peur: 1
}

let lance = false

export function prechargerPersonnages() {
  if (lance) return
  lance = true
  Object.entries(COMPTE_PAR_DOSSIER).forEach(([dossier, compte]) => {
    for (let i = 1; i <= compte; i++) {
      const img = new Image()
      img.src = fichier(`personnages/${dossier}-${i}.png`)
    }
  })
}
