import {
  boite, trait, table, chaise, plante, casiers, escalier, affiche, etiquette, poteau,
  fenetre, NOIR, BLANC, COULEURS
} from '../decor'
import { examiner, qr, branche, plan, refuser } from '../actions'
import { useGame } from '../../store/useGame'

/**
 * Ecole Infographie - batiment A, rez-de-chaussee.
 *
 * D'apres les photos : le hall rouge a l'affichage sauvage, le long couloir
 * beige a la ligne rouge au sol, la cour aux tables de pique-nique et aux
 * poteaux oranges, l'escalier, et l'atelier de dessin.
 *
 *   hall (sud-ouest) -- couloir (milieu) -- cour (sud-est)
 *                           |  atelier (nord-ouest)  |  escalier (nord-est)
 */

const SOL_HALL = { base: 0xe9dfce, ligne: 0xa89c86, motif: 'dalles', pas: 64 }
const SOL_COULOIR = { base: 0xf3e6bf, ligne: 0xd8c898, motif: 'carreaux', pas: 32 }
const SOL_COUR = { base: 0xd4d4d0, ligne: 0x9a9a96, motif: 'dalles', pas: 64 }
const SOL_ATELIER = { base: 0xf0dcc0, ligne: 0xc9ad84, motif: 'parquet', pas: 64 }
const SOL_ESCALIER = { base: 0xe6e6e6, ligne: 0xc4c4c4, motif: 'carreaux', pas: 32 }

