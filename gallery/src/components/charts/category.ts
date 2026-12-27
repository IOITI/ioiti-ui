import { ChartLine } from 'lucide-react'

import type { CategoryInfo } from '../../catalogue/types'

const charts: CategoryInfo = {
  slug: 'charts',
  label: 'Charts',
  icon: ChartLine,
  summary: 'Figures over time, by category or as parts of a whole, in the chart colours of both themes: each with a table or a summary for screen readers. The candlestick chart is an entry of its own (ioiti-ui/candles): an application that never draws prices never loads its library.',
  choose: {
    heading: 'Which chart?',
    rows: [
      { family: 'line-chart', when: 'Values over time, up to four series; ranges that widen as they go, a `FanChart`.' },
      { family: 'chart-group', when: 'Several measures over the same time, read at the same moment.' },
      { family: 'candlestick-chart', when: 'Prices over time, a candle a bar: what traded, trades marked, the last bars as they move.' },
      { family: 'live-line-chart', when: 'A value as it arrives, over the last minutes.' },
      { family: 'bar-chart', when: 'Values by category, side by side or stacked.' },
      { family: 'bar-list', when: 'Things ranked by a figure, a row each, their labels whole.' },
      { family: 'donut-chart', when: 'Parts of a whole, or one value against its limit.' },
      { family: 'funnel-chart', when: 'Where things went, stage after stage, and what each lost.' },
      { family: 'activity-heatmap', when: 'Days on a calendar, or weekdays by the hour.' },
      { family: 'dependency-trace', when: 'What calls what, and the health of each.' },
      { family: 'topology-map', when: 'Servers or sites, a card each, and the state of what links them.' },
    ],
  },
  families: [
    {
      slug: 'line-chart',
      name: 'LineChart',
      names: ['LineChart', 'FanChart'],
      keywords: ['time series', 'trend', 'compare', 'area', 'stacked', 'stacked area', 'limit', 'forecast', 'simulation', 'cone', 'bands', 'percentiles', 'zoom', 'overview', 'navigator', 'range selector', 'minimap'],
      examples: [
        { id: 'compared', title: 'Things compared', description: 'Up to four series, in the compare colours in their order; a benchmark dashed. Its legend under it; the pointer or the arrow keys read a moment, and a table gives screen readers every one.' },
        { id: 'limit-and-moments', title: 'One series, its limit and moments', description: 'One series in the series colour, an area under it, the limit it must not cross and the moments that matter (a restart). A gap in the data is a gap in the line; a moment may say more (details).' },
        { id: 'gaps', title: 'Gaps, or joined across', description: 'A gap stays a gap; series measured on days of their own are joined across the days they were not (connectGaps).' },
        { id: 'stacked', title: 'Stacked, the parts of a total', description: 'Each series a band on the one under it, the first at the bottom, from zero: their total is the top. The tooltip lists them as drawn and adds the total, the table a column of it; the legend takes a band out and stacks the others again.' },
        { id: 'stacked-balance', title: 'Stacked, a balance over a period', description: 'A household’s accounts, their total a balance: the period kept in the address by a SegmentedControl, the balance and its change in a KpiTile above, the moments that matter marked, and each day’s change said in the tooltip (details).' },
        { id: 'narrow-and-empty', title: 'Narrow, or with nothing', description: 'Narrow, it names fewer moments on its axis; with no data, it says so in place of an empty frame.' },
        { id: 'fan-expected-and-actual', title: 'FanChart: what was expected, and what happened', description: 'The ranges a simulation’s paths went through (90 % and half of them), its median dashed, the actual line as far as it goes over them. Its x axis counts steps, not times; the pointer or the arrow keys read a place, and a table gives screen readers every one.' },
        { id: 'fan-forecast-and-limit', title: 'FanChart: a forecast against a limit', description: 'One band and its median over months to come, the limit not to cross in its tone and the place something changes marked; without an actual line, a forecast alone.' },
        { id: 'canvas', title: 'On a canvas, in the same colours', description: 'A chart another library draws on a canvas (candles, a zoom) knows no token: useChartColours gives the design’s colours as values, again when the theme, the accent or the material changes, and the chart applies them where it stands.' },
        { id: 'a-stretch', title: 'A stretch of it', description: 'Drag across it, or Shift and the arrows then Enter: the chart shows that stretch, its axis fitting what is in sight. The button, or a double click, gives the whole back. The page holds it (span), in its address if it likes (param.span).' },
        { id: 'overview', title: 'All of it, under the stretch', description: 'A strip under the axis has the whole day, the stretch shown a window on it. Hold it by its middle and it moves along, by an edge and it widens; press beside it, and it goes there. The chart follows the hand, and the page is told as you let go (onSpanChange).' },
      ],
    },
    {
      slug: 'chart-group',
      name: 'ChartGroup',
      names: ['ChartGroup', 'Playback'],
      keywords: ['synchronised', 'crosshair', 'linked', 'small multiples', 'brush', 'zoom', 'shared tooltip', 'highlighted rows', 'linked table', 'playback', 'replay', 'player', 'time travel', 'scrubber'],
      examples: [
        { id: 'read-together', title: 'Three measures of one server', description: 'Point at one: the same hour is read in the three. Drag across one, and the three show that stretch; a double click, or the button, gives the whole back.' },
        { id: 'with-candles', title: 'A share, and how much of it was held', description: 'The bar under the pointer and the line under it are read together, whichever one is pointed at.' },
        { id: 'with-its-rows', title: 'A chart, and the rows under it', description: 'Point at a row: its moment is read in the chart. Read the chart: the rows of that moment are lit, an incident for as long as it lasted.' },
        { id: 'a-day-played', title: 'A day, played again', description: 'Play it: what is to come is faint, each round is lit while its van is out, and the figure says what was delivered by then. Its handle goes to any moment.' },
      ],
    },
    {
      slug: 'candlestick-chart',
      name: 'CandlestickChart',
      names: ['CandlestickChart'],
      entry: 'ioiti-ui/candles',
      keywords: ['candles', 'candlestick', 'ohlc', 'prices', 'quotes', 'market', 'trading', 'volume', 'stock', 'finance'],
      examples: [
        { id: 'a-day', title: 'A day of bars, read by the keys', description: 'A share traded in New York, a bar every five minutes, its volume along the bottom, on the market’s clock. Up is hollow, down filled. The readout says the bar under the pointer, else the last; the plot is one stop of the keyboard, whose arrows go from bar to bar, plus and minus zoom.' },
        { id: 'trades-and-lines', title: 'Trades marked, a line over it and an index under', description: 'The trades of the day at their price, in their tones; the average price traded at (VWAP) over the bars, on their scale; the index the share follows in a panel of its own. The readout says each at the bar read.' },
        { id: 'ranges-and-gaps', title: 'Periods to choose, and a pause', description: 'A week of quarter-hour bars, the last two days in view: the choices above it bring the end of the data into view, or all of it. Trading stopped for an hour on Wednesday: four moments with no bar, a gap.' },
        { id: 'sent-to-a-moment', title: 'Sent to a moment', description: 'Given two moments to show (focus), the chart glides there, its prices’ scale with it; from one to another far away, it steps back first, so that one sees where in the week one goes. The reader’s hand stops it.' },
        { id: 'range-bars', title: 'Bars of no fixed length', description: 'Range bars, a new one each time the price has moved by half a point: each says when it began and when it ended (period), and that is what is read, its place on the axis aside. A trade is marked on the bar that ran at its moment.' },
        { id: 'live', title: 'The last bars as they move', description: 'A quote moves the last bar, through live: the chart and its readout are drawn again, not the page, which is drawn once a bar closes, with the bars so far. The zoom the reader chose is kept.' },
        { id: 'loading-and-empty', title: 'On its way, or nothing', description: 'Skeleton candles while the bars are on their way; with none, it says so. An error goes in a QueryState around it.' },
      ],
    },
    {
      slug: 'live-line-chart',
      name: 'LiveLineChart',
      names: ['LiveLineChart'],
      keywords: ['real time', 'live', 'streaming', 'monitor'],
      examples: [
        { id: 'response-time', title: 'A value as it arrives', description: 'A reading a second over the last minute: a frame only when the line moves, a pause (or the pointer over it) for reading it. Its readout says the latest value and the change over the window.' },
        { id: 'unit-and-domain', title: 'A unit and a fixed range', description: 'A share from 0 to 100 keeps its axis (domain) however little it moves; the unit is said beside the figure.' },
        { id: 'no-readout', title: 'Without its readout', description: 'Small, in a box that says the figure itself: showReadout={false} leaves the line alone.' },
      ],
    },
    {
      slug: 'bar-chart',
      name: 'BarChart',
      names: ['BarChart'],
      keywords: ['bars', 'columns', 'grouped', 'stacked', 'histogram'],
      examples: [
        { id: 'grouped-or-stacked', title: 'Side by side or stacked', description: 'Things compared in the four compare colours, never recycled; changing the variant moves the bars from one to the other. The arrow keys move from one category to the next.' },
        { id: 'gains-and-losses', title: 'Gains and losses', description: 'Losses go below zero, and colorBy="sign" colours each bar as a gain or a loss. A category may say more: its title and details, in the tooltip and the table.' },
        { id: 'one-set-apart', title: 'One set apart', description: 'One category set apart among those it is set against, the others grey; counts step by whole numbers, the axis names every other one.' },
        { id: 'missing-and-empty', title: 'A value missing, or none', description: 'A value not counted is no bar and a dash, never a bar of zero; with no data, it says so.' },
      ],
    },
    {
      slug: 'bar-list',
      name: 'BarList',
      names: ['BarList'],
      keywords: ['ranking', 'top', 'leaderboard'],
      examples: [
        { id: 'ranked', title: 'Ranked, with links', description: 'Things ranked by a figure, a row each: its label, its bar and the figure. A row may lead to what it counts; values read against an axis are a BarChart.' },
        { id: 'against-a-limit', title: 'Against a limit, in tones', description: 'max makes a full bar the limit rather than the largest value; a tone says which row is near it.' },
        { id: 'narrow', title: 'Long labels, narrow', description: 'A label longer than its room ends in an ellipsis; the figure stays whole.' },
      ],
    },
    {
      slug: 'donut-chart',
      name: 'DonutChart',
      names: ['DonutChart'],
      keywords: ['pie', 'gauge', 'share', 'parts'],
      examples: [
        { id: 'parts-of-a-whole', title: 'Parts of a whole', description: 'Four segments take the compare colours; the rest are one segment, in grey. The total in its centre; hovering a segment or its line of the legend says its figure and its share.' },
        { id: 'gauge', title: 'A gauge', description: 'One value against its limit, a half ring: what is left of the limit in grey, the legend left out.' },
        { id: 'small-and-empty', title: 'Small, or with nothing', description: 'Smaller and thinner in a tile; with no data, it says so.' },
      ],
    },
    {
      slug: 'funnel-chart',
      name: 'FunnelChart',
      names: ['FunnelChart'],
      keywords: ['conversion', 'stages', 'drop-off'],
      examples: [
        { id: 'stages', title: 'Stages and what each lost', description: 'Where things went, stage after stage: what each stage lost on the way to the next, in words; above it, the share that went all the way and the biggest drop.' },
        { id: 'without-summary', title: 'Without its summary', description: 'Under a heading that says it already, showSummary={false} leaves the stages alone.' },
        { id: 'empty', title: 'No stage yet', description: 'With no stage, it says so in the words given (emptyText).' },
      ],
    },
    {
      slug: 'activity-heatmap',
      name: 'ActivityHeatmap',
      names: ['ActivityHeatmap'],
      keywords: ['calendar', 'heatmap', 'contributions', 'hours'],
      examples: [
        { id: 'calendar', title: 'Days on a calendar', description: 'A day a cell, in four steps of the series colour; above it the total and the peak. Narrow, it drops its oldest weeks rather than shrink its cells.' },
        { id: 'gains-and-losses', title: 'Gains and losses', description: 'Signed values take two scales (gains in teal, losses in red), each step one size on either side; the best and the worst day above it.' },
        { id: 'weekday-by-hour', title: 'Weekday by hour', description: 'A row a weekday, a column an hour. A cell with nothing is not a cell of zero: it says so (emptyText).' },
      ],
    },
    {
      slug: 'chart-legend',
      name: 'ChartLegend',
      names: ['ChartLegend'],
      keywords: ['legend', 'key', 'series'],
      examples: [
        { id: 'shapes', title: 'Its shapes', description: 'What a chart’s colours stand for, each swatch drawn as the chart draws its series: a bar, a line, a dashed line, a point, a moment marked; a figure beside each.' },
        { id: 'show-and-hide', title: 'Showing and hiding series', description: 'For a chart of your own, or a LineChart with showLegend={false}: its items show and hide their series, and the page keeps one shown.' },
      ],
    },
    {
      slug: 'dependency-trace',
      name: 'DependencyTrace',
      names: ['DependencyTrace'],
      keywords: ['graph', 'services', 'dependencies', 'health', 'topology'],
      examples: [
        { id: 'services', title: 'What calls what', description: 'A node’s health is a ring, an icon and a word; tracing one (the pointer, the focus, a click, Enter) says what it calls and what calls it.' },
        { id: 'every-health', title: 'Every health', description: 'Up, slow, down, unknown and switched off, each with its words and what was seen; a node with none is an outside service. The page is told which node is traced.' },
        { id: 'placed-round', title: 'Placed round', description: 'Nodes given no place go round an ellipse; the canvas scales to its container.' },
      ],
    },
    {
      slug: 'topology-map',
      name: 'TopologyMap',
      names: ['TopologyMap'],
      keywords: ['cluster', 'servers', 'network', 'replication', 'topology', 'graph'],
      examples: [
        { id: 'two-servers', title: 'Two servers and what they go through', description: 'A card a server, its state in the application’s own word; the copy that goes from one to the other is an arrow with its delay, and what both reach stands in a row under them. Pressing a card chooses it.' },
        { id: 'a-link-cut', title: 'A link cut', description: 'Three servers, one lost: what carries nothing is a broken line in the tone of a loss, its state in a word.' },
        { id: 'narrow', title: 'Narrow', description: 'Where there is no room, the cards stand one under the other and the links are a list under them.' },
        { id: 'a-change', title: 'A server lost, another in its place', description: 'The cards glide to their places with their links, one that comes fades in as its link is drawn to it, and a state that changes marks its card for a moment.' },
      ],
    },
  ],
}

export default charts
