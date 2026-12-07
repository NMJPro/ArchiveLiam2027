/**
 * Les embranchements narratifs de la journee.
 *
 * Quatre branches principales (A, B, C, D), dont certaines ont une sous-branche
 * « bis » (A2b, B2b, C2b, D2b...), plus un embranchement secret (S) lie a la
 * map secrete.
 *
 *   A - Le Service Psycho-social (etage de l'ecole Infographie)
 *   B - Nathan                (hall de l'ecole Jeux Video)
 *   C - Le carnet             (atelier de l'ecole Infographie)
 *   D - Le train du 14        (le banc, sur la place) - la fin de la journee
 *   S - La chambre des archives (map secrete)
 *
 * TOUT LE TEXTE EST PROVISOIRE : l'equipe fournira le recit complet. La
 * structure (noeuds, choix, drapeaux, recompenses de Couleur) est, elle, prete
 * a le recevoir : il suffit de remplacer les noeuds ci-dessous.
 *
 * Format d'un noeud :
 *   { perso, emotion, texte, suite }            replique
 *   { narration, suite }                        narration
 *   { ..., choix: [{ texte, couleur, stabilite, suite, flag, requiert, indice }] }
 *   { ..., fin: { flag, retry } }               dernier noeud ; `retry: true` rend
 *                                               la branche rejouable plus tard
 *
 * `couleur` sur un choix : combien de Couleur ce choix redonne au monde.
 * `recompense` sur la branche : bonus de Couleur a la fin d'un parcours abouti.
 */

