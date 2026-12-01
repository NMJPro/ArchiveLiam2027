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

/**
 * Libere completement un <audio> qu'on abandonne.
 *
 * Un `new Audio()` garde son decodeur (un "WebMediaPlayer") vivant tant que
 * rien ne l'y force explicitement - un simple `.pause()`, ou l'oubli pur et
 * simple de la reference, ne le rend qu'au prochain passage du ramasse-
 * miettes. Comme chaque ligne tente jusqu'a 4 formats (mp3/ogg/m4a/wav) et
 * que la plupart des identifiants n'ont pas de fichier du tout, un
 * parcours un peu rapide du recit cree des centaines d'elements abandonnes
 * d'un coup et finit par saturer la limite de lecteurs du navigateur
 * ("too many WebMediaPlayers"). On retire donc la source et on detache les
 * ecouteurs des qu'un essai est abandonne, pour que Chrome le libere tout
 * de suite plutot que d'attendre le GC.
 */
function liberer(a) {
  if (!a) return
  a.onerror = null
  a.onended = null
  a.pause()
  a.removeAttribute('src')
  a.load()
}

export const voix = {
  /** Joue la voix-off d'une ligne. Retourne une promesse resolue quand elle finit (ou immediatement si absente). */
  jouer(id, { surFin } = {}) {
    voix.arreter()
    if (!id || indisponibles.has(id)) return Promise.resolve(false)
    const r = useReglages.getState()
    if (!r.voixAuto) return Promise.resolve(false)
    const mon = ++jeton
    return new Promise((resolve) => {
      const essayer = (i, precedent) => {
        liberer(precedent)
        if (mon !== jeton) return resolve(false)
        if (i >= FORMATS.length) {
          indisponibles.add(id)
          return resolve(false)
        }
        const a = new Audio(`${base()}${id}.${FORMATS[i]}`)
        a.volume = volume('voix')
        a.onerror = () => essayer(i + 1, a)
        a.onended = () => {
          if (courant === a) courant = null
          surFin?.()
          resolve(true)
        }
        a.play()
          .then(() => {
            if (mon !== jeton) {
              liberer(a)
              return resolve(false)
            }
            courant = a
          })
          .catch(() => essayer(i + 1, a))
      }
      essayer(0, null)
    })
  },
  arreter() {
    jeton++
    if (courant) {
      liberer(courant)
      courant = null
    }
  },
  enCours: () => !!courant
}

// Le volume suit les reglages en direct, y compris pendant une replique.
useReglages.subscribe(() => {
  if (courant) courant.volume = volume('voix')
})
