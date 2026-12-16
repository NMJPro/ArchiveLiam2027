import {
  boite, chaise, plante, escalier, enseigne, etiquette, soubassement, fenetre, affiche, NOIR, BLANC, COULEURS
} from '../decor'
import { examiner, qr, plan } from '../actions'

/**
 * Ecole des Cadets - premier etage.
 * Couloir vert d'eau, secretariat C108 et ses affiches (violentometre),
 * labo jeux video C104, vue sur les toits.
 * (Les locaux de cet etage sont volontairement distincts de ceux du
 * Bâtiment A - Service Psycho-social et Auditoire C230 : ce sont deux
 * ecoles distinctes, pas deux etages du meme batiment. Le Service
 * Psycho-social reste exclusivement au Bâtiment A, cf. le texte de
 * `porte_secretariat` ci-dessous qui y renvoie explicitement.)
 */

const SOL_COULOIR = { base: 0xe7f0e2, ligne: 0xc3d3bd, motif: 'carreaux', pas: 32 }
const MUR_VERT = { base: 0x24382a, ligne: 0xcfe8d2, alpha: 0.4 }

function dessiner(scene, g) {
  soubassement(g, 128, 292, 1344, 28)

  // Porte C108 (secretariat) + affiches
  boite(g, 560, 258, 64, 62, 0x8a8f94, 3)
  g.lineStyle(2, NOIR, 1).lineBetween(592, 258, 592, 320)
  etiquette(scene, 592, 250, 'C108', { taille: 7, couleur: '#ffffff' })
  // le violentometre : grande affiche en trois bandes
  boite(g, 640, 240, 96, 80, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(646, 262, 84, 14)
  g.fillStyle(COULEURS.orange, 1).fillRect(646, 278, 84, 14)
  g.fillStyle(COULEURS.rouge, 1).fillRect(646, 294, 84, 14)
  g.fillStyle(NOIR, 1).fillRect(646, 246, 56, 6)
  scene.add.image(716, 252, 'qr').setDisplaySize(16, 16).setDepth(2)
  affiche(g, 760, 256, 50, 54, COULEURS.turquoise)
  affiche(g, 820, 256, 50, 54, COULEURS.jaune)
  enseigne(scene, g, 418, 258, 132, 46, 'SECRÉTARIAT', { fond: COULEURS.rouge, taille: 7 })

  // Labo Jeux Video C104
  etiquette(scene, 1264, 250, 'C104', { taille: 7, couleur: '#ffffff' })
  enseigne(scene, g, 1088, 262, 148, 38, 'LABO JEUX\nVIDÉO', { fond: COULEURS.rouge, taille: 7 })
  boite(g, 1344, 150, 128, 20, 0x222222, 3)
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) boite(g, 1360 + c * 36, 190 + r * 36, 28, 24, 0x555555, 2)

  // Bancs
  for (let i = 0; i < 4; i++) chaise(g, 900 + i * 36, 424, 28, COULEURS.turquoise)
  plante(g, 180, 346, 20)

  // fenetre au fond du couloir
  fenetre(g, 1432, 266, 28, 40, { vitre: 0xbcd6ea, meneaux: 1 })
  fenetre(g, 300, 266, 80, 40, { vitre: 0xbcd6ea, meneaux: 2 })

  // escalier
  escalier(g, 160, 580, 128, 156, { montant: false })
  etiquette(scene, 224, 760, 'v REZ-DE-CHAUSSÉE', { taille: 7, couleur: '#1f6a3a' })
}

export default {
  dessiner,
  id: 'jv_etage',
  nom: 'École des Cadets - 1er étage',
  sous: 'Secrétariat · Labo Jeux Vidéo',
  largeur: 1600,
  hauteur: 832,
  ambiance: 'ecole',
  ombre: (s) => 0.04 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 128, y: 320, w: 1344, h: 160, ...SOL_COULOIR, mur: MUR_VERT },
    { x: 192, y: 464, w: 96, h: 112, ...SOL_COULOIR, bande: false },
    { x: 128, y: 560, w: 192, h: 192, base: 0xe9e9e9, ligne: 0xc4c4c4, motif: 'carreaux', pas: 32 },
    { x: 1344, y: 96, w: 128, h: 240, base: 0xdfe3e8, ligne: 0xbfc5cc, motif: 'carreaux', pas: 32 }
  ],

  solides: [
    [900, 424, 148, 28], [164, 330, 32, 40],
    [1344, 150, 128, 20], [1360, 190, 108, 100]
  ],

  entrees: {
    depart: { x: 224, y: 690, dir: 'haut' },
    escalier: { x: 224, y: 680, dir: 'haut' }
  },

  sorties: [{ id: 'bas', x: 128, y: 718, w: 192, h: 32, label: 'v REZ-DE-CHAUSSÉE', vers: 'jv_rdc', entree: 'escalier' }],

  interactifs: [
    {
      id: 'plan_jv_etage',
      x: 450,
      y: 408,
      label: 'Le plan de l’étage',
      action: plan()
    },
    {
      id: 'porte_secretariat',
      x: 592,
      y: 400,
      label: 'La porte C108 - Secrétariat',
      principal: true,
      action: examiner(
        'C108 - Secrétariat',
        'Une porte grise, un numéro, un petit panneau : « Horaires - 8h-16h, sauf le mercredi ». Elle est fermée. Une feuille punaisée à côté rappelle que le Service Psycho-social, lui, reçoit au bâtiment A, deuxième étage.',
        { photo: 'photos/cadets-porte.jpg', couleur: 1 }
      )
    },
    {
      id: 'qr_violentometre',
      x: 690,
      y: 402,
      label: 'L’affiche du violentomètre',
      action: qr('qr_jv_2')
    },
    {
      id: 'violentometre',
      x: 800,
      y: 402,
      label: 'Les affiches de prévention',
      action: examiner(
        'Les affiches',
        'Un thermomètre en couleurs pour mesurer ce qui va, ce qui doit alerter, ce qui doit faire demander de l’aide. C’est étrange de voir à quel point un schéma simple peut mettre des mots sur ce qu’on n’ose pas nommer.',
        { photo: 'photos/violentometre.jpg' }
      )
    },
    {
      id: 'labo_jv',
      x: 1400,
      y: 300,
      label: 'Le labo Jeux Vidéo C104',
      action: examiner(
        'Labo Jeux Vidéo - C104',
        'Une rangée d’ordinateurs éteints, des manettes alignées au cordeau sur l’étagère du fond. Au tableau blanc : « Prototype à rendre vendredi - venez tester entre midi et deux, sans rendez-vous ». Sans rendez-vous. Ça fait du bien de lire ça.'
      )
    },
    {
      id: 'fenetre_jv',
      x: 1400,
      y: 420,
      label: 'La fenêtre sur les toits',
      action: examiner(
        'Les toits de Namur',
        'Depuis ici, les toits de zinc et de briques se touchent presque. Une fresque bleue et blanche sur un pignon d’en face : des lignes qui montent, comme des fils de câbles ou de pensées. Il pleut moins fort.',
        { photo: 'photos/fresque.jpg', couleur: 1 }
      )
    }
  ]
}
