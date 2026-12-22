import type { Messages } from '../en.js'

export const candles: Messages['candles'] = {
  chartName: 'Graphique en chandeliers',
  open: 'Ouverture',
  high: 'Plus haut',
  low: 'Plus bas',
  close: 'Clôture',
  openShort: 'O',
  highShort: 'H',
  lowShort: 'B',
  closeShort: 'C',
  volume: 'Volume',
  change: 'Variation',
  time: 'Heure',
  lastBar: 'Dernière barre',
  bar: 'Barre',
  noBar: 'Aucune barre',
  noBars: 'Aucune barre à afficher.',
  period: 'Période',
  unchanged: 'inchangée',
  changeSaid: ({ direction, change }) => `${direction === 'up' ? 'en hausse de' : 'en baisse de'} ${change}`,
  barSaid: ({ time, open, high, low, close, change }) =>
    `${time} : ouverture ${open}, plus haut ${high}, plus bas ${low}, clôture ${close}${change ? `, ${change}` : ''}`,
  noBarSaid: 'Aucune barre ici.',
  keysHint:
    'Les flèches vont de barre en barre, Début et Fin à la première et à la dernière affichées, plus et moins zooment, Échap relâche.',
  tableCaption: (name) => `${name} : les barres affichées`,
  tableCapped: ({ name, shown, total }, { number }) => `${name} : les ${number(shown)} dernières des ${number(total)} barres affichées`,
  attribution: 'TradingView, dont les Lightweight Charts dessinent ce graphique',
}
