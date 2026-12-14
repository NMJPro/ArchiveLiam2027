import { useGame } from '../../store/useGame'
import { sfx } from '../../audio/sfx'
import {
  boite, trait, table, chaise, plante, distributeur, borneArcade, escalier, affiche,
  etiquette, soubassement, fenetre, casiers, enseigne, NOIR, BLANC, COULEURS
} from '../decor'
import { examiner, qr, branche, plan, arcade, refuser } from '../actions'

/**
 * Ecole des Cadets (Jeux Video) - rez-de-chaussee.
 *
 * D'apres les photos : le hall turquoise aux soubassements de carrelage brun,
 * les distributeurs, l'escalier carrele, le couloir du fond. On y ajoute
 * une borne d'arcade, la salle des machines, le club de jeu, et - tout au
 * fond du couloir - la porte du sous-sol.
 */

const SOL_HALL = { base: 0xf5f1e6, ligne: 0xd6d0bf, motif: 'carreaux', pas: 48 }
const SOL_COULOIR = { base: 0xf1ead3, ligne: 0xd4c9a4, motif: 'carreaux', pas: 32 }
const MUR_TURQUOISE = { base: COULEURS.turquoise, ligne: 0xffffff, alpha: 0.28 }

function dessiner(scene, g) {
  /* ---- hall d'entree ---- */
  soubassement(g, 128, 612, 672, 28)
  // affiche / QR du hall
  boite(g, 296, 600, 56, 36, 0xffffff, 2)
  scene.add.image(324, 618, 'qr').setDisplaySize(26, 26).setDepth(2)
  // plan mural
  boite(g, 160, 598, 92, 38, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(166, 603, 80, 28)
  g.lineStyle(2, NOIR, 1).lineBetween(172, 625, 232, 610).lineBetween(204, 605, 204, 629)
  // distributeurs
  distributeur(g, 680, 596, { couleur: 0x3b6fb6 })
  distributeur(g, 738, 596, { couleur: 0x222222 })
  // bornes d'arcade
  borneArcade(g, 520, 660)
  borneArcade(g, 584, 660)
  // coin detente
  table(g, 200, 780, 130, 64, 0xffffff)
  ;[[210, 752], [260, 752], [210, 850], [260, 850]].forEach(([x, y]) => chaise(g, x, y, 26, COULEURS.jaune))
  plante(g, 160, 720, 20)
  plante(g, 770, 920, 20)
  // porte cintree, vers la place
  boite(g, 384, 960, 128, 48, 0x6b4328, 3)
  g.lineStyle(3, NOIR, 1).lineBetween(448, 960, 448, 1008)
  g.fillStyle(NOIR, 1).fillRect(438, 984, 4, 10).fillRect(454, 984, 4, 10)
  etiquette(scene, 448, 1030, 'SORTIE', { taille: 7, couleur: '#ffffff' })
  g.fillStyle(0x6b2a2a, 0.5).fillRect(368, 868, 160, 70)
  g.lineStyle(2, NOIR, 0.5).strokeRect(368, 868, 160, 70)

  /* ---- couloir ---- */
  soubassement(g, 128, 388, 224, 28)
  soubassement(g, 480, 388, 992, 28)
  casiers(g, 500, 348, 10, { couleur: 0x2b5db8, w: 28, h: 40 })
  affiche(g, 880, 344, 42, 36, COULEURS.rouge)
  affiche(g, 930, 344, 42, 36, COULEURS.orange)
  // porte du sous-sol : acier, au bout du couloir
  boite(g, 88, 432, 40, 128, 0x7d8286, 3)
  g.lineStyle(3, NOIR, 1).lineBetween(88, 496, 128, 496)
  etiquette(scene, 108, 420, 'ACCES\nRESTREINT', { taille: 6, couleur: '#ffd24a' })
  etiquette(scene, 416, 452, 'CLUB ^', { taille: 8, couleur: '#0e6a66' })
  etiquette(scene, 416, 536, 'HALL v', { taille: 8, couleur: '#0e6a66' })
  etiquette(scene, 1088, 452, 'MACHINES ^', { taille: 8, couleur: '#0e6a66' })
  etiquette(scene, 1408, 452, 'ETAGE ^', { taille: 8, couleur: '#0e6a66' })

  /* ---- club de jeu (nord-ouest) ---- */
  boite(g, 160, 150, 120, 56, 0x2b2b30)
  boite(g, 172, 156, 96, 38, 0x20b3ab, 2)
  boite(g, 320, 130, 120, 56, 0x2b2b30)
  boite(g, 332, 136, 96, 38, 0xff5ea8, 2)
  boite(g, 480, 120, 140, 50, 0xc79a5d)
  // canapes
  boite(g, 170, 250, 110, 44, COULEURS.rouge)
  boite(g, 170, 234, 110, 16, 0xa5201b, 2)
  boite(g, 330, 250, 110, 44, COULEURS.bleu)
  boite(g, 330, 234, 110, 16, 0x1a3f85, 2)
  // affiches de jeux
  affiche(g, 160, 54, 50, 36, COULEURS.jaune)
  affiche(g, 220, 54, 50, 36, COULEURS.turquoise)
  affiche(g, 560, 54, 80, 36, 0xff5ea8)
  etiquette(scene, 300, 78, 'JEUDI : SOIREE JEUX', { taille: 7, couleur: '#ffd24a' })

  /* ---- salle des machines (nord-centre) ---- */
  for (let i = 0; i < 4; i++) {
    boite(g, 944 + i * 80, 140, 64, 44, 0xdfe4ea)
    boite(g, 954 + i * 80, 114, 44, 30, 0x1b1b24, 2)
    g.fillStyle(0x20b3ab, 1).fillRect(960 + i * 80, 120, 32, 18)
    boite(g, 944 + i * 80, 224, 64, 44, 0xdfe4ea)
    boite(g, 954 + i * 80, 198, 44, 30, 0x1b1b24, 2)
    g.fillStyle(0xff5ea8, 1).fillRect(960 + i * 80, 204, 32, 18)
  }
  boite(g, 1224, 70, 48, 28, 0xffffff, 2)
  scene.add.image(1248, 84, 'qr').setDisplaySize(22, 22).setDepth(2)

  /* ---- escalier (nord-est) ---- */
  escalier(g, 1376, 112, 64, 176, { montant: true })
  fenetre(g, 1352, 62, 70, 28, { meneaux: 2 })
}

export default {
  dessiner,
  id: 'jv_rdc',
  nom: 'École des Cadets - rez-de-chaussée',
  sous: 'Jeux Vidéo',
  largeur: 1600,
  hauteur: 1056,
  ambiance: 'ecole',
  ombre: (s) => 0.04 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 128, y: 640, w: 672, h: 320, ...SOL_HALL, mur: MUR_TURQUOISE },
    { x: 352, y: 544, w: 128, h: 112, ...SOL_COULOIR, bande: false },
    { x: 128, y: 416, w: 1344, h: 160, ...SOL_COULOIR, mur: { base: 0x1d2a38, ligne: 0xf2c230, alpha: 0.4 } },
    { x: 352, y: 304, w: 128, h: 128, ...SOL_COULOIR, bande: false },
    { x: 128, y: 96, w: 576, h: 224, base: 0xe6e0f0, ligne: 0xc5bcd8, motif: 'carreaux', pas: 48, mur: MUR_TURQUOISE },
    { x: 1024, y: 304, w: 128, h: 128, ...SOL_COULOIR, bande: false },
    { x: 928, y: 96, w: 352, h: 224, base: 0xdfe4ea, ligne: 0xbfc5cc, motif: 'carreaux', pas: 32 },
    { x: 1344, y: 304, w: 128, h: 128, ...SOL_COULOIR, bande: false },
    { x: 1344, y: 96, w: 128, h: 224, base: 0xe9e9e9, ligne: 0xc4c4c4, motif: 'carreaux', pas: 32 }
  ],

  solides: [
    [200, 780, 130, 64], [210, 752, 26, 26], [260, 752, 26, 26], [210, 850, 26, 26], [260, 850, 26, 26],
    [144, 704, 32, 40], [754, 904, 32, 40],
    [520, 660, 118, 92], // bornes
    [680, 640, 110, 40], // distributeurs
    [160, 150, 120, 56], [320, 130, 120, 56], [480, 120, 140, 50],
    [170, 234, 110, 60], [330, 234, 110, 60],
    [944, 140, 304, 44], [944, 224, 304, 44]
  ],

  entrees: {
    depart: { x: 448, y: 896, dir: 'haut' },
    rue: { x: 448, y: 896, dir: 'haut' },
    escalier: { x: 1408, y: 190, dir: 'bas' },
    sous_sol: { x: 200, y: 500, dir: 'cote' }
  },

  sorties: [
    { id: 'rue', x: 384, y: 934, w: 128, h: 30, label: 'v LA PLACE', vers: 'rue', entree: 'cadets' },
    { id: 'etage', x: 1344, y: 100, w: 128, h: 36, label: '^ ÉTAGE', vers: 'jv_etage', entree: 'escalier' },
    {
      id: 'sous_sol',
      x: 128,
      y: 432,
      w: 36,
      h: 128,
      vers: 'jv_sous_sol',
      entree: 'depart',
      verrou: {
        si: (s) => s.flags.fragments_ok,
        message: (s) => ({
          titre: 'Accès restreint',
          corps: `Un verrou à fragments : sept lettres à entrer. Vous en avez ${s.qrScannes.length}. Les QR-codes de la ville, des écoles - et de votre chambre - en portent chacun une.`
        })
      }
    }
  ],

  interactifs: [
    {
      id: 'plan_jv',
      x: 206,
      y: 668,
      label: 'Le plan de l’école',
      action: plan()
    },
    {
      id: 'qr_hall',
      x: 324,
      y: 668,
      label: 'Une affiche avec un QR-code',
      action: qr('qr_jv_1')
    },
    {
      id: 'hall',
      x: 440,
      y: 720,
      label: 'Le hall',
      action: examiner(
        'Le hall',
        'Les murs turquoise, le carrelage brun jusqu’à hauteur de hanche, les néons qui bourdonnent. Vous aimez ce hall plus que vous ne l’avez jamais dit. Il ne demande rien.',
        { photo: 'photos/hall-turquoise.jpg', couleur: 1 }
      )
    },
    {
      id: 'distributeurs',
      x: 740,
      y: 700,
      label: 'Les distributeurs',
      action: examiner(
        'Les distributeurs',
        'Café, soda, un truc au chocolat qu’on ne mange que quand on n’a pas dormi. Les deux se vident à midi, tous les jours, selon la même chorégraphie.',
        { photo: 'photos/hall-distributeurs.jpg' }
      )
    },
    {
      id: 'arcade',
      x: 552,
      y: 770,
      label: 'La borne d’arcade',
      principal: true,
      action: arcade()
    },
    {
      id: 'escalier_hall',
      x: 1408,
      y: 270,
      label: 'L’escalier',
      action: examiner(
        'L’escalier',
        'Carrelage, rampe de fer, une fenêtre en bas qui laisse passer un peu de jour gris. Un escalier comme les autres - sauf que celui-ci monte vers quelqu’un qui vous attend.',
        { photo: 'photos/escalier-carrele.jpg' }
      )
    },
    {
      id: 'club',
      x: 300,
      y: 214,
      label: 'Le club de jeu',
      action: examiner(
        'La salle du bas',
        'Deux consoles branchées, des canapés affaissés, des affiches de jeux. Sur le mur : « Jeudi - soirée jeux, tout le monde est bienvenu ». Quelqu’un a ajouté, au marqueur : « même ceux qui ne parlent pas ».',
        { couleur: 1 }
      )
    },
    {
      id: 'ecrans',
      x: 1090,
      y: 220,
      label: 'Les postes de la salle des machines',
      action: examiner(
        'La salle des machines',
        'Huit postes, huit écrans en veille. Des fichiers de projets ouverts, des tasses froides, quelqu’un qui a laissé un casque sur son clavier avec la musique encore audible. Personne pourtant. Ça ressemble à votre chambre, en plus grand.'
      )
    },
    {
      id: 'qr_machines',
      x: 1248,
      y: 112,
      label: 'Un QR-code, au-dessus des postes',
      action: qr('qr_jv_3')
    },
    {
      id: 'porte_sous_sol',
      x: 150,
      y: 500,
      label: 'La porte du sous-sol',
      action: () => {
        const j = useGame.getState()
        if (j.flags.fragments_ok) {
          sfx.valider()
          j.ouvrirPanneau({
            type: 'texte',
            titre: 'Le lecteur est allumé',
            corps: 'Sept lettres, et le voyant passe au vert. Le verrou a cédé sans bruit. La porte donne sur un escalier qui descend.'
          })
        } else {
          refuser(
            'Accès restreint',
            'Une porte en acier, un petit panneau jaune : « ACCÈS RESTREINT ». Un lecteur est encastré dans le mur. Il attend un code - ou quelque chose qui y ressemble.'
          )()
        }
      }
    }
  ],

  pnj: [
    {
      id: 'nathan',
      x: 720,
      y: 760,
      dir: 'bas',
      label: 'Nathan - devant les distributeurs',
      principal: true,
      apparence: { cheveux: '#3a2a1a', haut: '#2b5db8' },
      action: branche('B', {
        deja: {
          titre: 'Nathan',
          corps: 'Jeudi, dans la salle du bas. Tu viens, ou tu viens juste voir. C’est toi qui vois.',
          photo: 'personnages/nathan-1.png',
          legende: 'Nathan'
        }
      })
    }
  ]
}
