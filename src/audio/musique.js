import { contexte, sortie } from './moteur'
import { volume } from './reglages'
import { fichier } from '../chemins'

/**
 * Musiques et ambiances enregistrees (public/audio/musique/*.mp3), en
 * complement des ambiances synthetisees de sfx.js.
 *
 * Deux familles :
 *  - des boucles (menu, ambiance de lieu, combat de boss, scenes de la
 *    branche secrete) jouees sur le bus "musique", avec un fondu enchaine
 *    d'une piste a l'autre (jamais de coupure brusque) ;
 *  - des sons ponctuels ("stings") joues une fois sur le bus "effets".
 *
 * Convention de noms (ASCII, pas d'espaces/accents, pour eviter tout souci
 * d'encodage d'URL) : voir FICHIERS plus bas pour la correspondance avec les
 * fichiers d'origine deposes par la production.
 */

const FICHIERS = {
  menu: 'menu.mp3',
  exterieur: 'exterieur.mp3',
  batimentA: 'batiment-a.mp3',
  ecoleRdc: 'ecole-rdc.mp3',
  ecoleEtage: 'ecole-etage.mp3',
  archives: 'archives.mp3',
  reveE: 'reve-e.mp3',
  bossE1: 'boss-1.mp3',
  bossE2: 'boss-2.mp3',
  bossE3: 'boss-3.mp3',
  claraTaquine: 'clara-taquine.mp3',
  claraTranquille: 'clara-tranquille.mp3',
  arcade: 'arcade.mp3'
}

// Carte (id de src/game/cartes/*) -> piste d'ambiance a jouer sur ce lieu.
// Les lieux absents (ex. studio, jv_sous_sol) gardent l'ambiance synthetisee
// existante de sfx.js : aucun enregistrement reel ne leur correspond.
const PISTE_PAR_CARTE = {
  rue: 'exterieur',
  info_rdc: 'batimentA',
  info_etage: 'batimentA',
  jv_rdc: 'ecoleRdc',
  jv_etage: 'ecoleEtage',
  secret: 'archives',
  // La Breche de l'Ombre (branche E) prolonge le reve commence en E.1 : pas
  // de coupure d'ambiance en y entrant, la meme boucle continue.
  breche: 'reveE'
}

const STINGS = {
  'game-over': 'game-over.mp3',
  'manque-de-sante': 'manque-de-sante.mp3',
  sonnette: 'sonnette.mp3'
}

/**
 * Bruitages de scene enregistres (public/audio/sfx/*.mp3), un par identifiant
 * logique (champ `son` d'un noeud du recit, ex. "porte-ouverture").
 * Convention identique a celle de `voix.js` : si le fichier n'existe pas, on
 * echoue silencieusement (le jeu continue sans bruitage).
 */
const BRUITAGES = {
  'soupir-femme': 'soupir-femme.mp3',
  'chute-tel-lit': 'chute-tel-lit.mp3',
  'bruit-bois-marche': 'bruit-bois-marche.mp3',
  volet: 'volet.mp3',
  'ouverture-fenetre': 'ouverture-fenetre.mp3',
  'sac-plastique': 'sac-plastique.mp3',
  'toc-toc': 'toc-toc.mp3',
  'telephone-vibre': 'telephone-vibre.mp3',
  'soupir-soulagement': 'soupir-soulagement.mp3',
  coucher: 'coucher.mp3',
  'porte-ouverture': 'porte-ouverture.mp3',
  'bruit-exterieur': 'bruit-exterieur.mp3',
  'soupir-fort-liam': 'soupir-fort-liam.mp3',
  'bouton-pc': 'bouton-pc.mp3',
  'souris-click': 'souris-click.mp3',
  'toc-toc-mere-clara': 'toc-toc-mere-clara.mp3',
  'coeur-bat': 'coeur-bat.mp3',
  'crise-liam': 'crise-liam.mp3',
  'porte-slam': 'porte-slam.mp3',
  'discord-call': 'discord-call.mp3',
  talon: 'talon.mp3',
  'bruit-de-pa': 'bruit-de-pa.mp3',
  'serviette-mouillee': 'serviette-mouillee.mp3',
  papier: 'papier.mp3',
  feutre: 'feutre.mp3',
  'paquet-toc-toc': 'paquet-toc-toc.mp3',
  'ouvrir-paquet': 'ouvrir-paquet.mp3',
  'retenir-souffle': 'retenir-souffle.mp3',
  page: 'page.mp3',
  crayon: 'crayon.mp3',
  usb: 'usb.mp3',
  'vibration-continue': 'vibration-continue.mp3',
  'discord-call-vibr': 'discord-call-vibr.mp3',
  appel: 'appel.mp3',
  prise: 'prise.mp3',
  lit: 'lit.mp3',
  cam: 'cam.mp3',
  'discord-appel-liam': 'discord-appel-liam.mp3',
  gilet: 'gilet.mp3',
  boire: 'boire.mp3',
  escalier: 'escalier.mp3'
}

