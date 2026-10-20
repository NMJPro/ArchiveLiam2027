/**
 * Sprites pixel art definis directement en code.
 *
 * Le dossier prevoit un pipeline Photoshop -> Tiled -> Phaser pour les vrais
 * assets. En attendant qu'ils existent, on genere les textures a la volee :
 * le prototype reste jouable sans aucun fichier graphique de map.
 *
 *   . transparent   K noir   W blanc   G gris   L gris clair
 */

const PALETTE = {
  '.': null,
  K: '#000000',
  W: '#ffffff',
  G: '#7a7a7a',
  L: '#c9c9c9',
  // Couleurs : en noir et blanc elles se lisent comme des gris, et deviennent
  // ce qu'elles sont vraiment quand la Couleur du monde remonte.
  B: '#5f78c8', // le sweat de Liam
  R: '#d8322c',
  O: '#f08a24',
  Y: '#f2c230',
  V: '#3f9b4f',
  T: '#1aa6a0',
  P: '#8a4fa8',
  N: '#8a5a34',
  Z: '#2a2f55'
}

/** Convertit un tableau de chaines en texture Phaser. */
export function creerTexture(scene, cle, lignes, palette = PALETTE) {
  const largeur = Math.max(...lignes.map((l) => l.length))
  const hauteur = lignes.length
  const texture = scene.textures.createCanvas(cle, largeur, hauteur)
  const ctx = texture.getContext()
  ctx.clearRect(0, 0, largeur, hauteur)

  for (let y = 0; y < hauteur; y++) {
    const ligne = lignes[y].padEnd(largeur, '.')
    for (let x = 0; x < largeur; x++) {
      const couleur = palette[ligne[x]]
      if (!couleur) continue
      ctx.fillStyle = couleur
      ctx.fillRect(x, y, 1, 1)
    }
  }
  texture.refresh()
  return texture
}

/* ------------------------------------------------------------------ */
/* Liam - 16 x 24, trois orientations, deux frames de marche            */
/* ------------------------------------------------------------------ */

const TETE_FACE = [
  '................',
  '.....KKKKKK.....',
  '....KKKKKKKK....',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '...KWWWWWWWWK...',
  '...KWKWWWWKWK...',
  '...KWWWWWWWWK...',
  '...KWWWKKWWWK...',
  '....KWWWWWWK....',
  '.....KKKKKK.....'
]

const TETE_DOS = [
  '................',
  '.....KKKKKK.....',
  '....KKKKKKKK....',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '...KKKKKKKKKK...',
  '....KKKKKKKK....',
  '.....KKKKKK.....'
]

const TETE_PROFIL = [
  '................',
  '.....KKKKKK.....',
  '....KKKKKKKKK...',
  '...KKKKKKKKKKK..',
  '...KKKKKKKKKKK..',
  '...KKKKKWWWWWK..',
  '...KKKKKWKWWWK..',
  '...KKKKWWWWWWK..',
  '....KKKWWWKWWK..',
  '.....KKWWWWWK...',
  '.....KKKKKK.....'
]

const TORSE = [
  '...KKBBBBBBKK...',
  '..KKBBBBBBBBKK..',
  '..KBBBBBBBBBBK..',
  '..KBBBBBBBBBBK..',
  '..KBBBBBBBBBBK..',
  '..KKBBBBBBBBKK..',
  '...KBBBBBBBBK...',
  '....KKKKKKKK....'
]

const JAMBES_REPOS = [
  '....KKKK.KKKK...',
  '....KKKK.KKKK...',
  '....KKKK.KKKK...',
  '...KKKKK.KKKKK..',
  '................'
]

const JAMBES_MARCHE = [
  '...KKKK...KKKK..',
  '...KKKK...KKKK..',
  '..KKKK.....KKKK.',
  '.KKKKK.....KKKKK',
  '................'
]

function assembler(tete, jambes) {
  return [...tete, ...TORSE, ...jambes]
}

