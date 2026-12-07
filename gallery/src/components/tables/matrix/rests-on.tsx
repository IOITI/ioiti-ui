import { Matrix, TextLink, useFormat } from 'ioiti-ui'
import type { MatrixCellRef } from 'ioiti-ui'
import { useState } from 'react'

const CARRIERS = [
  { id: 'north', label: 'Northline' },
  { id: 'swift', label: 'Swiftpost' },
  { id: 'harbour', label: 'Harbour Freight' },
]
const REGIONS = [
  { id: 'city', label: 'City' },
  { id: 'suburbs', label: 'Suburbs' },
  { id: 'country', label: 'Countryside' },
  { id: 'islands', label: 'Islands' },
]

/** Days gained or lost on the promised delivery, on average, and the parcels that average is made of: made up. */
const DELIVERIES: Record<string, [days: number, parcels: number]> = {
  'north:city': [0.4, 412],
  'north:suburbs': [0.1, 233],
  'north:country': [-0.6, 97],
  'north:islands': [-2.5, 6],
  'swift:city': [0.9, 388],
  'swift:suburbs': [0.5, 190],
  'swift:country': [-0.2, 64],
  'harbour:city': [-0.3, 120],
  'harbour:suburbs': [-0.1, 85],
  'harbour:country': [0.2, 141],
  'harbour:islands': [1.8, 9],
}
const FEWEST = 30
const of = (carrier: string, region: string) => DELIVERIES[`${carrier}:${region}`]

export default function MatrixRestsOn() {
  const { formatNumber } = useFormat()
  const [chosen, setChosen] = useState<MatrixCellRef | null>(null)
  const few = (carrier: string, region: string) => (of(carrier, region)?.[1] ?? 0) < FEWEST
  return (
    <div className="space-y-3">
      <Matrix
        aria-label="Days against the promised delivery, by carrier and region"
        rows={CARRIERS.map((carrier) => ({ ...carrier, header: <TextLink href={`#${carrier.id}`}>{carrier.label}</TextLink> }))}
        columns={REGIONS}
        value={(carrier, region) => of(carrier, region)?.[0]}
        format={(days) => `${days > 0 ? '+' : ''}${formatNumber(days, 1)} d`}
        detail={(carrier, region) => {
          const parcels = of(carrier, region)?.[1]
          if (parcels === undefined) return 'no parcel'
          return few(carrier, region) ? `${parcels} parcels · too few` : `${formatNumber(parcels, 0)} parcels`
        }}
        isCellMuted={few}
        cellHint={(carrier, region) => (few(carrier, region) && of(carrier, region) ? `Fewer than ${FEWEST} parcels: too few to say anything of this carrier there.` : undefined)}
        marked={[
          { row: 'swift', column: 'city', label: 'Stands apart' },
          { row: 'north', column: 'country', label: 'Stands apart' },
        ]}
        selected={chosen}
        onCellPress={(row, column) => setChosen((now) => (now?.row === row && now.column === column ? null : { row, column }))}
        corner="Carrier ↓ · Region →"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {chosen ? `Chosen: ${CARRIERS.find((carrier) => carrier.id === chosen.row)?.label}, ${REGIONS.find((region) => region.id === chosen.column)?.label}. Press it again to let it go.` : 'A cell chooses its parcels.'}
      </p>
    </div>
  )
}
