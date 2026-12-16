import Phaser from 'phaser'
import { creerTexture, SPRITE_QR, SPRITE_CHAT } from './pixels'
import { chargerLPC, choisirLPC, frameLPC, ECHELLE_LPC } from './lpc'
import { position } from './position'
import { useGame, ECRAN } from '../store/useGame'
import { tactile, reinitialiserTactile } from './tactile'
import { sfx } from '../audio/sfx'
import { CARTES } from './cartes'
import { sol, bandeMur, voiture, etiquette, NOIR, BLANC } from './decor'

/** Taille de la fenetre de jeu (le monde, lui, peut etre beaucoup plus grand). */
export const LARGEUR = 960
export const HAUTEUR = 544

const VITESSE = 130
const COURSE = 1.55
const PORTEE_INTERACTION = 66
const CELLULE = 16

/**
 * Le moteur de cartes.
 *
 * Une seule scene Phaser sert toutes les maps : le studio de Liam, la place,
 * les deux ecoles, la map secrete. Chaque map est une simple description
 * (`src/game/cartes/*.js`) : zones praticables, mobilier, points d'interet,
 * sorties, PNJ. La scene la dessine, en deduit les collisions, et suit Liam avec
 * la camera. Changer de map = changer `carte` dans le store, la scene redemarre.
 */
export default class MapScene extends Phaser.Scene {
  constructor() {
    super('carte')
  }

  preload() {
    chargerLPC(this)
    if (!this.textures.exists('qr')) creerTexture(this, 'qr', SPRITE_QR)
    if (!this.textures.exists('chat')) creerTexture(this, 'chat', SPRITE_CHAT)
    this.creerTexturesEffets()
  }

  create() {
    const etat = useGame.getState()
    this.def = CARTES[etat.carte] || CARTES.studio
    const def = this.def

    this.direction = 'bas'
    this.frame_ = 0
    this.marche_ = 0
    this.horlogeMarche = 0
    this.interactionCourante = null
    etat.definirInteraction(null)
    this.transition = false
    this.armes = {}
    this.dernierRefus = 0
    this.reveil = performance.now()
    this.marcheurs = []
    this.vehicules = []

    this.cameras.main.setBounds(0, 0, def.largeur, def.hauteur)
    this.cameras.main.setBackgroundColor(def.fond ?? 0x000000)
    this.physics.world.setBounds(0, 0, def.largeur, def.hauteur)

    // Deux couches de dessin : le sol (0) et le mobilier (1). Liam est a 4.
    this.sol = this.add.graphics().setDepth(0)
    this.decor = this.add.graphics().setDepth(1)

    this.obstacles = this.physics.add.staticGroup()
    this.dessinerZones()
    def.dessiner?.(this, this.decor)
    this.creerCollisions()

    this.creerEntites()
    this.creerJoueur()
    this.creerEffets()

    this.clavier = this.input.keyboard.addKeys({
      haut: Phaser.Input.Keyboard.KeyCodes.UP,
      bas: Phaser.Input.Keyboard.KeyCodes.DOWN,
      gauche: Phaser.Input.Keyboard.KeyCodes.LEFT,
      droite: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      z: Phaser.Input.Keyboard.KeyCodes.Z,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      q: Phaser.Input.Keyboard.KeyCodes.Q,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      maj: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      espace: Phaser.Input.Keyboard.KeyCodes.SPACE,
      entree: Phaser.Input.Keyboard.KeyCodes.ENTER
    })
    this.clavier.espace.on('down', () => this.declencher())
    this.clavier.entree.on('down', () => this.declencher())

    // Le bouton d'action tactile passe par ici.
    tactile.declencher = () => this.declencher()

    // La scene survit aux ecrans de dialogue : React la met en veille et la
    // reveille via un evenement a nous (voir PhaserMount) - surtout PAS
    // 'visible'/'hidden', deja utilises par le VisibilityHandler natif de
    // Phaser pour les changements d'onglet du navigateur : les deux
    // systemes se marchaient dessus et provoquaient plantage/lag au retour
    // sur l'onglet.
    this.game.events.on('ecran-carte-visible', this.surVisibilite, this)

    // Changement de map demande de l'exterieur (sortie, voyage rapide, matin).
    this.desabonner = useGame.subscribe((s, prev) => {
      if (s.objectif !== prev.objectif && s.carte === prev.carte && s.entree === prev.entree) this.majObjectif()
      if (s.carte === prev.carte && s.entree === prev.entree) return
      if (this.scene?.isActive?.() || this.scene?.isSleeping?.()) this.scene.restart()
    })

    // Appele a la fermeture de la scene comme a la destruction du jeu (en
    // developpement, React monte deux fois le composant : le premier jeu est
    // detruit et ne doit plus ecouter le store).
    const nettoyer = () => {
      this.desabonner?.()
      this.desabonner = null
      this.game?.events?.off('ecran-carte-visible', this.surVisibilite, this)
      sfx.arreterAmbiance()
      tactile.declencher = null
      reinitialiserTactile()
    }
    this.events.once('shutdown', nettoyer)
    this.events.once('destroy', nettoyer)

    this.cameras.main.startFollow(this.joueur, true, 0.12, 0.12)
    this.cameras.main.fadeIn(280, 0, 0, 0)

    this.surVisibilite(useGame.getState().ecran === ECRAN.CARTE)

    // Titre de chapitre, la premiere fois seulement.
    if (def.nom && !etat.flags[`titre_${def.id}`]) {
      etat.poserFlag(`titre_${def.id}`)
      etat.afficherTitre({ nom: def.nom, sous: def.sous })
    }
    def.arrivee?.(this, useGame.getState())
  }

