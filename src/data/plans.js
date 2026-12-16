/**
 * Plans et cartes reelles : Mappedin (interieurs 3D) et Google Maps.
 *
 * Ils servent de reference pour les maps du jeu. En jeu, on les retrouve sur
 * les plans muraux (hall des ecoles, panneau de la place) et dans le journal,
 * onglet PLAN. Tout est ici : changer un lien ne demande pas de toucher au code.
 *
 * Mappedin accepte l'integration en iframe avec `?embedded=true`.
 */

const MAPPEDIN = 'https://app.mappedin.com/map/'

export const PLANS_3D = {
  cadet: {
    nom: 'École des Cadets (Jeux Vidéo)',
    url: MAPPEDIN + '660e5c47ae0596d87766f336'
  },
  tamine: {
    nom: 'Site Tamine',
    url: MAPPEDIN + '664485568004177ee42bcec1'
  },
  cinquante_quatre: {
    nom: 'Site 54',
    url: MAPPEDIN + '6644a7de8004177ee42bcec9'
  },
  saint_aubain: {
    nom: 'Place Saint-Aubain',
    url: MAPPEDIN + '66474b3c8004177ee42bcf4d'
  }
}

export const LIENS = {
  google_heaj: 'https://maps.app.goo.gl/sKGZVA617bdQiAUf8',
  google_jv: 'https://maps.app.goo.gl/ALLXPEHHTkfCVKwU8',
  cartes_sites:
    'https://heajbe.sharepoint.com/sites/HEAJ/SitePages/Cartes-des-sites-HEAJ.aspx?e=ZFPvwB'
}

/** Quel plan affiche quel mur : cle = id de la map ou l'on se trouve. */
export const PLAN_PAR_CARTE = {
  rue: {
    titre: 'Plan du quartier',
    sous: 'Place de l’École des Cadets, 5000 Namur',
    plans: ['cadet', 'saint_aubain'],
    google: ['google_heaj', 'google_jv']
  },
  info_rdc: {
    titre: 'Plan du bâtiment A',
    sous: 'Industries créatives & numériques',
    plans: ['tamine', 'cinquante_quatre'],
    google: ['google_heaj']
  },
  info_etage: {
    titre: 'Plan du bâtiment A - étage',
    sous: 'Services aux étudiants +3 · Labo informatique +3',
    plans: ['tamine', 'cinquante_quatre'],
    google: ['google_heaj']
  },
  jv_rdc: {
    titre: 'Plan de l’École des Cadets',
    sous: 'Pl. de l’École des Cadets 17, 5000 Namur',
    plans: ['cadet'],
    google: ['google_jv']
  },
  jv_etage: {
    titre: 'Plan de l’École des Cadets - étage',
    sous: 'Secrétariat C108 · Labo Jeux Vidéo C104',
    plans: ['cadet'],
    google: ['google_jv']
  }
}

/** Les sites du jeu, pour l'onglet PLAN du journal et le voyage rapide. */
export const SITES = [
  { id: 'studio', nom: 'Le studio de Liam', sous: 'Namur, kot étudiant' },
  { id: 'rue', nom: 'La place des Cadets', sous: 'Extérieur' },
  { id: 'info_rdc', nom: 'Infographie - rez-de-chaussée', sous: 'Bâtiment A' },
  { id: 'info_etage', nom: 'Infographie - étage', sous: 'Service Psycho-social · Service Social · Centre de bien-être · Service Inclusif' },
  { id: 'jv_rdc', nom: 'Jeux Vidéo - rez-de-chaussée', sous: 'École des Cadets' },
  { id: 'jv_etage', nom: 'Jeux Vidéo - étage', sous: 'Secrétariat · Labo Jeux Vidéo' },
  { id: 'jv_sous_sol', nom: 'Jeux Vidéo - sous-sol', sous: 'Accès restreint' },
  { id: 'secret', nom: '???', sous: 'Carte secrète', secret: true }
]
