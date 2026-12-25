# AnimatedNumber

A figure that changes in front of the reader, the digits that changed moving to their new value: up as it rises, down as it falls. Plain text where motion is reduced.

**You provide** `value`; `decimals`, `useGrouping` (on: "1,250"), `compact` ("1.2K"), `prefix` and `suffix` (" orders"); or `text`, the value as the application's formats write it (`formatMoney`), whose digits move while the rest stays. `stiffness`, `damping` or `mass` for a spring in place of the design's curve.

```tsx
<AnimatedNumber value={orders} className="text-3xl font-semibold" />
<AnimatedNumber value={total} text={formatMoney(total, 'EUR')} />
```

- Its places are counted from the last digit: 999.90 that becomes 1,000.30 opens the places it gains, and the others keep theirs.
- A change that comes before the last one has settled (320 ms) is shown at once: the figure never runs behind its value.
- Digits of one width (`tabular-nums`) on the baseline of the text around them; its colour is the text's.
- A screen reader hears the value once, as text: the digits that move are hidden from it.
- Only for a figure that changes while it is read; a figure that comes with the page is plain text. A signed change is a `SignedValue` with `animate`; a figure that shows each change in its tone, a `LiveValue`.
