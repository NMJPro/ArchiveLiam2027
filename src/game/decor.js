/**
 * Boite a outils de dessin pour les maps.
 *
 * Tout est trace au trait (Phaser Graphics), comme le studio d'origine : aplats
 * clairs, gros contour noir. Les maps utilisent en plus des accents de couleur
 * releves sur les photos (briques, pierre jaune, panneaux rouges, carrelage
 * turquoise...). Tant que la Couleur du monde est a zero, ces accents se lisent
 * comme des gris ; ils apparaissent a mesure que le joueur fait de bons choix.
 *
 * Regle de luminosite : les sols restent clairs, les murs restent sombres, de
 * facon a ce que le noir et blanc du depart garde exactement le meme contraste.
 */

export const NOIR = 0x000000
export const BLANC = 0xffffff

/** Couleurs relevees sur les photos. */
export const COULEURS = {
  brique: 0xb4533a,
  briqueClair: 0xd98a6c,
  pierre: 0xe4cd8c,
  pierreOmbre: 0xc4aa66,
  granit: 0x8a8d90,
  rouge: 0xd8322c,
  orange: 0xf08a24,
  jaune: 0xf2c230,
  bleu: 0x2b5db8,
  turquoise: 0x2aa7a0,
  vert: 0x5faa63,
  menthe: 0xcfe8d2,
  brun: 0x5a3a28,
  creme: 0xf4ecd6,
  sable: 0xf0e2bd,
  asphalte: 0xcfcfcf,
  eau: 0xbcd6ea
}

/* ------------------------------------------------------------------ */
/* Primitives                                                           */
/* ------------------------------------------------------------------ */

/** Rectangle rempli a gros contour noir : le geste de base du lineart. */
export function boite(g, x, y, w, h, remplissage = BLANC, epaisseur = 3) {
  g.fillStyle(remplissage, 1).fillRect(x, y, w, h)
  g.lineStyle(epaisseur, NOIR, 1).strokeRect(x, y, w, h)
}

export function trait(g, x1, y1, x2, y2, ep = 2, couleur = NOIR, alpha = 1) {
  g.lineStyle(ep, couleur, alpha).lineBetween(x1, y1, x2, y2)
}