export const SPRITES_LIAM = {
  'liam-bas-0': assembler(TETE_FACE, JAMBES_REPOS),
  'liam-bas-1': assembler(TETE_FACE, JAMBES_MARCHE),
  'liam-haut-0': assembler(TETE_DOS, JAMBES_REPOS),
  'liam-haut-1': assembler(TETE_DOS, JAMBES_MARCHE),
  'liam-cote-0': assembler(TETE_PROFIL, JAMBES_REPOS),
  'liam-cote-1': assembler(TETE_PROFIL, JAMBES_MARCHE)
}

/* ------------------------------------------------------------------ */
/* Petits objets                                                        */
/* ------------------------------------------------------------------ */

export const SPRITE_QR = [
  'KKKKKKKKKKKKKKKK',
  'KWWWWWWWWWWWWWWK',
  'KWKKKWKWKWKKKWWK',
  'KWKWKWKKWWKWKWWK',
  'KWKWKWWKKWKWKWWK',
  'KWKKKWKWKWKKKWWK',
  'KWWWWWKKWWWWWWWK',
  'KWKWKKWKKKWKKWWK',
  'KWWKKWWWKWWKWKWK',
  'KWKWKKKWKKWWKKWK',
  'KWWWWWWKWKWKWWWK',
  'KWKKKWKKWWKKKWWK',
  'KWKWKWWKKWWKWKWK',
  'KWKWKWKWKKWWWWWK',
  'KWKKKWWKWKWKKWWK',
  'KKKKKKKKKKKKKKKK'
]

export const SPRITE_ETINCELLE = [
  '..K..',
  '..K..',
  'KKKKK',
  '..K..',
  '..K..'
]

/* ------------------------------------------------------------------ */
/* Personnages secondaires - memes gabarits que Liam, autres couleurs     */
/* ------------------------------------------------------------------ */

/**
 * Fabrique les six textures d'un PNJ a partir des gabarits de Liam.
 *   cheveux : couleur des cheveux (haut du crane)
 *   haut    : couleur du vetement
 *   longs   : true -> les cheveux encadrent le visage
 * Retourne le prefixe des textures ("pnj-<id>").
 */
export function genererPNJ(scene, id, { cheveux = '#000000', haut = '#7a7a7a', longs = false }) {
  const palette = { ...PALETTE, H: cheveux, U: haut }

  const cheveuxHaut = (tete) =>
    tete.map((l, i) => {
      if (i < 1 || i > 4) return l
      return l.slice(0, 4) + l.slice(4, 12).replace(/K/g, 'H') + l.slice(12)
    })
  const cote = (tete) =>
    !longs
      ? tete
      : tete.map((l, i) => (i >= 5 && i <= 9 ? l.replace(/K/g, (m, pos) => (pos <= 4 || pos >= 11 ? 'H' : m)) : l))

  const torse = TORSE.map((l) => l.replace(/B/g, 'U'))
  const assemble = (tete, jambes) => [...cote(cheveuxHaut(tete)), ...torse, ...jambes]

  const defs = {
    'bas-0': assemble(TETE_FACE, JAMBES_REPOS),
    'bas-1': assemble(TETE_FACE, JAMBES_MARCHE),
    'haut-0': assemble(TETE_DOS, JAMBES_REPOS),
    'haut-1': assemble(TETE_DOS, JAMBES_MARCHE),
    'cote-0': assemble(TETE_PROFIL, JAMBES_REPOS),
    'cote-1': assemble(TETE_PROFIL, JAMBES_MARCHE)
  }
  Object.entries(defs).forEach(([k, lignes]) => {
    const cle = `pnj-${id}-${k}`
    if (!scene.textures.exists(cle)) creerTexture(scene, cle, lignes, palette)
  })
  return `pnj-${id}`
}

/** Un chat noir, de profil. */
export const SPRITE_CHAT = [
  '.K..K.......',
  '.KKKK.......',
  '.KWKWK...KK.',
  '.KKKK...KK..',
  '.KKKKKKKKK..',
  '.KKKKKKKKK..',
  '.KK.KK.KK.K.'
]

/** Petites icones de decor (un pixel = un carre de la grille). */
export const SPRITE_ETOILE = [
  '..W..',
  '..W..',
  'WWWWW',
  '..W..',
  '..W..'
]
