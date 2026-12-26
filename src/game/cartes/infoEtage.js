import { boite, trait, table, chaise, plante, escalier, enseigne, etiquette, soubassement, fenetre, NOIR, BLANC, COULEURS } from '../decor'
import { examiner, branche, plan, parler, qr } from '../actions'

/**
 * Ecole Infographie - batiment A, etage.
 * Le couloir des services : Service Psycho-social (bureau prive, quete
 * q_A), Service Social, Centre de bien-etre (ex-Auditoire C230), Service
 * Inclusif / ESI (Marc, table ronde - lieu d'ecoute collective, pas une
 * consultation individuelle).
 * (Photos d'origine : panneaux rouges « Service Social / Service Inclusif /
 * Auditoire C230 », carrelage brun, fenetre sur les toits de Namur - la
 * signaletique du jeu a ete etendue a quatre panneaux depuis.)
 */

const SOL_COULOIR = { base: 0xf3e6bf, ligne: 0xd8c898, motif: 'carreaux', pas: 32 }
const SOL_BUREAU = { base: 0xefe0c8, ligne: 0xc9ad84, motif: 'parquet', pas: 64 }

function dessiner(scene, g) {
  // Soubassement brun le long de la bande de mur du couloir
  ;[[128, 592], [688, 1008], [1104, 1328], [1424, 1592], [1688, 1800]].forEach(([a, b]) => soubassement(g, a, 296, b - a, 24))

  // Panneaux rouges : l'ossature visuelle du couloir (cf. photo). Le premier
  // panneau, au-dessus du bureau de la conseillere (cf. interactif
  // `service_psycho_social` juste en-dessous), affiche « PSYCHOLOGUE »
  // (confirme par l'utilisateur sur la photo du couloir - il affichait par
  // erreur « HEAJ » auparavant) ; le Service Inclusif redevient un service a
  // part entiere, avec son propre panneau plus loin dans le couloir.
  // Meme hauteur/position (y:276, h:38) que les 3 autres panneaux : le
  // panneau sortait plus bas qu'eux (y:272, h:46, un reste de l'ancien texte
  // "HEAJ"), au point d'empieter visuellement sur le chemin au lieu de
  // rester sur le bord brun (signale par capture d'ecran).
  enseigne(scene, g, 464, 276, 132, 38, 'PSYCHOLOGUE', { fond: COULEURS.rouge, taille: 7 })
  enseigne(scene, g, 880, 276, 112, 38, 'SERVICE\nSOCIAL', { fond: COULEURS.rouge, taille: 7 })
  enseigne(scene, g, 1168, 276, 148, 38, 'CENTRE DE\nBIEN-ÊTRE', { fond: COULEURS.rouge, taille: 7 })
  enseigne(scene, g, 1576, 276, 112, 38, 'SERVICE\nINCLUSIF', { fond: COULEURS.rouge, taille: 7 })
  etiquette(scene, 624, 454, 'C217', { taille: 8, couleur: '#a8350f' })

  // Le violentometre, affiche aussi a cet etage (cf. demande : le rendre
  // visible au couloir du Service Psycho-social, pas seulement aux Cadets).
  // Place sur la bande de mur, au-dessus du couloir, comme les panneaux.
  boite(g, 760, 236, 96, 80, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(766, 258, 84, 14)
  g.fillStyle(COULEURS.orange, 1).fillRect(766, 274, 84, 14)
  g.fillStyle(COULEURS.rouge, 1).fillRect(766, 290, 84, 14)
  g.fillStyle(NOIR, 1).fillRect(766, 242, 56, 6)
  scene.add.image(836, 248, 'qr').setDisplaySize(16, 16).setDepth(2)

  // Fenetre au bout du couloir : le toit de Namur sous la pluie
  fenetre(g, 1696, 278, 26, 32, { vitre: 0xbcd6ea, meneaux: 1 })

  // Plan mural
  boite(g, 232, 276, 90, 38, 0xffffff, 3)
  g.fillStyle(COULEURS.vert, 1).fillRect(238, 281, 78, 28)
  g.lineStyle(2, NOIR, 1).lineBetween(244, 303, 304, 288).lineBetween(276, 283, 276, 307)

  // Bancs d'attente
  for (let i = 0; i < 3; i++) chaise(g, 900 + i * 40, 428, 28, COULEURS.bleu)

  /* ---- Service Psycho-social (bureau de la conseillere) ---- */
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

  /* ---- Centre de bien-etre (ex-Auditoire C230) ---- */
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++) boite(g, 1304 + c * 36, 160 + r * 38, 28, 26, 0x555555, 2)
  boite(g, 1300, 108, 148, 24, 0x222222, 3)

  /* ---- Service Inclusif : nouvel espace, distinct de la Psycho-social ---- */
  // Table ronde et chaises plutot qu'un bureau : un lieu d'ecoute collective,
  // pas une consultation individuelle. Accent violet pour le distinguer du
  // turquoise (Psycho-social) et de l'orange (Social).
  boite(g, 1576, 112, 60, 8, 0x8a4fa8, 1) // bandeau d'accueil
  boite(g, 1600, 160, 72, 60, 0xe9d8b8) // table ronde
  chaise(g, 1584, 150, 26, 0x8a4fa8)
  chaise(g, 1680, 150, 26, 0x8a4fa8)
  chaise(g, 1584, 230, 26, 0x8a4fa8)
  chaise(g, 1680, 230, 26, 0x8a4fa8)
  plante(g, 1736, 140, 20)
  fenetre(g, 1600, 56, 90, 30, { meneaux: 2 })

  /* ---- escalier ---- */
  escalier(g, 160, 580, 128, 156, { montant: false })
  etiquette(scene, 224, 760, 'v REZ-DE-CHAUSSÉE', { taille: 7, couleur: '#a8350f' })
}

