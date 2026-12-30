/**
 * Identite sonore minimale, entierement synthetisee (aucun fichier audio).
 *
 * Le dossier decrit quatre familles de sons : notifications Discord, ambiance
 * realiste (pluie, frigo), sons psychologiques (battements de coeur) et petits
 * bips electroniques. On les approxime ici avec l'API Web Audio.
 *
 * Quand un lieu a une vraie piste enregistree (public/audio/musique/), on la
 * joue a la place de l'ambiance synthetisee ci-dessous (voir musique.js).
 */

import { contexte, sortie } from './moteur'
import { musique } from './musique'

let ambiance = null
let coeur = null

function audio() {
  return contexte()
}

// Le navigateur exige un geste utilisateur avant de laisser jouer du son.
export function debloquerAudio() {
  audio()
}

function bip(freq, duree, { type = 'square', gain = 0.05, delai = 0 } = {}) {
  const c = audio()
  const osc = c.createOscillator()
  const vol = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t = c.currentTime + delai
  vol.gain.setValueAtTime(0, t)
  vol.gain.linearRampToValueAtTime(gain, t + 0.008)
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duree)
  osc.connect(vol).connect(sortie('effets'))
  osc.start(t)
  osc.stop(t + duree + 0.02)
}

export const sfx = {
  // Son ponctuel enregistre (public/audio/musique/) ; passe-plat vers musique.js
  // pour garder un seul point d'entree audio pour le reste du jeu.
  jouerSting(nom) {
    musique.jouerSting(nom)
  },

  // Bruitage de scene ponctuel enregistre (public/audio/sfx/) ; voir le champ
  // `son` d'un noeud du recit (src/data/recit.json). Passe-plat vers
  // musique.js, meme logique que jouerSting ci-dessus.
  jouerBruitage(nom) {
    musique.jouerBruitage(nom)
  },

  // Le doublet ascendant caracteristique d'une notification.
  notification() {
    bip(880, 0.09, { type: 'sine', gain: 0.07 })
    bip(1174, 0.16, { type: 'sine', gain: 0.07, delai: 0.09 })
  },

  // Bip discret joue a chaque caractere du texte qui s'ecrit.
  typewriter() {
    bip(1600 + Math.random() * 200, 0.012, { type: 'square', gain: 0.012 })
  },

  survol() {
    bip(660, 0.03, { type: 'square', gain: 0.025 })
  },

  valider() {
    bip(523, 0.05, { type: 'square', gain: 0.05 })
    bip(784, 0.09, { type: 'square', gain: 0.05, delai: 0.05 })
  },

  ramasser() {
    bip(659, 0.05, { type: 'triangle', gain: 0.05 })
    bip(988, 0.12, { type: 'triangle', gain: 0.05, delai: 0.05 })
  },

  // Coup porte a l'anxiete.
  frapper() {
    const c = audio()
    const buf = c.createBuffer(1, c.sampleRate * 0.18, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
    }
    const src = c.createBufferSource()
    const filtre = c.createBiquadFilter()
    const vol = c.createGain()
    filtre.type = 'lowpass'
    filtre.frequency.value = 900
    vol.gain.value = 0.16
    src.buffer = buf
    src.connect(filtre).connect(vol).connect(sortie('effets'))
    src.start()
  },

  // Coup encaisse : plus grave, plus sourd.
  encaisser() {
    bip(110, 0.22, { type: 'sawtooth', gain: 0.07 })
    bip(82, 0.3, { type: 'sine', gain: 0.09, delai: 0.02 })
  },

  // Le repli sur soi : un son etouffe, presque agreable. C'est le piege.
  isoler() {
    bip(196, 0.5, { type: 'sine', gain: 0.06 })
    bip(147, 0.7, { type: 'sine', gain: 0.05, delai: 0.06 })
  },

  soin() {
    bip(659, 0.08, { type: 'sine', gain: 0.05 })
    bip(880, 0.08, { type: 'sine', gain: 0.05, delai: 0.07 })
    bip(1318, 0.2, { type: 'sine', gain: 0.05, delai: 0.14 })
  },

  // La couleur revient : arpege ascendant, un peu plus lumineux qu'un soin.
  couleur() {
    ;[523, 659, 784, 1047, 1319].forEach((f, i) =>
      bip(f, 0.22, { type: 'sine', gain: 0.045, delai: i * 0.07 })
    )
  },

  quete() {
    bip(392, 0.08, { type: 'triangle', gain: 0.06 })
    bip(523, 0.08, { type: 'triangle', gain: 0.06, delai: 0.08 })
    bip(784, 0.26, { type: 'triangle', gain: 0.06, delai: 0.16 })
  },

  // Une porte qui s'ouvre : bruit grave filtre + clac.
  porte() {
    const c = audio()
    const buf = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2)
    const src = c.createBufferSource()
    const f = c.createBiquadFilter()
    const v = c.createGain()
    f.type = 'lowpass'
    f.frequency.value = 420
    v.gain.value = 0.18
    src.buffer = buf
    src.connect(f).connect(v).connect(sortie('effets'))
    src.start()
    bip(140, 0.12, { type: 'triangle', gain: 0.05, delai: 0.18 })
  },

  // Balayage du scan d'un QR-code.
  scan() {
    for (let i = 0; i < 10; i++) bip(500 + i * 120, 0.05, { type: 'square', gain: 0.025, delai: i * 0.06 })
  },

  refus() {
    bip(180, 0.12, { type: 'square', gain: 0.05 })
    bip(140, 0.18, { type: 'square', gain: 0.05, delai: 0.1 })
  },

  /* -- boucles -- */

  // Bruit de fond du lieu. Chaque lieu a sa signature :
  //   pluie  - la chambre : pluie + bourdonnement du frigo
  //   rue    - la place : pluie plus large, trafic lointain
  //   ecole  - les couloirs : neon, murmure, pluie derriere les vitres
  //   secret - un souffle grave, presque musical
  //
  // `carteId` (optionnel) permet de preferer une vraie piste enregistree pour
  // ce lieu precis (musique.js) ; sans correspondance, on garde la synthese.
  demarrerAmbiance(type = 'pluie', carteId) {
    if (carteId && musique.aUneAmbiance(carteId)) {
      sfx.arreterAmbianceSynthetisee()
      musique.jouerAmbianceCarte(carteId)
      ambiance = { type: 'reel', carteId }
      return
    }
    musique.arreter()
    if (ambiance && ambiance.type === type) return
    sfx.arreterAmbianceSynthetisee()
    const c = audio()
    const profils = {
      pluie: { bruit: [2400, 0.4, 0.02], osc: [58, 'sine', 0.03] },
      rue: { bruit: [1800, 0.3, 0.032], osc: [46, 'sine', 0.018] },
      ecole: { bruit: [900, 0.6, 0.012], osc: [100, 'sine', 0.01] },
      secret: { bruit: [300, 0.5, 0.01], osc: [73, 'triangle', 0.035] }
    }
    const [freq, q, vol] = profils[type].bruit
    const [fo, to, vo] = profils[type].osc

    const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const bruit = c.createBufferSource()
    bruit.buffer = buf
    bruit.loop = true
    const filtre = c.createBiquadFilter()
    filtre.type = 'bandpass'
    filtre.frequency.value = freq
    filtre.Q.value = q
    const volBruit = c.createGain()
    volBruit.gain.value = vol

    const osc = c.createOscillator()
    osc.type = to
    osc.frequency.value = fo
    const volOsc = c.createGain()
    volOsc.gain.value = vo

    bruit.connect(filtre).connect(volBruit).connect(sortie('musique'))
    osc.connect(volOsc).connect(sortie('musique'))
    bruit.start()
    osc.start()
    ambiance = { type, bruit, osc }
  },

  // Coupe l'ambiance synthetisee (bruit + oscillateur) seulement ; appelee en
  // interne avant de (re)demarrer, synthetisee ou reelle.
  arreterAmbianceSynthetisee() {
    if (!ambiance || ambiance.type === 'reel') return
    try {
      ambiance.bruit.stop()
      ambiance.osc.stop()
    } catch (e) {
      /* deja arrete */
    }
    ambiance = null
  },

  // Coupe toute ambiance en cours, synthetisee ou reelle (fondu).
  arreterAmbiance() {
    sfx.arreterAmbianceSynthetisee()
    musique.arreter()
    ambiance = null
  },

  // Battements de coeur pendant le combat. Le tempo suit la Stabilite :
  // plus elle est basse, plus ca bat vite.
  demarrerCoeur() {
    if (coeur) return
    coeur = { intervalle: null, bpm: 70 }
    const battre = () => {
      bip(64, 0.13, { type: 'sine', gain: 0.09 })
      bip(58, 0.16, { type: 'sine', gain: 0.07, delai: 0.16 })
    }
    const planifier = () => {
      if (!coeur) return
      coeur.intervalle = setTimeout(() => {
        battre()
        planifier()
      }, 60000 / coeur.bpm)
    }
    planifier()
  },

  reglerCoeur(stabilite) {
    if (!coeur) return
    // 100 de stabilite -> 62 bpm ; 0 -> 132 bpm
    coeur.bpm = 62 + (1 - stabilite / 100) * 70
  },

  arreterCoeur() {
    if (!coeur) return
    clearTimeout(coeur.intervalle)
    coeur = null
  }
}