function dessiner(scene, g) {
  /* ---- couloir : la ligne rouge et les casiers ---- */
  g.fillStyle(COULEURS.rouge, 1).fillRect(136, 492, 1328, 6)
  casiers(g, 160, 346, 7, { couleur: 0xc9d4dc, w: 28, h: 70 })
  casiers(g, 480, 346, 12, { couleur: 0xc9d4dc, w: 28, h: 70 })
  casiers(g, 816, 346, 9, { couleur: 0x6fa7d6, w: 28, h: 70 })
  // Le casier 214, repere par un autocollant orange
  boite(g, 704, 346, 28, 70, COULEURS.orange, 2)
  g.fillStyle(NOIR, 1).fillRect(710, 354, 16, 3).fillRect(710, 360, 16, 3).fillRect(722, 388, 3, 12)
  etiquette(scene, 718, 336, '214', { taille: 8, couleur: '#ffd24a' })

  // Rack de brochures
  boite(g, 1100, 352, 70, 64, 0xb9c0c7, 2)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const c = [COULEURS.rouge, COULEURS.turquoise, COULEURS.jaune, COULEURS.vert, COULEURS.orange, COULEURS.bleu][i + j * 3]
      boite(g, 1106 + i * 20, 358 + j * 28, 16, 22, c, 1)
    }

  // Chaises d'attente, le long du couloir (cf. photo)
  for (let i = 0; i < 4; i++) chaise(g, 1364 + i * 26, 424, 24, COULEURS.bleu)

  // Panneaux de sens
  etiquette(scene, 416, 452, 'ATELIER ^', { taille: 8, couleur: '#a8350f' })
  etiquette(scene, 416, 536, 'HALL v', { taille: 8, couleur: '#a8350f' })
  etiquette(scene, 1280, 452, 'ESCALIER ^', { taille: 8, couleur: '#a8350f' })
  etiquette(scene, 1280, 536, 'COUR v', { taille: 8, couleur: '#a8350f' })

  /* ---- hall d'accueil : rouge, affichage sauvage ---- */
  // mur d'affiches
  const nuances = [COULEURS.rouge, 0xffffff, COULEURS.jaune, COULEURS.turquoise, 0x111111, COULEURS.orange, 0xff5ea8, COULEURS.vert]
  for (let i = 0; i < 17; i++) {
    const c = nuances[i % nuances.length]
    boite(g, 144 + i * 38, 598 + ((i * 7) % 3) * 6, 32, 34, c, 2)
    g.fillStyle(c === 0xffffff ? NOIR : BLANC, 0.85).fillRect(150 + i * 38, 608 + ((i * 7) % 3) * 6, 18, 3)
  }
  // plan mural
  boite(g, 676, 598, 84, 38, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(682, 604, 72, 26)
  g.lineStyle(2, NOIR, 1).lineBetween(688, 622, 742, 610).lineBetween(716, 606, 716, 628)
  // vitrine rouge
  boite(g, 600, 756, 150, 160, COULEURS.rouge)
  boite(g, 612, 770, 126, 60, 0xf6f1e4, 2)
  boite(g, 612, 842, 126, 60, 0xf6f1e4, 2)
  // table + chaises + etudiants assis
  table(g, 208, 768, 140, 70, 0xffffff)
  ;[[220, 744], [270, 744], [320, 744], [220, 842], [270, 842], [320, 842]].forEach(([x, y]) => chaise(g, x, y, 26, 0x222222))
  table(g, 420, 820, 100, 56, 0xffffff)
  // banc en pierre a l'entree
  boite(g, 144, 900, 120, 36, 0x777777, 3)
  plante(g, 176, 686, 20)
  plante(g, 730, 700, 20)
  // la porte vitree, vers la place
  boite(g, 384, 960, 128, 48, 0x9fc0d8, 3)
  g.lineStyle(3, NOIR, 1).lineBetween(448, 960, 448, 1008)
  boite(g, 364, 960, 20, 48, COULEURS.rouge, 2)
  boite(g, 512, 960, 20, 48, COULEURS.rouge, 2)
  etiquette(scene, 448, 984, 'SORTIE', { taille: 7, couleur: '#000000', trait: null, profondeur: 2 })
  // tapis
  g.fillStyle(0x7a2020, 0.5).fillRect(368, 850, 160, 80)
  g.lineStyle(2, NOIR, 0.5).strokeRect(368, 850, 160, 80)

  /* ---- cour : tables de pique-nique, poteaux oranges, vegetation ---- */
  ;[[1010, 724], [1250, 804]].forEach(([x, y]) => {
    boite(g, x, y, 140, 52, 0xc79a5d, 3)
    boite(g, x - 8, y - 22, 156, 18, 0xa9793f, 2)
    boite(g, x - 8, y + 56, 156, 18, 0xa9793f, 2)
  })
  // Autocollant QR sur la premiere table : le point d'interet 'qr_table'
  // pretendait deja scanner un code ici (meme position, 1080/810), mais rien
  // ne le montrait a l'ecran.
  boite(g, 1064, 794, 32, 32, 0xffffff, 2)
  scene.add.image(1080, 810, 'qr').setDisplaySize(22, 22).setDepth(2)
  for (let i = 0; i < 5; i++) poteau(g, 1000 + i * 100, 652, i % 2 ? COULEURS.orange : COULEURS.bleu, 44)
  plante(g, 1440, 680, 22)
  plante(g, 1440, 930, 22)
  g.fillStyle(0x2f6d36, 0.9).fillRect(944, 660, 12, 280)
  g.lineStyle(3, NOIR, 1).strokeRect(944, 660, 12, 280)

  /* ---- atelier ---- */
  // grandes tables de dessin
  boite(g, 176, 176, 150, 70, 0xe9d8b8)
  boite(g, 470, 216, 130, 56, 0xe9d8b8)
  ;[[190, 150], [240, 150], [190, 252], [240, 252]].forEach(([x, y]) => chaise(g, x, y, 24, 0x555555))
  // papiers sur les tables
  g.fillStyle(0xffffff, 1)
  g.fillRect(190, 186, 40, 28).fillRect(250, 192, 36, 26).fillRect(486, 226, 44, 28)
  g.lineStyle(2, NOIR, 1)
  g.lineBetween(194, 194, 224, 194).lineBetween(194, 202, 218, 202).lineBetween(490, 234, 524, 234)
  // bureau de la prof + tiroir
  boite(g, 560, 112, 130, 56, 0xc79a5d)
  g.lineStyle(2, NOIR, 1).lineBetween(560, 140, 690, 140)
  g.fillStyle(NOIR, 1).fillRect(618, 152, 14, 4)
  // chevalets
  boite(g, 140, 112, 26, 34, 0xffffff, 2)
  boite(g, 172, 114, 26, 32, COULEURS.jaune, 2)
  // affiche QR
  boite(g, 612, 52, 56, 42, 0xffffff, 2)
  scene.add.image(640, 73, 'qr').setDisplaySize(28, 28).setDepth(2)
  // fenetres du mur
  fenetre(g, 160, 60, 80, 30, { meneaux: 2 })
  fenetre(g, 440, 60, 80, 30, { meneaux: 2 })

  /* ---- escalier ---- */
  escalier(g, 1216, 112, 128, 176, { montant: true })
  fenetre(g, 1120, 62, 60, 30, { meneaux: 2 })
  fenetre(g, 1380, 62, 60, 30, { meneaux: 2 })
}

