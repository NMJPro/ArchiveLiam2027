import {
  boite, sol, trait, facade, porte, voiture, arbre, lampadaire, banc, flaque, etiquette,
  bandeMur, fenetre, poteau, NOIR, BLANC, COULEURS
} from '../decor'
import { examiner, qr, parler, branche, plan } from '../actions'

/**
 * La place de l'Ecole des Cadets, Namur.
 *
 * D'apres les photos : facades de briques et de pierre jaune, paves mouilles,
 * voitures garees, panneau de sens interdit, la porte cintree de l'ecole des
 * Cadets, le batiment moderne rouge et gris. Trois portes mènent aux trois
 * lieux de la journee : l'immeuble de Liam, l'ecole des Cadets (Jeux Video),
 * le batiment A (Infographie).
 */

const LARGEUR = 1920
const HAUTEUR = 960
const Y_TROTTOIR = 256
const Y_ROUTE = 704

const ARBRES = [
  [240, 520],
  [880, 540],
  [1300, 500],
  [1740, 560]
]
const VOITURES = [
  { x: 120, y: 646, couleur: 0x2b5db8 },
  { x: 400, y: 646, couleur: 0xe9e9ee },
  { x: 720, y: 646, couleur: 0xd8322c },
  { x: 1180, y: 646, couleur: 0x7c8088 },
  { x: 1500, y: 646, couleur: 0xf2c230 },
  { x: 1720, y: 646, couleur: 0x2a2f55 }
]