  /* ---------------------------------------------------------------- */
  /* Visibilite : la scene dort pendant les dialogues                   */
  /* ---------------------------------------------------------------- */

  surVisibilite(visible) {
    if (visible) {
      const s = useGame.getState()
      if (s.carte !== this.def.id) return this.scene.restart()
      this.reveil = performance.now()
      this.input.keyboard.enabled = true
      this.input.keyboard.resetKeys()
      reinitialiserTactile()
      sfx.demarrerAmbiance(this.def.ambiance || 'pluie', this.def.id)
    } else {
      this.input.keyboard.enabled = false
      sfx.arreterAmbiance()
    }
  }

  /* ---------------------------------------------------------------- */
  /* Decor                                                              */
  /* ---------------------------------------------------------------- */

  dessinerZones() {
    const { zones, sansBandes, mur } = this.def
    if (!zones) return
    const g = this.sol
    // Les murs d'abord : un sol qui deborde sur une bande la recouvre proprement.
    if (!sansBandes) {
      zones.forEach((z) => {
        if (z.bande === false) return
        bandeMur(g, z.x, z.y - 48, z.w, 48, z.mur || mur || {})
      })
    }
    zones.forEach((z) => sol(g, z.x, z.y, z.w, z.h, z))
  }

  /** Deduit les obstacles : soit une liste explicite, soit le complement des zones. */
  creerCollisions() {
    const { def } = this
    const rects = def.obstacles ? def.obstacles.map((r) => [...r]) : this.rectsBloques()
    const bloc = (x, y, w, h) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h)
      this.physics.add.existing(r, true)
      this.obstacles.add(r)
    }
    rects.forEach((r) => bloc(...r))
    ;(def.solides || []).forEach((r) => {
      if (def.obstacles) bloc(...r)
    })
    this.bloc = bloc
  }

  /** Grille de cellules libres -> rectangles de cellules bloquees, fusionnees. */
  rectsBloques() {
    const { largeur, hauteur, zones = [], solides = [] } = this.def
    const cols = Math.ceil(largeur / CELLULE)
    const rangs = Math.ceil(hauteur / CELLULE)
    const libre = new Uint8Array(cols * rangs)

    zones.forEach((z) => {
      const c0 = Math.floor(z.x / CELLULE)
      const c1 = Math.ceil((z.x + z.w) / CELLULE)
      const r0 = Math.floor(z.y / CELLULE)
      const r1 = Math.ceil((z.y + z.h) / CELLULE)
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) libre[r * cols + c] = 1
    })
    solides.forEach(([x, y, w, h]) => {
      const c0 = Math.floor(x / CELLULE)
      const c1 = Math.ceil((x + w) / CELLULE)
      const r0 = Math.floor(y / CELLULE)
      const r1 = Math.ceil((y + h) / CELLULE)
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) libre[r * cols + c] = 0
    })

    // Passes horizontales puis fusion verticale des rangees identiques.
    const sortie = []
    let ouverts = new Map()
    for (let r = 0; r < rangs; r++) {
      const suivants = new Map()
      let c = 0
      while (c < cols) {
        if (libre[r * cols + c]) {
          c++
          continue
        }
        const debut = c
        while (c < cols && !libre[r * cols + c]) c++
        const cle = `${debut}:${c - debut}`
        const existant = ouverts.get(cle)
        if (existant) {
          existant[3] += CELLULE
          suivants.set(cle, existant)
        } else {
          const rect = [debut * CELLULE, r * CELLULE, (c - debut) * CELLULE, CELLULE]
          sortie.push(rect)
          suivants.set(cle, rect)
        }
      }
      ouverts = suivants
    }
    return sortie
  }

  /* ---------------------------------------------------------------- */
  /* Entites : points d'interet, PNJ, passants, voitures                */
  /* ---------------------------------------------------------------- */

  creerEntites() {
    const { def } = this
    this.interactifs = []

    ;(def.interactifs || []).forEach((it) => this.ajouterInteractif(it))

    ;(def.pnj || []).forEach((p) => {
      const prefixe = choisirLPC(p)
      const sprite = this.add
        .sprite(p.x, p.y, `lpc-${prefixe}`, frameLPC({ bas: 'bas', haut: 'haut', gauche: 'gauche', droite: 'droite', cote: 'droite' }[p.dir || 'bas'], 0))
        .setScale(ECHELLE_LPC)
        .setDepth(4)
      // Un pnj respire : trois pixels d'amplitude, pas plus.
      this.tweens.add({ targets: sprite, y: p.y - 3, duration: 1300 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      this.bloc(p.x - 16, p.y + 8, 32, 22)
      this.ajouterInteractif({
        id: p.id,
        x: p.x,
        y: p.y,
        label: p.label,
        action: p.action,
        si: p.si,
        principal: p.principal,
        pnj: true,
        sprite,
        prefixe
      })
    })

    ;(def.marcheurs || []).forEach((m) => {
      const prefixe = choisirLPC(m)
      const [x0, y0] = m.chemin[0]
      const sprite = this.add.sprite(x0, y0, `lpc-${prefixe}`, frameLPC('bas', 0)).setScale(ECHELLE_LPC).setDepth(3).setAlpha(0.96)
      this.marcheurs.push({ ...m, sprite, prefixe, i: 1, sens: 1, horloge: 0, frame: 1 })
    })

    ;(def.sorties || []).forEach((s) => {
      if (s.label) {
        s.texte = etiquette(this, s.x + s.w / 2, s.y + s.h / 2, s.label, { taille: 8, profondeur: 3, alpha: 0.9 })
      }
    })

    this.creerVehicules()
    this.majObjectif()
  }

  /** L'objectif du recit : un point d'interet de plus, pose par le store. */
  majObjectif() {
    this.interactifs = (this.interactifs || []).filter((it) => {
      if (it.id !== '__objectif') return true
      it.marqueur?.destroy()
      it.anneau?.destroy()
      return false
    })
    const o = useGame.getState().objectif
    if (!o || o.carte !== this.def.id) return
    this.ajouterInteractif({
      // Rayon plus genereux que les points d'interet ordinaires : un objectif
      // de recit ne doit jamais sembler bloque a cause d'un alignement au
      // pixel pres, surtout pres d'un meuble qui oblige a le contourner.
      id: '__objectif', x: o.x, y: o.y, label: o.label, principal: true, symbole: '!', rayon: 100,
      action: () => useGame.getState().validerObjectif()
    })
    const it = this.interactifs[this.interactifs.length - 1]
    it.anneau = this.add.circle(o.x, o.y + 6, 26).setStrokeStyle(3, 0xffffff, 0.9).setDepth(2)
    this.tweens.add({ targets: it.anneau, scale: { from: 0.7, to: 1.5 }, alpha: { from: 0.9, to: 0 }, duration: 1300, repeat: -1 })
  }

  ajouterInteractif(it) {
    const marqueur = this.add
      .text(it.x, it.y - (it.pnj ? 56 : 10), it.symbole || '+', {
        fontFamily: 'monospace',
        fontSize: it.principal ? '26px' : '18px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(12)
    this.tweens.add({
      targets: marqueur,
      alpha: { from: 0.25, to: 1 },
      duration: it.principal ? 700 : 1200,
      yoyo: true,
      repeat: -1
    })
    let sprite = it.sprite
    if (it.texture) sprite = this.add.image(it.x, it.y, it.texture).setScale(it.echelle || 2).setDepth(3)
    this.interactifs.push({ ...it, marqueur, sprite })
  }

  actif(it) {
    return !it.si || it.si(useGame.getState())
  }

  /** Voitures qui passent dans la rue du bas : du mouvement dans un decor sinon fixe. */
  creerVehicules() {
    const lignes = this.def.vehicules
    if (!lignes) return
    const couleurs = [0xd8322c, 0x2b5db8, 0xe4cd8c, 0x5faa63, 0xf2c230, 0xcfcfcf, 0x2a2f55]
    couleurs.forEach((c) => {
      const cle = `voit-${c}`
      if (this.textures.exists(cle)) return
      const g = this.add.graphics()
      voiture(g, 4, 4, { couleur: c })
      g.generateTexture(cle, 128, 62)
      g.destroy()
    })

    lignes.forEach((ligne) => {
      const lancer = () => {
        const cle = `voit-${couleurs[Math.floor(Math.random() * couleurs.length)]}`
        const depart = ligne.sens > 0 ? -160 : this.def.largeur + 160
        const fin = ligne.sens > 0 ? this.def.largeur + 160 : -160
        const v = this.add.image(depart, ligne.y, cle).setDepth(2).setFlipX(ligne.sens < 0)
        this.tweens.add({
          targets: v,
          x: fin,
          duration: (Math.abs(fin - depart) / ligne.vitesse) * 1000,
          onComplete: () => v.destroy()
        })
        this.time.delayedCall(ligne.delai[0] + Math.random() * (ligne.delai[1] - ligne.delai[0]), lancer)
      }
      this.time.delayedCall(800 + Math.random() * 3500, lancer)
    })
  }

  /* ---------------------------------------------------------------- */
  /* Joueur                                                             */
  /* ---------------------------------------------------------------- */

  creerJoueur() {
    const etat = useGame.getState()
    const e = this.def.entrees[etat.entree] || this.def.entrees.depart
    this.direction = e.dir || 'bas'

    let { x, y } = e
    if (etat.reprise && etat.carte === this.def.id) {
      x = etat.reprise.x
      y = etat.reprise.y
      this.direction = etat.reprise.dir || 'bas'
      useGame.setState({ reprise: null })
    }
    this.joueur = this.physics.add.sprite(x, y, 'lpc-liam', frameLPC(this.direction, 0))
    this.joueur.setScale(ECHELLE_LPC)
    this.joueur.setDepth(4)
    this.joueur.body.setSize(16, 10).setOffset(24, 50)
    this.joueur.setCollideWorldBounds(true)
    this.physics.add.collider(this.joueur, this.obstacles)
  }

  /* ---------------------------------------------------------------- */
  /* Effets : ombre, lueur, pluie                                       */
  /* ---------------------------------------------------------------- */

  degradeRadial(cle, couleur, arrets) {
    if (this.textures.exists(cle)) return
    const taille = 1024
    const t = this.textures.createCanvas(cle, taille, taille)
    const ctx = t.getContext()
    const grad = ctx.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2)
    arrets.forEach(([pos, alpha]) => grad.addColorStop(pos, `rgba(${couleur},${alpha})`))
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, taille, taille)
    t.refresh()
  }

  creerTexturesEffets() {
    // L'ombre. Affichee tres grande (2600px) pour couvrir le cadre ou que Liam
    // se trouve : la flaque de lumiere occupe une fraction minuscule du rayon.
    this.degradeRadial('vignette', '0,0,0', [[0, 0], [0.038, 0], [0.08, 0.45], [0.115, 0.8], [0.155, 1], [1, 1]])
    // La lumiere de l'ecran, qui doit passer par-dessus l'ombre.
    this.degradeRadial('lueur', '255,255,255', [[0, 0.9], [0.22, 0.45], [0.5, 0.12], [1, 0]])

    if (!this.textures.exists('pluie')) {
      const t = this.textures.createCanvas('pluie', 256, 256)
      const ctx = t.getContext()
      ctx.strokeStyle = 'rgba(70,78,90,0.55)'
      ctx.lineWidth = 1.4
      for (let i = 0; i < 46; i++) {
        const x = Math.random() * 256
        const y = Math.random() * 256
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x - 5, y + 14)
        ctx.stroke()
      }
      t.refresh()
    }
  }

  creerEffets() {
    const { def } = this

    // La lumiere de l'ecran reste nette meme quand le reste s'efface : c'est le
    // point de fuite du personnage, et le dossier insiste dessus.
    this.vignette = null
    if (def.ombre) {
      this.vignette = this.add.image(LARGEUR / 2, HAUTEUR / 2, 'vignette').setDisplaySize(2600, 2600).setDepth(10)
    }
    const lueur = typeof def.lueur === 'function' ? def.lueur(useGame.getState()) : def.lueur
    if (lueur) {
      this.lueurEcran = this.add
        .image(lueur.x, lueur.y, 'lueur')
        .setDisplaySize(lueur.taille || 430, lueur.taille || 430)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.5)
        .setDepth(11)
      this.tweens.add({ targets: this.lueurEcran, alpha: { from: 0.42, to: 0.62 }, duration: 2400, yoyo: true, repeat: -1 })
    }

    if (def.pluie) {
      this.pluie = this.add
        .tileSprite(0, 0, LARGEUR, HAUTEUR, 'pluie')
        .setOrigin(0)
        .setScrollFactor(0)
        .setDepth(9)
        .setAlpha(def.pluie === true ? 0.55 : def.pluie)
    }

    // Etoiles / poussieres d'archive (map secrete) : quelques points qui scintillent.
    if (def.etoiles) {
      for (let i = 0; i < def.etoiles; i++) {
        const e = this.add
          .rectangle(Math.random() * def.largeur, Math.random() * def.hauteur, 3, 3, 0xffffff)
          .setDepth(0.5)
          .setAlpha(Math.random())
        this.tweens.add({ targets: e, alpha: { from: 0.1, to: 1 }, duration: 800 + Math.random() * 2600, yoyo: true, repeat: -1 })
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Boucle                                                             */
  /* ---------------------------------------------------------------- */

  declencher() {
    const jeu = useGame.getState()
    if (jeu.panneau || jeu.menu || jeu.ecran !== ECRAN.CARTE || this.transition) return
    if (performance.now() - this.reveil < 280) return
    const it = this.interactionCourante
    if (it) it.action?.(this, it)
  }

  /** Fondu au noir, puis action (changement de carte...). */
  sortir(action) {
    if (this.transition) return
    this.transition = true
    this.joueur.setVelocity(0, 0)
    this.cameras.main.fadeOut(220, 0, 0, 0)
    this.cameras.main.once('camerafadeoutcomplete', () => action())
  }

  update(_, delta) {
    if (this.transition) return
    const jeu = useGame.getState()
    const bloque = !!jeu.panneau || !!jeu.menu || jeu.ecran !== ECRAN.CARTE
    const def = this.def

    const k = this.clavier
    let vx = 0
    let vy = 0
    if (!bloque) {
      if (k.gauche.isDown || k.q.isDown || k.a.isDown) vx -= 1
      if (k.droite.isDown || k.d.isDown) vx += 1
      if (k.haut.isDown || k.z.isDown || k.w.isDown) vy -= 1
      if (k.bas.isDown || k.s.isDown) vy += 1
      vx += tactile.x
      vy += tactile.y
      vx = Phaser.Math.Clamp(vx, -1, 1)
      vy = Phaser.Math.Clamp(vy, -1, 1)
    }

    const vitesse = VITESSE * (k.maj.isDown && !bloque ? COURSE : 1)
    const norme = Math.hypot(vx, vy) || 1
    this.joueur.setVelocity((vx / norme) * vitesse, (vy / norme) * vitesse)

    if (vx !== 0 || vy !== 0) {
      this.direction = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 'gauche' : 'droite') : vy < 0 ? 'haut' : 'bas'
      this.horlogeMarche += delta * (vitesse / VITESSE)
      if (this.horlogeMarche > 85) {
        this.horlogeMarche = 0
        this.marche_ = (this.marche_ % 8) + 1
      }
    } else {
      this.marche_ = 0
    }
    this.joueur.setFrame(frameLPC(this.direction, this.marche_))
    position.x = this.joueur.x
    position.y = this.joueur.y
    position.dir = this.direction
    position.carte = def.id

    this.majInteractions(jeu)
    this.majSorties(jeu)
    this.majMarcheurs(delta)

    if (this.pluie) {
      this.pluie.tilePositionY -= delta * 0.55
      this.pluie.tilePositionX += delta * 0.12
    }

    // La piece se referme a mesure que la Stabilite tombe.
    if (this.vignette) {
      this.vignette.setPosition(this.joueur.x, this.joueur.y)
      this.vignette.setAlpha(Phaser.Math.Clamp(def.ombre(jeu), 0, 1))
    }
  }

  majInteractions(jeu) {
    // Deux candidats distincts : le meilleur point "principal" (objectif du
    // recit, PNJ) et le meilleur point secondaire (meuble a examiner, QR-code
    // decoratif...). Un point principal gagne toujours des qu'il est a sa
    // propre portee, meme si un point secondaire est geometriquement plus
    // proche : sans ca, un simple point d'ambiance pose tout pres (ex. "Le
    // couloir", a 24px a peine de l'objectif "Le couloir de l'ecole" dans
    // info_rdc - les deux reutilisent la meme zone de couloir) pouvait
    // voler l'interaction a l'objectif du recit en approchant par le cote,
    // alors qu'arriver bien pile dessus par un autre angle fonctionnait : le
    // joueur semblait bloque pour une raison invisible.
    let prochePrincipal = null
    let meilleurePrincipale = Infinity
    let procheSecondaire = null
    let meilleureSecondaire = Infinity
    // Le meilleur candidat de chaque categorie ne doit etre plafonne que par
    // SA propre portee (`it.rayon`, voir plus bas), jamais par la portee par
    // defaut : avant, la limite demarrait a PORTEE_INTERACTION (66px), si
    // bien qu'un interactif a portee elargie (ex. l'objectif du recit, rayon
    // 100, pour ne jamais sembler bloque pres d'un meuble qui oblige a le
    // contourner) ne pouvait en pratique jamais etre detecte au-dela de
    // 66px - son rayon elargi etait donc silencieusement ignore.
    for (const it of this.interactifs) {
      const visible = this.actif(it)
      if (it.sprite) it.sprite.setVisible(visible)
      if (it.virtuel) continue
      // Une seule mesure de distance par interactif et par frame (reutilisee
      // pour le marqueur comme pour la portee d'interaction) : evite de
      // recalculer deux fois la meme chose a chaque tour de boucle.
      const d = Phaser.Math.Distance.Between(this.joueur.x, this.joueur.y, it.x, it.y)
      if (it.marqueur) {
        const proximite = it.principal ? 1 : Phaser.Math.Clamp(1 - (d - 90) / 160, 0, 1)
        it.marqueur.setVisible(visible && proximite > 0.02)
        it.marqueur.setScale(0.8 + proximite * 0.25)
      }
      if (!visible) continue
      const portee = it.rayon || PORTEE_INTERACTION
      if (d >= portee) continue
      if (it.principal) {
        if (d < meilleurePrincipale) { meilleurePrincipale = d; prochePrincipal = it }
      } else if (d < meilleureSecondaire) {
        meilleureSecondaire = d; procheSecondaire = it
      }
    }
    const proche = prochePrincipal || procheSecondaire
    if (proche?.id !== this.interactionCourante?.id) {
      this.interactionCourante = proche
      jeu.definirInteraction(proche ? { id: proche.id, label: proche.label } : null)
      if (proche) sfx.survol()
    }
  }

  majSorties(jeu) {
    const sorties = this.def.sorties
    if (!sorties) return
    const c = this.joueur.body.center
    for (const s of sorties) {
      const ouverte = !s.si || s.si(jeu)
      s.texte?.setVisible(ouverte)
      const dedans = c.x >= s.x && c.x <= s.x + s.w && c.y >= s.y && c.y <= s.y + s.h
      if (!dedans) {
        this.armes[s.id] = true
        continue
      }
      if (!this.armes[s.id] || jeu.panneau) continue
      if (!ouverte) continue
      if (s.verrou && !s.verrou.si(jeu)) {
        const maintenant = performance.now()
        if (maintenant - this.dernierRefus > 2200) {
          this.dernierRefus = maintenant
          sfx.refus()
          const m = typeof s.verrou.message === 'function' ? s.verrou.message(jeu) : s.verrou.message
          jeu.ouvrirPanneau({ type: 'texte', titre: m.titre, corps: m.corps })
        }
        continue
      }
      this.armes[s.id] = false
      sfx.porte()
      this.sortir(() => {
        s.avant?.(useGame.getState())
        useGame.getState().changerCarte(s.vers, s.entree)
      })
      return
    }
  }

  majMarcheurs(delta) {
    for (const m of this.marcheurs) {
      const cible = m.chemin[m.i]
      const dx = cible[0] - m.sprite.x
      const dy = cible[1] - m.sprite.y
      const dist = Math.hypot(dx, dy)
      const pas = (m.vitesse * delta) / 1000
      if (dist <= pas) {
        m.sprite.setPosition(cible[0], cible[1])
        if (m.aller_retour) {
          if (m.i + m.sens >= m.chemin.length || m.i + m.sens < 0) m.sens *= -1
          m.i += m.sens
        } else {
          m.i = (m.i + 1) % m.chemin.length
        }
      } else {
        m.sprite.x += (dx / dist) * pas
        m.sprite.y += (dy / dist) * pas
        m.horloge += delta
        if (m.horloge > 110) {
          m.horloge = 0
          m.frame = (m.frame % 8) + 1
        }
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'gauche' : 'droite') : dy < 0 ? 'haut' : 'bas'
        m.sprite.setFrame(frameLPC(dir, m.frame))
      }
    }
  }
}
