import { useReglages, volume } from './reglages'

/**
 * Voix-off.
 *
 * Convention : chaque replique ou narration du recit porte un identifiant
 * (champ `voix`, ex. "A-12"). Le fichier attendu est :
 *
 *     public/audio/voix/<voix>.mp3        (ou .ogg / .wav / .m4a)
 *
 * Il suffit de deposer les fichiers dans ce dossier : aucune ligne de code a
 * changer. Si un fichier n'existe pas, le jeu continue en silence (le texte
 * reste affiche). La liste complete des lignes a enregistrer est fournie dans
 * VOIX_A_ENREGISTRER.csv.
 *
 * Les volumes (general, voix, muet) sont ceux du menu Options.
 */
const FORMATS = ['mp3', 'ogg', 'm4a', 'wav']
const base = () => import.meta.env.BASE_URL + 'audio/voix/'

let courant = null
let indisponibles = new Set() // identifiants sans fichier (evite de re-essayer)
let jeton = 0

export const voix = {
  /** Joue la voix-off d'une ligne. Retourne une promesse resolue quand elle finit (ou immediatement si absente). */
  jouer(id, { surFin } = {}) {
    voix.arreter()
    if (!id || indisponibles.has(id)) return Promise.resolve(false)
    const r = useReglages.getState()
    if (!r.voixAuto) return Promise.resolve(false)
    const mon = ++jeton
    return new Promise((resolve) => {
      const essayer = (i) => {
        if (mon !== jeton) return resolve(false)
        if (i >= FORMATS.length) {
          indisponibles.add(id)
          return resolve(false)
        }
        const a = new Audio(`${base()}${id}.${FORMATS[i]}`)
        a.volume = volume('voix')
        a.onerror = () => essayer(i + 1)
        a.onended = () => {
          if (courant === a) courant = null
          surFin?.()
          resolve(true)
        }
        a.play()
          .then(() => {
            if (mon !== jeton) {
              a.pause()
              return resolve(false)
            }
            courant = a
          })
          .catch(() => essayer(i + 1))
      }
      essayer(0)
    })
  },
  arreter() {
    jeton++
    if (courant) {
      courant.pause()
      courant = null
    }
  },
  enCours: () => !!courant
}

// Le volume suit les reglages en direct, y compris pendant une replique.
useReglages.subscribe(() => {
  if (courant) courant.volume = volume('voix')
})
