import { ContextMeter } from 'ioiti-ui'

// What is used, with no parts to tell apart: the meter is filled in the tone, the headline the same.
export default function ContextMeterUsedAlone() {
  return (
    <div className="grid max-w-md gap-8">
      <ContextMeter total={1_000_000} used={3_100} label="A new conversation" model="Model 2" />
      <ContextMeter total={128_000} used={128_000} model="Model 2 mini" />
    </div>
  )
}
