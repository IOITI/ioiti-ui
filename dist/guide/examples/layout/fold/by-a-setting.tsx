import { Field, Fold, Input, Switch } from 'ioiti-ui'
import { useState } from 'react'

export default function FoldByASetting() {
  const [gift, setGift] = useState(false)
  return (
    <div className="max-w-sm">
      <Switch label="It is a present" checked={gift} onChange={setGift} />
      <Fold open={gift}>
        <div className="pt-4">
          <Field label="Words on the card" htmlFor="fold-card">
            <Input id="fold-card" defaultValue="Happy birthday, Ana" />
          </Field>
        </div>
      </Fold>
    </div>
  )
}
