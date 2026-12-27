import type { Messages } from '../en.js'

export const shortcuts: Messages['shortcuts'] = {
  title: 'Raccourcis clavier',
  general: 'Général',
  onThisPage: 'Sur cette page',
  navigation: 'Navigation',
  showShortcuts: 'Afficher les raccourcis clavier',
  showAgain: (keys) => `${keys} affiche à nouveau cette liste.`,
  heldShows: (keys) => `${keys} maintenue affiche chaque touche à côté de son bouton.`,
  toggleSidebar: 'Réduire ou développer la barre latérale',
}