function dessiner(scene, g) {
  /* ---- au fond : la route du bas et la facade d'en face ---- */
  sol(g, 0, Y_ROUTE, LARGEUR, 144, { base: 0xc9c9cd, ligne: 0x8a8a90, motif: 'asphalte' })
  g.fillStyle(0xe2d7c4, 1).fillRect(0, Y_ROUTE, LARGEUR, 10)
  g.lineStyle(3, NOIR, 1).lineBetween(0, Y_ROUTE + 10, LARGEUR, Y_ROUTE + 10)
  g.lineStyle(4, 0xffffff, 1)
  for (let x = 20; x < LARGEUR; x += 120) g.lineBetween(x, 776, x + 60, 776)
  sol(g, 0, 848, LARGEUR, 112, { base: 0xe2d7c4, ligne: 0xb9a98c, motif: 'pave', pas: 32 })
  bandeMur(g, 0, 848, LARGEUR, 112, { base: 0x2b2020, ligne: 0xd98a6c, alpha: 0.7 })
  etiquette(scene, 960, 905, 'VERS LA PLACE SAINT-AUBAIN  >>', { taille: 9, couleur: '#ffffff', alpha: 0.75 })

  /* ---- les facades, d'ouest en est ---- */
  // Immeuble de Liam : briques rouges, quatre fenetres par etage.
  facade(g, 64, 0, 480, 256, { mur: COULEURS.brique, ligne: 0x8c3a28, fenetres: 5, etages: 3, porteX: 304 })
  porte(g, 272, 188, 64, 68, { fill: 0x3d3d44, cintre: true })
  boite(g, 366, 196, 22, 36, 0xcfcfd4, 2) // interphone
  g.fillStyle(0xffd24a, 1).fillCircle(377, 204, 4)
  etiquette(scene, 304, 176, 'N° 12', { taille: 8, couleur: '#ffffff' })

  // Ruelle noire entre les deux batiments.
  g.fillStyle(0x15151a, 1).fillRect(544, 0, 96, 256)
  g.lineStyle(2, 0xffffff, 0.25)
  for (let y = 16; y < 256; y += 28) g.lineBetween(552, y, 632, y)

  // Ecole des Cadets : pierre jaune, grande porte cintree.
  facade(g, 640, 0, 640, 256, { mur: COULEURS.pierre, ligne: COULEURS.pierreOmbre, fenetres: 8, etages: 3, porteX: 960, toit: 0x4a4a52 })
  boite(g, 920, 170, 80, 86, 0x6b4328, 3)
  g.fillStyle(0x6b4328, 1).fillCircle(960, 178, 40)
  g.lineStyle(3, NOIR, 1).beginPath()
  g.arc(960, 178, 40, Math.PI, 0)
  g.strokePath()
  g.lineStyle(2, NOIR, 1).lineBetween(960, 150, 960, 256)
  g.fillStyle(0x20201c, 1).fillRect(930, 160, 60, 14)
  for (let i = 0; i < 3; i++) boite(g, 908 - i * 6, 246 + i * 0, 104 + i * 12, 10, COULEURS.granit, 2)
  boite(g, 1020, 192, 40, 28, 0xffffff, 2) // plaque HEAJ
  etiquette(scene, 1040, 206, 'HE/AJ', { taille: 7, couleur: '#000000', trait: null, profondeur: 2 })

  // Pont entre les deux ecoles.
  g.fillStyle(0x15151a, 1).fillRect(1280, 0, 64, 256)

  // Batiment A : moderne, gris et rouge.
  g.fillStyle(0xd0d0cc, 1).fillRect(1344, 40, 512, 216)
  g.lineStyle(3, NOIR, 1).strokeRect(1344, 40, 512, 216)
  g.fillStyle(0x4a4a52, 1).fillRect(1344, 14, 512, 26)
  g.lineStyle(3, NOIR, 1).strokeRect(1344, 14, 512, 26)
  boite(g, 1344, 150, 160, 106, COULEURS.rouge)
  boite(g, 1696, 150, 160, 106, COULEURS.rouge)
  for (let i = 0; i < 6; i++) fenetre(g, 1370 + i * 76, 70, 48, 52, { meneaux: 2 })
  boite(g, 1520, 120, 160, 40, 0xffffff, 3)
  etiquette(scene, 1600, 134, 'HE/AJ  BAT. A', { taille: 9, couleur: '#000000', trait: null, profondeur: 2 })
  boite(g, 1560, 186, 80, 70, 0x9fc0d8, 3)
  g.lineStyle(2, NOIR, 1).lineBetween(1600, 186, 1600, 256)
  boite(g, 1544, 252, 112, 8, COULEURS.granit, 2)

  /* ---- sols, marquages ---- */
  // Passage pieton
  g.fillStyle(0xffffff, 1)
  for (let i = 0; i < 8; i++) g.fillRect(1408 + i * 32, 440, 18, 120)
  g.lineStyle(2, NOIR, 0.4)
  for (let i = 0; i < 8; i++) g.strokeRect(1408 + i * 32, 440, 18, 120)
  // Places de parking
  g.lineStyle(3, 0xffffff, 1)
  VOITURES.forEach((v) => {
    g.lineBetween(v.x - 10, 636, v.x - 10, 704)
  })
  ;[
    [480, 470, 110, 34], [1010, 520, 140, 40], [1500, 380, 120, 32], [320, 410, 90, 28], [1120, 610, 100, 30]
  ].forEach(([x, y, w, h]) => flaque(g, x, y, w, h))

  /* ---- mobilier urbain ---- */
  VOITURES.forEach((v) => voiture(g, v.x, v.y, { couleur: v.couleur }))
  ARBRES.forEach(([x, y]) => arbre(g, x, y, 46))
  lampadaire(g, 700, 300)
  // Autocollant du lampadaire
  boite(g, 692, 262, 16, 16, 0xffffff, 2)
  g.fillStyle(NOIR, 1).fillRect(695, 265, 4, 4).fillRect(701, 265, 4, 4).fillRect(695, 271, 4, 4).fillRect(701, 271, 4, 4)

  // Boite aux lettres
  poteau(g, 1200, 420, 0x555555, 34)
  boite(g, 1184, 394, 32, 34, COULEURS.jaune, 3)
  g.fillStyle(NOIR, 1).fillRect(1190, 404, 20, 4)
  boite(g, 1192, 412, 10, 10, 0xffffff, 1)

  // Panneau de sens interdit
  g.fillStyle(0x666666, 1).fillRect(557, 520, 6, 70)
  g.fillStyle(COULEURS.rouge, 1).fillCircle(560, 508, 18)
  g.lineStyle(3, NOIR, 1).strokeCircle(560, 508, 18)
  g.fillStyle(0xffffff, 1).fillRect(548, 503, 24, 9)

  // Banc, pres de l'immeuble
  banc(g, 780, 322, 120, 30)

  // Plan du quartier, contre la facade
  boite(g, 1040, 262, 100, 52, 0xffffff, 3)
  boite(g, 1046, 268, 88, 40, 0xcfe8d2, 2)
  g.lineStyle(2, NOIR, 1).lineBetween(1052, 290, 1128, 276).lineBetween(1070, 270, 1096, 306)
  g.fillStyle(COULEURS.rouge, 1).fillCircle(1096, 290, 4)
  boite(g, 1036, 314, 8, 14, NOIR, 1)
  boite(g, 1136, 314, 8, 14, NOIR, 1)

  // Poubelles
  g.fillStyle(0xd8322c, 1)
  ;[[1640, 312], [1668, 312]].forEach(([x, y]) => {
    boite(g, x, y, 24, 28, 0x3b6fb6, 2)
  })
}

