/**
 * Corrections appliquees au recit (src/data/recit.json) au chargement du jeu.
 *
 * recit.json est regulierement regenere ou remplace d'un bloc. Les reglages
 * qui doivent survivre a ces remplacements vivent donc ici, dans le code :
 * chaque correction ne s'applique que si le noeud est encore dans son ancienne
 * forme, et ne fait rien si recit.json est deja corrige (ou si le texte a
 * change entre-temps).
 */

// Eb.5 - Les doutes de Liam (branche E, couloir central).
// L'intro du narrateur n'a PAS de voix ; les fragments de phrases et
// « Ce sont tes propres doutes. » sont joues avec public/audio/voix/Eb-5,5.mp3.
// D'ou deux ecrans : Eb.5 (sans voix) -> Eb.5.5 (voix Eb-5,5) -> suite d'origine.
function separerDoutesEb5(noeuds) {
  const n = noeuds['Eb.5']
  const intro = 'Ce sont des bruits de fragments de phrases que tu reconnais trop bien :'
  if (!n || noeuds['Eb.5.5'] || typeof n.texte !== 'string' || !n.texte.startsWith(intro + ' ')) return
  const fragments = n.texte.slice(intro.length).trim()
  noeuds['Eb.5.5'] = { t: 'n', texte: fragments, id: 'Eb.5.5', suite: n.suite, voix: 'Eb-5,5' }
  noeuds['Eb.5'] = { t: 'n', texte: intro, id: 'Eb.5', suite: 'Eb.5.5' }
}

export function corrigerRecit(recit) {
  separerDoutesEb5(recit.noeuds)
  return recit
}
