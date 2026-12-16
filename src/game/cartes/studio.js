import { boite, NOIR, BLANC, trait } from '../decor'
import { examiner, ramasser, qr, ordinateur, refuser } from '../actions'
import { useGame } from '../../store/useGame'

/**
 * Le studio de Liam : la map d'origine du prototype, conservee telle quelle
 * (meme trait, memes proportions), puis reutilisee le matin d'apres avec une
 * porte qui s'ouvre sur la place.
 */

const LARGEUR = 960
const HAUTEUR = 544

function dessiner(scene, g) {
  // Sol carrele blanc, comme dans les maquettes du couloir.
  g.fillStyle(0xffffff, 1).fillRect(0, 0, LARGEUR, HAUTEUR)
  g.lineStyle(1, 0xcccccc, 1)
  for (let x = 0; x <= LARGEUR; x += 48) g.lineBetween(x, 96, x, HAUTEUR)
  for (let y = 96; y <= HAUTEUR; y += 48) g.lineBetween(0, y, LARGEUR, y)

  // Bandeau de mur noir en haut + briques blanches.
  g.fillStyle(0x000000, 1).fillRect(0, 0, LARGEUR, 96)
  g.lineStyle(2, 0xffffff, 0.85)
  for (let y = 12; y < 96; y += 20) {
    g.lineBetween(0, y, LARGEUR, y)
    const decalage = ((y / 20) % 2) * 30
    for (let x = decalage; x < LARGEUR; x += 60) g.lineBetween(x, y, x, y + 20)
  }

  // Murs lateraux et bas.
  g.fillStyle(0x000000, 1)
  g.fillRect(0, 96, 24, HAUTEUR - 96)
  g.fillRect(LARGEUR - 24, 96, 24, HAUTEUR - 96)
  g.fillRect(0, HAUTEUR - 28, LARGEUR, 28)

  // Tapis, discret : le seul aplat de couleur chaude de la piece.
  g.fillStyle(0xe9c9a8, 0.55).fillRect(300, 330, 300, 150)
  g.lineStyle(2, 0x000000, 0.5).strokeRect(300, 330, 300, 150)

  // Lit : sommier blanc, oreiller, couverture a plis
  boite(g, 40, 130, 132, 200)
  boite(g, 50, 138, 112, 52) // oreiller
  boite(g, 44, 200, 124, 126, 0xbfc7e8) // couverture
  g.lineStyle(2, 0x000000, 1)
  for (let y = 220; y < 320; y += 22) g.lineBetween(50, y, 162, y)
  // Telephone pose sur la couverture
  boite(g, 98, 246, 22, 38, 0x000000)
  g.fillStyle(0xffffff, 1).fillRect(102, 252, 14, 26)

  // Commode
  boite(g, 220, 120, 118, 66, 0xe0b98a)
  g.lineStyle(2, 0x000000, 1).lineBetween(220, 153, 338, 153)
  g.fillStyle(0x000000, 1).fillRect(268, 134, 22, 6).fillRect(268, 167, 22, 6)

  // Carnet de croquis, tombe par terre
  boite(g, 412, 418, 48, 34, 0xf2c230)
  g.lineStyle(2, 0x000000, 1)
    .lineBetween(424, 426, 450, 426)
    .lineBetween(424, 434, 444, 434)
    .lineBetween(424, 442, 452, 442)

  // Fenetre dans le mur du fond
  boite(g, 452, 14, 190, 68, 0x000000)
  g.lineStyle(3, 0xffffff, 1).strokeRect(452, 14, 190, 68)
  g.lineBetween(547, 14, 547, 82).lineBetween(452, 48, 642, 48)
  // Traits de pluie
  g.lineStyle(1, 0xffffff, 0.55)
  for (let i = 0; i < 22; i++) {
    const x = 456 + Math.random() * 180
    const y = 18 + Math.random() * 58
    g.lineBetween(x, y, x - 4, y + 9)
  }

  // Bureau + ordinateur
  boite(g, 700, 120, 212, 84, 0xe0b98a)
  g.lineStyle(2, 0x000000, 1).lineBetween(700, 186, 912, 186)
  boite(g, 762, 96, 92, 62, 0x000000) // ecran, allume
  g.fillStyle(0xffffff, 1).fillRect(768, 102, 80, 50)
  g.fillStyle(0x000000, 1)
  for (let i = 0; i < 5; i++) g.fillRect(774, 110 + i * 8, 40 + i * 7, 3)
  boite(g, 742, 168, 130, 26) // clavier

  // Chaise + casque. Elle est poussee sur le cote : ca degage la voie d'acces
  // a l'ordinateur, et une chaise repoussee raconte deja quelque chose.
  boite(g, 694, 258, 66, 66, 0xd8322c)
  g.lineStyle(3, 0x000000, 1).strokeRect(706, 270, 42, 42)
  g.lineStyle(4, 0x000000, 1).beginPath()
  g.arc(727, 284, 18, Math.PI, 0)
  g.strokePath()

  // Frigo
  boite(g, 40, 372, 92, 128, 0xcfe8e6)
  g.lineStyle(2, 0x000000, 1).lineBetween(40, 416, 132, 416)
  g.fillStyle(0x000000, 1).fillRect(118, 396, 6, 26)

  // Affiche + QR sur le mur
  boite(g, 190, 14, 76, 70, 0xf2c230)
  scene.add.image(228, 44, 'qr').setDisplaySize(48, 48).setDepth(1)
  boite(g, 664, 16, 44, 44)
  scene.add.image(686, 38, 'qr').setDisplaySize(32, 32).setDepth(1)

  // La porte d'entree, dans le mur du bas.
  boite(g, 430, HAUTEUR - 30, 100, 30, 0x7a4f2e)
  trait(g, 480, HAUTEUR - 30, 480, HAUTEUR, 2, NOIR)
  g.fillStyle(NOIR, 1).fillRect(468, HAUTEUR - 18, 4, 8).fillRect(488, HAUTEUR - 18, 4, 8)
}

