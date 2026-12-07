import { buttonClassName, Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from 'ioiti-ui'

const STOPS = ['Left the warehouse, 08:12', 'At the sorting centre, 11:40', 'Out for delivery, 14:05', 'Delivered, 16:31']

export default function SheetPhone() {
  return (
    <Sheet>
      <SheetTrigger className={buttonClassName({ variant: 'outline', size: 'sm' })}>A parcel's day</SheetTrigger>
      <SheetContent size="lg" resizable fullWidthBelow={640}>
        <SheetHeader>
          <SheetTitle>Parcel 7 714 203</SheetTitle>
          <SheetDescription>On a window under 640 px it takes the whole of it; wider, it is 40 rem and resized by its edge.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <ol className="space-y-2 text-sm">
            {STOPS.map((stop) => (
              <li key={stop} className="rounded-lg border border-border px-3 py-2">
                {stop}
              </li>
            ))}
          </ol>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
