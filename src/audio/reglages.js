import { create } from 'zustand'

/**
 * Reglages du joueur (volumes, sous-titres, vitesse du texte...).
 * Persistes dans le navigateur. Le moteur audio et le lecteur de voix-off
 * s'abonnent a ce store : changer un volume ici suffit, partout, a tout moment.
 */
const CLE = 'archive-liam:reglages'

export const DEFAUTS = {
  general: 0.8, // volume maitre
  musique: 0.7, // ambiances
  effets: 0.8, // sons d'interface et de jeu
  voix: 1, // voix-off
  muet: false,
  sousTitres: true, // afficher le texte quand une voix-off joue
  vitesseTexte: 'normal', // 'lent' | 'normal' | 'rapide' | 'instantane'
  voixAuto: true // lire la voix-off automatiquement
}

function charger() {
  try {
    const brut = localStorage.getItem(CLE)
    if (brut) return { ...DEFAUTS, ...JSON.parse(brut) }
  } catch (e) {
    /* stockage indisponible */
  }
  return { ...DEFAUTS }
}

function sauver(r) {
  try {
    localStorage.setItem(CLE, JSON.stringify(r))
  } catch (e) {
    /* stockage indisponible */
  }
}

const borne = (v) => Math.max(0, Math.min(1, Math.round(v * 100) / 100))

export const useReglages = create((set, get) => ({
  ...charger(),
  regler: (partiel) => {
    const suivant = { ...get(), ...partiel }
    ;['general', 'musique', 'effets', 'voix'].forEach((k) => {
      if (k in partiel) suivant[k] = borne(partiel[k])
    })
    set(suivant)
    const { regler, basculerMuet, plusFort, moinsFort, reinitialiser, ...donnees } = suivant
    sauver(donnees)
  },
  basculerMuet: () => get().regler({ muet: !get().muet }),
  plusFort: () => get().regler({ general: get().general + 0.1, muet: false }),
  moinsFort: () => get().regler({ general: get().general - 0.1 }),
  reinitialiser: () => get().regler({ ...DEFAUTS })
}))

/** Volume reel d'un canal (0..1), muet compris. */
export function volume(canal = 'effets') {
  const r = useReglages.getState()
  if (r.muet) return 0
  return r.general * (r[canal] ?? 1)
}

export const VITESSES = { lent: 40, normal: 22, rapide: 10, instantane: 0 }
