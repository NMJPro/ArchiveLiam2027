import { boite, trait, etiquette, escalier, NOIR, BLANC, COULEURS } from '../decor'
import { examiner } from '../actions'

/**
 * Ecole des Cadets - sous-sol.
 * Le couloir etroit de la photo : carrelage gris, mur jaune au-dessus d'un
 * soubassement noir, rambarde bleue. Un seul chemin, et une porte au bout.
 */

function dessiner(scene, g) {
  // Soubassement noir, mur jaune au-dessus, comme sur la photo
  g.fillStyle(0xe6c235, 1).fillRect(160, 310, 960, 26)
  g.fillStyle(NOIR, 1).fillRect(160, 336, 960, 16)
  g.lineStyle(3, NOIR, 1).strokeRect(160, 310, 960, 42)

  // Tuyaux au plafond
  g.lineStyle(6, 0x7d8286, 1)
  g.lineBetween(160, 322, 1120, 322)
  g.lineStyle(3, NOIR, 1)
  g.lineBetween(160, 316, 1120, 316).lineBetween(160, 328, 1120, 328)

  // Rambarde bleue, cote sud
  g.fillStyle(COULEURS.bleu, 1).fillRect(160, 470, 960, 8)
  g.lineStyle(3, NOIR, 1).strokeRect(160, 470, 960, 8)
  for (let x = 176; x < 1120; x += 64) boite(g, x, 470, 8, 32, COULEURS.bleu, 2)

  // Neons qui faiblissent
  for (let x = 260; x < 1100; x += 220) {
    g.fillStyle(0xfff6c8, 0.85).fillRect(x, 318, 90, 8)
    g.lineStyle(2, NOIR, 1).strokeRect(x, 318, 90, 8)
  }

  // Caisses et tableau electrique
  boite(g, 430, 366, 56, 44, 0xb58a50)
  boite(g, 494, 380, 40, 30, 0xb58a50)
  boite(g, 860, 360, 44, 52, 0x9aa0a6)
  g.fillStyle(COULEURS.rouge, 1).fillCircle(882, 374, 5)
  g.lineStyle(2, NOIR, 1).lineBetween(868, 392, 898, 392)

  // Escalier d'arrivee (a l'ouest)
  escalier(g, 112, 372, 48, 88, { montant: true })

  // La porte du fond
  boite(g, 1120, 344, 40, 124, 0x6d7478, 3)
  g.lineStyle(3, NOIR, 1).lineBetween(1120, 406, 1160, 406)
  boite(g, 1126, 392, 28, 28, 0x20202a, 2)
  g.fillStyle(COULEURS.turquoise, 1).fillCircle(1140, 406, 6)
  etiquette(scene, 1140, 330, '???', { taille: 9, couleur: '#ffd24a' })
}

export default {
  dessiner,
  id: 'jv_sous_sol',
  nom: 'Sous-sol',
  sous: 'École des Cadets · accès restreint',
  largeur: 1280,
  hauteur: 832,
  fond: 0x0a0a0c,
  ambiance: 'secret',
  ombre: (s) => 0.5 + (1 - s.stabilite / 100) * 0.3,
  sansBandes: true,

  zones: [{ x: 160, y: 352, w: 960, h: 118, base: 0xbfc2c6, ligne: 0x8d9298, motif: 'carreaux', pas: 32 }],

  solides: [
    [430, 366, 56, 44], [494, 380, 40, 30], [860, 360, 44, 52]
  ],

  entrees: {
    depart: { x: 230, y: 420, dir: 'cote' },
    retour: { x: 1060, y: 410, dir: 'cote' }
  },

  sorties: [
    { id: 'haut', x: 160, y: 352, w: 36, h: 118, vers: 'jv_rdc', entree: 'sous_sol' },
    { id: 'secret', x: 1084, y: 352, w: 36, h: 118, label: '', vers: 'secret', entree: 'depart' }
  ],

  interactifs: [
    {
      id: 'couloir_sombre',
      x: 640,
      y: 430,
      label: 'Le couloir',
      action: examiner(
        'Le couloir du sous-sol',
        'Un couloir étroit, le carrelage gris, le mur jaune qui s’écaille. Aucune fenêtre. Le seul bruit, c’est le vôtre. Dans ce silence-là, curieusement, vous n’êtes pas seul.',
        { photo: 'photos/couloir-sombre.jpg', couleur: 1 }
      )
    },
    {
      id: 'tableau',
      x: 882,
      y: 430,
      label: 'Un tableau électrique',
      action: examiner(
        'Un tableau électrique',
        'Un petit voyant rouge clignote : un compte à rebours, ou peut-être juste une veille. Sur le couvercle, quelqu’un a gratté onze petits carrés, alignés comme les lettres d’un mot. Le dernier est vide.'
      )
    },
    {
      id: 'porte_fond',
      x: 1050,
      y: 430,
      label: 'La porte du fond',
      principal: true,
      action: examiner(
        'La porte du fond',
        'Une porte lisse, sans poignée. Elle s’ouvre quand on s’approche, comme si elle vous attendait depuis longtemps.',
        {}
      )
    }
  ]
}
