import { useReglages, volume } from './reglages'

/**
 * Moteur audio : un seul AudioContext et trois bus (musique, effets, voix)
 * branches sur un volume general. Tout le son synthetise du jeu y passe, ce qui
 * permet de couper ou de regler le volume a tout moment.
 */
let ctx = null
let maitre = null
const bus = {}

export function contexte() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    maitre = ctx.createGain()
    maitre.connect(ctx.destination)
    ;['musique', 'effets', 'voix'].forEach((c) => {
      bus[c] = ctx.createGain()
      bus[c].connect(maitre)
    })
    appliquer()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** Noeud de sortie d'un canal. */
export function sortie(canal = 'effets') {
  contexte()
  return bus[canal]
}

function appliquer() {
  if (!ctx) return
  const r = useReglages.getState()
  const t = ctx.currentTime
  maitre.gain.setTargetAtTime(r.muet ? 0 : r.general, t, 0.03)
  bus.musique.gain.setTargetAtTime(r.musique, t, 0.03)
  bus.effets.gain.setTargetAtTime(r.effets, t, 0.03)
  bus.voix.gain.setTargetAtTime(r.voix, t, 0.03)
}

useReglages.subscribe(appliquer)
export { volume }
