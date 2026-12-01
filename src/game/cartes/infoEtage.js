import { boite, trait, table, chaise, plante, escalier, enseigne, etiquette, soubassement, fenetre, NOIR, BLANC, COULEURS } from '../decor'
import { examiner, branche, plan, parler } from '../actions'

/**
 * Ecole Infographie - batiment A, etage.
 * Le couloir des services : Service Inclusif, Service Social, auditoire.
 * (Photos : panneaux rouges « Service Social / Service Inclusif / Auditoire C230 »,
 * carrelage brun, fenetre sur les toits de Namur.)
 */

const SOL_COULOIR = { base: 0xf3e6bf, ligne: 0xd8c898, motif: 'carreaux', pas: 32 }
const SOL_BUREAU = { base: 0xefe0c8, ligne: 0xc9ad84, motif: 'parquet', pas: 64 }

function dessiner(scene, g) {
  // Soubassement brun le long de la bande de mur du couloir
  ;[[128, 592], [688, 1008], [1104, 1328], [1424, 1472]].forEach(([a, b]) => soubassement(g, a, 296, b - a, 24))

  // Panneaux rouges : l'ossature visuelle du couloir (cf. photo)
  enseigne(scene, g, 464, 276, 112, 38, 'SERVICE\nINCLUSIF', { fond: COULEURS.rouge, taille: 7 })
  enseigne(scene, g, 880, 276, 112, 38, 'SERVICE\nSOCIAL', { fond: COULEURS.rouge, taille: 7 })
  enseigne(scene, g, 1168, 276, 148, 38, 'AUDITOIRE C230\n2e ETAGE', { fond: COULEURS.rouge, taille: 6 })
  etiquette(scene, 624, 454, 'C217', { taille: 8, couleur: '#a8350f' })

  // Fenetre au bout du couloir : le toit de Namur sous la pluie
  fenetre(g, 1432, 278, 26, 32, { vitre: 0xbcd6ea, meneaux: 1 })

  // Plan mural
  boite(g, 232, 276, 90, 38, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(238, 281, 78, 28)
  g.lineStyle(2, NOIR, 1).lineBetween(244, 303, 304, 288).lineBetween(276, 283, 276, 307)

  // Bancs d'attente
  for (let i = 0; i < 3; i++) chaise(g, 900 + i * 40, 428, 28, COULEURS.bleu)

  /* ---- Service Inclusif ---- */
  boite(g, 520, 112, 140, 50, 0xc79a5d) // bureau
  g.fillStyle(NOIR, 1).fillRect(580, 126, 36, 6)
  boite(g, 504, 210, 80, 52, COULEURS.turquoise) // canape
  boite(g, 504, 190, 80, 20, 0x1d8b85, 2)
  boite(g, 628, 214, 46, 46, 0xe9d8b8) // table basse
  g.fillStyle(0xffffff, 1).fillCircle(650, 236, 11)
  g.lineStyle(3, NOIR, 1).strokeCircle(650, 236, 11) // tasse
  plante(g, 760, 140, 20)
  boite(g, 700, 112, 60, 8, COULEURS.rouge, 1)
  g.fillStyle(0xf2c230, 1).fillRect(706, 60, 26, 26)
  g.lineStyle(3, NOIR, 1).strokeRect(706, 60, 26, 26)
  fenetre(g, 540, 56, 90, 30, { meneaux: 2 })

  /* ---- Service Social ---- */
  boite(g, 930, 112, 140, 50, 0xc79a5d)
  boite(g, 1080, 112, 80, 60, 0xe9ecef) // classeurs
  g.lineStyle(2, NOIR, 1).lineBetween(1080, 132, 1160, 132).lineBetween(1080, 152, 1160, 152)
  boite(g, 940, 214, 90, 40, COULEURS.orange)
  plante(g, 1190, 150, 20)
  fenetre(g, 980, 56, 90, 30, { meneaux: 2 })

  /* ---- Auditoire ---- */
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) boite(g, 1304 + c * 36, 160 + r * 38, 28, 26, 0x555555, 2)
  boite(g, 1300, 108, 148, 24, 0x222222, 3)

  /* ---- escalier ---- */
  escalier(g, 160, 580, 128, 156, { montant: false })
  etiquette(scene, 224, 760, 'v REZ-DE-CHAUSSÉE', { taille: 7, couleur: '#a8350f' })
}

