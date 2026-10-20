/** Ecran « tournez votre telephone » : visible seulement en portrait tactile (CSS). */
export default function Rotation() {
  return (
    <div className="rotation" role="alert">
      <div className="rotation__telephone"><div className="rotation__ecran" /></div>
      <p className="rotation__titre">TOURNEZ L’APPAREIL</p>
      <p className="rotation__texte">ARCHIVE // LIAM se joue en paysage.</p>
    </div>
  )
}
