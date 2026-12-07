/**
 * Les Archives : l'inventaire narratif de Liam.
 *
 * Chaque archive a deux vies. Dans l'appartement c'est un souvenir qu'on ramasse
 * et qu'on lit. En combat, c'est une action : se rappeler qu'on a compte pour
 * quelqu'un, c'est ce qui fait reculer l'anxiete.
 */

export const ARCHIVES = {
  photo_parents: {
    titre: 'Photo - été 2019',
    icone: '▣',
    texte:
      "Eux trois devant la maison de Jambes. Papa fait sa tête de quelqu'un qui déteste les photos. " +
      "Je l'ai gardée dans le tiroir parce que sur le bureau, je la regardais trop.",
    combat: {
      libelle: 'Photo - été 2019',
      effet: "Ils ont existé. Ça, personne ne peut le supprimer.",
      degats: 22,
      stabilite: 8
    }
  },

  premier_message: {
    titre: 'Premier message de Clara',
    icone: '✉',
    texte:
      '« slt, t\'es le seul du serveur à avoir compris ma blague pourrie sur Omori. ' +
      'je te garde. » - 3 novembre, 01h14.',
    combat: {
      libelle: 'Premier message de Clara',
      effet: "Quelqu'un t'a choisi, un jour, sans raison particulière.",
      degats: 26,
      stabilite: 10
    }
  },

  vocal_nuit: {
    titre: 'Vocal de 4h du matin',
    icone: '♪',
    texte:
      "Six heures de vocal, presque sans parler. Elle révisait, je dessinais. " +
      "On avait juste laissé le micro ouvert. C'est la nuit où j'ai le mieux dormi cette année.",
    combat: {
      libelle: 'Vocal de 4h du matin',
      effet: 'Le silence à deux, ce n’est pas le même silence.',
      degats: 20,
      stabilite: 14
    }
  },

  carnet_croquis: {
    titre: 'Carnet de croquis',
    icone: '✎',
    texte:
      "Trente pages, puis plus rien depuis février. La dernière page, c'est elle, " +
      "de mémoire, d'après un appel vidéo. Je n'ai jamais osé lui montrer.",
    combat: {
      libelle: 'Carnet de croquis',
      effet: 'Il reste quelque chose que tu sais faire.',
      degats: 24,
      stabilite: 6
    }
  }
}

/**
 * Ressources derriere les QR-codes. Dans le jeu final ces QR-codes sont
 * reellement scannables a l'ecran et renvoient vers les pages officielles.
 *
 * Chaque QR-code porte aussi un FRAGMENT (une lettre). Onze fragments forment
 * le mot ARCHIVELIAM ; en trouver SEUIL_SECRET ouvre la porte du sous-sol, au
 * École des Cadets, et mene a la map secrete.
 */
export const FRAGMENTS = {
  esi_campus: 'A',
  ligne_ecoute: 'R',
  qr_rue_1: 'C',
  qr_rue_2: 'H',
  qr_info_1: 'I',
  qr_info_2: 'V',
  qr_info_3: 'E',
  qr_jv_1: 'L',
  qr_jv_2: 'I',
  qr_jv_3: 'A',
  qr_secret: 'M'
}
export const MOT_SECRET = Object.values(FRAGMENTS).join('')
export const SEUIL_SECRET = 7

