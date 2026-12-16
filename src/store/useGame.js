import { create } from 'zustand'
import { ARCHIVES, SEUIL_SECRET } from '../data/archives'
import { QUETES } from '../data/quetes'
import RECIT_BRUT from '../data/recit.json'
import { corrigerRecit } from '../data/corrections-recit'
import { ecrire, lire, metaLire, metaEcrire, apercuDe } from './sauvegarde'
import { position } from '../game/position'
import { voix } from '../audio/voix'
import { sfx } from '../audio/sfx'

/**
 * Etat global du jeu.
 *
 * C'est le pont entre Phaser (la couche deplacement) et React (VN, combat, menus) :
 * Phaser lit `stabilite` pour ses effets visuels, React la modifie lors des choix
 * narratifs et des combats.
 *
 * Deuxieme jauge : la COULEUR. Elle ne baisse jamais. Chaque bon choix, chaque
 * souvenir retrouve, chaque quete accomplie en redonne un peu, et le monde passe
 * progressivement du noir et blanc a la couleur (voir `App.jsx` / `_couleur.scss`).
 */

export const STABILITE_MAX = 100
export const COULEUR_MAX = 100

// En dessous de ce seuil, le sting « Manque de sante » avertit une seule fois.
const SEUIL_STABILITE_BASSE = 25

// Le recit, avec les corrections qui doivent survivre a une regeneration de
// recit.json (cf. data/corrections-recit.js).
const RECIT = corrigerRecit(RECIT_BRUT)

// Les ecrans qui se succedent dans le jeu.
export const NOEUDS = RECIT.noeuds

export const ECRAN = {
  INTRO: 'intro', // avertissement + video d'introduction
  RECIT: 'recit', // le recit (dialogues, narration, choix) - plein ecran
  FIN: 'fin', // fin d'un parcours : ressources d'aide + code
  TITRE: 'titre',
  PROLOGUE: 'prologue',
  CARTE: 'carte', // n'importe quelle map : studio, rue, ecoles, secret
  CONVERSATION: 'conversation',
  COMBAT: 'combat',
  AUBE: 'aube', // le matin d'apres, avant de sortir
  BRANCHE: 'branche', // un embranchement narratif
  EPILOGUE: 'epilogue'
}

const etatInitial = {
  ecran: ECRAN.TITRE,

  // Mecanique centrale : remplace les points de vie classiques.
  stabilite: 72,

  // Compteur de repli sur soi. Chaque "S'Isoler" l'incremente et le malus est
  // cumulatif : c'est le message du jeu traduit en regle.
  replis: 0,

  // Archives ramassees dans l'appartement. Double usage : debloquer du dialogue
  // et servir d'actions en combat.
  archives: [],
  archivesUtilisees: [],

  // Traces des choix, relues dans l'epilogue.
  choix: [],

  // QR-codes scannes : ressources + fragments du mot secret.
  qrScannes: [],

  // Panneaux superposes (journal, fiches, plans, arcade...).
  panneau: null,

  // Point d'interet a portee de Liam sur la map, affiche par React.
  interaction: null,

  // File de notifications facon smartphone.
  notifications: [],

  resultatCombat: null,

  /* ---- le monde ---- */
  phase: 'nuit', // 'nuit' (appartement, conversation, combat) puis 'jour'
  carte: 'studio',
  entree: 'depart',
  visites: ['studio'],
  titreCarte: null,

  /* ---- la couleur ---- */
  couleur: 0,
  evenementCouleur: 0, // incremente a chaque gain : declenche l'eclat visuel

  /* ---- recit ---- */
  recit: null, // { noeud, carteNoeud, pas }
  // Pile des noeuds deja lus sur l'ecran de recit courant, pour le bouton
  // « Precedent » (relire sans rejouer les effets : pas persiste, purement
  // une commodite de la session en cours).
  recitHistorique: [],
  objectif: null, // { carte, x, y, label, id } : ou aller sur la map
  combat: null, // { boss, emp } : jauge d'Emprise pendant un combat scripte
  fin: null, // { victoire, code }
  archivesNoms: {}, // archives du recit : { id: nom }
  menu: null, // null | 'pause' | 'options' | 'sauver' | 'charger'
  menuOrigine: null, // d'ou le menu a ete ouvert ('titre' | 'jeu')
  reprise: null, // position a restaurer apres un chargement

  /* ---- progression ---- */
  flags: {}, // drapeaux poses par les maps et les dialogues
  quetesFaites: []
}

const slug = (t) =>
  't_' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40)

