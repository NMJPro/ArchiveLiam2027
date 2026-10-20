import { boite, trait, etiquette, plante, table, chaise, fenetre, NOIR, BLANC, COULEURS } from '../decor'
import { examiner, qr, branche, refuser } from '../actions'
import { ARCHIVES } from '../../data/archives'
import { useGame } from '../../store/useGame'

/**
 * La chambre des archives - la map secrete.
 *
 * Un couloir a l'envers : murs blancs, sol noir. Au nord, trois pieces (la
 * cuisine de Jambes, le carnet, la chambre) ; au fond, l'Archiviste. Les
 * quatre souvenirs que Liam a retrouves s'y accrochent en cadres allumes.
 * Les cadres des souvenirs qu'il n'a pas retrouves restent vides.
 *
 * TOUT CECI EST PROVISOIRE : le recit complet de la branche secrete sera fourni
 * plus tard. La map, elle, est prete a le recevoir.
 */

const OR = 0xf2c230
const VIOLET = 0x6a4fb0

function cadre(scene, g, x, y, allume, icone) {
  boite(g, x, y, 62, 46, allume ? 0x2a2150 : 0x1a1530, 3)
  g.lineStyle(3, allume ? OR : 0x5a4a8a, 1).strokeRect(x - 4, y - 4, 70, 54)
  if (allume) {
    g.fillStyle(OR, 0.9).fillCircle(x + 31, y + 23, 8)
    etiquette(scene, x + 31, y + 23, icone, { taille: 9, couleur: '#000000', trait: null, profondeur: 2 })
  }
}

function dessiner(scene, g) {
  const s = useGame.getState()

  // Cadres au mur du couloir (bande y 416..464)
  const ids = Object.keys(ARCHIVES)
  ids.forEach((id, i) => cadre(scene, g, 300 + i * 150, 396, s.archives.includes(id), ARCHIVES[id].icone))
  for (let i = 0; i < 4; i++) cadre(scene, g, 960 + i * 150, 396, false, '')

  // Lumieres suspendues : des points qui flottent
  for (let i = 0; i < 18; i++) {
    g.fillStyle(OR, 0.55).fillCircle(240 + i * 82, 500 + Math.sin(i) * 20, 3)
  }

  // Tapis violet sous l'Archiviste
  g.fillStyle(VIOLET, 0.45).fillCircle(1620, 544, 90)
  g.lineStyle(3, OR, 0.8).strokeCircle(1620, 544, 90)
  g.lineStyle(2, OR, 0.5).strokeCircle(1620, 544, 62)

  // Cuisine de Jambes
  boite(g, 304, 214, 140, 70, 0x3a2a18)
  g.fillStyle(0xfff3b0, 1).fillCircle(372, 244, 14)
  g.lineStyle(3, NOIR, 1).strokeCircle(372, 244, 14)
  boite(g, 460, 168, 80, 120, 0x555566)
  chaise(g, 320, 300, 26, 0x6a4fb0)
  chaise(g, 400, 300, 26, 0x6a4fb0)
  etiquette(scene, 416, 112, 'LA CUISINE', { taille: 8, couleur: '#ffd24a' })

  // Le carnet : un grand cahier ouvert au sol
  boite(g, 860, 214, 200, 100, 0xf4ecd6)
  g.lineStyle(2, NOIR, 1).lineBetween(960, 214, 960, 314)
  for (let i = 0; i < 4; i++) g.lineBetween(872, 232 + i * 18, 950, 232 + i * 18).lineBetween(972, 232 + i * 18, 1048, 232 + i * 18)
  etiquette(scene, 960, 112, 'LE CARNET', { taille: 8, couleur: '#ffd24a' })

  // La chambre
  boite(g, 1384, 170, 120, 150, 0xbfc7e8)
  boite(g, 1394, 178, 100, 40, 0xffffff, 2)
  etiquette(scene, 1500, 112, 'LA CHAMBRE', { taille: 8, couleur: '#ffd24a' })

  // QR du fond
  boite(g, 1690, 380, 56, 56, 0xffffff, 3)
  scene.add.image(1718, 408, 'qr').setDisplaySize(42, 42).setDepth(2)

  // Porte de retour
  boite(g, 160, 480, 32, 112, 0x15101e, 3)
  g.lineStyle(2, OR, 1).strokeRect(160, 480, 32, 112)
  etiquette(scene, 176, 462, '<', { taille: 10, couleur: '#ffd24a' })
}

