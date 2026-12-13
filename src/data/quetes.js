/**
 * Les quetes de la journee.
 *
 * Une quete est une liste d'etapes, chacune validee par un drapeau (`flag`) que
 * la map ou le dialogue pose. Quand toutes les etapes sont validees, la quete
 * est accomplie : le store donne la recompense de Couleur et notifie.
 *
 * Tout le texte est ici, comme pour script.js : il se relit sans toucher au code.
 * `ordre` fixe la priorite de l'objectif affiche dans le HUD.
 */

/**
 * Les sept quetes de la journee (hors fragments et embranchements) : c'est
 * leur accomplissement complet qui ouvre le chemin secret (branche E, cf.
 * Recit.jsx). Garde ces identifiants synchronises avec les cles de QUETES
 * ci-dessous si elles changent.
 */
export const QUETES_CHEMIN_SECRET = [
  'q_sortir',
  'q_chat',
  'q_qr_rue',
  'q_info_casier',
  'q_qr_info',
  'q_arcade',
  'q_qr_jv'
]

export const QUETES = {
  q_sortir: {
    ordre: 1,
    titre: 'Prendre l’air',
    lieu: 'rue',
    description: 'Il ne s’agit pas de décider quoi que ce soit. Juste sortir.',
    etapes: [{ flag: 'sorti_immeuble', texte: 'Descendre dans la rue' }],
    couleur: 3
  },

  q_chat: {
    ordre: 2,
    titre: 'Le chat de Mme Lambert',
    lieu: 'rue',
    description: 'La voisine du deuxième cherche Mitaine depuis ce matin.',
    etapes: [
      { flag: 'voisine_parle', texte: 'Parler à Mme Lambert, sur la place' },
      { flag: 'chat_trouve', texte: 'Retrouver Mitaine' },
      { flag: 'chat_rendu', texte: 'Le ramener à Mme Lambert' }
    ],
    couleur: 6
  },

  q_qr_rue: {
    ordre: 3,
    titre: 'Autocollants de la place',
    lieu: 'rue',
    description: 'Quelqu’un a laissé des QR-codes un peu partout sur la place.',
    etapes: [
      { flag: 'qr_qr_rue_1', texte: 'Le lampadaire' },
      { flag: 'qr_qr_rue_2', texte: 'La boîte aux lettres' }
    ],
    couleur: 4
  },

  q_info_casier: {
    ordre: 4,
    titre: 'Le casier 214',
    lieu: 'info_rdc',
    description: 'Un post-it dans votre poche : « casier 214 - clé dans l’atelier ».',
    etapes: [
      { flag: 'cle_casier', texte: 'Trouver la clé, dans l’atelier' },
      { flag: 'casier_ouvert', texte: 'Ouvrir le casier 214, dans le couloir' }
    ],
    couleur: 6
  },

  q_qr_info: {
    ordre: 5,
    titre: 'Bâtiment A - trois QR-codes',
    lieu: 'info_rdc',
    description: 'Le couloir, la cour, l’atelier.',
    etapes: [
      { flag: 'qr_qr_info_1', texte: 'Le rack de brochures (couloir)' },
      { flag: 'qr_qr_info_2', texte: 'La table de la cour' },
      { flag: 'qr_qr_info_3', texte: 'Le mur de l’atelier' }
    ],
    couleur: 5
  },

  q_arcade: {
    ordre: 6,
    titre: 'High score',
    lieu: 'jv_rdc',
    description: 'La borne du hall n’a pas été battue depuis des mois.',
    etapes: [{ flag: 'arcade_ok', texte: 'Battre le record de la borne d’arcade' }],
    couleur: 4
  },

  q_qr_jv: {
    ordre: 7,
    titre: 'École des Cadets - trois QR-codes',
    lieu: 'jv_rdc',
    description: 'Le hall, le couloir du premier, la salle des machines.',
    etapes: [
      { flag: 'qr_qr_jv_1', texte: 'L’affiche du hall' },
      { flag: 'qr_qr_jv_2', texte: 'Les affiches de la porte C217' },
      { flag: 'qr_qr_jv_3', texte: 'La salle des machines' }
    ],
    couleur: 5
  },

  q_fragments: {
    ordre: 8,
    titre: 'Les fragments',
    lieu: 'jv_etage',
    description: 'Chaque QR-code porte une lettre. Il en existe onze. Sept suffisent à ouvrir quelque chose.',
    etapes: [{ flag: 'fragments_ok', texte: 'Rassembler sept fragments' }],
    couleur: 4
  },

  /* ---- les embranchements, vus comme des objectifs ---- */
  q_A: {
    ordre: 20,
    titre: 'Pousser la porte du Service Psycho-social',
    lieu: 'info_etage',
    description: 'C217 est entrouverte. Vous êtes passé trois fois devant cette semaine.',
    etapes: [{ flag: 'branche_A_finie', texte: 'Entrer, et parler' }],
    couleur: 0
  },
  q_B: {
    ordre: 21,
    titre: 'Répondre à Nathan',
    lieu: 'jv_rdc',
    description: 'Il vous a répondu il y a deux semaines. Vous n’avez rien dit.',
    etapes: [{ flag: 'branche_B_finie', texte: 'Retrouver Nathan, dans le hall' }],
    couleur: 0
  },
  q_C: {
    ordre: 22,
    titre: 'Le carnet',
    lieu: 'info_rdc',
    description: 'Mme Vinck voudrait savoir si vous dessinez encore.',
    etapes: [{ flag: 'branche_C_finie', texte: 'Passer à l’atelier' }],
    couleur: 0
  },
  q_D: {
    ordre: 30,
    titre: 'Le train du 14',
    lieu: 'rue',
    description: 'Clara attend une réponse. Il faut d’abord avoir vécu un peu de cette journée.',
    etapes: [
      { flag: 'deux_branches', texte: 'Terminer au moins deux des trois premières rencontres' },
      { flag: 'branche_D_finie', texte: 'Rappeler Clara, sur le banc' }
    ],
    couleur: 0
  },
  q_S: {
    ordre: 40,
    titre: 'La chambre des archives',
    lieu: 'jv_sous_sol',
    description: 'Facultatif. Une porte que personne n’a vue.',
    etapes: [{ flag: 'branche_S_finie', texte: 'Traverser la porte du sous-sol' }],
    couleur: 0,
    secrete: true
  }
}