/** Pseudo-hasard deterministe : un decor qui ne bouge pas d'une partie a l'autre. */
export function alea(graine) {
  let s = graine * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

/* ------------------------------------------------------------------ */
/* Sols                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Remplit une zone au sol.
 * motif : carreaux | damier | pave | parquet | dalles | asphalte | gravier
 */
export function sol(g, x, y, w, h, { base = BLANC, ligne = 0xcccccc, pas = 48, motif = 'carreaux' } = {}) {
  g.fillStyle(base, 1).fillRect(x, y, w, h)

  if (motif === 'carreaux') {
    g.lineStyle(1, ligne, 1)
    for (let i = x + pas; i < x + w; i += pas) g.lineBetween(i, y, i, y + h)
    for (let j = y + pas; j < y + h; j += pas) g.lineBetween(x, j, x + w, j)
  } else if (motif === 'damier') {
    g.fillStyle(ligne, 1)
    for (let i = 0; i * pas < w; i++)
      for (let j = 0; j * pas < h; j++)
        if ((i + j) % 2 === 0)
          g.fillRect(x + i * pas, y + j * pas, Math.min(pas, w - i * pas), Math.min(pas, h - j * pas))
  } else if (motif === 'pave') {
    // Pave de Namur : rangees decalees de petits rectangles.
    g.lineStyle(1, ligne, 1)
    const hp = Math.round(pas / 2)
    for (let j = 0, r = 0; j < h; j += hp, r++) {
      g.lineBetween(x, y + j, x + w, y + j)
      for (let i = (r % 2) * (pas / 2); i < w; i += pas) g.lineBetween(x + i, y + j, x + i, Math.min(y + j + hp, y + h))
    }
  } else if (motif === 'parquet') {
    g.lineStyle(1, ligne, 1)
    for (let j = y + pas / 2; j < y + h; j += pas / 2) g.lineBetween(x, j, x + w, j)
    const r = alea(x + y + 3)
    for (let j = y; j < y + h; j += pas / 2)
      for (let i = x + r() * pas; i < x + w; i += pas + r() * 24)
        g.lineBetween(i, j, i, Math.min(j + pas / 2, y + h))
  } else if (motif === 'dalles') {
    // Grandes dalles irregulieres (la cour, le hall).
    g.lineStyle(1, ligne, 1)
    const r = alea(x * 3 + y)
    for (let j = y; j < y + h; j += pas) {
      g.lineBetween(x, j, x + w, j)
      for (let i = x + r() * pas; i < x + w; i += pas * (0.7 + r() * 0.8))
        g.lineBetween(i, j, i, Math.min(j + pas, y + h))
    }
  } else if (motif === 'asphalte' || motif === 'gravier') {
    const r = alea(x + y + w)
    g.fillStyle(ligne, 0.7)
    const n = Math.floor((w * h) / 520)
    for (let k = 0; k < n; k++) g.fillRect(x + r() * w, y + r() * h, 2, 2)
  }
}

/** Bande de mur de face au-dessus d'une zone : le mur noir aux briques blanches. */
export function bandeMur(g, x, y, w, h = 48, { base = NOIR, ligne = BLANC, alpha = 0.85 } = {}) {
  g.fillStyle(base, 1).fillRect(x, y, w, h)
  g.lineStyle(2, ligne, alpha)
  const rangees = Math.max(1, Math.floor(h / 20))
  for (let r = 0; r < rangees; r++) {
    const yy = y + 6 + r * 20
    g.lineBetween(x, yy, x + w, yy)
    const dec = (r % 2) * 30
    for (let xx = x + dec; xx < x + w; xx += 60) g.lineBetween(xx, yy, xx, Math.min(yy + 20, y + h))
  }
}

/** Soubassement de carrelage (brun / noir) qu'on voit dans tous les couloirs. */
export function soubassement(g, x, y, w, h = 28, couleur = COULEURS.brun, joint = 0x2a1a10) {
  g.fillStyle(couleur, 1).fillRect(x, y, w, h)
  g.lineStyle(1, joint, 1)
  for (let i = x; i < x + w; i += 24) g.lineBetween(i, y, i, y + h)
  g.lineBetween(x, y + h / 2, x + w, y + h / 2)
  g.lineStyle(3, NOIR, 1).strokeRect(x, y, w, h)
}

/* ------------------------------------------------------------------ */
/* Mobilier                                                             */
/* ------------------------------------------------------------------ */

/** Rangee de casiers de face. */
export function casiers(g, x, y, n, { couleur = 0xbfc6cc, w = 30, h = 70 } = {}) {
  for (let i = 0; i < n; i++) {
    const cx = x + i * w
    boite(g, cx, y, w, h, couleur, 2)
    g.fillStyle(NOIR, 1).fillRect(cx + 6, y + 8, w - 12, 3).fillRect(cx + 6, y + 14, w - 12, 3)
    g.fillStyle(NOIR, 1).fillRect(cx + w - 9, y + h / 2, 3, 12)
  }
}

export function table(g, x, y, w, h, fill = BLANC) {
  boite(g, x, y, w, h, fill)
  g.lineStyle(2, NOIR, 0.35).lineBetween(x + 6, y + h - 8, x + w - 6, y + h - 8)
}

export function chaise(g, x, y, taille = 26, fill = BLANC) {
  boite(g, x, y, taille, taille, fill, 2)
  g.fillStyle(NOIR, 1).fillRect(x, y, taille, 5)
}

export function banc(g, x, y, w = 120, h = 30) {
  boite(g, x, y, w, h, 0xcdb48a)
  g.lineStyle(2, NOIR, 1)
  for (let i = x + 20; i < x + w; i += 20) g.lineBetween(i, y, i, y + h)
  boite(g, x - 2, y + h, 8, 8, NOIR, 1)
  boite(g, x + w - 6, y + h, 8, 8, NOIR, 1)
}

export function plante(g, x, y, r = 18) {
  g.fillStyle(COULEURS.vert, 1).fillCircle(x, y, r)
  g.lineStyle(3, NOIR, 1).strokeCircle(x, y, r)
  g.lineStyle(2, NOIR, 1)
  for (let a = 0; a < 6; a++) {
    const ang = (a / 6) * Math.PI * 2
    g.lineBetween(x, y, x + Math.cos(ang) * r * 0.9, y + Math.sin(ang) * r * 0.9)
  }
  boite(g, x - 9, y + r - 4, 18, 14, COULEURS.brique, 2)
}

export function distributeur(g, x, y, { couleur = COULEURS.bleu, w = 52, h = 80 } = {}) {
  boite(g, x, y, w, h, couleur)
  boite(g, x + 6, y + 8, w - 12, h * 0.55, 0x222222, 2)
  g.fillStyle(0xffffff, 1)
  for (let k = 0; k < 3; k++) g.fillRect(x + 10, y + 14 + k * 16, w - 20, 5)
  boite(g, x + 10, y + h - 20, w - 20, 10, NOIR, 2)
}

export function borneArcade(g, x, y) {
  boite(g, x, y, 54, 92, 0xff5ea8)
  g.fillStyle(COULEURS.jaune, 1).fillRect(x + 4, y + 4, 46, 12)
  boite(g, x + 7, y + 22, 40, 32, NOIR, 2)
  g.fillStyle(COULEURS.vert, 1).fillRect(x + 12, y + 28, 30, 4).fillRect(x + 12, y + 38, 18, 4)
  boite(g, x + 3, y + 58, 48, 14, 0xffc86b, 2)
  g.fillStyle(COULEURS.rouge, 1).fillCircle(x + 14, y + 65, 3).fillCircle(x + 26, y + 65, 3)
  g.fillStyle(COULEURS.turquoise, 1).fillCircle(x + 38, y + 65, 3)
  g.lineStyle(2, NOIR, 1).lineBetween(x + 10, y + 78, x + 44, y + 78)
}

export function fenetre(g, x, y, w, h, { vitre = COULEURS.eau, meneaux = 2 } = {}) {
  boite(g, x - 4, y - 4, w + 8, h + 8, 0xe9e9e9)
  boite(g, x, y, w, h, vitre, 3)
  g.lineStyle(3, NOIR, 1)
  for (let i = 1; i < meneaux; i++) g.lineBetween(x + (w / meneaux) * i, y, x + (w / meneaux) * i, y + h)
  g.lineBetween(x, y + h * 0.5, x + w, y + h * 0.5)
}

export function affiche(g, x, y, w, h, couleur = COULEURS.rouge) {
  boite(g, x, y, w, h, couleur, 2)
  g.fillStyle(BLANC, 0.9)
  g.fillRect(x + 6, y + 8, w - 12, 4).fillRect(x + 6, y + 18, (w - 12) * 0.7, 3)
  g.fillRect(x + 6, y + h - 14, 10, 8)
}

export function escalier(g, x, y, w, h, { montant = true } = {}) {
  boite(g, x, y, w, h, 0xe8e8e8)
  const marches = Math.floor(h / 14)
  for (let i = 0; i < marches; i++) {
    const yy = montant ? y + i * 14 : y + h - (i + 1) * 14
    g.lineStyle(2, NOIR, 1).lineBetween(x, yy, x + w, yy)
    g.fillStyle(NOIR, 0.08 + (i / marches) * 0.18).fillRect(x, yy, w, 14)
  }
  boite(g, x - 6, y, 6, h, NOIR, 1)
  boite(g, x + w, y, 6, h, NOIR, 1)
}

export function porte(g, x, y, w, h, { fill = 0x7a4f2e, cintre = false } = {}) {
  boite(g, x, y, w, h, fill)
  g.lineStyle(2, NOIR, 1).lineBetween(x + w / 2, y, x + w / 2, y + h)
  g.fillStyle(NOIR, 1).fillRect(x + w / 2 - 8, y + h / 2, 4, 10).fillRect(x + w / 2 + 4, y + h / 2, 4, 10)
  if (cintre) {
    g.fillStyle(0x20201c, 1).fillRect(x + 4, y + 4, w - 8, 14)
    g.lineStyle(2, NOIR, 1).strokeRect(x + 4, y + 4, w - 8, 14)
  }
}

/** Voiture vue de dessus. */
export function voiture(g, x, y, { couleur = COULEURS.bleu, w = 120, h = 54, vertical = false } = {}) {
  if (vertical) {
    boite(g, x, y, h, w, couleur)
    boite(g, x + 6, y + 20, h - 12, 26, 0x9fc0d8, 2)
    boite(g, x + 6, y + w - 38, h - 12, 22, 0x9fc0d8, 2)
    g.fillStyle(0xfff3b0, 1).fillRect(x + 4, y + 2, 10, 5).fillRect(x + h - 14, y + 2, 10, 5)
    return
  }
  boite(g, x, y, w, h, couleur)
  boite(g, x + 20, y + 6, 26, h - 12, 0x9fc0d8, 2)
  boite(g, x + w - 44, y + 6, 22, h - 12, 0x9fc0d8, 2)
  g.fillStyle(0xfff3b0, 1).fillRect(x + w - 6, y + 4, 5, 12).fillRect(x + w - 6, y + h - 16, 5, 12)
  g.fillStyle(0xaa2020, 1).fillRect(x + 1, y + 4, 4, 10).fillRect(x + 1, y + h - 14, 4, 10)
}

/** Arbre vu de dessus : houppier irregulier + tronc. */
export function arbre(g, x, y, r = 46, { feuille = COULEURS.vert } = {}) {
  g.fillStyle(0x6b4a2a, 1).fillRect(x - 6, y + r * 0.35, 12, r * 0.7)
  g.lineStyle(3, NOIR, 1).strokeRect(x - 6, y + r * 0.35, 12, r * 0.7)
  const rnd = alea(Math.floor(x * 7 + y))
  g.fillStyle(feuille, 1)
  const lobes = []
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    lobes.push([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.45, r * (0.42 + rnd() * 0.12)])
  }
  lobes.push([x, y, r * 0.62])
  lobes.forEach(([lx, ly, lr]) => g.fillCircle(lx, ly, lr))
  g.lineStyle(3, NOIR, 1)
  lobes.slice(0, 7).forEach(([lx, ly, lr]) => g.strokeCircle(lx, ly, lr))
  g.fillStyle(NOIR, 0.18)
  for (let i = 0; i < 12; i++) g.fillCircle(x + (rnd() - 0.5) * r, y + (rnd() - 0.4) * r * 0.8, 2 + rnd() * 3)
}

