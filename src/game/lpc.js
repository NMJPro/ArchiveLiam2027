import { fichier } from '../chemins'

/**
 * Sprites de personnages generes avec l'Universal LPC Spritesheet Character
 * Generator (planches 64x64, 4 directions x 9 images de marche).
 * Liam : teen, corps clair, tete humaine masculine, expression neutre, cheveux
 * « natural » raven, poignets (cuffs) noirs, ombre noire, pantalon formel noir,
 * t-shirt col en V noir, chaussures « sara » noires.
 *
 * Les planches sont dans public/lpc/<id>.png (voir tools/lpc/ pour les regenerer).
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
