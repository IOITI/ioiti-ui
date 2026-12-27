import { Button, Field, Input, Views } from 'ioiti-ui'
import { useState } from 'react'

export default function ViewsReadAndEdit() {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('Lyon warehouse')
  return (
    <div className="max-w-sm">
      <Views value={editing ? 'edit' : 'read'}>
        {editing ? (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              setName(String(new FormData(event.currentTarget).get('name')))
              setEditing(false)
            }}
          >
            <Field label="Name of the place" htmlFor="views-name">
              <Input id="views-name" name="name" defaultValue={name} />
            </Field>
            <Button size="sm" type="submit">
              Keep this name
            </Button>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium">{name}</p>
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              Rename it
            </Button>
          </div>
        )}
      </Views>
    </div>
  )
}
