import { SortableList } from 'ioiti-ui'

const STOPS = ['Paris', 'Dijon', 'Lyon', 'Valence', 'Avignon', 'Nîmes', 'Montpellier', 'Sète', 'Béziers', 'Narbonne', 'Perpignan', 'Toulouse']

export default function SortableListLongAndScrolled() {
  return (
    <form className="max-w-xs">
      <div className="max-h-64 overflow-y-auto rounded-xl border border-border p-2">
        <SortableList label="Stops of the van" name="stop" defaultValue={STOPS} getKey={(stop) => stop}>
          {(stop, index) => (
            <span className="flex justify-between gap-3">
              {stop}
              <span className="tabular-nums text-muted-foreground">{index + 1}</span>
            </span>
          )}
        </SortableList>
      </div>
    </form>
  )
}
