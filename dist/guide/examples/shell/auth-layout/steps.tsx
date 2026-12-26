import { AuthLayout, Button, Form, FormControl, FormItem, FormLabel, Input, OTPInput } from 'ioiti-ui'
import { useState } from 'react'
import type { FormEvent } from 'react'

export default function AuthLayoutSteps() {
  const [step, setStep] = useState(0)
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const goOn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCode('')
    setStep(1)
  }
  return (
    <div className="h-[34rem] overflow-y-auto rounded-xl border border-border">
      <AuthLayout
        className="min-h-full"
        title="Invoicing"
        description={step === 0 ? 'Your password, to go on as Léa Brun.' : 'The six digits your phone shows.'}
        themeToggle={false}
        step={step}
      >
        {step === 0 ? (
          <Form onSubmit={goOn}>
            <FormItem>
              <FormLabel htmlFor="steps-password">Password</FormLabel>
              <FormControl>
                <Input
                  id="steps-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </FormControl>
            </FormItem>
            <Button type="submit" fullWidth disabled={!password}>
              Go on
            </Button>
          </Form>
        ) : (
          <div className="flex flex-col items-start gap-5">
            <OTPInput aria-label="Code" value={code} onChange={setCode} />
            <Button variant="ghost" onClick={() => setStep(0)}>
              Back to the password
            </Button>
          </div>
        )}
      </AuthLayout>
    </div>
  )
}