// Certains enregistrements sont mixes bien plus fort que les autres effets :
// un multiplicateur par sting (sur le volume "Effets" deja choisi par le
// joueur) corrige ça sans retoucher le fichier audio lui-meme.
const VOLUME_STING = {
  sonnette: 0.4
}

const DUREE_FONDU = 1.1 // secondes, fondu enchaine entre deux pistes en boucle

let paireEl = null // deux <audio> en alternance, chacun sur son propre gain -> bus musique
let elementActif = null // { audio, gain } actuellement audible (ou null)
let pisteCourante = null
let arretDiffere = null // id du setTimeout d'un arret() en attente (voir arreter())

function creerPaire() {
  const c = contexte()
  const bus = sortie('musique')
  return [0, 1].map(() => {
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'auto'
    const source = c.createMediaElementSource(audio)
    const gain = c.createGain()
    gain.gain.value = 0
    source.connect(gain).connect(bus)
    return { audio, gain }
  })
}

function paire() {
  if (!paireEl) paireEl = creerPaire()
  return paireEl
}

/** Lance une piste en boucle (menu / ambiance / combat...), fondu enchaine si une autre jouait deja. */
function jouer(nom) {
  // Annule un arret() differe en attente (voir plus bas) : on est en train de
  // (re)lancer de la musique, un arret programme entre-temps ne doit plus avoir lieu.
  if (arretDiffere) { clearTimeout(arretDiffere); arretDiffere = null }

  if (pisteCourante === nom) {
    // Deja la bonne piste : si le navigateur avait bloque la lecture faute de
    // geste utilisateur, on retente simplement .play() sur l'element actif.
    if (elementActif && elementActif.audio.paused) elementActif.audio.play().catch(() => {})
    return
  }
  pisteCourante = nom
  const nomFichier = FICHIERS[nom]
  if (!nomFichier) return arreter()

  const [a, b] = paire()
  const precedent = elementActif
  const suivant = precedent === a ? b : a
  elementActif = suivant

  const c = contexte()
  const t = c.currentTime

  if (suivant.audio.src !== fichier(`audio/musique/${nomFichier}`)) {
    suivant.audio.src = fichier(`audio/musique/${nomFichier}`)
  }
  suivant.audio.currentTime = 0
  // Le volume reel passe par le GainNode (bus "musique") ; l'element reste a 1.
  suivant.gain.gain.cancelScheduledValues(t)
  suivant.gain.gain.setValueAtTime(0, t)
  suivant.audio.play().catch(() => {})
  suivant.gain.gain.linearRampToValueAtTime(1, t + DUREE_FONDU)

  if (precedent) {
    precedent.gain.gain.cancelScheduledValues(t)
    precedent.gain.gain.setValueAtTime(precedent.gain.gain.value, t)
    precedent.gain.gain.linearRampToValueAtTime(0, t + DUREE_FONDU)
    const aArreter = precedent.audio
    setTimeout(() => {
      if (aArreter !== suivant.audio) aArreter.pause()
    }, DUREE_FONDU * 1000 + 100)
  }
}

