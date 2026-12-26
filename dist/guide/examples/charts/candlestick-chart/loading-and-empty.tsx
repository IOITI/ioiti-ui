import { CandlestickChart } from 'ioiti-ui/candles'

export default function CandlestickChartLoadingAndEmpty() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <CandlestickChart data={[]} loading aria-label="Acme shares, on their way" height={220} />
      <CandlestickChart data={[]} aria-label="Acme shares, a day with no trading" height={220} />
    </div>
  )
}