export default {
  id: 'studio',
  nom: 'Le studio de Liam',
  sous: 'Namur · Kot étudiant',
  largeur: LARGEUR,
  hauteur: HAUTEUR,
  ambiance: 'pluie',
  dessiner,

  obstacles: [
    [0, 0, LARGEUR, 100], // mur du fond
    [0, 96, 26, HAUTEUR], // mur gauche
    [LARGEUR - 26, 96, 26, HAUTEUR], // mur droit
    [0, HAUTEUR - 30, 430, 30], // mur bas (a gauche de la porte)
    [530, HAUTEUR - 30, LARGEUR - 530, 30], // mur bas (a droite de la porte)
    [430, HAUTEUR - 8, 100, 8], // seuil : on sort par la zone de sortie, pas par le mur
    [40, 130, 132, 200], // lit
    [220, 120, 118, 66], // commode
    [700, 120, 212, 84], // bureau
    [694, 258, 66, 66], // chaise
    [40, 372, 92, 128] // frigo
  ],

  // La nuit, la piece se referme autour de Liam. Le jour, elle respire.
  ombre: (s) => (s.phase !== 'jour' ? 0.5 + (1 - s.stabilite / 100) * 0.45 : 0.06 + (1 - s.stabilite / 100) * 0.3),
  lueur: (s) => (s.phase !== 'jour' ? { x: 806, y: 150, taille: 430 } : null),

  entrees: {
    depart: { x: 480, y: 400, dir: 'bas' },
    matin: { x: 600, y: 320, dir: 'bas' },
    porte: { x: 480, y: 450, dir: 'haut' }
  },

  sorties: [
    {
      id: 'porte',
      x: 430,
      y: HAUTEUR - 34,
      w: 100,
      h: 26,
      label: 'LA RUE',
      si: (s) => s.phase !== 'nuit',
      vers: 'rue',
      entree: 'immeuble'
    }
  ],

  interactifs: [
    {
      id: 'ordinateur',
      x: 806,
      y: 214,
      label: 'L’ordinateur - Clara est en ligne',
      principal: true,
      si: (s) => s.phase === 'nuit',
      action: ordinateur()
    },
    {
      id: 'ordinateur_jour',
      x: 806,
      y: 214,
      label: 'L’ordinateur',
      si: (s) => s.phase !== 'nuit',
      action: examiner(
        'L’ordinateur',
        'Éteint. Le ventilateur ne tourne plus. Pour la première fois depuis longtemps, la pièce n’a pas de lumière bleue.'
      )
    },
    {
      id: 'commode',
      x: 279,
      y: 196,
      label: 'Le tiroir de la commode',
      action: ramasser('photo_parents', 'Vous ouvrez le tiroir du bas.')
    },
    {
      id: 'telephone',
      x: 107,
      y: 296,
      label: 'Ton téléphone, sur le lit',
      action: ramasser('premier_message', 'Vous remontez la conversation jusqu’au tout début.')
    },
    {
      id: 'carnet',
      x: 436,
      y: 460,
      label: 'Un carnet, par terre',
      action: ramasser('carnet_croquis', 'Vous ramassez le carnet.')
    },
    {
      id: 'casque',
      x: 727,
      y: 332,
      label: 'Le casque, sur la chaise',
      action: ramasser('vocal_nuit', 'Le casque est encore branché.')
    },
    {
      id: 'lit',
      x: 106,
      y: 340,
      label: 'Le lit',
      action: (sc, it) =>
        useGame.getState().phase === 'nuit'
          ? examiner(
              'Le lit',
              'Fait ce matin. Vous ne vous êtes pas couché dedans depuis trois jours - le canapé est plus près de l’ordinateur.'
            )(sc, it)
          : examiner('Le lit', 'Défait, pour une fois. Vous avez dormi trois heures. C’est trois de plus que prévu.')(sc, it)
    },
    {
      id: 'frigo',
      x: 86,
      y: 510,
      label: 'Le frigo',
      action: examiner(
        'Le frigo',
        'Il bourdonne. Il y a un yaourt, de la moutarde, et un post-it de votre mère avec une liste de courses de 2023. Vous ne l’avez jamais enlevé.'
      )
    },
    {
      id: 'fenetre',
      x: 547,
      y: 110,
      label: 'La fenêtre',
      action: (sc, it) =>
        useGame.getState().phase === 'nuit'
          ? examiner(
              'La fenêtre',
              'Namur sous la pluie. En bas, quelqu’un rentre chez lui. Les fenêtres d’en face sont allumées. C’est étrange de se sentir seul avec autant de lumière autour.'
            )(sc, it)
          : examiner(
              'La fenêtre',
              'La pluie s’est arrêtée sans prévenir. En bas, la place des Cadets brille. Quelqu’un tient la porte de l’immeuble à un voisin chargé de courses.',
              { couleur: 1 }
            )(sc, it)
    },
    {
      id: 'qr_esi',
      x: 228,
      y: 104,
      label: 'Affiche - QR-code',
      action: qr('esi_campus')
    },
    {
      id: 'qr_ecoute',
      x: 686,
      y: 80,
      label: 'Un QR-code punaisé au mur',
      action: qr('ligne_ecoute')
    },
    {
      id: 'porte_nuit',
      x: 480,
      y: 505,
      label: 'La porte d’entrée',
      si: (s) => s.phase === 'nuit',
      action: refuser('La porte', 'Pas ce soir. Clara est en ligne depuis vingt minutes. Elle n’a rien écrit - et vous non plus.')
    }
  ]
}
