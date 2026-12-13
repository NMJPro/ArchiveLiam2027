import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * En ligne, le prototype vit dans un sous-dossier du site de Jodrick :
 * https://jodrickmounga.be/projets/mtfa/
 *
 * Vite doit le savoir au build pour ecrire les bons chemins vers le JS, le CSS
 * et les images. En developpement local on reste a la racine.
 *
 * Pour deployer ailleurs, surcharger sans toucher au fichier :
 *   VITE_BASE=/autre/chemin/ npm run build
 */
const BASE_EN_LIGNE = process.env.VITE_BASE || '/projets/mtfa/'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? BASE_EN_LIGNE : '/',
  server: { port: 5173, open: true },
  build: {
    // Phaser pese a lui seul les trois quarts du bundle et ne bouge jamais.
    // L'isoler permet au navigateur de le garder en cache entre deux mises a
    // jour du jeu, et de le telecharger en parallele du reste.
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'],
          react: ['react', 'react-dom']
        }
      }
    },
    chunkSizeWarningLimit: 1500,
    // Phaser (et MapScene) ne sont importes que dynamiquement, une fois le
    // joueur arrive sur une carte (cf. PhaserMount.jsx) : tout le prologue
    // (titre, intro, debut du recit) se joue sans jamais les telecharger.
    // Par defaut Vite insere quand meme un <link modulepreload> pour tout
    // chunk atteignable par import() depuis l'entree, ce qui re-declencherait
    // leur telechargement des la page chargee - exactement ce qu'on evite ici.
    modulePreload: {
      resolveDependencies: (_filename, deps) => deps.filter((d) => !d.includes('/phaser-') && !d.includes('/MapScene-'))
    }
  }
}))
