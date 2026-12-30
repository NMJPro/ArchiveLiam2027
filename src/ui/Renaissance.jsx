/**
 * Petite illustration statique, 100% vectorielle (coherente avec le reste du
 * jeu), posee dans `.vn__scene` a la place d'un portrait quand un noeud de
 * narration porte `illustration: "renaissance"` (voir recit.json). Purement
 * decorative : pas d'interaction, pas de pause, les clics/`Espace` traversent
 * normalement pour faire avancer le recit comme d'habitude.
 *
 * Motif : un cercle terne (l'etat de depart) relie par une regle graduee
 * (le chemin parcouru, pas a pas) a un cercle lumineux entoure de rayons
 * (l'etat retrouve) - echo visuel du cercle de respiration et du "couleur
 * retrouvee" affiche en fin de parcours (Fin.jsx).
 */
export default function Renaissance() {
  return (
    <div className="renaissance" aria-hidden="true">
      <div className="renaissance__cercle renaissance__cercle--terne" />

      <div className="renaissance__regle">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className={`renaissance__graduation ${i % 3 === 0 ? 'renaissance__graduation--forte' : ''}`} />
        ))}
      </div>

      <div className="renaissance__zone-lumineuse">
        <div className="renaissance__rayons">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="renaissance__rayon" style={{ '--i': i }} />
          ))}
        </div>
        <div className="renaissance__cercle renaissance__cercle--lumineux" />
      </div>
    </div>
  )
}