export const RESSOURCES_QR = {
  esi_campus: {
    titre: 'Service Psycho-social - HEAJ',
    sous_titre: 'QR-code du couloir C',
    lignes: [
      'Un accompagnement psychologique confidentiel, assuré par la psychologue de l’école, sans justificatif à apporter.',
      'Des ateliers de bien-être animés par la déléguée bien-être : méditation de pleine conscience, auto-massage, les « midis du bien-être ».',
      'Une cellule d’écoute dédiée aux situations de harcèlement, avec une personne de contact identifiée.',
      'L’accueil est confidentiel et ouvert toute l’année.'
    ],
    note: 'Ressource affichée dans le prototype à titre d’exemple. Les aides financières et administratives relèvent, elles, du Service Social voisin.',
    lien: {
      texte: 'Service Psycho-Social — HEAJ',
      url: 'https://heajbe.sharepoint.com/sites/HEAJ/SitePages/Service-Psycho-Social.aspx'
    }
  },
  ligne_ecoute: {
    titre: 'Parler à quelqu’un, maintenant',
    sous_titre: 'QR-code de la chambre',
    lignes: [
      'Belgique - Centre de prévention du suicide : 0800 32 123 (24h/24, gratuit)',
      'Belgique - Télé-Accueil : 107 (24h/24, anonyme)'
    ],
    note: 'Numéros réels. Le reste de ce prototype est une fiction.'
  },

  /* ---- la rue ---- */
  qr_rue_1: {
    titre: 'Ancrage 5-4-3-2-1',
    sous_titre: 'Autocollant sur le lampadaire',
    lignes: [
      'Nommez 5 choses que vous voyez, 4 que vous touchez, 3 que vous entendez.',
      '2 que vous sentez, 1 que vous goûtez.',
      'Ça ne règle rien. Ça ramène juste le corps ici, sous la pluie, maintenant.'
    ],
    note: 'Technique d’ancrage couramment utilisée pour apaiser une montée d’angoisse.'
  },
  qr_rue_2: {
    titre: 'Écrire à quelqu’un',
    sous_titre: 'Collé sur une boîte aux lettres',
    lignes: [
      'Un message de trois lignes suffit.',
      'Pas besoin d’expliquer tout ce qu’on n’a pas dit depuis des semaines.',
      '« Je pense à toi. Tu me manques. Tu as dix minutes ? »'
    ],
    note: 'Écrire le premier message est souvent la partie la plus difficile.'
  },

  /* ---- ecole Infographie ---- */
  qr_info_1: {
    titre: 'Service Social - HEAJ',
    sous_titre: 'Rack de brochures, couloir principal',
    lignes: [
      'Logement, budget, bourse : des questions concrètes, des réponses concrètes.',
      'Beaucoup d’étudiants ne savent pas que ce service existe.',
      'Rendez-vous gratuit, sans justificatif.'
    ],
    note: 'Contenu illustratif. Vérifiez les contacts auprès de votre établissement.'
  },
  qr_info_2: {
    titre: 'Parler à un pair',
    sous_titre: 'Table de la cour',
    lignes: [
      'Parler à quelqu’un de sa promo n’est pas moins sérieux que parler à un professionnel.',
      'Les deux se complètent.',
      'Pour commencer : « Ça va, toi, en vrai ? »'
    ],
    note: 'Contenu illustratif.'
  },
  qr_info_3: {
    titre: 'Créer pour dire',
    sous_titre: 'Mur de l’atelier',
    lignes: [
      'Dessiner, écrire, composer : mettre dehors ce qui tourne dedans.',
      'Pas besoin que ce soit beau. Pas besoin de le montrer.',
      'Un trait par jour suffit.'
    ],
    note: 'Contenu illustratif.'
  },

  /* ---- ecole Jeux Video ---- */
  qr_jv_1: {
    titre: 'Prendre rendez-vous - Service Psycho-social',
    sous_titre: 'Affiche du hall',
    lignes: [
      'Un formulaire de quatre lignes. Une adresse mail. Un créneau.',
      'Vous n’avez pas à justifier d’aller « assez mal » pour venir.',
      'On peut venir une seule fois, juste pour voir.'
    ],
    note: 'Signalétique reprise à titre d’illustration.',
    lien: {
      texte: 'Service Psycho-Social — HEAJ',
      url: 'https://heajbe.sharepoint.com/sites/HEAJ/SitePages/Service-Psycho-Social.aspx'
    }
  },
  qr_jv_2: {
    titre: 'Le violentomètre',
    sous_titre: 'Porte C217, à côté des affiches',
    lignes: [
      'Un outil pour repérer ce qui est sain, et ce qui ne l’est pas, dans une relation.',
      'Vert : je me sens libre. Orange : je suis en alerte. Rouge : je demande de l’aide.',
      'Il s’applique aux relations en ligne comme aux autres.'
    ],
    note: 'Le violentomètre est un outil de prévention existant, affiché dans plusieurs établissements.',
    lien: {
      texte: 'Service Psycho-Social — HEAJ',
      url: 'https://heajbe.sharepoint.com/sites/HEAJ/SitePages/Service-Psycho-Social.aspx'
    }
  },
  qr_jv_3: {
    titre: 'Dormir',
    sous_titre: 'Salle des machines',
    lignes: [
      'Les nuits d’écran jusqu’à 4h ne sont pas toujours un choix.',
      'Un rituel simple : écran éteint une heure plus tôt, une lumière chaude, quelque chose à lire.',
      'Si les nuits blanches s’installent, c’est une information, pas un défaut.'
    ],
    note: 'Contenu illustratif.'
  },

  /* ---- map secrete ---- */
  qr_secret: {
    titre: 'Ce que tu gardes',
    sous_titre: 'Dernier fragment',
    lignes: [
      'Garder, ce n’est pas rester.',
      'On peut emporter quelqu’un avec soi sans s’arrêter de marcher.',
      'ARCHIVE // LIAM'
    ],
    note: 'Fragment M. Le mot est complet.'
  }
}