export default {
  dessiner,
  id: 'info_etage',
  nom: 'Bâtiment A - 2e étage',
  sous: 'Services aux étudiants',
  largeur: 1928,
  hauteur: 832,
  ambiance: 'ecole',
  ombre: (s) => 0.04 + (1 - s.stabilite / 100) * 0.3,

  zones: [
    { x: 128, y: 320, w: 1672, h: 160, ...SOL_COULOIR, mur: { base: 0x2b2b30, ligne: 0xf3e6bf, alpha: 0.35 } },
    { x: 480, y: 96, w: 320, h: 192, ...SOL_BUREAU },
    { x: 592, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 896, y: 96, w: 320, h: 192, ...SOL_BUREAU },
    { x: 1008, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 1280, y: 96, w: 192, h: 192, base: 0xdfe3e8, ligne: 0xbfc5cc, motif: 'carreaux', pas: 32 },
    { x: 1328, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 1480, y: 96, w: 320, h: 192, ...SOL_BUREAU },
    { x: 1592, y: 272, w: 96, h: 64, ...SOL_COULOIR, bande: false },
    { x: 192, y: 464, w: 96, h: 112, ...SOL_COULOIR, bande: false },
    { x: 128, y: 560, w: 192, h: 192, base: 0xe6e6e6, ligne: 0xc4c4c4, motif: 'carreaux', pas: 32 }
  ],

  solides: [
    [520, 112, 140, 50], [504, 190, 80, 72], [628, 214, 46, 46], [754, 124, 24, 36], // service psycho-social
    [930, 112, 140, 50], [1080, 112, 80, 60], [940, 214, 90, 40], [1176, 130, 28, 36],
    [1304, 160, 144, 114], [1300, 108, 148, 24],
    [1600, 160, 72, 60], // service inclusif : table ronde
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
        'Service Psycho-social. Service Social. Centre de bien-être. Service Inclusif. Quatre mots, quatre flèches. La signalétique a pensé à tout, sauf à ceux qui ne savent pas par laquelle commencer.',
        { photo: 'photos/panneaux-rouges.jpg', couleur: 1 }
      )
    },
    {
      id: 'service_psycho_social',
      x: 600,
      y: 230,
      label: 'Le Service Psycho-social',
      action: examiner(
        'Le Service Psycho-social',
        'Un canapé, une table basse, une tasse qui traîne. Sur la porte entrouverte, l’affiche officielle : accompagnement psychologique, ateliers de bien-être, cellule d’écoute.',
        { photo: 'photos/service-psycho-social.jpg', couleur: 1 }
      )
    },
    {
      id: 'qr_violentometre_etage',
      x: 806,
      y: 408,
      label: 'L’affiche du violentomètre',
      action: qr('qr_jv_2')
    },
    {
      id: 'violentometre_etage',
      x: 846,
      y: 408,
      label: 'Les affiches de prévention',
      action: examiner(
        'Les affiches',
        'Le même thermomètre en trois couleurs qu’aux Cadets. On ne sait jamais sur quel couloir on va tomber dessus - c’est peut-être fait exprès.',
        { photo: 'photos/violentometre.jpg' }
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
      id: 'centre_bien_etre',
      x: 1376,
      y: 220,
      label: 'Le centre de bien-être',
      action: examiner(
        'Le centre de bien-être',
        'Des coussins au sol, une lumière tamisée, un diffuseur qui tourne en silence. Une affiche propose des séances de respiration le midi. Ça arrive. Personne ne vous y attend, mais la porte n’est jamais fermée à clé.'
      )
    },
    {
      id: 'service_inclusif',
      x: 1636,
      y: 190,
      label: 'Le Service Inclusif',
      action: examiner(
        'Le Service Inclusif',
        'Une table ronde, quatre chaises, pas de bureau entre vous et personne. Un dépliant explique en deux lignes qu’il s’adresse aux étudiant·es à besoins spécifiques : aménagements raisonnables, groupes de parole, soirées entre pairs, ateliers de sensibilisation.',
        { photo: 'photos/service-inclusif.jpg', couleur: 1 }
      )
    },
    {
      id: 'fenetre_etage',
      x: 1674,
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
      label: 'Le conseiller - Service Psycho-social',
      apparence: { cheveux: '#5a3a28', haut: '#1aa6a0', longs: true },
      action: branche('A', {
        deja: {
          titre: 'Le conseiller',
          corps: 'Ça va ? Je suis là jeudi. Et le reste de la semaine aussi, si tu changes d’avis. La porte reste ouverte.'
        }
      })
    },
    {
      // PNJ ajoute avec la restructuration en quatre panneaux. Son apparence
      // est une decision d'implementation par defaut : aucune planche de
      // reference n'a ete recue pour ce personnage precis (les photos
      // fournies decrivent le contenu des services, pas une apparence) - a
      // ajuster si une planche arrive. Nomme Marc (cf. le conseiller de
      // l'ESI deja etabli dans le recit, branche A).
      id: 'referent_inclusif',
      x: 1636,
      y: 150,
      dir: 'bas',
      label: 'Marc - Service Inclusif (ESI)',
      apparence: { cheveux: '#c9962c', haut: '#8a4fa8' },
      action: parler('Marc', () => ({
        corps:
          'On accompagne les étudiant·es à besoins spécifiques : aménagements raisonnables pour les cours et les examens, groupes de parole, soirées entre pairs, ateliers de sensibilisation. Pas de dossier à remplir pour venir en parler une première fois.'
      }))
    }
  ]
}