export default {
  dessiner,
  id: 'info_etage',
  nom: 'Bâtiment A - 2e étage',
  sous: 'Services aux étudiants',
  largeur: 1600,
  hauteur: 832,
  ambiance: 'ecole',
  ombre: (s) => 0.04 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 128, y: 320, w: 1344, h: 160, ...SOL_COULOIR, mur: { base: 0x2b2b30, ligne: 0xf3e6bf, alpha: 0.35 } },
    { x: 480, y: 96, w: 320, h: 192, ...SOL_BUREAU },
    { x: 592, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 896, y: 96, w: 320, h: 192, ...SOL_BUREAU },
    { x: 1008, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 1280, y: 96, w: 192, h: 192, base: 0xdfe3e8, ligne: 0xbfc5cc, motif: 'carreaux', pas: 32 },
    { x: 1328, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 192, y: 464, w: 96, h: 112, ...SOL_COULOIR, bande: false },
    { x: 128, y: 560, w: 192, h: 192, base: 0xe6e6e6, ligne: 0xc4c4c4, motif: 'carreaux', pas: 32 }
  ],

  solides: [
    [520, 112, 140, 50], [504, 190, 80, 72], [628, 214, 46, 46], [754, 124, 24, 36], // service inclusif
    [930, 112, 140, 50], [1080, 112, 80, 60], [940, 214, 90, 40], [1176, 130, 28, 36],
    [1304, 160, 144, 114], [1300, 108, 148, 24],
    [900, 428, 120, 28] // bancs
  ],

  entrees: {
    depart: { x: 224, y: 690, dir: 'haut' },
    escalier: { x: 224, y: 680, dir: 'haut' }
  },

  sorties: [{ id: 'bas', x: 128, y: 718, w: 192, h: 32, label: 'v REZ-DE-CHAUSSÉE', vers: 'info_rdc', entree: 'escalier' }],

  interactifs: [
    {
      id: 'plan_etage',
      x: 277,
      y: 408,
      label: 'Le plan de l’étage',
      action: plan()
    },
    {
      id: 'panneaux',
      x: 410,
      y: 408,
      label: 'Les panneaux rouges',
      action: examiner(
        'Les panneaux rouges',
        'Service Social. Service Inclusif. Auditoire. Trois mots, trois flèches. La signalétique a pensé à tout, sauf à ceux qui ne savent pas par laquelle commencer.',
        { photo: 'photos/panneaux-rouges.jpg', couleur: 1 }
      )
    },
    {
      id: 'service_social',
      x: 1010,
      y: 190,
      label: 'Le Service Social',
      action: examiner(
        'Le Service Social',
        'Des classeurs, une plante, un tabouret orange. Personne à cette heure. Sur le bureau, un panneau : « Sur rendez-vous, ou sans, si c’est urgent ».'
      )
    },
    {
      id: 'auditoire',
      x: 1376,
      y: 220,
      label: 'L’auditoire C230',
      action: examiner(
        'Auditoire C230',
        'Des rangées de sièges rabattables, un tableau blanc effacé à moitié. Le cours de 8h30 a été annulé. Ça arrive. Personne ne vous a prévenu, personne ne vous manquera.'
      )
    },
    {
      id: 'fenetre_etage',
      x: 1410,
      y: 410,
      label: 'La fenêtre, au bout du couloir',
      action: examiner(
        'La fenêtre',
        'La ville s’étale sous la pluie : les toits, les grues, une fumée blanche. Vous vous voyez dans la vitre - capuche, épaules voûtées - et vous vous trouvez moins invisible que d’habitude.',
        { photo: 'photos/fenetre-capuche.jpg', couleur: 1 }
      )
    }
  ],

  pnj: [
    {
      id: 'hanna',
      x: 690,
      y: 190,
      dir: 'bas',
      label: 'Le conseiller - Service Inclusif',
      apparence: { cheveux: '#5a3a28', haut: '#1aa6a0', longs: true },
      action: branche('A', {
        deja: {
          titre: 'Le conseiller',
          corps: 'Ça va ? Je suis là jeudi. Et le reste de la semaine aussi, si tu changes d’avis. La porte reste ouverte.'
        }
      })
    }
  ]
}
