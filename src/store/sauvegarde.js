/**
 * Sauvegardes : 3 emplacements manuels + 1 sauvegarde automatique, dans le
 * navigateur (localStorage). Une sauvegarde = un instantane de l'etat du jeu
 * (monde, recit, inventaire) + un apercu lisible pour le menu.
 */
const PREFIXE = 'archive-liam:slot:'
const META = 'archive-liam:meta'
export const SLOTS = ['auto', '1', '2', '3']
const VERSION = 1

const sur = (f, defaut) => {
  try {
    return f()
  } catch (e) {
    return defaut
  }
}

export function ecrire(slot, instantane, apercu) {
  return sur(() => {
    localStorage.setItem(
      PREFIXE + slot,
      JSON.stringify({ version: VERSION, date: Date.now(), apercu, etat: instantane })
    )
    return true
  }, false)
}

export function lire(slot) {
  return sur(() => {
    const brut = localStorage.getItem(PREFIXE + slot)
    if (!brut) return null
    const d = JSON.parse(brut)
    return d.version === VERSION ? d : null
  }, null)
}

export function effacer(slot) {
  sur(() => localStorage.removeItem(PREFIXE + slot))
}

/** Tous les emplacements, vides compris. */
export function lister() {
  return SLOTS.map((id) => ({ id, donnees: lire(id) }))
}

/** La sauvegarde la plus recente (pour « Continuer »). */
export function derniere() {
  return lister()
    .filter((s) => s.donnees)
    .sort((a, b) => b.donnees.date - a.donnees.date)[0] || null
}

/** Donnees qui survivent aux parties (ex. chemin secret debloque). */
export function metaLire() {
  return sur(() => JSON.parse(localStorage.getItem(META)) || { secret: false, fins: [] }, { secret: false, fins: [] })
}
export function metaEcrire(m) {
  sur(() => localStorage.setItem(META, JSON.stringify(m)))
}

export function apercuDe(etat, lieu) {
  return {
    lieu,
    couleur: Math.round(etat.couleur || 0),
    archives: (etat.archives || []).length,
    parcours: etat.flags?.parcours || null
  }
}