export default {
  dessiner,
  id: 'info_rdc',
  nom: 'Bâtiment A - rez-de-chaussée',
  sous: 'Industries créatives & numériques',
  largeur: 1600,
  hauteur: 1056,
  ambiance: 'ecole',
  ombre: (s) => 0.04 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 128, y: 640, w: 640, h: 320, ...SOL_HALL, mur: { base: COULEURS.rouge, ligne: 0xffffff, alpha: 0.25 } },
    { x: 352, y: 544, w: 128, h: 112, ...SOL_COULOIR, bande: false },
    { x: 128, y: 416, w: 1344, h: 160, ...SOL_COULOIR, mur: { base: 0x2b2b30, ligne: 0xf3e6bf, alpha: 0.35 } },
    { x: 1216, y: 544, w: 128, h: 112, ...SOL_COUR, bande: false },
    { x: 960, y: 640, w: 512, h: 320, ...SOL_COUR, mur: { base: 0x3a2a24, ligne: 0xd98a6c, alpha: 0.7 } },
    { x: 352, y: 304, w: 128, h: 128, ...SOL_COULOIR, bande: false },
    { x: 128, y: 96, w: 576, h: 224, ...SOL_ATELIER },
    { x: 1216, y: 304, w: 128, h: 128, ...SOL_COULOIR, bande: false },
    { x: 1088, y: 96, w: 384, h: 224, ...SOL_ESCALIER }
  ],

  solides: [
    [208, 768, 140, 70], [220, 744, 26, 26], [270, 744, 26, 26], [320, 744, 26, 26], // table hall
    [420, 820, 100, 56], // table basse
    [600, 756, 150, 160], // vitrine
    [144, 900, 120, 36], // banc
    [160, 666, 32, 40], [714, 684, 32, 40], // plantes
    [1002, 702, 156, 100], [1242, 782, 156, 100], // tables pique-nique
    [1424, 660, 32, 40], [1424, 910, 32, 40],
    [944, 660, 12, 280], // liane murale (son bloc trainait a 1362,740 : un
    // reste de mur invisible flottant pres des tables de pique-nique, sans
    // rien a l'ecran pour l'expliquer - deplace ici, sur le vrai dessin)
    [176, 176, 150, 70], [470, 216, 130, 56], [560, 112, 130, 56], // atelier
    [140, 112, 26, 34], [172, 114, 26, 32], // chevalets
    [1100, 400, 70, 16], // rack
    [1360, 420, 108, 30] // chaises d'attente (hors du passage vers l'escalier)
  ],

  entrees: {
    depart: { x: 448, y: 900, dir: 'haut' },
    rue: { x: 448, y: 896, dir: 'haut' },
    escalier: { x: 1280, y: 180, dir: 'bas' }
  },

  sorties: [
    { id: 'rue', x: 384, y: 934, w: 128, h: 30, label: 'v LA PLACE', vers: 'rue', entree: 'infoA' },
    { id: 'etage', x: 1216, y: 100, w: 128, h: 36, label: '^ ÉTAGE', vers: 'info_etage', entree: 'escalier' }
  ],

  interactifs: [
    /* hall */
    {
      id: 'plan_hall',
      x: 718,
      y: 666,
      label: 'Le plan du bâtiment',
      action: plan()
    },
    {
      id: 'affiches',
      x: 400,
      y: 664,
      label: 'Le mur d’affiches',
      action: examiner(
        'Le mur d’affiches',
        'Concerts, rendus, soirées, objets perdus. Des dizaines de gens qui se parlent à travers du papier. Vous cherchez la vôtre - celle du portfolio de septembre. Elle y est encore, un coin décollé.',
        { photo: 'photos/hall-affiches.jpg', couleur: 1 }
      )
    },
    {
      id: 'vitrine',
      x: 675,
      y: 936,
      label: 'La vitrine',
      action: examiner(
        'La vitrine',
        'Des figurines en terre, des projets de première année, une maquette de bibliothèque qui penche. Quelqu’un a écrit « merci à toustes » sur un post-it, à l’intérieur du verre.'
      )
    },
    {
      id: 'entree_vitree',
      x: 448,
      y: 934,
      label: 'La porte vitrée',
      action: examiner(
        'La porte du bâtiment A',
        'Par temps de pluie, les vitres rouges font un petit abri. Vous n’y êtes jamais entré en retard sans y penser dix minutes avant.',
        { photo: 'photos/bat-a-entree.jpg' }
      )
    },
    {
      id: 'porte_orange',
      x: 180,
      y: 780,
      label: 'Une porte orange',
      action: examiner(
        'Services de la vie étudiante',
        'Une porte orange, une affichette colorée : bien-être, aides, accompagnement. Les couleurs sont presque joyeuses. Presque.',
        { photo: 'photos/porte-orange.jpg' }
      )
    },

    /* couloir */
    {
      id: 'couloir',
      x: 640,
      y: 536,
      label: 'Le long couloir',
      action: examiner(
        'Le couloir',
        'Quarante mètres de carrelage beige et une ligne rouge qui ne s’arrête jamais. En semaine, il y a toujours quelqu’un au bout. Aujourd’hui, presque personne.',
        { photo: 'photos/couloir-beige.jpg', couleur: 1 }
      )
    },
    {
      id: 'casiers',
      x: 960,
      y: 446,
      label: 'Les casiers',
      action: examiner(
        'Les casiers',
        'Des numéros, des autocollants, des cadenas. Un seul est orange : le 214. Le vôtre. Un post-it dans votre poche le confirme.',
        { photo: 'photos/couloir-casiers.jpg' }
      )
    },
    {
      id: 'casier_214',
      x: 718,
      y: 446,
      label: 'Le casier 214',
      action: (sc, it) => {
        if (!useGame.getState().flags.cle_casier)
          return refuser('Casier 214', 'Fermé à clé. Vous avez mémorisé le chiffre, mais pas la clé. Elle est quelque part dans l’atelier, d’après le post-it.')()
        return examiner(
          'Casier 214',
          'À l’intérieur, une enveloppe à votre nom, de votre propre écriture. Septembre : « Si tu lis ça, c’est que tu as tenu jusqu’ici. Ce n’est pas rien. Ne te juge pas sur ce que tu n’as pas fait. »',
          { flag: 'casier_ouvert' }
        )(sc, it)
      }
    },
    {
      id: 'qr_brochures',
      x: 1135,
      y: 440,
      label: 'Un QR-code sur le rack de brochures',
      action: qr('qr_info_1')
    },

    /* cour */
    {
      id: 'cour',
      x: 1400,
      y: 720,
      label: 'La cour',
      action: examiner(
        'La cour',
        'Un bout d’extérieur au milieu du bâtiment. Du lierre, des tables, le bruit étouffé des gens qui mangent dehors même quand il fait froid.',
        { photo: 'photos/cour.jpg', couleur: 1 }
      )
    },
    {
      id: 'preau',
      x: 1000,
      y: 690,
      label: 'Le préau aux poteaux de couleur',
      action: examiner(
        'Le préau',
        'Des poteaux bleus, des poteaux oranges. Quelqu’un a voulu mettre de la couleur sous un toit gris. Ça marche, un peu, quand on lève les yeux.',
        { photo: 'photos/preau.jpg' }
      )
    },
    {
      id: 'qr_table',
      x: 1080,
      y: 810,
      label: 'Un QR-code sur la table de pique-nique',
      action: qr('qr_info_2')
    },

    /* atelier */
    {
      id: 'tiroir',
      x: 625,
      y: 186,
      label: 'Le tiroir du bureau',
      action: examiner(
        'Le tiroir',
        'Des gommes, des cutters, une clé plate avec une étiquette : « 214 ». Vous la glissez dans votre poche.',
        { flag: 'cle_casier' }
      )
    },
    {
      id: 'qr_atelier',
      x: 640,
      y: 110,
      label: 'Un QR-code sur le mur de l’atelier',
      action: qr('qr_info_3')
    },
    {
      id: 'tables_dessin',
      x: 250,
      y: 270,
      label: 'Les tables à dessin',
      action: examiner(
        'Les tables à dessin',
        'Des planches en cours, des fusains oubliés, la trace d’un coude sur une feuille. Ça sent le café froid et le papier. Ça sent comme dans votre carnet.'
      )
    },
    /* escalier */
    {
      id: 'escalier_sombre',
      x: 1130,
      y: 250,
      label: 'La cage d’escalier',
      action: examiner(
        'L’escalier',
        'Rampe noire, marches usées, le même néon depuis toujours. Au deuxième, un Service Psycho-social, un Service Social et un Service Inclusif partagent le même couloir. Vous le savez. Vous y êtes passé trois fois cette semaine sans ralentir.',
        { photo: 'photos/escalier-sombre.jpg' }
      )
    }
  ],

  pnj: [
    {
      id: 'vinck_pnj',
      x: 410,
      y: 150,
      dir: 'bas',
      label: 'Mme Vinck - l’atelier',
      principal: true,
      apparence: { cheveux: '#b5b5b5', haut: '#d8322c', longs: true },
      action: branche('C', {
        deja: {
          titre: 'Mme Vinck',
          corps: 'Un trait par jour. Je ne dirai rien à personne. Je corrigerai juste les planches des autres en attendant.',
          photo: 'personnages/prof-1.png',
          legende: 'Mme Vinck'
        }
      })
    }
  ]
}
