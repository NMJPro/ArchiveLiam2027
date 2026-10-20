import { create } from 'zustand'
import { ARCHIVES, SEUIL_SECRET } from '../data/archives'
import { QUETES } from '../data/quetes'
import { BRANCHES } from '../data/branches'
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

// Les ecrans qui se succedent dans le jeu.
export const ECRAN = {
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

  /* ---- progression ---- */
  flags: {}, // drapeaux poses par les maps et les dialogues
  quetesFaites: [],
  branches: {}, // { A: { finie: true } }
  brancheActive: null // { id, noeud }
}

let idNotif = 0

export const useGame = create((set, get) => ({
  ...etatInitial,

  allerA: (ecran) => set({ ecran, panneau: null }),

  modifierStabilite: (delta) =>
    set((s) => ({
      stabilite: Math.max(0, Math.min(STABILITE_MAX, s.stabilite + delta))
    })),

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
  /* Embranchements                                                    */
  /* ---------------------------------------------------------------- */

  lancerBranche: (id) =>
    set({
      brancheActive: { id, noeud: BRANCHES[id].depart },
      ecran: ECRAN.BRANCHE,
      panneau: null
    }),

  avancerBranche: (noeud) =>
    set((s) => ({ brancheActive: { ...s.brancheActive, noeud } })),

  /**
   * Fin d'un parcours. `retry` : le joueur est parti avant la fin, la branche
   * reste disponible. Sinon elle est consideree comme vecue.
   */
  terminerBranche: (fin = {}) => {
    const b = get().brancheActive
    if (!b) return
    if (fin.retry) {
      set({ brancheActive: null, ecran: ECRAN.CARTE })
      return
    }
    const def = BRANCHES[b.id]
    set((s) => ({
      branches: { ...s.branches, [b.id]: { finie: true, noeud: b.noeud } },
      brancheActive: null
    }))
    if (fin.flag) get().poserFlag(fin.flag)
    get().poserFlag(`branche_${b.id}_finie`)
    get().gagnerCouleur(def.recompense, def.titre)
    set({ ecran: b.id === 'D' ? ECRAN.EPILOGUE : ECRAN.CARTE })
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