// Les objets ramasses au fil du recit (noeuds `objets`) n'ont pas d'entree
// predefinie dans ARCHIVES (qui ne couvre que les 4 souvenirs "phares"). Sans
// un `combat` utilisable, Combat.jsx plantait des qu'on ouvrait le menu
// ARCHIVES (ARCHIVES[id].combat.libelle sur un combat `null`). On leur donne
// donc une action de combat generique mais fonctionnelle, dans le meme
// esprit que les souvenirs phares : moins puissante, mais jamais cassee.
const archiveParDefaut = (nom) => ({
  titre: nom,
  icone: '\u25ab',
  texte: 'Un objet de plus dans les archives de Liam.',
  combat: {
    libelle: nom,
    effet: 'Un d\u00e9tail concret auquel se raccrocher.',
    degats: 16,
    stabilite: 5
  }
})

/** Champs conserves dans une sauvegarde. */
const CHAMPS = [
  'stabilite', 'replis', 'archives', 'archivesUtilisees', 'choix', 'qrScannes', 'phase', 'carte',
  'entree', 'visites', 'couleur', 'flags', 'quetesFaites', 'recit', 'objectif', 'combat', 'archivesNoms'
]

let idNotif = 0

export const useGame = create((set, get) => ({
  ...etatInitial,

  allerA: (ecran) => set({ ecran, panneau: null }),

  modifierStabilite: (delta) =>
    set((s) => {
      const stabilite = Math.max(0, Math.min(STABILITE_MAX, s.stabilite + delta))
      // Sting « Manque de sante » une seule fois au franchissement du seuil bas.
      if (s.stabilite >= SEUIL_STABILITE_BASSE && stabilite < SEUIL_STABILITE_BASSE) {
        sfx.jouerSting('manque-de-sante')
      }
      return { stabilite }
    }),

  ajouterRepli: () => set((s) => ({ replis: s.replis + 1 })),

  /* ---------------------------------------------------------------- */
  /* Couleur                                                           */
  /* ---------------------------------------------------------------- */

  gagnerCouleur: (n, source) => {
    if (!n || n <= 0) return
    const avant = get().couleur
    const apres = Math.min(COULEUR_MAX, avant + n)
    if (apres === avant) return
    set((s) => ({ couleur: apres, evenementCouleur: s.evenementCouleur + 1 }))
    sfx.couleur()
    get().notifier({
      titre: 'Couleur +' + Math.round(apres - avant),
      corps: source || 'Le monde reprend un peu de couleur.',
      type: 'couleur'
    })
  },

  /* ---------------------------------------------------------------- */
  /* Archives                                                          */
  /* ---------------------------------------------------------------- */

  collecterArchive: (id) => {
    if (get().archives.includes(id)) return false
    const archive = ARCHIVES[id]
    set((s) => ({ archives: [...s.archives, id] }))
    get().notifier({
      titre: 'Archive récupérée',
      corps: archive ? archive.titre : id,
      type: 'archive'
    })
    get().gagnerCouleur(3, archive ? archive.titre : undefined)
    return true
  },

  consommerArchive: (id) =>
    set((s) => ({ archivesUtilisees: [...s.archivesUtilisees, id] })),

  // Les archives encore disponibles comme action de combat.
  archivesDisponibles: () => {
    const { archives, archivesUtilisees } = get()
    return archives.filter((id) => !archivesUtilisees.includes(id))
  },

  enregistrerChoix: (choix) => set((s) => ({ choix: [...s.choix, choix] })),

  /* ---------------------------------------------------------------- */
  /* QR-codes                                                          */
  /* ---------------------------------------------------------------- */

  scannerQR: (id) => {
    if (get().qrScannes.includes(id)) return false
    set((s) => ({ qrScannes: [...s.qrScannes, id] }))
    const n = get().qrScannes.length
    get().poserFlag(`qr_${id}`)
    get().gagnerCouleur(2, 'QR-code scanné')
    if (n === SEUIL_SECRET) {
      get().poserFlag('fragments_ok')
      get().notifier({
        titre: 'Fragments',
        corps: `${n} fragments réunis. Quelque chose s’est ouvert, au sous-sol de l’École des Cadets.`,
        type: 'alerte'
      })
    }
    return true
  },

  /* ---------------------------------------------------------------- */
  /* Drapeaux et quetes                                                */
  /* ---------------------------------------------------------------- */

  poserFlag: (id) => {
    if (get().flags[id]) return
    set((s) => ({ flags: { ...s.flags, [id]: true } }))

    // Au moins deux des trois premieres rencontres : debloque l'appel a Clara.
    const f = get().flags
    if (!f.deux_branches) {
      const nb = ['A', 'B', 'C'].filter((b) => f[`branche_${b}_finie`]).length
      if (nb >= 2) {
        set((s) => ({ flags: { ...s.flags, deux_branches: true } }))
        get().notifier({
          titre: 'Clara',
          corps: 'Vous avez de quoi lui raconter. Elle attend sur la place.',
          type: 'info'
        })
      }
    }
    get().verifierQuetes()
  },

  aFlag: (id) => !!get().flags[id],

  verifierQuetes: () => {
    const s = get()
    for (const [id, q] of Object.entries(QUETES)) {
      if (s.quetesFaites.includes(id)) continue
      if (!q.etapes.every((e) => get().flags[e.flag])) continue
      set((st) => ({ quetesFaites: [...st.quetesFaites, id] }))
      sfx.quete()
      get().notifier({ titre: 'Quête accomplie', corps: q.titre, type: 'quete' })
      if (q.couleur) get().gagnerCouleur(q.couleur, q.titre)
    }
  },

  /* ---------------------------------------------------------------- */
  /* Cartes                                                            */
  /* ---------------------------------------------------------------- */

  changerCarte: (id, entree = 'depart') =>
    set((s) => ({
      carte: id,
      entree,
      visites: s.visites.includes(id) ? s.visites : [...s.visites, id]
    })),

  afficherTitre: (titreCarte) => set({ titreCarte }),
  masquerTitre: () => set({ titreCarte: null }),

  /** Le matin apres la nuit : on rend la main a Liam, sur la meme map. */
  commencerJour: () =>
    set((s) => ({
      phase: 'jour',
      carte: 'studio',
      entree: 'matin',
      stabilite: Math.min(
        STABILITE_MAX,
        Math.max(s.stabilite, 50) + (s.resultatCombat === 'victoire' ? 14 : 4)
      ),
      ecran: ECRAN.CARTE,
      panneau: null
    })),

  /* ---------------------------------------------------------------- */
  /* Recit : le moteur d'histoire                                       */
  /*                                                                    */
  /* Le recit est un graphe de noeuds (src/data/recit.json) :           */
  /*   n  narration        d  dialogue          choix  choix du joueur   */
  /*   carte  deplacement sur une map, etape par etape (objectifs)       */
  /*   objets  archives ramassees               fin  fin d'un parcours   */
  /* ---------------------------------------------------------------- */

  /** Nouvelle partie : on repart de zero, puis intro. */
  nouvellePartie: () => {
    voix.arreter()
    set({ ...etatInitial, phase: 'jour', notifications: [], ecran: ECRAN.INTRO, menu: null, archivesNoms: {} })
  },

  /** Fin de l'intro : le jeu commence dans le studio, a 14h12. */
  demarrerRecit: () => {
    set({
      carte: 'studio', entree: 'depart', visites: ['studio'], phase: 'sombre',
      ecran: ECRAN.RECIT, recit: { noeud: RECIT.depart }, menu: null
    })
  },

  /** Passe au noeud `id`, en appliquant les effets des noeuds « silencieux ». */
  allerAuNoeud: (id) => {
    // Empile le noeud qu'on quitte pour le bouton « Precedent », seulement
    // quand on etait deja sur l'ecran de recit classique (pas en pleine
    // sequence de deplacement/combat) : relire un dialogue ne doit pas faire
    // apparaitre « Precedent » en pleine carte.
    if (get().ecran === ECRAN.RECIT && get().recit?.noeud) {
      set((s) => ({ recitHistorique: [...s.recitHistorique, s.recit.noeud].slice(-50) }))
    }
    let n = NOEUDS[id]
    let garde = 0
    while (n && n.t === 'objets' && garde++ < 20) {
      n.liste.forEach((nom) => get().collecterArchiveRecit(nom))
      id = n.suite
      n = NOEUDS[id]
    }
    if (!n) return
    // Combat interactif (Combat.jsx) : scene supplementaire, p.ex. sur le
    // chemin secret de la branche E. `n.suite` est ou reprendre le recit une
    // fois le combat termine (victoire ou defaite : meme suite, cf. demande).
    if (n.t === 'combat') {
      set((s) => ({
        combat: { boss: n.boss, suite: n.suite },
        ecran: ECRAN.COMBAT,
        recit: { ...(s.recit || {}), noeud: id },
        objectif: null
      }))
      return
    }
    const base = { combat: n.combat || null }
    if (n.t === 'carte') {
      set({ ...base, recit: { noeud: id, carteNoeud: id, pas: 0 } })
      get().lancerPas()
      get().sauvegarderAuto()
      return
    }
    // Entrer reellement dans une carte Phaser explorable depuis le recit
    // (p.ex. la Breche de l'Ombre, chemin secret de la branche E) : le
    // joueur s'y deplace librement, au lieu d'un choix de texte classique.
    // Chaque PNJ de la carte peut ensuite relancer le recit lui-meme
    // (cf. l'action `combattre`, qui rappelle allerAuNoeud).
    if (n.t === 'entrer_carte') {
      set((s) => ({
        ...base,
        ecran: ECRAN.CARTE,
        carte: n.carte,
        entree: n.entree || 'depart',
        visites: s.visites.includes(n.carte) ? s.visites : [...s.visites, n.carte],
        recit: { noeud: id },
        objectif: null
      }))
      get().sauvegarderAuto()
      return
    }
    if (n.t === 'fin') {
      const meta = metaLire()
      if (!meta.fins.includes(id)) meta.fins.push(id)
      meta.secret = true
      metaEcrire(meta)
      if (n.victoire) get().gagnerCouleur(40, 'Un parcours accompli')
      set({ ...base, recit: { ...(get().recit || {}), noeud: id }, fin: { victoire: n.victoire, code: n.code, id }, ecran: ECRAN.FIN, objectif: null })
      return
    }
    if (n.t === 'pas_fin') {
      get().finirPas()
      return
    }
    set((s) => ({ ...base, ecran: ECRAN.RECIT, recit: { ...(s.recit || {}), noeud: id }, objectif: null }))
  },

  /** Suite lineaire. */
  suiteRecit: () => {
    const n = NOEUDS[get().recit?.noeud]
    if (n?.suite) get().allerAuNoeud(n.suite)
  },

  /**
   * Revient au noeud precedent pour le relire (bouton « Precedent ») : pure
   * navigation, sans rejouer flags/Stabilite/Couleur ni retirer le noeud
   * courant de la pile avant (on avance a nouveau normalement ensuite).
   */
  revenirRecit: () => {
    const h = get().recitHistorique
    if (!h.length) return
    set((s) => ({
      recitHistorique: h.slice(0, -1),
      recit: { ...(s.recit || {}), noeud: h[h.length - 1] }
    }))
  },

  choisirRecit: (c) => {
    if (c.couleur) get().gagnerCouleur(c.couleur, 'Un bon choix')
    if (c.branche && !get().flags.parcours) set((s) => ({ flags: { ...s.flags, parcours: c.branche } }))
    get().enregistrerChoix({ noeud: get().recit?.noeud, texte: c.texte, branche: c.branche })
    get().allerAuNoeud(c.suite)
    get().sauvegarderAuto()
  },

  /** Les objets du recit rejoignent les Archives (et la Couleur). */
  collecterArchiveRecit: (nom) => {
    const id = slug(nom)
    if (!ARCHIVES[id]) ARCHIVES[id] = archiveParDefaut(nom)
    set((s) => ({ archivesNoms: { ...s.archivesNoms, [id]: nom } }))
    get().collecterArchive(id)
  },

  /* ---- etapes de deplacement ---- */

  lancerPas: () => {
    const { recit } = get()
    const n = NOEUDS[recit.carteNoeud]
    const p = n.pas[recit.pas]
    if (!p) return get().finirDeplacement()
    const s = get()
    const meme = s.carte === p.carte
    set({
      objectif: { carte: p.carte, x: p.x, y: p.y, label: p.label, id: `${recit.carteNoeud}:${recit.pas}` },
      ecran: ECRAN.CARTE,
      phase: p.carte === 'studio' ? 'sombre' : 'jour',
      carte: p.carte,
      entree: meme ? s.entree : n.entree && recit.pas === 0 ? n.entree : { studio: 'depart', rue: 'immeuble', info_rdc: 'rue', info_etage: 'escalier', secret: 'depart' }[p.carte],
      visites: s.visites.includes(p.carte) ? s.visites : [...s.visites, p.carte],
      titreCarte: recit.pas === 0 ? n.titre : null
    })
  },

  /** Le joueur est arrive a l'objectif : on joue le contenu de l'etape. */
  validerObjectif: () => {
    const { recit, objectif } = get()
    if (!objectif || !recit) return
    const n = NOEUDS[recit.carteNoeud]
    const p = n.pas[recit.pas]
    set({ objectif: null })
    sfx.valider()
    if (p.debut) get().allerAuNoeud(p.debut)
    else get().finirPas()
  },

  finirPas: () => {
    const { recit } = get()
    if (!recit?.carteNoeud) return
    set({ recit: { ...recit, pas: recit.pas + 1 } })
    const n = NOEUDS[recit.carteNoeud]
    if (recit.pas + 1 >= n.pas.length) get().finirDeplacement()
    else get().lancerPas()
  },

  finirDeplacement: () => {
    const { recit } = get()
    const n = NOEUDS[recit.carteNoeud]
    set({ objectif: null, recit: { noeud: recit.carteNoeud } })
    if (n.suite) get().allerAuNoeud(n.suite)
  },

  /* ---------------------------------------------------------------- */
  /* Sauvegarde / chargement                                            */
  /* ---------------------------------------------------------------- */

  instantane: () => {
    const s = get()
    const o = {}
    CHAMPS.forEach((k) => (o[k] = s[k]))
    o.ecran = s.ecran === ECRAN.RECIT ? ECRAN.RECIT : ECRAN.CARTE
    if (s.ecran === ECRAN.CARTE) o.reprise = { x: position.x, y: position.y, dir: position.dir }
    return o
  },

  peutSauver: () => [ECRAN.CARTE, ECRAN.RECIT].includes(get().ecran),

  sauver: (slot) => {
    if (!get().peutSauver()) return false
    const s = get()
    const lieu = s.objectif?.label ? `Objectif : ${s.objectif.label}` : s.ecran === ECRAN.RECIT ? 'Dans le récit' : 'Exploration'
    const ok = ecrire(slot, get().instantane(), apercuDe(s, lieu))
    if (ok && slot !== 'auto') get().notifier({ titre: 'Partie sauvegardée', corps: slot === 'auto' ? '' : `Emplacement ${slot}`, type: 'info' })
    return ok
  },

  sauvegarderAuto: () => {
    if (get().peutSauver()) get().sauver('auto')
  },

  charger: (slot) => {
    const d = lire(slot)
    if (!d) return false
    voix.arreter()
    const e = d.etat
    // restaure les archives du recit
    Object.entries(e.archivesNoms || {}).forEach(([id, nom]) => {
      if (!ARCHIVES[id]) ARCHIVES[id] = archiveParDefaut(nom)
    })
    set({ ...etatInitial, ...e, notifications: [], panneau: null, menu: null, fin: null, interaction: null })
    if (get().ecran === ECRAN.CARTE && get().recit?.carteNoeud && !get().objectif) get().lancerPas()
    return true
  },

  ouvrirMenu: (menu, origine) =>
    set((s) => ({ menu, menuOrigine: origine || s.menuOrigine || (s.ecran === ECRAN.TITRE ? 'titre' : 'jeu') })),
  fermerMenu: () => set({ menu: null }),

  retourTitre: () => {
    voix.arreter()
    sfx.arreterAmbiance()
    set({ ecran: ECRAN.TITRE, menu: null, panneau: null, fin: null, combat: null })
  },

  /* ---------------------------------------------------------------- */

  ouvrirPanneau: (panneau) => set({ panneau }),
  fermerPanneau: () => set({ panneau: null }),

  definirInteraction: (interaction) => set({ interaction }),

  notifier: (notif) => {
    const id = ++idNotif
    set((s) => ({ notifications: [...s.notifications, { ...notif, id }].slice(-4) }))
    setTimeout(() => {
      set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) }))
    }, 4200)
  },

  terminerCombat: (resultat) => set({ resultatCombat: resultat }),

  recommencer: () => set({ ...etatInitial, notifications: [] })
}))

/**
 * Code communaute genere a la fin. Il depend du parcours : deux joueurs
 * n'obtiennent pas le meme code, ce qui rend la recompense personnelle.
 * (Dans le jeu final ce serait valide cote serveur avant l'acces au Discord.)
 */
export function genererCode({ stabilite, replis, archives, resultatCombat, couleur = 0 }) {
  const socle = resultatCombat === 'victoire' ? 'LIAM' : 'ECHO'
  const a = String(archives.length).padStart(2, '0')
  const b = String(Math.round(stabilite)).padStart(2, '0')
  const c = String(replis).padStart(2, '0')
  const k = String(Math.round(couleur)).padStart(2, '0')
  return `${socle}-${a}${b}-${c}${resultatCombat === 'victoire' ? 'A' : 'B'}-${k}`
}