export default {
  dessiner,
  id: 'secret',
  nom: 'La chambre des archives',
  sous: '???',
  largeur: 1920,
  hauteur: 1088,
  fond: 0x000000,
  ambiance: 'secret',
  etoiles: 140,
  ombre: () => 0.0,

  zones: [
    { x: 192, y: 464, w: 1536, h: 160, base: 0x120d26, ligne: 0x2a2060, motif: 'damier', pas: 64, mur: { base: 0xf5f3ff, ligne: 0x000000, alpha: 0.35 } },
    { x: 288, y: 144, w: 320, h: 208, base: 0x1a1432, ligne: 0x2a2060, motif: 'damier', pas: 64, mur: { base: 0xf5f3ff, ligne: 0x000000, alpha: 0.35 } },
    { x: 384, y: 336, w: 128, h: 144, base: 0x120d26, ligne: 0x2a2060, motif: 'damier', pas: 64, bande: false },
    { x: 832, y: 144, w: 256, h: 208, base: 0x1a1432, ligne: 0x2a2060, motif: 'damier', pas: 64, mur: { base: 0xf5f3ff, ligne: 0x000000, alpha: 0.35 } },
    { x: 896, y: 336, w: 128, h: 144, base: 0x120d26, ligne: 0x2a2060, motif: 'damier', pas: 64, bande: false },
    { x: 1344, y: 144, w: 224, h: 208, base: 0x1a1432, ligne: 0x2a2060, motif: 'damier', pas: 64, mur: { base: 0xf5f3ff, ligne: 0x000000, alpha: 0.35 } },
    { x: 1408, y: 336, w: 128, h: 144, base: 0x120d26, ligne: 0x2a2060, motif: 'damier', pas: 64, bande: false }
  ],

  solides: [
    [304, 214, 140, 70], [460, 168, 80, 120],
    [860, 214, 200, 100],
    [1384, 170, 120, 150]
  ],

  entrees: {
    depart: { x: 252, y: 544, dir: 'cote' }
  },

  sorties: [{ id: 'retour', x: 192, y: 480, w: 36, h: 128, vers: 'jv_sous_sol', entree: 'retour' }],

  interactifs: [
    {
      id: 'cuisine',
      x: 372,
      y: 330,
      label: 'La cuisine de Jambes',
      action: examiner(
        'La cuisine',
        'Une odeur de café et de pain grillé qui n’existe plus nulle part ailleurs. Une table pour trois, trois tasses. Un des trois sièges est un peu éloigné, comme s’il attendait qu’on le tire.',
        { couleur: 1 }
      )
    },
    {
      id: 'carnet_ouvert',
      x: 960,
      y: 330,
      label: 'Le carnet ouvert',
      action: examiner(
        'Le carnet',
        'Une page vide. Puis la suivante. Puis, tout au fond, une ligne : le contour d’un visage dessiné de mémoire, d’après un appel vidéo. Elle n’a jamais été finie. Elle peut l’être.',
        { couleur: 1 }
      )
    },
    {
      id: 'chambre_secret',
      x: 1444,
      y: 340,
      label: 'La chambre',
      action: examiner(
        'La chambre',
        'Une chambre d’enfant qui a grandi avec vous : mêmes draps, même fenêtre, la lumière du soir. Rien n’y est triste. C’est ça, le plus difficile.',
        { couleur: 1 }
      )
    },
    {
      id: 'cadres',
      x: 600,
      y: 500,
      label: 'Les cadres',
      action: examiner(
        'Les cadres',
        'Chacun de vos souvenirs retrouvés brille d’une petite flamme. Les cadres éteints, en face, attendent ceux que vous n’avez pas encore osé reprendre.',
        {}
      )
    },
    {
      id: 'qr_fond',
      x: 1718,
      y: 470,
      label: 'Un dernier QR-code',
      action: qr('qr_secret')
    }
  ],

  pnj: [
    {
      id: 'archiviste',
      x: 1620,
      y: 544,
      dir: 'cote',
      label: 'L’Archiviste',
      principal: true,
      apparence: { cheveux: '#ffffff', haut: '#6a4fb0', longs: true },
      action: branche('S', {
        deja: {
          titre: 'L’Archiviste',
          corps: 'Tout est là. Tout a toujours été là. La porte, en revanche, c’est toi qui l’as trouvée.'
        }
      })
    }
  ]
}