const arbres = ARBRES.map(([x, y]) => [x - 20, y + 14, 40, 46])
const voitures = VOITURES.map((v) => [v.x, v.y, 120, 54])

export default {
  dessiner,
  id: 'rue',
  nom: 'La place des Cadets',
  sous: 'Jeudi · 7h40 · la pluie vient de s’arrêter',
  largeur: LARGEUR,
  hauteur: HAUTEUR,
  fond: 0x15151a,
  ambiance: 'rue',
  pluie: 0.4,
  sansBandes: true,
  ombre: (s) => 0.03 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 64, y: Y_TROTTOIR, w: 1792, h: 112, base: 0xe2d7c4, ligne: 0xb9a98c, motif: 'pave', pas: 32 },
    { x: 64, y: 368, w: 1792, h: 336, base: 0xd9d9de, ligne: 0x9a9aa0, motif: 'asphalte' }
  ],

  solides: [
    ...arbres,
    ...voitures,
    [694, 292, 14, 14], // lampadaire
    [1184, 394, 32, 34], // boite aux lettres
    [554, 520, 12, 70], // panneau
    [780, 322, 120, 30], // banc
    [1040, 262, 100, 52], // plan
    [1640, 312, 52, 28] // poubelles
  ],

  entrees: {
    depart: { x: 304, y: 316, dir: 'bas' },
    immeuble: { x: 304, y: 318, dir: 'bas' },
    cadets: { x: 960, y: 318, dir: 'bas' },
    infoA: { x: 1600, y: 318, dir: 'bas' }
  },

  arrivee: (scene, s) => s.poserFlag('sorti_immeuble'),

  sorties: [
    { id: 'immeuble', x: 272, y: 232, w: 64, h: 40, label: '^ CHEZ LIAM', vers: 'studio', entree: 'porte' },
    { id: 'cadets', x: 928, y: 232, w: 64, h: 40, label: '^ ÉCOLE DES CADETS', vers: 'jv_rdc', entree: 'rue' },
    { id: 'infoA', x: 1568, y: 232, w: 64, h: 40, label: '^ BÂTIMENT A', vers: 'info_rdc', entree: 'rue' }
  ],

  interactifs: [
    {
      id: 'interphone',
      x: 377,
      y: 292,
      label: 'L’interphone',
      action: examiner(
        'L’interphone',
        'Douze noms, dont deux que vous ne connaissez pas. Le vôtre est écrit au marqueur sur un morceau de scotch : « LIAM ». C’est la première fois que vous le relisez depuis septembre.',
        { photo: 'photos/interphone.jpg', couleur: 1, son: 'sonnette' }
      )
    },
    {
      id: 'plaque',
      x: 1040,
      y: 292,
      label: 'La plaque de l’école',
      action: examiner(
        'École des Cadets',
        'Une grande porte cintrée, en bois. À côté, une plaque : HE/AJ. Hier encore, vous l’auriez longée sans lever les yeux.',
        { photo: 'photos/cadets-porte.jpg' }
      )
    },
    {
      id: 'batA',
      x: 1600,
      y: 292,
      label: 'Bâtiment A - l’entrée',
      action: examiner(
        'Bâtiment A',
        'Industries créatives et numériques. Le rouge de la façade est la seule chose vive de toute la place, quand il pleut.',
        { photo: 'photos/bat-a-entree.jpg' }
      )
    },
    {
      id: 'voiture_bleue',
      x: 180,
      y: 640,
      label: 'Une voiture bleue',
      action: examiner(
        'Une voiture bleue',
        'Garée en biais, comme depuis des semaines. Quelqu’un a laissé une feuille morte sur l’essuie-glace. Elle attend le même propriétaire que vous attendez votre énergie.',
        { photo: 'photos/rue-voiture.jpg' }
      )
    },
    {
      id: 'sens_interdit',
      x: 560,
      y: 598,
      label: 'Sens interdit',
      action: examiner(
        'Sens interdit',
        'Un panneau, un virage, des arbres trempés. La place est calme. C’est étrange : vous ne l’aviez jamais vue sans fenêtre devant.',
        { photo: 'photos/rue-sens-interdit.jpg', couleur: 1 }
      )
    },
    {
      id: 'place_pave',
      x: 880,
      y: 616,
      label: 'La place, sous la pluie',
      action: examiner(
        'La place',
        'Les pavés brillent. Au bout de la rue, les façades de briques font un mur chaud, presque rassurant.',
        { photo: 'photos/rue-place.jpg' }
      )
    },
    {
      id: 'qr_lampadaire',
      x: 700,
      y: 330,
      label: 'Un autocollant, sur le lampadaire',
      action: qr('qr_rue_1')
    },
    {
      id: 'qr_boite',
      x: 1200,
      y: 450,
      label: 'Un QR-code sur la boîte aux lettres',
      action: qr('qr_rue_2')
    },
    {
      id: 'plan_quartier',
      x: 1090,
      y: 340,
      label: 'Le plan du quartier',
      action: plan()
    },
    {
      id: 'banc',
      x: 840,
      y: 372,
      label: 'Le banc - appeler Clara',
      principal: true,
      action: branche('D', {
        si: (s) => s.flags.deux_branches,
        refus: {
          titre: 'Le banc',
          corps:
            'Le banc est mouillé. Votre téléphone reste silencieux. Vous n’avez pas encore grand-chose à raconter à Clara : passez d’abord voir un peu de monde - deux rencontres suffiront.'
        }
      })
    },
    {
      id: 'chat',
      x: 1130,
      y: 676,
      texture: 'chat',
      echelle: 3,
      label: 'Un chat noir, sous une voiture',
      si: (s) => s.flags.voisine_parle && !s.flags.chat_trouve,
      action: examiner(
        'Mitaine',
        'Il vous regarde, indifférent, puis monte dans vos bras comme si c’était prévu. Un chat noir, un collier rouge, un ronronnement de moteur de frigo. Vous avez presque oublié ce que ça fait, un poids vivant contre le torse.',
        { flag: 'chat_trouve' }
      )
    }
  ],

  pnj: [
    {
      id: 'lambert',
      x: 520,
      y: 330,
      label: 'Mme Lambert, la voisine',
      apparence: { cheveux: '#d6d6d6', haut: '#8a4fa8', longs: true },
      action: parler('Mme Lambert', (s) => {
        if (s.flags.chat_rendu)
          return {
            corps:
              'Il dort sur mes genoux depuis une heure. Vous avez bonne mine ce matin, Liam. Mieux qu’hier, je veux dire. Enfin - je ne dis rien.'
          }
        if (s.flags.chat_trouve)
          return {
            corps: 'Mitaine ! Oh, mon vilain ! … Merci, Liam. Vraiment. Passez prendre un café un de ces jours.',
            badge: 'Quête accomplie',
            apres: (j) => j.poserFlag('chat_rendu')
          }
        if (s.flags.voisine_parle)
          return { corps: 'Toujours rien ? Regardez près des voitures garées, il adore s’y cacher quand il pleut.' }
        return {
          corps:
            'Liam ? Vous n’auriez pas vu Mitaine ? Un chat noir avec un collier rouge. Il a filé ce matin quand j’ai ouvert la porte. Il ne va jamais loin, mais je n’ai plus les jambes pour chercher.',
          apres: (j) => j.poserFlag('voisine_parle')
        }
      })
    }
  ],

  marcheurs: [
    {
      id: 'passant1',
      apparence: { cheveux: '#3a2a1a', haut: '#d8322c' },
      chemin: [[120, 300], [1780, 300]],
      aller_retour: true,
      vitesse: 38
    },
    {
      id: 'passant2',
      apparence: { cheveux: '#e4cd8c', haut: '#2b5db8', longs: true },
      chemin: [[1780, 420], [1000, 420], [1000, 596], [1780, 596]],
      vitesse: 44
    },
    {
      id: 'passant3',
      apparence: { cheveux: '#111111', haut: '#f2c230' },
      chemin: [[300, 596], [300, 440], [640, 440], [640, 596]],
      vitesse: 34
    }
  ],

  vehicules: [
    { y: 742, sens: 1, vitesse: 170, delai: [5000, 11000] },
    { y: 806, sens: -1, vitesse: 135, delai: [6000, 13000] }
  ]
}
