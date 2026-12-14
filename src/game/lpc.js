import { fichier } from '../chemins'

/**
 * Sprites de personnages generes avec l'Universal LPC Spritesheet Character
 * Generator (planches 64x64, 4 directions x 9 images de marche).
 * Liam : corps clair, tete humaine masculine petite, expression triste,
 * cheveux « bangsshort » noirs, capuche en toile de sac noire (Sack Cloth
 * Hood), tabard/gilet/pantalon/manches longues noirs, chaussures « sara »
 * couleur charbon, chaussettes hautes blanches, sourcils epais noirs, ombre
 * noire. Genere depuis :
 * https://liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator/#sex=male&shoes=Sara_Shoes_charcoal&jacket=Tabard_black&hair=Bangsshort_black&shadow=Shadow_black&expression=Sad_light&body=Body_Color_light&socks=High_Socks_white&head=Human_Male_Small_light&clothes=Shortsleeve_black&nose=Straight_nose_light&hat=Sack_Cloth_Hood_black&sleeves=Original_Longsleeves_Overlay_black&legs=Pants_black&vest=Vest_black&eyebrows=Thick_Eyebrows_black
 * (telecharger « ZIP: Split by animation », recadrer standard/walk.png a
 * 576x256 soit les 9 premieres colonnes sur 832).
 *
 * Les planches sont dans public/lpc/<id>.png.
 */
export const LPC_PERSOS = [
  'liam', 'clara', 'mere', 'conseiller', 'nathan', 'prof', 'archiviste', 'grandmere',
  'double', 'ombre', 'peur',
  ...Array.from({ length: 8 }, (_, i) => `passant${i}`)
]

export const LIGNE = { haut: 0, gauche: 1, bas: 2, droite: 3 }
export const frameLPC = (dir, f = 0) => LIGNE[dir] * 9 + f
export const ECHELLE_LPC = 1.3

export function chargerLPC(scene) {
  LPC_PERSOS.forEach((id) => {
    if (!scene.textures.exists(`lpc-${id}`)) {
      scene.load.spritesheet(`lpc-${id}`, fichier(`lpc/${id}.png`), { frameWidth: 64, frameHeight: 64 })
    }
  })
}

/** Quel personnage dessiner pour un PNJ de map ? */
export function choisirLPC(p) {
  if (p.lpc) return p.lpc
  const id = (p.id || '').toLowerCase()
  if (id.includes('hanna') || id.includes('esi') || id.includes('conseiller')) return 'conseiller'
  if (id.includes('vinck') || id.includes('prof')) return 'prof'
  if (id.includes('nathan')) return 'nathan'
  if (id.includes('archiv')) return 'archiviste'
  if (id.includes('lambert') || id.includes('grand')) return 'grandmere'
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997
  return `passant${h % 8}`
}
