import studio from './studio'
import rue from './rue'
import infoRdc from './infoRdc'
import infoEtage from './infoEtage'
import jvRdc from './jvRdc'
import jvEtage from './jvEtage'
import jvSousSol from './jvSousSol'
import secret from './secret'
import breche from './breche'

/** Toutes les maps du jeu, par identifiant. */
export const CARTES = {
  studio,
  rue,
  info_rdc: infoRdc,
  info_etage: infoEtage,
  jv_rdc: jvRdc,
  jv_etage: jvEtage,
  jv_sous_sol: jvSousSol,
  secret,
  breche
}
