import { useGame, ECRAN } from '../store/useGame'
import { ARCHIVES, RESSOURCES_QR, FRAGMENTS } from '../data/archives'
import { sfx } from '../audio/sfx'

/**
 * Les actions d'interaction, reutilisables par toutes les maps.
 *
 * Chaque fabrique retourne une fonction `(scene, it) => void` : c'est ce que
 * `MapScene` appelle quand le joueur appuie sur Espace a portee d'un point
 * d'interet. Les maps restent ainsi presque entierement declaratives.
 */

const jeu = () => useGame.getState()

/** Regarder quelque chose. Peut afficher une photo, poser un drapeau, donner de la Couleur (une fois). */
export const examiner = (titre, corps, { photo, flag, couleur, legende } = {}) => (scene, it) => {
  sfx.survol()
  const j = jeu()
  if (couleur && !j.flags[`vu_${it.id}`]) {
    j.poserFlag(`vu_${it.id}`)
    j.gagnerCouleur(couleur, titre)
  }
  if (flag) j.poserFlag(flag)
  j.ouvrirPanneau({ type: 'texte', titre, corps, photo, legende })
}

/** Un souvenir qui rejoint les Archives (et la Couleur avec lui). */
export const ramasser = (id, intro) => () => {
  const j = jeu()
  const archive = ARCHIVES[id]
  const nouvelle = j.collecterArchive(id)
  if (nouvelle) sfx.ramasser()
  else sfx.survol()
  j.ouvrirPanneau({
    type: 'texte',
    titre: archive.titre,
    intro,
    corps: archive.texte,
    badge: nouvelle ? 'Ajouté aux Archives' : 'Déjà dans les Archives'
  })
}

/** Un QR-code : animation de scan, puis la ressource et le fragment. */
export const qr = (id) => () => {
  const j = jeu()
  const dejaScanne = j.qrScannes.includes(id)
  sfx.scan()
  j.ouvrirPanneau({
    type: 'qr',
    id,
    ressource: RESSOURCES_QR[id],
    fragment: FRAGMENTS[id],
    nouveau: !dejaScanne
  })
  if (!dejaScanne) setTimeout(() => jeu().scannerQR(id), 1000)
}

/**
 * Parler a quelqu'un. `replique(etat)` retourne { corps, apres?, intro?, badge? } :
 * ce que le personnage dit selon ce que le joueur a deja fait.
 */
export const parler = (nom, replique) => () => {
  sfx.survol()
  const j = jeu()
  const r = replique(j)
  j.ouvrirPanneau({ type: 'texte', titre: nom, corps: r.corps, intro: r.intro, badge: r.badge })
  if (r.apres) r.apres(j)
}

/** Passer d'une map a l'autre. */
export const entrer = (carte, entree = 'depart') => () => {
  sfx.porte()
  jeu().changerCarte(carte, entree)
}

/** Declencher un embranchement. `si` : condition ; `refus` : message sinon. */
export const branche = (id, { si, refus, deja } = {}) => () => {
  const j = jeu()
  if (j.branches[id]?.finie) {
    sfx.survol()
    j.ouvrirPanneau({ type: 'texte', titre: deja?.titre || 'Déjà vécu', corps: deja?.corps || 'Vous y êtes déjà passé.' })
    return
  }
  if (si && !si(j)) {
    sfx.refus()
    j.ouvrirPanneau({ type: 'texte', titre: refus?.titre || 'Pas maintenant', corps: refus?.corps || '…' })
    return
  }
  sfx.valider()
  j.lancerBranche(id)
}

/** Le plan mural de la map courante : Mappedin 3D + Google Maps. */
export const plan = () => () => {
  sfx.survol()
  jeu().ouvrirPanneau({ type: 'plan', carte: jeu().carte })
}

export const arcade = () => () => {
  sfx.valider()
  jeu().ouvrirPanneau({ type: 'arcade' })
}

export const ordinateur = () => () => {
  sfx.valider()
  jeu().allerA(ECRAN.CONVERSATION)
}

/** Refuser poliment : porte fermee, passage bloque. */
export const refuser = (titre, corps) => () => {
  sfx.refus()
  jeu().ouvrirPanneau({ type: 'texte', titre, corps })
}