export function lampadaire(g, x, y) {
  g.fillStyle(NOIR, 1).fillRect(x - 3, y - 70, 6, 76)
  boite(g, x - 14, y - 82, 28, 14, 0xfff3b0, 3)
  boite(g, x - 9, y + 2, 18, 8, NOIR, 1)
}

export function flaque(g, x, y, w, h) {
  g.fillStyle(COULEURS.eau, 0.85).fillEllipse(x, y, w, h)
  g.lineStyle(2, NOIR, 0.55).strokeEllipse(x, y, w, h)
  g.lineStyle(1, BLANC, 0.9).lineBetween(x - w * 0.28, y - h * 0.1, x - w * 0.05, y - h * 0.1)
}

export function poteau(g, x, y, couleur = COULEURS.bleu, h = 120) {
  boite(g, x - 7, y, 14, h, couleur, 3)
}

export function poubelle(g, x, y, couleur = 0x3b6fb6) {
  boite(g, x, y, 26, 30, couleur, 2)
  g.lineStyle(2, NOIR, 1).lineBetween(x, y + 8, x + 26, y + 8)
}

/**
 * Facade vue de face (les batiments de la place). Les fenetres sont posees
 * sur une grille ; `porteX` ouvre une porte au rez-de-chaussee.
 */
export function facade(g, x, y, w, h, { mur = COULEURS.brique, ligne = 0x8c3a28, fenetres = 4, etages = 3, porteX = null, soubassement: sb = true, toit = 0x3a3a40 } = {}) {
  g.fillStyle(toit, 1).fillRect(x, y, w, 26)
  g.lineStyle(3, NOIR, 1).strokeRect(x, y, w, 26)
  g.fillStyle(mur, 1).fillRect(x, y + 26, w, h - 26)
  g.lineStyle(1, ligne, 0.7)
  for (let j = y + 38; j < y + h; j += 14) g.lineBetween(x, j, x + w, j)
  g.lineStyle(3, NOIR, 1).strokeRect(x, y + 26, w, h - 26)
  const espace = w / fenetres
  const zone = h - 26 - (sb ? 40 : 0)
  const hf = (zone / etages) * 0.55
  for (let e = 0; e < etages; e++) {
    for (let i = 0; i < fenetres; i++) {
      const fx = x + i * espace + espace / 2 - 17
      const fy = y + 40 + e * (zone / etages)
      if (e === etages - 1 && porteX !== null && Math.abs(fx + 17 - porteX) < 48) continue
      fenetre(g, fx, fy, 34, Math.min(hf, 46), { meneaux: 2 })
    }
  }
  if (sb) {
    g.fillStyle(COULEURS.granit, 1).fillRect(x, y + h - 36, w, 36)
    g.lineStyle(3, NOIR, 1).strokeRect(x, y + h - 36, w, 36)
  }
}

