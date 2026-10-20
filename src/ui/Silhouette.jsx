/**
 * Portrait provisoire des personnages dont la planche n'existe pas encore.
 * Meme grammaire que le reste : trait noir epais, aplats simples. La couleur
 * d'accent passe par le filtre du monde, comme tout le reste.
 */
const BOUCHE = {
  sourire: 'M96 150 Q120 170 144 150',
  tendre: 'M100 152 Q120 166 140 152',
  triste: 'M100 160 Q120 146 140 160',
  neutre: 'M102 154 L138 154',
  inquiet: 'M100 158 Q120 150 140 158'
}

export default function Silhouette({ perso, emotion, cote }) {
  const bouche = BOUCHE[emotion] || BOUCHE.neutre
  return (
    <svg
      className={`vn__perso vn__perso--${cote} vn__perso--silhouette ${perso.halo ? 'vn__perso--halo' : ''}`}
      viewBox="0 0 240 360"
      role="img"
      aria-label={perso.nom}
    >
      {/* epaules */}
      <path d="M20 360 Q24 232 120 222 Q216 232 220 360 Z" fill={perso.teinte} stroke="#000" strokeWidth="7" strokeLinejoin="round" />
      {/* cou */}
      <rect x="100" y="188" width="40" height="40" fill="#fff" stroke="#000" strokeWidth="7" />
      {/* cheveux (arriere) */}
      <path d="M52 120 Q52 36 120 36 Q188 36 188 120 L188 168 Q120 150 52 168 Z" fill={perso.cheveux} stroke="#000" strokeWidth="7" strokeLinejoin="round" />
      {/* visage */}
      <ellipse cx="120" cy="124" rx="56" ry="64" fill="#fff" stroke="#000" strokeWidth="7" />
      {/* frange */}
      <path d="M64 108 Q96 50 176 100 Q150 76 120 80 Q86 84 64 108 Z" fill={perso.cheveux} stroke="#000" strokeWidth="6" strokeLinejoin="round" />
      {/* yeux */}
      <circle cx="98" cy="118" r="6" fill="#000" />
      <circle cx="142" cy="118" r="6" fill="#000" />
      {/* bouche */}
      <path d={bouche} fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