/**
 * Coupe toute musique en boucle en cours (fondu, pas de coupure brusque).
 *
 * L'arret reel est differe d'un tour de boucle d'evenements (setTimeout 0) au
 * lieu d'etre immediat. Raison : en developpement, le StrictMode de React
 * execute chaque effet deux fois au montage (monte -> demonte -> remonte,
 * tout de suite, de maniere synchrone) pour reveler les effets mal nettoyes.
 * Beaucoup d'ecrans lancent leur musique dans un effet dont le nettoyage
 * appelle `arreter()` (Titre, Combat...) : sans ce delai, le demontage
 * immediat de StrictMode coupait le son aussitot lance, avant meme la
 * premiere image audible - d'ou la musique qui "s'enclenche et disparait
 * quelques millisecondes apres" un peu partout dans le jeu. En differant
 * l'arret, le remontage immediat (qui relance la musique via `jouer()`, voir
 * plus haut) a le temps de l'annuler avant qu'il ne parte pour de vrai.
 */
function arreter() {
  if (arretDiffere) clearTimeout(arretDiffere)
  arretDiffere = setTimeout(() => {
    arretDiffere = null
    pisteCourante = null
    elementActif = null
    if (!paireEl) return
    const c = contexte()
    const t = c.currentTime
    paireEl.forEach(({ audio, gain }) => {
      gain.gain.cancelScheduledValues(t)
      gain.gain.setValueAtTime(gain.gain.value, t)
      gain.gain.linearRampToValueAtTime(0, t + DUREE_FONDU)
      setTimeout(() => audio.pause(), DUREE_FONDU * 1000 + 100)
    })
  }, 0)
}

export const musique = {
  /**
   * Ambiance du lieu courant. Renvoie true si une piste enregistree existe
   * pour cette carte (et a ete lancee) ; false sinon, pour laisser l'appelant
   * se rabattre sur l'ambiance synthetisee de sfx.js.
   */
  jouerAmbianceCarte(carteId) {
    const nom = PISTE_PAR_CARTE[carteId]
    if (!nom) return false
    jouer(nom)
    return true
  },

  /** true si la carte donnee a une piste enregistree (sans la lancer). */
  aUneAmbiance(carteId) {
    return !!PISTE_PAR_CARTE[carteId]
  },

  jouerMenu() {
    jouer('menu')
  },

  /** Les trois temps du combat de boss sur le chemin secret (branche E). */
  jouerBoss(phase = 0) {
    jouer(['bossE1', 'bossE2', 'bossE3'][phase] || 'bossE1')
  },

  jouerReveE() {
    jouer('reveE')
  },

  jouerClara(variante = 'tranquille') {
    jouer(variante === 'taquine' ? 'claraTaquine' : 'claraTranquille')
  },

  /** Piste en boucle par nom logique (clefs de FICHIERS) ; voir le champ `musique` d'un noeud du recit. */
  jouerPiste(nom) {
    jouer(nom)
  },

  arreter,

  /** Son ponctuel (une fois, pas de boucle), mixe sur le volume des effets. */
  jouerSting(nom) {
    const nomFichier = STINGS[nom]
    if (!nomFichier) return
    const a = new Audio(fichier(`audio/musique/${nomFichier}`))
    a.volume = volume('effets') * (VOLUME_STING[nom] ?? 1)
    a.play().catch(() => {})
  },

  /**
   * Bruitage de scene ponctuel (public/audio/sfx/) ; voir le champ `son` d'un
   * noeud du recit. Echec silencieux si le nom est inconnu ou le fichier
   * absent (meme logique que `jouerSting`).
   */
  jouerBruitage(nom) {
    const nomFichier = BRUITAGES[nom]
    if (!nomFichier) return
    const a = new Audio(fichier(`audio/sfx/${nomFichier}`))
    a.volume = volume('effets')
    a.play().catch(() => {})
  }
}