/* ------------------------------------------------------------------ */
/* Texte dans le monde                                                  */
/* ------------------------------------------------------------------ */

// Alignee sur $pixel de _base.scss : "Pixelify Sans" (voir _base.scss pour
// l'historique complet des polices essayees ici).
const POLICE = '"Pixelify Sans", sans-serif'

/** Enseigne / etiquette de sol / panneau : un petit texte pixel. */
export function etiquette(scene, x, y, texte, { taille = 9, couleur = '#ffffff', trait = '#000000', profondeur = 3, alpha = 1 } = {}) {
  return scene.add
    .text(x, y, texte, { fontFamily: POLICE, fontSize: `${taille}px`, color: couleur, stroke: trait || '#000000', strokeThickness: trait ? Math.max(2, Math.round(taille / 3)) : 0, align: 'center' })
    .setOrigin(0.5)
    .setDepth(profondeur)
    .setAlpha(alpha)
}

/**
 * Panneau de signalisation : fond colore, texte clair.
 *
 * Contour sombre par defaut (au lieu de `trait: null`) : un texte blanc tout
 * seul, a 6-8px sur un fond colore sature, perd sa netteté des que le canvas
 * est mis a l'echelle (ecran plus petit, export en image) - c'etait le cas
 * du panneau « HEAJ » signale illisible. Le contour lui redonne du contraste
 * quelle que soit l'echelle d'affichage.
 */
export function enseigne(scene, g, x, y, w, h, texte, { fond = COULEURS.rouge, couleur = '#ffffff', taille = 8, trait = '#4a0d0a' } = {}) {
  boite(g, x, y, w, h, fond, 3)
  return etiquette(scene, x + w / 2, y + h / 2, texte, { taille, couleur, trait, profondeur: 2 })
}
