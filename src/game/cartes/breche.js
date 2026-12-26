import { etiquette, soubassement } from '../decor'
import { combattre } from '../actions'

/**
 * La Brèche de l'Ombre - chemin secret (branche E).
 *
 * Reprend la disposition du couloir de service (meme gabarit qu'info_etage /
 * jv_etage : un couloir, quatre salles), mais assombrie et distordue - c'est
 * la HEAJ telle que la voit Liam quand il s'isole, pas un lieu reel.
 *
 * Pas d'escalier : contrairement aux etages reels, on n'y descend ni n'y
 * monte, on y « apparait » directement - au meme endroit que celui par
 * lequel on descend d'habitude (cf. entrees.depart). Il n'y a pas de sortie
 * normale : chacune des quatre salles abrite un Liam hostile different
 * (cf. recit.json, noeuds Ea/Eb/Ec/Ed.boss) ; lui parler declenche le
 * combat correspondant et c'est la seule facon de quitter la Breche.
 */

const SOL = { base: 0x160e22, ligne: 0x2a1a3a, motif: 'damier', pas: 64 }
const MUR = { base: 0x05030a, ligne: 0x3a2a55, alpha: 0.5 }
const OR = 0xf2c230
const VIOLET = 0x6a4fb0

// `boss` pointe vers le noeud recit qui doit se declencher en parlant au
// PNJ. Pour Ea/Eb/Ec, c'est le DEBUT du recit de la salle (l'affrontement
// narratif doit se jouer avant l'ecran de Combat.jsx, pas apres : le noeud
// `*.boss` s'enchaine desormais lui-meme au bon moment, cf. recit.json) ;
// Ed n'a pas cette mise en scene prealable, donc son PNJ demarre
// directement le combat comme avant.
const SALLES = [
  { x: 560, nom: 'LE DOUBLE AUX YEUX NOIRS', id: 'double_yeux_noirs', boss: 'Ea.1' },
  { x: 976, nom: 'TON DOUBLE', id: 'ton_double', boss: 'Eb.1' },
  { x: 1392, nom: 'L’OMBRE', id: 'ombre', boss: 'Ec.1' },
  { x: 1656, nom: 'L’ORGUEIL', id: 'orgueil', boss: 'Ed.boss' }
]

function dessiner(scene, g) {
  // Ces segments doivent border exactement les memes ouvertures que les
  // zones de `entrees`/portes ci-dessous (x:512-608, 928-1024, 1328-1424,
  // 1592-1688) : avant, ce tableau reprenait tel quel celui d'info_etage.js/
  // jv_etage.js, dont les portes tombent 80px plus a droite - la bande
  // violette semblait donc fermer le passage reellement praticable (vers
  // « LE DOUBLE AUX YEUX NOIRS » et « TON DOUBLE ») tout en laissant une
  // ouverture visuelle plus loin, sur un mur en realite plein (signale par
  // capture d'ecran : on pouvait traverser le mur, mais pas le "bon" chemin).
  ;[[128, 512], [608, 928], [1024, 1328], [1424, 1592], [1688, 1800]].forEach(([a, b]) =>
    soubassement(g, a, 296, b - a, 24, VIOLET, 0x0a0714)
  )

  // Lumieres suspendues, vacillantes - jamais tout a fait fixes
  for (let i = 0; i < 14; i++) {
    g.fillStyle(OR, 0.38).fillCircle(220 + i * 128, 300 + Math.sin(i * 1.3) * 18, 3)
  }

  SALLES.forEach(({ x, nom }) => {
    // Silhouette au sol : une forme de Liam, deformee, immobile
    g.fillStyle(0x0a0714, 1).fillCircle(x, 190, 34)
    g.lineStyle(2, VIOLET, 0.85).strokeCircle(x, 190, 34)
    etiquette(scene, x, 128, nom, { taille: 6, couleur: '#f2c230', trait: '#000000' })
  })

  etiquette(scene, 224, 760, '???', { taille: 7, couleur: '#6a4fb0' })
}

export default {
  dessiner,
  id: 'breche',
  nom: 'La Brèche de l’Ombre',
  sous: '???',
  largeur: 1928,
  hauteur: 832,
  fond: 0x020103,
  ambiance: 'secret',
  etoiles: 60,
  ombre: () => 0.0,

  zones: [
    { x: 128, y: 320, w: 1672, h: 160, ...SOL, mur: MUR },
    { x: 480, y: 96, w: 320, h: 192, ...SOL },
    // Porte centree sur le pnj de la salle (x:560) : avant, cette ouverture
    // (x:592) etait decalee de 80px par rapport a lui, si bien que remonter
    // tout droit depuis le couloir vers « LE DOUBLE AUX YEUX NOIRS » (le tout
    // premier adversaire) menait dans le mur au lieu d'ouvrir sur la salle.
    { x: 512, y: 272, w: 96, h: 64, ...SOL, bande: false },
    { x: 896, y: 96, w: 320, h: 192, ...SOL },
    // Meme correction pour la 2e salle (pnj a x:976, porte avant decalee a 1008).
    { x: 928, y: 272, w: 96, h: 64, ...SOL, bande: false },
    { x: 1280, y: 96, w: 192, h: 192, ...SOL },
    { x: 1328, y: 272, w: 96, h: 64, ...SOL, bande: false },
    { x: 1480, y: 96, w: 320, h: 192, ...SOL },
    { x: 1592, y: 272, w: 96, h: 64, ...SOL, bande: false },
    { x: 192, y: 464, w: 96, h: 112, ...SOL, bande: false },
    { x: 128, y: 560, w: 192, h: 192, ...SOL }
  ],

  solides: [],

  entrees: {
    // Le point ou l'escalier descendait d'ordinaire, au meme etage reel :
    // ici, pas d'escalier a dessiner, Liam y apparait directement.
    depart: { x: 224, y: 690, dir: 'haut' }
  },

  sorties: [],

  interactifs: [],

  pnj: SALLES.map(({ x, nom, id, boss }) => ({
    id,
    x,
    y: 190,
    dir: 'bas',
    principal: true,
    label: nom,
    apparence: { cheveux: '#0a0a0a', haut: '#1a1020' },
    action: combattre(boss)
  }))
}