export const BRANCHES = {
  /* ================================================================ */
  /* A - Le Service Psycho-social                                      */
  /* ================================================================ */
  A: {
    titre: 'Le Service Psycho-social',
    lieu: 'Bâtiment A - 2e étage',
    depart: 'A1',
    recompense: 5,
    nodes: {
      A1: {
        narration:
          "C217. La porte est entrouverte. Sur l'affiche : Service Psycho-social. Vous êtes passé trois fois devant cette semaine, sans ralentir.",
        suite: 'A1b'
      },
      A1b: {
        perso: 'hanna',
        emotion: 'sourire',
        texte:
          "Tu peux entrer, tu sais. Je ne mords pas. Et il y a du café, à peu près buvable.",
        choix: [
          { texte: 'Entrer et s’asseoir.', couleur: 3, stabilite: +4, suite: 'A2' },
          { texte: '« Je cherchais les toilettes. »', couleur: 0, stabilite: -2, suite: 'A1x' },
          { texte: 'Repartir.', couleur: 0, stabilite: -6, suite: 'A_repart' }
        ]
      },
      A1x: {
        perso: 'hanna',
        emotion: 'sourire',
        texte:
          "Au bout du couloir, à droite. Mais la porte reste ouverte, si tu changes d'avis.",
        suite: 'A1y'
      },
      A1y: {
        narration:
          "Vous faites trois pas vers les toilettes. Puis vous revenez. Vous vous asseyez sans rien dire.",
        suite: 'A2'
      },
      A_repart: {
        narration:
          "Vous continuez dans le couloir. Derrière vous, la porte reste entrouverte. Elle le sera encore demain.",
        fin: { retry: true }
      },

      A2: {
        perso: 'hanna',
        emotion: 'neutre',
        texte: "Qu'est-ce qui t'amène ? Prends ton temps. Je n'ai rien d'autre avant dix heures.",
        choix: [
          {
            texte: 'Tout dire : les parents, l’appartement, Clara.',
            couleur: 5,
            stabilite: +10,
            suite: 'A2b'
          },
          {
            texte: 'Dire seulement que la fatigue s’accumule.',
            couleur: 2,
            stabilite: +4,
            suite: 'A3'
          }
        ]
      },

      // --- sous-branche A2b : « tout dire » ---
      A2b: {
        perso: 'hanna',
        emotion: 'tendre',
        texte:
          "Merci de m'avoir confié ça. Ce que tu portes, tu n'as pas à le porter seul. Il existe un accompagnement psychologique, gratuit, ici. Et si ton année est menacée par ta situation, on peut regarder des aménagements.",
        choix: [
          {
            texte: 'Prendre rendez-vous pour jeudi.',
            couleur: 4,
            stabilite: +8,
            suite: 'A_fin_a',
            flag: 'rdv_pris'
          },
          { texte: 'Y réfléchir.', couleur: 2, stabilite: +3, suite: 'A_fin_b' }
        ]
      },
      A_fin_a: {
        narration:
          "Un papier avec un jour et une heure. Il tient dans la poche de votre sweat. C'est tout petit. C'est quelque chose.",
        fin: { flag: 'rdv_pris' }
      },
      A_fin_b: {
        narration:
          "Elle ne vous presse pas. Elle écrit son adresse mail sur le coin d'une feuille, et vous la laisse. Vous la gardez.",
        fin: {}
      },

      // --- A3 : « dire peu » ---
      A3: {
        perso: 'hanna',
        emotion: 'neutre',
        texte:
          "Alors on commence petit. Un rendez-vous, juste pour parler. Tu n'as rien à prouver.",
        choix: [
          { texte: '« D’accord. Jeudi. »', couleur: 3, stabilite: +5, suite: 'A_fin_c', flag: 'rdv_pris' },
          { texte: '« Je vous écris. »', couleur: 1, stabilite: +1, suite: 'A_fin_d' }
        ]
      },
      A_fin_c: {
        narration: "Jeudi, dix heures. Ça rentre dans l'agenda comme si de rien n'était.",
        fin: { flag: 'rdv_pris' }
      },
      A_fin_d: {
        narration: "« Je vous écris. » Vous ne savez pas encore si c'est vrai. Elle a l'air d'y croire.",
        fin: {}
      }
    }
  },

  /* ================================================================ */
  /* B - Nathan                                                        */
  /* ================================================================ */
  B: {
    titre: 'Nathan',
    lieu: 'École des Cadets - hall',
    depart: 'B1',
    recompense: 5,
    nodes: {
      B1: {
        narration:
          "Nathan est devant le distributeur, un sweat de l'asso jeux vidéo sur le dos. C'est lui, le message d'il y a deux semaines. Vous n'avez jamais répondu à sa réponse.",
        suite: 'B1b'
      },
      B1b: {
        perso: 'nathan',
        emotion: 'sourire',
        texte: "Eh, Liam ! Je pensais que t'avais changé de filière.",
        choix: [
          {
            texte: '« Désolé pour mon message. J’étais pas au top. »',
            couleur: 4,
            stabilite: +6,
            suite: 'B2'
          },
          { texte: 'Plaisanter pour désamorcer.', couleur: 2, stabilite: +2, suite: 'B2' },
          { texte: 'Dire salut et passer.', couleur: 0, stabilite: -3, suite: 'B_passe' }
        ]
      },
      B_passe: {
        narration:
          "Salut. Un signe de la main. Vous êtes déjà dans l'escalier quand vous réalisez que vous n'avez rien dit.",
        fin: { retry: true }
      },

      B2: {
        perso: 'nathan',
        emotion: 'neutre',
        texte:
          "Y'a une soirée jeux jeudi, dans la salle du bas. Rien d'obligatoire. Tu viens juste voir, si tu veux.",
        choix: [
          { texte: 'Venir jouer, pour de vrai.', couleur: 4, stabilite: +5, suite: 'B2b' },
          { texte: 'Venir regarder seulement.', couleur: 2, stabilite: +2, suite: 'B3' },
          { texte: '« Peut-être. »', couleur: 0, stabilite: 0, suite: 'B3' }
        ]
      },

      // --- sous-branche B2b ---
      B2b: {
        perso: 'nathan',
        emotion: 'sourire',
        texte: "Cool. Tu joues à quoi, en ce moment ?",
        suite: 'B2c'
      },
      B2c: {
        perso: 'liam',
        emotion: 'hesitant',
        texte: "Omori. Je l'ai fini avec quelqu'un. À distance.",
        suite: 'B2d'
      },
      B2d: {
        perso: 'nathan',
        emotion: 'neutre',
        texte: "…Ça te manque, la personne ?",
        choix: [
          { texte: 'Lui parler de Clara.', couleur: 4, stabilite: +6, suite: 'B_fin_a', flag: 'nathan_sait' },
          { texte: 'Changer de sujet.', couleur: 1, stabilite: -1, suite: 'B_fin_b' }
        ]
      },
      B_fin_a: {
        narration:
          "Vous parlez dix minutes. Il écoute sans conseiller. C'est exactement ce qu'il fallait.",
        fin: { flag: 'nathan_sait' }
      },
      B_fin_b: {
        narration:
          "Il n'insiste pas. Il note quelque chose sur son téléphone et vous le tend : son numéro.",
        fin: {}
      },

      B3: {
        narration: "Il vous tend son téléphone : « Mets ton numéro. Je te préviens pour jeudi. »",
        fin: {}
      }
    }
  },

  /* ================================================================ */
  /* C - Le carnet                                                     */
  /* ================================================================ */
  C: {
    titre: 'Le carnet',
    lieu: 'Bâtiment A - atelier',
    depart: 'C1',
    recompense: 5,
    nodes: {
      C1: {
        narration:
          "L'atelier sent le fusain et le café froid. Mme Vinck corrige des planches. Elle lève les yeux : « Liam. »",
        suite: 'C1b'
      },
      C1b: {
        perso: 'vinck',
        emotion: 'neutre',
        texte:
          "Je ne cherche pas à te mettre la pression. Je voulais seulement savoir si tu dessinais encore.",
        choix: [
          {
            texte: 'Lui montrer le carnet.',
            couleur: 5,
            stabilite: +8,
            suite: 'C2',
            requiert: 'carnet_croquis',
            indice: 'Nécessite le carnet de croquis'
          },
          { texte: '« Non. Plus rien depuis février. »', couleur: 0, stabilite: -3, suite: 'C1x' },
          { texte: 'Parler d’autre chose.', couleur: 1, stabilite: 0, suite: 'C3' }
        ]
      },
      C1x: {
        perso: 'vinck',
        emotion: 'neutre',
        texte: "Alors on recommence petit. Un trait par jour. Personne ne le verra.",
        suite: 'C3'
      },

      C2: {
        perso: 'vinck',
        emotion: 'tendre',
        texte:
          "…Tu l'as dessinée de mémoire ? C'est du bon dessin, Liam. Pas parce qu'il est juste. Parce qu'il est vrai.",
        choix: [
          { texte: 'Accepter de l’exposer au rendu de fin d’année.', couleur: 4, stabilite: +6, suite: 'C2b' },
          { texte: 'Garder le carnet pour soi.', couleur: 2, stabilite: +2, suite: 'C_fin_b' }
        ]
      },
      // --- sous-branche C2b ---
      C2b: {
        perso: 'liam',
        emotion: 'hesitant',
        texte: "Je crois qu'il faut que Clara le voie avant.",
        suite: 'C2c'
      },
      C2c: {
        perso: 'vinck',
        emotion: 'sourire',
        texte: "Alors fais-le dans cet ordre.",
        suite: 'C_fin_a'
      },
      C_fin_a: {
        narration:
          "Vous glissez le carnet dans votre sac, plus lourd qu'avant. Dans un sens. Dans l'autre aussi.",
        fin: { flag: 'carnet_promis' }
      },
      C_fin_b: {
        narration:
          "Vous refermez le carnet. Mme Vinck hoche la tête, sans déception. « Il sera là quand tu voudras. »",
        fin: {}
      },
      C3: {
        narration:
          "Un trait par jour. Pas de rendu, pas de note. Elle vous tend un crayon, un vrai, taillé au couteau.",
        fin: {}
      }
    }
  },

  /* ================================================================ */
  /* D - Le train du 14 (la fin de la journee)                         */
  /* ================================================================ */
  D: {
    titre: 'Le train du 14',
    lieu: 'La place - le banc',
    depart: 'D1',
    recompense: 6,
    nodes: {
      D1: {
        narration:
          "Le banc est mouillé. Vous vous asseyez quand même. Le téléphone vibre avant même que vous l'ayez sorti.",
        suite: 'D1b'
      },
      D1b: {
        perso: 'clara',
        emotion: 'tendre',
        texte: "T'as dormi ? … Je voulais pas te lâcher sur un silence, hier.",
        choix: [
          { texte: 'Lui raconter la journée.', couleur: 5, stabilite: +6, suite: 'D2' },
          { texte: '« Je ne suis pas prêt pour le 14. »', couleur: 3, stabilite: +3, suite: 'D2b' },
          { texte: 'Promettre le 14 sans y croire.', couleur: 0, stabilite: -6, suite: 'D2c' }
        ]
      },

      D2: {
        perso: 'clara',
        emotion: 'parle',
        texte: "Raconte. Les couloirs, le service, Nathan. Tout.",
        suite: 'D3'
      },
      D3: {
        perso: 'liam',
        emotion: 'sourire',
        texte:
          "…Voilà. C'est ça, ma journée. C'est pas grand-chose. C'est la première fois depuis longtemps que j'ai quelque chose à raconter.",
        choix: [
          { texte: 'Proposer qu’elle vienne à Namur, plutôt.', couleur: 4, stabilite: +4, suite: 'D_fin_a' },
          { texte: '« Je viendrai. Quand je serai prêt. »', couleur: 4, stabilite: +4, suite: 'D_fin_b' }
        ]
      },

      // --- sous-branche D2b : l'honnetete ---
      D2b: {
        perso: 'clara',
        emotion: 'tendre',
        texte:
          "Merci d'être honnête. Je préfère t'attendre que te voir arriver en fantôme.",
        suite: 'D_fin_c'
      },

      // --- sous-branche D2c : la fausse promesse ---
      D2c: {
        perso: 'clara',
        emotion: 'malaise',
        texte: "Tu me dis oui et ça sonne comme non. Liam.",
        choix: [
          { texte: 'Avouer : « Je ne sais pas. »', couleur: 3, stabilite: +3, suite: 'D_fin_c' },
          { texte: 'Raccrocher.', couleur: 0, stabilite: -8, suite: 'D_fin_d' }
        ]
      },

      D_fin_a: {
        narration:
          "« Namur sous la pluie ? Tu es sérieux ? » Vous riez. Elle aussi. Pour la première fois, le mot « venir » n'est plus à sens unique.",
        fin: { flag: 'fin_clara_namur' }
      },
      D_fin_b: {
        narration:
          "« Quand tu seras prêt. » Elle répète la phrase, lentement, comme pour la mémoriser.",
        fin: { flag: 'fin_clara_plus_tard' }
      },
      D_fin_c: {
        narration:
          "Rien n'est décidé. Mais plus rien n'est caché non plus. Ça pèse moins que prévu.",
        fin: { flag: 'fin_clara_honnete' }
      },
      D_fin_d: {
        narration:
          "L'écran s'éteint. Vous regardez la pluie sur le verre. Elle vous écrira demain. Elle l'a toujours fait.",
        fin: { flag: 'fin_clara_silence' }
      }
    }
  },

  /* ================================================================ */
  /* S - La chambre des archives (secret)                              */
  /* ================================================================ */
  S: {
    titre: 'La chambre des archives',
    lieu: 'Sous-sol - ???',
    depart: 'S1',
    recompense: 10,
    nodes: {
      S1: {
        narration:
          "La porte du fond n'était pas une porte. De l'autre côté, un couloir de cadres suspendus. Tout est à l'envers : les murs sont blancs, le sol est noir.",
        suite: 'S1b'
      },
      S1b: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte:
          "Tu as ramassé les fragments. La plupart des gens s'arrêtent aux affiches.",
        suite: 'S1c'
      },
      S1c: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte:
          "Je suis ce que tu as gardé. Tous les souvenirs que tu n'oses pas relire. Ils sont là. Ils ne te veulent pas de mal.",
        choix: [
          { texte: '« Je peux les voir ? »', couleur: 4, stabilite: +4, suite: 'S2' },
          { texte: '« Je ne suis pas prêt. »', couleur: 1, stabilite: 0, suite: 'S_repart' }
        ]
      },
      S_repart: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte: "Ils attendront. C'est ce qu'ils savent faire de mieux.",
        fin: { retry: true }
      },

      S2: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte: "Trois portes. Une cuisine, un carnet, une chambre. Laquelle ?",
        choix: [
          { texte: 'La cuisine de Jambes.', couleur: 5, stabilite: +8, suite: 'S2a' },
          { texte: 'Le carnet.', couleur: 3, stabilite: +4, suite: 'S3' },
          { texte: 'La chambre.', couleur: 2, stabilite: 0, suite: 'S3' }
        ]
      },

      // --- sous-branche S2a ---
      S2a: {
        narration:
          "Une odeur de café et de pain grillé. Quelqu'un fredonne, faux. Une voix dit : « Mange, tu vas être en retard. »",
        suite: 'S2b'
      },
      S2b: {
        perso: 'liam',
        emotion: 'triste',
        texte: "Je ne veux pas partir d'ici.",
        suite: 'S2c'
      },
      S2c: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte: "Tu n'as pas à partir. Tu peux emporter. C'est la différence.",
        choix: [
          { texte: 'Les emporter avec moi.', couleur: 5, stabilite: +10, suite: 'S3' },
          { texte: 'Rester un peu.', couleur: 1, stabilite: +2, suite: 'S2d' }
        ]
      },
      S2d: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte: "On peut rester un peu. Mais la pièce ne grandit pas, elle.",
        suite: 'S3'
      },

      S3: {
        perso: 'archiviste',
        emotion: 'neutre',
        texte:
          "Quand tu sortiras, rien n'aura changé dehors. Sauf toi. C'est suffisant.",
        suite: 'S_fin'
      },
      S_fin: {
        narration:
          "Le dernier fragment s'allume sous vos doigts : M. ARCHIVELIAM. Le mot est complet. Autour de vous, le monde reprend ses couleurs.",
        fin: { flag: 'secret_fini' }
      }
    }
  }
}
